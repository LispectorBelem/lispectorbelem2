// Portal do professor: só enxerga os próprios alunos, aulas, relatórios e saldo
const express = require('express');
const { db } = require('../db');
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
  res.render('professor/agenda', {
    per, aulas,
    confirmadas: aulas.filter(a => a.status === 'confirmada' || a.status === 'realizada'),
    naoConfirmadas: aulas.filter(a => a.status === 'nao_confirmada'),
    canceladas: aulas.filter(a => a.status === 'cancelada'),
  });
}
r.get('/', agenda);
r.get('/agenda', agenda);

// ---------- Meus alunos (grade com disponível / indisponível) ----------
r.get('/alunos', async (req, res) => {
  const alunos = (await db.all(`SELECT DISTINCT a.id, a.nome, a.ano_serie, a.escola FROM alunos a JOIN vinculos v ON v.aluno_id = a.id
    WHERE v.professor_id = ? ORDER BY a.nome`, req.user.id));
  res.render('professor/alunos', { alunos });
});
r.get('/alunos/:id', async (req, res) => {
  const a = (await db.get(`SELECT a.* FROM alunos a WHERE a.id = ? AND EXISTS (SELECT 1 FROM vinculos v WHERE v.aluno_id = a.id AND v.professor_id = ?)`, req.params.id, req.user.id));
  if (!a) return res.status(404).render('erro', { titulo: 'Aluno não encontrado', mensagem: '' });
  const ref = /^\d{4}-\d{2}-\d{2}$/.test(req.query.ref || '') ? req.query.ref : U.hoje();
  const sem = U.semanaDe(ref);
  const grade = await S.gradeAlunoParaProfessor(a.id, req.user.id, sem.inicio);
  const disciplinas = (await db.all('SELECT disciplina FROM vinculos WHERE aluno_id = ? AND professor_id = ?', a.id, req.user.id)).map(x => x.disciplina);
  res.render('professor/aluno', { a, sem, grade, disciplinas, anterior: U.addDays(sem.inicio, -7), proximo: U.addDays(sem.inicio, 7) });
});

// ---------- Relatórios ----------
r.get('/relatorios', async (req, res) => {
  const lista = (await db.all(`SELECT r.* FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE v.professor_id = ? ORDER BY r.data DESC, r.hora_inicio DESC`, req.user.id));
  res.render('professor/relatorios', { lista });
});
async function aulasSemRelatorio(profId) {
  return (await S.listarAulas({ professorId: profId, inicio: U.addDays(U.hoje(), -45), fim: U.hoje() }))
    .filter(a => a.status !== 'cancelada' && !a.relatorio_id);
}
r.get('/relatorios/novo', async (req, res) => {
  const vinculos = await S.vinculosDoProfessor(req.user.id);
  const aulas = await aulasSemRelatorio(req.user.id);
  let rel = { data: U.hoje() };
  const aula = req.query.aula ? aulas.find(a => a.id === Number(req.query.aula)) : null;
  if (aula) rel = { aula_id: aula.id, vinculo_id: aula.vinculo_id, disciplina: aula.disciplina, data: aula.data, hora_inicio: aula.hora_inicio, hora_fim: aula.hora_fim };
  if (rel.vinculo_id) rel.aulas_label = await S.sugerirRotulo(rel.vinculo_id, rel.data);
  res.render('relatorio-form', { rel, vinculos, aulas, acao: '/professor/relatorios/novo', admin: false, professorNome: req.prof.nome_completo, erro: null });
});
async function validar(req) {
  const b = req.body;
  const v = await meuVinculo(req, b.vinculo_id);
  if (!v) return { erro: 'Escolha o aluno.' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.data || '')) return { erro: 'Informe a data.' };
  if (!/^\d{2}:\d{2}$/.test(b.hora_inicio || '') || !/^\d{2}:\d{2}$/.test(b.hora_fim || '') || b.hora_fim <= b.hora_inicio) return { erro: 'Confira o horário de início e fim.' };
  let aulaId = null;
  if (b.aula_id) {
    const aula = (await db.get('SELECT * FROM aulas WHERE id = ? AND vinculo_id IN (SELECT id FROM vinculos WHERE professor_id = ?)', b.aula_id, req.user.id));
    aulaId = aula ? aula.id : null;
  }
  return { v, aulaId };
}
r.post('/relatorios/novo', async (req, res) => {
  const { v, aulaId, erro } = await validar(req);
  if (erro) {
    return res.render('relatorio-form', { rel: req.body, vinculos: await S.vinculosDoProfessor(req.user.id), aulas: await aulasSemRelatorio(req.user.id), acao: '/professor/relatorios/novo', admin: false, professorNome: req.prof.nome_completo, erro });
  }
  if (aulaId && (await db.get('SELECT 1 FROM relatorios WHERE aula_id = ?', aulaId))) {
    req.flash('erro', 'Essa aula já tem relatório.');
    return res.redirect('/professor/relatorios');
  }
  // O nome do professor é sempre o do cadastro (fixo), nunca vem do formulário
  const id = await S.salvarRelatorio({ vinculo: v, professorNome: req.prof.nome_completo, dados: { ...req.body, aula_id: aulaId } });
  req.flash('ok', 'Relatório salvo. O valor já foi lançado no seu saldo e para o responsável.');
  res.redirect('/relatorios/' + id);
});
async function meuRelatorio(req) {
  return (await db.get('SELECT r.* FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE r.id = ? AND v.professor_id = ?', req.params.id, req.user.id));
}
r.get('/relatorios/:id/editar', async (req, res) => {
  const rel = await meuRelatorio(req);
  if (!rel) return res.status(404).render('erro', { titulo: 'Relatório não encontrado', mensagem: '' });
  res.render('relatorio-form', { rel, vinculos: await S.vinculosDoProfessor(req.user.id), aulas: [], acao: `/professor/relatorios/${rel.id}`, admin: false, professorNome: rel.professor_nome, erro: null });
});
r.post('/relatorios/:id', async (req, res) => {
  const rel = await meuRelatorio(req);
  if (!rel) return res.status(404).render('erro', { titulo: 'Relatório não encontrado', mensagem: '' });
  const { v, erro } = await validar(req);
  if (erro) return res.render('relatorio-form', { rel: { ...req.body, id: rel.id }, vinculos: await S.vinculosDoProfessor(req.user.id), aulas: [], acao: `/professor/relatorios/${rel.id}`, admin: false, professorNome: rel.professor_nome, erro });
  if (rel.pago_responsavel || rel.pago_professor) {
    // Se já foi pago, mantém os valores: só o texto pode mudar
    (await db.run(`UPDATE relatorios SET aulas_label = ?, assunto = ?, desenvolvimento = ?, desempenho = ?, atualizado_em = datetime('now','-3 hours') WHERE id = ?`, txt(req.body.aulas_label), req.body.assunto || '', req.body.desenvolvimento || '', req.body.desempenho || '', rel.id));
    req.flash('ok', 'Relatório atualizado (o pagamento já foi registrado, então horário e valores não mudaram).');
  } else {
    await S.salvarRelatorio({ id: rel.id, vinculo: v, professorNome: req.prof.nome_completo, dados: { ...req.body, aula_id: rel.aula_id } });
    req.flash('ok', 'Relatório atualizado.');
  }
  res.redirect('/relatorios/' + rel.id);
});

