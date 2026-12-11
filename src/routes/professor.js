// Portal do professor: só enxerga os próprios alunos, aulas, relatórios e saldo
const express = require('express');
const { db, getConfig } = require('../db');
const U = require('../util');
const { guardar } = require('../storage');
const S = require('../services');
const { exigirLogin, exigirPerfil, uploadFoto, uploadDoc } = require('../auth');

const r = express.Router();
r.use(exigirLogin, exigirPerfil('professor'));
r.use(async (req, res, next) => {
  req.prof = (await db.get('SELECT * FROM professores WHERE user_id = ?', req.user.id));
  if (!req.prof) return res.status(403).render('erro', { titulo: 'Cadastro incompleto', mensagem: 'Peça à administração para concluir seu cadastro.' });
  res.locals.prof = req.prof;
  next();
});
const txt = v => String(v == null ? '' : v).trim();
const meuVinculo = async (req, id) => (await db.get('SELECT * FROM vinculos WHERE id = ? AND professor_id = ?', id, req.user.id));

// ---------- Agendamentos ----------
async function agenda(req, res) {
  const per = S.periodo(req.query);
  const aulas = await S.listarAulas({ professorId: req.user.id, inicio: per.inicio, fim: per.fim });
  const sem = U.semanaDe(per.ref);
  const aulasSemana = per.modo === 'semana' ? aulas : await S.listarAulas({ professorId: req.user.id, inicio: sem.inicio, fim: sem.fim });
  res.render('professor/agenda', {
    per, aulas, sem, aulasSemana,
    confirmadas: aulas.filter(a => a.status === 'confirmada' || a.status === 'realizada'),
    naoConfirmadas: aulas.filter(a => a.status === 'nao_confirmada'),
    canceladas: aulas.filter(a => a.status === 'cancelada'),
  });
}
r.get('/', agenda);
r.get('/agenda', agenda);

// ---------- Meus alunos (grade com disponível / indisponível) ----------
r.get('/alunos', async (req, res) => {
  // Aula avulsa já concluída (relatório entregue) não aparece mais na lista
  const alunos = (await db.all(`SELECT DISTINCT a.id, a.nome, a.ano_serie, a.escola FROM alunos a JOIN vinculos v ON v.aluno_id = a.id
    WHERE v.professor_id = ? AND v.encerrado = 0 ORDER BY a.nome`, req.user.id));
  res.render('professor/alunos', { alunos });
});
r.get('/alunos/:id', async (req, res) => {
  const a = (await db.get(`SELECT a.* FROM alunos a WHERE a.id = ? AND EXISTS (SELECT 1 FROM vinculos v WHERE v.aluno_id = a.id AND v.professor_id = ? AND v.encerrado = 0)`, req.params.id, req.user.id));
  if (!a) return res.status(404).render('erro', { titulo: 'Aluno não encontrado', mensagem: '' });
  const ref = /^\d{4}-\d{2}-\d{2}$/.test(req.query.ref || '') ? req.query.ref : U.hoje();
  const sem = U.semanaDe(ref);
  const grade = await S.gradeAlunoParaProfessor(a.id, req.user.id, sem.inicio);
  const disciplinas = (await db.all('SELECT disciplina FROM vinculos WHERE aluno_id = ? AND professor_id = ?', a.id, req.user.id)).map(x => x.disciplina);
  res.render('professor/aluno', { a, sem, grade, disciplinas, anterior: U.addDays(sem.inicio, -7), proximo: U.addDays(sem.inicio, 7) });
});

// ---------- Relatórios ----------
// Regras: cada aula tem um único relatório; ele só pode ser escrito depois que a aula termina;
// o professor revisa e confirma o envio; depois de enviado, só a coordenação altera.
// O professor nunca informa valores: eles vêm do vínculo definido pela administração.
r.get('/relatorios', async (req, res) => {
  const lista = (await db.all(`SELECT r.* FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE v.professor_id = ? AND r.tipo = 'aula' ORDER BY r.situacao = 'rascunho' DESC, r.data DESC, r.hora_inicio DESC`, req.user.id));
  const pendentes = await aulasSemRelatorio(req.user.id);
  res.render('professor/relatorios', { lista, pendentes });
});
// Aulas esperando relatório. Para vínculos com relatório semanal, as aulas da semana
// aparecem juntas (um item só, que libera depois da última aula da semana).
async function aulasSemRelatorio(profId) {
  const hoje = U.hoje();
  const todas = (await S.listarAulas({ professorId: profId, inicio: U.addDays(hoje, -60), fim: U.semanaDe(hoje).fim }))
    .filter(a => a.status !== 'cancelada' && !a.relatorio_id);
  const itens = [];
  const grupos = new Map();
  for (const a of todas) {
    if (!a.relatorio_semanal) { if (U.aulaTerminou(a.data, a.hora_fim)) itens.push(a); continue; }
    const k = a.vinculo_id + '|' + U.semanaDe(a.data).inicio;
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(a);
  }
  for (const g of grupos.values()) {
    if (!U.aulaTerminou(g[0].data, g[0].hora_fim)) continue;
    const ult = g[g.length - 1];
    itens.push({ ...g[0], grupo: { aulas: g, pronto: U.aulaTerminou(ult.data, ult.hora_fim), ultima: ult, sem: U.semanaDe(g[0].data) } });
  }
  itens.sort((a, b) => (a.data + a.hora_inicio).localeCompare(b.data + b.hora_inicio));
  await S.prazosDasAulas(itens, profId);
  return itens;
}
// Aula usada para o prazo de um relatório (no semanal, a primeira aula da semana).
// Relatório devolvido pela coordenação pode ser corrigido mesmo depois do prazo.
async function aulaDoPrazo(rel) {
  if (rel.reposicao_situacao === 'negada') return null;
  if (rel.aula_id) return S.obterAula(rel.aula_id);
  if (rel.semanal) return (await S.aulasDoRelatorioSemanal(rel.id))[0] || null;
  return null;
}
// Fora do prazo semanal: mostra o pedido de liberação em vez do formulário
async function bloqueioDePrazo(req, res, aula) {
  const p = await S.prazoDaAula(aula);
  if (p.podeEntregar) return false;
  res.render('professor/liberacao', { aula, p });
  return true;
}
async function minhaAula(req, id) {
  const a = id ? await S.obterAula(id) : null;
  return a && a.professor_id === req.user.id ? a : null;
}
function formNovo(res, { req, rel, aulas, erro }) {
  return res.render('relatorio-form', { rel, vinculos: [], aulas, acao: '/professor/relatorios/novo', admin: false, professorNome: req.prof.nome_completo, erro });
}
// ---------- Relatório semanal único (vínculo marcado pela coordenação) ----------
// Um relatório para todas as aulas da semana do mesmo aluno. Se houve reposição ou mudança
// de horário, o professor informa as aulas que realmente deu e o motivo; a coordenação aprova.
async function grupoSemanal(req, aulaId) {
  const aula = await minhaAula(req, aulaId);
  if (!aula || !aula.relatorio_semanal) return null;
  const aulas = await S.aulasDaSemanaSemRelatorio(aula.vinculo_id, aula.data);
  if (!aulas.length) return null;
  return { aulas, primeira: aulas[0], ultima: aulas[aulas.length - 1] };
}
const itensDaAgenda = aulas => aulas.map(a => ({ data: a.data, ini: a.hora_inicio, fim: a.hora_fim }));
function formSemanal(res, { req, rel, agenda, itens, erro, aulaId = null }) {
  return res.render('relatorio-semanal', { rel, agenda, itens, erro, aulaId, admin: false, professorNome: req.prof.nome_completo,
    acao: rel.id ? `/professor/relatorios/${rel.id}` : '/professor/relatorios/semana' });
}
async function checarGrupo(req, res, g) {
  if (!g) { req.flash('erro', 'Não há aulas desta semana esperando relatório.'); res.redirect('/professor/relatorios'); return false; }
  if (await bloqueioDePrazo(req, res, g.primeira)) return false;
  if (!U.aulaTerminou(g.ultima.data, g.ultima.hora_fim)) {
    req.flash('erro', `O relatório semanal libera depois da última aula da semana (${U.diaSemana(g.ultima.data).toLowerCase()} ${U.fmtData(g.ultima.data)} às ${g.ultima.hora_fim}).`);
    res.redirect('/professor/relatorios'); return false;
  }
  return true;
}
r.get('/relatorios/semana', async (req, res) => {
  const g = await grupoSemanal(req, req.query.aula);
  if (!await checarGrupo(req, res, g)) return;
  const p = g.primeira;
  const rel = { aluno_nome: p.aluno_nome, disciplina: p.disciplina, aulas_label: await S.rotuloSemanal(p.vinculo_id, p.data, g.aulas.length),
    remarcacao: g.aulas.map(a => U.textoRemarcacao(a)).filter(Boolean).join(' ') || null };
  formSemanal(res, { req, rel, agenda: g.aulas, itens: itensDaAgenda(g.aulas), erro: null, aulaId: p.id });
});
r.post('/relatorios/semana', async (req, res) => {
  const g = await grupoSemanal(req, req.body.aula_id);
  if (!await checarGrupo(req, res, g)) return;
  await salvarSemanal(req, res, { rel: { aluno_nome: g.primeira.aluno_nome, disciplina: g.primeira.disciplina,
    aulas_label: await S.rotuloSemanal(g.primeira.vinculo_id, g.primeira.data, g.aulas.length) }, agenda: g.aulas, aulaId: g.primeira.id });
});
async function salvarSemanal(req, res, { rel, agenda, aulaId = null }) {
  const b = req.body;
  const comReposicao = b.reposicao_on === '1';
  const base = itensDaAgenda(agenda);
  // As datas vêm sempre da agenda (remarcações já ficam registradas pela coordenação).
  // Com "adicional de tempo", o professor só ajusta o início/fim de cada aula; a coordenação aprova a CH.
  let itens = base;
  if (comReposicao) {
    const is = [].concat(b.r_ini || []), fs = [].concat(b.r_fim || []);
    itens = base.map((x, i) => ({ data: x.data, ini: /^\d{2}:\d{2}$/.test(is[i] || '') ? is[i] : x.ini, fim: /^\d{2}:\d{2}$/.test(fs[i] || '') ? fs[i] : x.fim }));
  }
  const volta = erro => formSemanal(res, { req, rel: { ...rel, ...b, reposicao: comReposicao ? b.reposicao : '' }, agenda, itens, erro, aulaId });
  if (itens.some(x => x.fim <= x.ini)) return volta('Confira os horários: o fim precisa ser depois do início.');
  const mudou = itens.some((x, i) => x.ini !== base[i].ini || x.fim !== base[i].fim);
  if (comReposicao && !mudou) return volta('Você marcou adicional de tempo, mas não mudou nenhum horário. Ajuste o horário que teve tempo a mais (ou desmarque a opção).');
  if (comReposicao && !txt(b.reposicao)) return volta('Explique o adicional de tempo (ex.: a aula de quarta durou 30 minutos a mais para terminar a revisão da prova).');
  const naoTerminou = itens.find(x => !U.aulaTerminou(x.data, x.fim));
  if (naoTerminou) return volta(`A aula de ${U.fmtData(naoTerminou.data)} às ${naoTerminou.fim} ainda não terminou.`);
  if (!txt(b.assunto) || !txt(b.desenvolvimento) || !txt(b.desempenho)) return volta('Preencha assunto, desenvolvimento e desempenho.');
  const v = await meuVinculo(req, agenda[0].vinculo_id);
  const remarcacao = agenda.map(a => U.textoRemarcacao(a)).filter(Boolean).join(' ') || null;
  // A contagem (cabeçalho) é calculada pelo site e o professor não altera
  const aulas_label = rel.aulas_label || await S.rotuloSemanal(agenda[0].vinculo_id, agenda[0].data, agenda.length);
  const id = await S.salvarRelatorioSemanal({ id: rel.id, vinculo: v, professorNome: req.prof.nome_completo, itens,
    dados: { ...b, aulas_label, disciplina: agenda[0].disciplina, reposicao: comReposicao ? txt(b.reposicao) : null, remarcacao }, aulaIds: agenda.map(a => a.id) });
  res.redirect(`/professor/relatorios/${id}/revisar`);
}