// ---------- Disponibilidades ----------
r.get('/disponibilidade', async (req, res) => {
  const lista = (await db.all('SELECT * FROM disponibilidades WHERE professor_id = ? ORDER BY dia_semana, hora_inicio', req.user.id));
  res.render('professor/disponibilidade', { lista });
});
r.post('/disponibilidade', async (req, res) => {
  const dias = [].concat(req.body.dia_semana || []).map(Number).filter(d => d >= 0 && d <= 6);
  const { hora_inicio: hi, hora_fim: hf } = req.body;
  if (!dias.length || !/^\d{2}:\d{2}$/.test(hi || '') || !/^\d{2}:\d{2}$/.test(hf || '') || hf <= hi) {
    req.flash('erro', 'Escolha pelo menos um dia e um horário válido.');
    return res.redirect('/professor/disponibilidade');
  }
  await db.batch(dias.map(d => ['INSERT INTO disponibilidades (professor_id, dia_semana, hora_inicio, hora_fim) VALUES (?, ?, ?, ?)', req.user.id, d, hi, hf]));
  req.flash('ok', 'Disponibilidade adicionada.');
  res.redirect('/professor/disponibilidade');
});
r.post('/disponibilidade/:id/excluir', async (req, res) => {
  (await db.run('DELETE FROM disponibilidades WHERE id = ? AND professor_id = ?', req.params.id, req.user.id));
  res.redirect('/professor/disponibilidade');
});

// ---------- Saldo ----------
r.get('/saldo', async (req, res) => {
  const mes = /^\d{4}-\d{2}$/.test(req.query.mes || '') ? req.query.mes : U.hoje().slice(0, 7);
  const lista = (await db.all(`SELECT r.id, r.data, r.aluno_nome, r.disciplina, r.ch_minutos, r.valor_hora_professor, r.valor_professor, r.pago_professor
    FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE v.professor_id = ? AND substr(r.data,1,7) = ? ORDER BY r.data, r.hora_inicio`, req.user.id, mes));
  const geral = (await db.get(`SELECT COALESCE(SUM(CASE WHEN pago_professor = 0 THEN valor_professor END),0) AS a_receber,
    COALESCE(SUM(CASE WHEN pago_professor = 1 THEN valor_professor END),0) AS recebido
    FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE v.professor_id = ?`, req.user.id));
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