r.get('/relatorios/novo', async (req, res) => {
  const aulas = await aulasSemRelatorio(req.user.id);
  const aula = req.query.aula ? aulas.find(a => a.id === Number(req.query.aula)) : null;
  if (aula && aula.relatorio_semanal) return res.redirect('/professor/relatorios/semana?aula=' + aula.id);
  let rel = {};
  if (aula && await bloqueioDePrazo(req, res, aula)) return;
  if (aula) {
    rel = { aula_id: aula.id, vinculo_id: aula.vinculo_id, aluno_nome: aula.aluno_nome, disciplina: aula.disciplina, data: aula.data, hora_inicio: aula.hora_inicio, hora_fim: aula.hora_fim,
      agenda_ini: aula.hora_inicio, agenda_fim: aula.hora_fim, remarcacao: U.textoRemarcacao(aula) };
    rel.aulas_label = await S.sugerirRotulo(aula.vinculo_id, aula.data);
  }
  formNovo(res, { req, rel, aulas, erro: null });
});
// Horário do relatório individual: o da agenda. Só muda com "adicional de tempo" (com explicação),
// e aí o relatório vai para a coordenação aprovar a CH.
function horarioDoRelatorio(b, aula) {
  if (b.reposicao_on !== '1') return { ...b, hora_inicio: aula.hora_inicio, hora_fim: aula.hora_fim, reposicao: '' };
  if (!txt(b.reposicao)) return { ...b, erroRep: 'Explique o adicional de tempo (ex.: a aula durou 30 minutos a mais).' };
  if (b.hora_inicio === aula.hora_inicio && b.hora_fim === aula.hora_fim) return { ...b, erroRep: 'Você marcou adicional de tempo, mas o horário é o mesmo da agenda. Ajuste o horário (ou desmarque a opção).' };
  return { ...b, reposicao: txt(b.reposicao) };
}
function erroTexto(b) {
  if (b.erroRep) return b.erroRep;
  if (!/^\d{2}:\d{2}$/.test(b.hora_inicio || '') || !/^\d{2}:\d{2}$/.test(b.hora_fim || '') || b.hora_fim <= b.hora_inicio) return 'Confira o horário de início e fim.';
  if (!txt(b.assunto) || !txt(b.desenvolvimento) || !txt(b.desempenho)) return 'Preencha assunto, desenvolvimento e desempenho.';
  return null;
}
r.post('/relatorios/novo', async (req, res) => {
  const b = req.body;
  const aula = await minhaAula(req, b.aula_id);
  const aulas = await aulasSemRelatorio(req.user.id);
  const rel = { ...b, aluno_nome: aula && aula.aluno_nome, vinculo_id: aula && aula.vinculo_id, data: aula && aula.data };
  if (!aula) return formNovo(res, { req, rel: {}, aulas, erro: 'Escolha a aula da agenda. Cada aula tem um relatório.' });
  if (aula.status === 'cancelada') return formNovo(res, { req, rel: {}, aulas, erro: 'Essa aula foi cancelada.' });
  if (aula.relatorio_semanal) return res.redirect('/professor/relatorios/semana?aula=' + aula.id);
  if (aula.relatorio_id) {
    req.flash('erro', 'Essa aula já tem relatório. Cada aula tem um único relatório.');
    return res.redirect('/professor/relatorios');
  }
  if (await bloqueioDePrazo(req, res, aula)) return;
  if (!U.aulaTerminou(aula.data, aula.hora_fim)) return formNovo(res, { req, rel, aulas, erro: `O relatório só pode ser escrito depois que a aula terminar (${U.fmtData(aula.data)} às ${aula.hora_fim}).` });
  const d = horarioDoRelatorio(b, aula);
  const erro = erroTexto(d);
  if (erro) return formNovo(res, { req, rel: { ...rel, agenda_ini: aula.hora_inicio, agenda_fim: aula.hora_fim, remarcacao: U.textoRemarcacao(aula) }, aulas, erro });
  const v = await meuVinculo(req, aula.vinculo_id);
  // O nome do professor é sempre o do cadastro (fixo); a data é a da aula
  const id = await S.salvarRelatorio({ vinculo: v, professorNome: req.prof.nome_completo, situacao: 'rascunho',
    dados: { ...d, disciplina: aula.disciplina, data: aula.data, aula_id: aula.id, remarcacao: U.textoRemarcacao(aula) } });
  res.redirect(`/professor/relatorios/${id}/revisar`);
});
async function meuRelatorio(req) {
  return (await db.get('SELECT r.* FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE r.id = ? AND v.professor_id = ?', req.params.id, req.user.id));
}
const naoEncontrado = res => res.status(404).render('erro', { titulo: 'Relatório não encontrado', mensagem: '' });
const jaEnviado = (req, res, rel) => { req.flash('erro', 'Este relatório já foi enviado à coordenação e não pode mais ser alterado. Se houver erro, fale com a coordenação.'); return res.redirect('/relatorios/' + rel.id); };
r.get('/relatorios/:id/revisar', async (req, res) => {
  const rel = await meuRelatorio(req);
  if (!rel) return naoEncontrado(res);
  if (rel.situacao !== 'rascunho') return res.redirect('/relatorios/' + rel.id);
  const aula = await aulaDoPrazo(rel);
  if (aula && await bloqueioDePrazo(req, res, aula)) return;
  res.render('relatorio-ver', { r: rel, baixar: false, revisar: true, itens: rel.semanal ? S.itensSemanal(rel) : null });
});
r.post('/relatorios/:id/enviar', async (req, res) => {
  const rel = await meuRelatorio(req);
  if (!rel) return naoEncontrado(res);
  if (rel.situacao !== 'rascunho') return jaEnviado(req, res, rel);
  const aula = await aulaDoPrazo(rel);
  const p = aula ? await S.prazoDaAula(aula) : { podeEntregar: true, vencido: false };
  if (!p.podeEntregar) return res.redirect(`/professor/relatorios/${rel.id}/revisar`);
  const sit = await S.enviarRelatorio(rel, p.vencido || !!rel.atrasado);
  req.flash('ok', sit === 'aguardando'
    ? 'Relatório enviado. Como houve adicional de tempo, a coordenação precisa aprovar a CH. Você recebe um aviso com a resposta.'
    : 'Relatório enviado à coordenação. O valor da aula foi lançado no seu saldo.');
  res.redirect('/relatorios/' + rel.id);
});
r.get('/relatorios/:id/editar', async (req, res) => {
  const rel = await meuRelatorio(req);
  if (!rel) return naoEncontrado(res);
  if (rel.situacao !== 'rascunho') return jaEnviado(req, res, rel);
  const aulaE = await aulaDoPrazo(rel);
  if (aulaE && await bloqueioDePrazo(req, res, aulaE)) return;
  if (rel.semanal) return formSemanal(res, { req, rel, agenda: await S.aulasDoRelatorioSemanal(rel.id), itens: S.itensSemanal(rel), erro: null });
  const ag = rel.aula_id && await S.obterAula(rel.aula_id);
  res.render('relatorio-form', { rel: { ...rel, agenda_ini: ag ? ag.hora_inicio : rel.hora_inicio, agenda_fim: ag ? ag.hora_fim : rel.hora_fim }, vinculos: [], aulas: [], acao: `/professor/relatorios/${rel.id}`, admin: false, professorNome: rel.professor_nome, erro: null });
});
r.post('/relatorios/:id', async (req, res) => {
  const rel = await meuRelatorio(req);
  if (!rel) return naoEncontrado(res);
  if (rel.situacao !== 'rascunho') return jaEnviado(req, res, rel);
  const aulaP = await aulaDoPrazo(rel);
  if (aulaP && await bloqueioDePrazo(req, res, aulaP)) return;
  if (rel.semanal) return salvarSemanal(req, res, { rel, agenda: await S.aulasDoRelatorioSemanal(rel.id) });
  const ag = (rel.aula_id && await S.obterAula(rel.aula_id)) || { hora_inicio: rel.hora_inicio, hora_fim: rel.hora_fim };
  const d = horarioDoRelatorio(req.body, ag);
  const erro = erroTexto(d);
  if (erro) return res.render('relatorio-form', { rel: { ...rel, ...req.body, id: rel.id, agenda_ini: ag.hora_inicio, agenda_fim: ag.hora_fim }, vinculos: [], aulas: [], acao: `/professor/relatorios/${rel.id}`, admin: false, professorNome: rel.professor_nome, erro });
  const v = await meuVinculo(req, rel.vinculo_id);
  await S.salvarRelatorio({ id: rel.id, vinculo: v, professorNome: req.prof.nome_completo,
    dados: { ...d, aulas_label: rel.aulas_label, disciplina: rel.disciplina, data: rel.data, aula_id: rel.aula_id, remarcacao: U.textoRemarcacao(ag) } });
  res.redirect(`/professor/relatorios/${rel.id}/revisar`);
});

// ---------- Agenda no Google / celular ----------
const crypto = require('crypto');
r.get('/calendario', async (req, res) => {
  let token = req.prof.cal_token;
  if (!token) {
    token = crypto.randomBytes(20).toString('hex');
    await db.run('UPDATE professores SET cal_token = ? WHERE user_id = ?', token, req.user.id);
  }
  const https = `${req.protocol}://${req.get('host')}/calendario/${token}.ics`;
  const webcal = https.replace(/^https?:/, 'webcal:');
  res.render('professor/calendario', { https, webcal, google: 'https://calendar.google.com/calendar/r?cid=' + encodeURIComponent(webcal) });
});
r.post('/calendario/novo', async (req, res) => {
  await db.run('UPDATE professores SET cal_token = ? WHERE user_id = ?', crypto.randomBytes(20).toString('hex'), req.user.id);
  req.flash('ok', 'Novo link criado. O link antigo parou de funcionar: adicione o novo no Google Agenda ou no celular.');
  res.redirect('/professor/calendario');
});

// ---------- Contracheque ----------
r.get('/contracheque', async (req, res) => {
  const mes = U.mesValido(req.query.mes);
  // O professor só vê o contracheque a partir do último dia do mês, às 20h
  const libera = U.contrachequeLiberadoEm(mes);
  const liberado = U.agora() >= libera;
  res.render('contracheque', { mes, liberado, liberaTexto: U.fmtInstante(libera), cc: liberado ? await S.contracheque(req.user.id, mes) : { prof: req.prof },
    base: '/professor/contracheque?', cnpj: await getConfig('pagamento_cnpj'), empresa: await getConfig('pagamento_favorecido') });
});

// ---------- Disponibilidades ----------
r.get('/disponibilidade', async (req, res) => {
  const lista = (await db.all("SELECT * FROM disponibilidades WHERE professor_id = ? ORDER BY tipo = 'indisponivel', dia_semana, hora_inicio", req.user.id));
  const sem = U.semanaDe(/^\d{4}-\d{2}-\d{2}$/.test(req.query.ref || '') ? req.query.ref : U.hoje());
  const dias = await S.livresDaSemana(sem.inicio, req.user.id);
  res.render('professor/disponibilidade', { lista, sem, dias });
});
r.post('/disponibilidade', async (req, res) => {
  const dias = [].concat(req.body.dia_semana || []).map(Number).filter(d => d >= 0 && d <= 6);
  const { hora_inicio: hi, hora_fim: hf } = req.body;
  const tipo = req.body.tipo === 'indisponivel' ? 'indisponivel' : 'disponivel';
  const bairro = txt(req.body.bairro).slice(0, 80);
  if (!dias.length || !/^\d{2}:\d{2}$/.test(hi || '') || !/^\d{2}:\d{2}$/.test(hf || '') || hf <= hi) {
    req.flash('erro', 'Escolha pelo menos um dia e um horário válido.');
    return res.redirect('/professor/disponibilidade');
  }
  if (tipo === 'indisponivel' && !bairro) {
    req.flash('erro', 'No horário indisponível, informe o bairro onde você vai estar.');
    return res.redirect('/professor/disponibilidade');
  }
  await db.batch(dias.map(d => ['INSERT INTO disponibilidades (professor_id, dia_semana, hora_inicio, hora_fim, tipo, bairro) VALUES (?, ?, ?, ?, ?, ?)', req.user.id, d, hi, hf, tipo, tipo === 'indisponivel' ? bairro : null]));
  req.flash('ok', tipo === 'indisponivel' ? 'Horário indisponível adicionado.' : 'Horário disponível adicionado.');
  res.redirect('/professor/disponibilidade');
});
r.post('/disponibilidade/:id/excluir', async (req, res) => {
  (await db.run('DELETE FROM disponibilidades WHERE id = ? AND professor_id = ?', req.params.id, req.user.id));
  res.redirect('/professor/disponibilidade');
});

// ---------- Saldo ----------
r.get('/saldo', async (req, res) => {
  const mes = /^\d{4}-\d{2}$/.test(req.query.mes || '') ? req.query.mes : U.hoje().slice(0, 7);
  const lista = (await db.all(`SELECT r.id, r.data, r.aluno_nome, r.disciplina, r.ch_minutos, r.valor_hora_professor, r.valor_professor, r.pago_professor, r.tipo, r.retido, r.liberado_em
    FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE v.professor_id = ? AND r.situacao = 'enviado' AND r.fora_contracheque = 0 AND r.tipo <> 'atraso' AND substr(r.data,1,7) = ? ORDER BY r.data, r.hora_inicio`, req.user.id, mes));
  const geral = (await db.get(`SELECT COALESCE(SUM(CASE WHEN pago_professor = 0 THEN valor_professor END),0) AS a_receber,
    COALESCE(SUM(CASE WHEN pago_professor = 1 THEN valor_professor END),0) AS recebido
    FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE v.professor_id = ? AND r.situacao = 'enviado' AND r.fora_contracheque = 0`, req.user.id));
  const [y, m] = mes.split('-').map(Number);
  const ant = m === 1 ? `${y - 1}-12` : `${y}-${U.pad(m - 1)}`;
  const prox = m === 12 ? `${y + 1}-01` : `${y}-${U.pad(m + 1)}`;
  res.render('professor/saldo', { lista, geral, mes, ant, prox });
});

// ---------- Perfil ----------
r.get('/perfil', (req, res) => res.render('professor/perfil', { p: req.prof }));
r.post('/perfil', uploadFoto.single('foto'), async (req, res) => {
  // Nome completo é definido pela administração e fica fixo nos relatórios
  (await db.run('UPDATE professores SET disciplinas = ?, aniversario = ? WHERE user_id = ?', txt(req.body.disciplinas), req.body.aniversario || null, req.user.id));
  if (req.file) (await db.run('UPDATE professores SET foto = ? WHERE user_id = ?', await guardar(req.file), req.user.id));
  req.flash('ok', 'Perfil atualizado.');
  res.redirect('/professor/perfil');
});

// ---------- Atestados ----------
r.get('/atestados', async (req, res) => {
  const lista = (await db.all('SELECT * FROM atestados WHERE user_id = ? ORDER BY criado_em DESC', req.user.id));
  res.render('atestados', { lista, alunos: null, acao: '/professor/atestados' });
});
r.post('/atestados', uploadDoc.single('arquivo'), async (req, res) => {
  if (!req.file) { req.flash('erro', 'Anexe o atestado (PDF ou foto, até 4 MB).'); return res.redirect('/professor/atestados'); }
  (await db.run('INSERT INTO atestados (user_id, data_inicio, data_fim, descricao, arquivo, arquivo_nome) VALUES (?, ?, ?, ?, ?, ?)', req.user.id, req.body.data_inicio || null, req.body.data_fim || null, txt(req.body.descricao), await guardar(req.file), req.file.originalname));
  req.flash('ok', 'Atestado enviado à coordenação.');
  res.redirect('/professor/atestados');
});

module.exports = r;
