// Portal do administrativo: acesso total
const express = require('express');
const crypto = require('crypto');
const { gerarHash, conferir } = require('../senha');
const { db, getConfig, setConfig } = require('../db');
const U = require('../util');
const { guardar } = require('../storage');
const S = require('../services');
const { exigirLogin, exigirPerfil, uploadFoto } = require('../auth');

const r = express.Router();
r.use(exigirLogin, exigirPerfil('admin'));

const num = v => { const n = Number(String(v || '0').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const voltar = (v, padrao) => (typeof v === 'string' && /^\/[^/\\]/.test(v) ? v : padrao);
const txt = v => String(v == null ? '' : v).trim();

// ---------- Aviso ao professor ----------
// Toda mudança na agenda avisa o professor sozinha: aviso no site + notificação no celular.
// Além disso, aparece para a coordenação um botão verde que abre o WhatsApp com a mensagem pronta.
const { avisarProfessor, origemDe } = require('../avisar');
const descAula = a => `${a.aluno_nome} (${a.disciplina}), ${U.diaSemana(a.data).toLowerCase()} ${U.fmtData(a.data)}, das ${U.fmtHora(a.hora_inicio)} às ${U.fmtHora(a.hora_fim)}`;
async function whatsProfessor(req, professorId, titulo, texto, extra = {}) {
  const p = await db.get('SELECT u.telefone, p.nome_completo FROM users u JOIN professores p ON p.user_id = u.id WHERE u.id = ?', professorId);
  if (!p) return;
  await avisarProfessor(professorId, titulo, texto, origemDe(req), extra);
  const tel = String(p.telefone || '').replace(/\D/g, '');
  const resumo = `${titulo.toUpperCase()}: ${texto}`;
  const msg = `Olá, ${p.nome_completo.split(' ')[0]}! Aviso da coordenação da Lispector Belém:\n${resumo}\nConfira sua agenda no site.`;
  const item = { nome: p.nome_completo, resumo, profId: professorId, link: tel.length >= 10 ? `https://wa.me/${tel.length <= 11 ? '55' + tel : tel}?text=${encodeURIComponent(msg)}` : null };
  req.session.whats = [...(req.session.whats || []), item].slice(-4);
}

async function criarUsuario({ username, senha, role, nome, telefone, email }) {
  return (await db.run('INSERT INTO users (username, password_hash, role, nome, telefone, email, trocar_senha) VALUES (?, ?, ?, ?, ?, ?, 1)', txt(username), await gerarHash(String(senha)), role, txt(nome), txt(telefone) || null, txt(email) || null)).lastInsertRowid;
}
async function erroUsuario(username, senha, ignorarId) {
  if (!txt(username)) return 'Informe o usuário (login).';
  const existe = (await db.get('SELECT id FROM users WHERE username = ?', txt(username)));
  if (existe && existe.id !== ignorarId) return 'Este usuário (login) já existe. Escolha outro.';
  if (senha !== undefined && senha !== null && String(senha).length > 0 && String(senha).length < 6) return 'A senha precisa ter pelo menos 6 caracteres.';
  return null;
}

// ---------- Painel ----------
// Contagem das pendências (abas de Relatórios e pendências, painel)
async function contarPendencias() {
  const n = await db.get(`SELECT (SELECT COUNT(*) FROM relatorios WHERE situacao = 'aguardando') AS reposicoes,
    (SELECT COUNT(*) FROM aulas WHERE status = 'cancelada' AND cobranca = 'pendente') AS cancelamentos,
    (SELECT COUNT(*) FROM atestados WHERE date(criado_em) >= date('now','-3 hours','-7 day')) AS atestados`);
  return { ...n, atrasos: (await S.aulasAtrasadas()).filter(a => !a.cobranca_id).length };
}
r.get(['/relatorios', '/atrasos', '/cancelamentos', '/reposicoes', '/atestados'], async (req, res, next) => {
  res.locals.pend = await contarPendencias();
  next();
});
r.get('/pendencias', async (req, res) => {
  const pend = await contarPendencias();
  const cancelamentos = (await S.listarAulas({ cobranca: 'pendente' })).slice(0, 6);
  const atrasos = (await S.aulasAtrasadas()).filter(a => !a.cobranca_id).slice(0, 6);
  const reposicoes = await db.all("SELECT * FROM relatorios WHERE situacao = 'aguardando' ORDER BY enviado_em LIMIT 6");
  const atestados = await db.all(`SELECT at.*, u.nome AS enviado_por FROM atestados at JOIN users u ON u.id = at.user_id
    WHERE date(at.criado_em) >= date('now','-3 hours','-7 day') ORDER BY at.criado_em DESC LIMIT 6`);
  res.render('admin/pendencias', { pend, cancelamentos, atrasos, reposicoes, atestados });
});

// Busca rápida (topo): alunos, professores e pais pelo nome
r.get('/busca', async (req, res) => {
  const q = txt(req.query.q).slice(0, 60);
  const like = '%' + q.replace(/[%_]/g, '') + '%';
  const vazio = q.length < 2;
  const alunos = vazio ? [] : await db.all(`SELECT a.id, a.nome, a.ano_serie, u.nome AS resp_nome FROM alunos a JOIN users u ON u.id = a.responsavel_id
    WHERE a.nome LIKE ? OR a.nome_responsavel LIKE ? ORDER BY a.nome LIMIT 30`, like, like);
  const professores = vazio ? [] : await db.all('SELECT user_id AS id, nome_completo, disciplinas FROM professores WHERE nome_completo LIKE ? ORDER BY nome_completo LIMIT 30', like);
  const pais = vazio ? [] : await db.all(`SELECT u.id, u.nome, u.telefone FROM users u WHERE u.role = 'responsavel' AND (u.nome LIKE ? OR u.telefone LIKE ?) ORDER BY u.nome LIMIT 30`, like, like);
  res.render('admin/busca', { q, alunos, professores, pais, vazio });
});

r.get('/', async (req, res) => {
  const sem = U.semanaDe(U.hoje());
  const aulas = await S.listarAulas({ inicio: sem.inicio, fim: sem.fim, incluirCanceladas: false });
  const c = async q => (await db.get(q)).n;
  const t = {
      naoConfirmadas: await c(`SELECT COUNT(*) n FROM aulas WHERE status = 'nao_confirmada' AND data >= '${U.hoje()}'`),
      aReceber: await S.totalAReceber(),
      aRepassar: await c("SELECT COALESCE(SUM(valor_professor),0) n FROM relatorios WHERE pago_professor = 0 AND situacao = 'enviado' AND fora_contracheque = 0"),
      ...await contarPendencias(),
  };
  res.render('admin/painel', { aulas, sem, totais: t });
});

// ---------- Professores ----------
r.get('/professores', async (req, res) => {
  const lista = (await db.all(`SELECT u.id, u.username, u.telefone, u.email, p.* FROM users u JOIN professores p ON p.user_id = u.id ORDER BY p.nome_completo`));
  res.render('admin/professores', { lista });
});
r.get('/professores/novo', (req, res) => res.render('admin/professor-form', { p: {}, erro: null }));
r.post('/professores/novo', uploadFoto.single('foto'), async (req, res) => {
  const b = req.body;
  const erro = !txt(b.nome_completo) ? 'Informe o nome completo.' : (!b.senha ? 'Informe uma senha inicial.' : await erroUsuario(b.username, b.senha));
  if (erro) return res.render('admin/professor-form', { p: b, erro });
  {
    const id = await criarUsuario({ username: b.username, senha: b.senha, role: 'professor', nome: b.nome_completo, telefone: b.telefone, email: b.email });
    (await db.run('INSERT INTO professores (user_id, nome_completo, disciplinas, aniversario, foto) VALUES (?, ?, ?, ?, ?)', id, txt(b.nome_completo), txt(b.disciplinas), b.aniversario || null, req.file ? await guardar(req.file) : null));
  }
  req.flash('ok', 'Professor cadastrado.');
  res.redirect('/adm/professores');
});
r.get('/professores/:id', async (req, res) => {
  const p = (await db.get('SELECT u.id, u.username, u.telefone, u.email, p.* FROM users u JOIN professores p ON p.user_id = u.id WHERE u.id = ?', req.params.id));
  if (!p) return res.redirect('/adm/professores');
  const disp = (await db.all('SELECT * FROM disponibilidades WHERE professor_id = ? ORDER BY dia_semana, hora_inicio', p.id));
  const vinculos = await S.vinculosDoProfessor(p.id);
  res.render('admin/professor-form', { p, erro: null, disp, vinculos });
});
r.post('/professores/:id', uploadFoto.single('foto'), async (req, res) => {
  const id = Number(req.params.id), b = req.body;
  const erro = !txt(b.nome_completo) ? 'Informe o nome completo.' : await erroUsuario(b.username, b.senha, id);
  if (erro) return res.render('admin/professor-form', { p: { ...b, id, user_id: id }, erro });
  {
    (await db.run('UPDATE users SET username = ?, nome = ?, telefone = ?, email = ? WHERE id = ?', txt(b.username), txt(b.nome_completo), txt(b.telefone) || null, txt(b.email) || null, id));
    if (b.senha) (await db.run('UPDATE users SET password_hash = ?, trocar_senha = 1 WHERE id = ?', await gerarHash(b.senha), id));
    (await db.run('UPDATE professores SET nome_completo = ?, disciplinas = ?, aniversario = ? WHERE user_id = ?', txt(b.nome_completo), txt(b.disciplinas), b.aniversario || null, id));
    if (req.file) (await db.run('UPDATE professores SET foto = ? WHERE user_id = ?', await guardar(req.file), id));
  }
  req.flash('ok', 'Dados do professor salvos.');
  res.redirect('/adm/professores/' + id);
});

// ---------- Responsáveis ----------
r.get('/responsaveis', async (req, res) => {
  const lista = (await db.all(`SELECT u.*, (SELECT COUNT(*) FROM alunos a WHERE a.responsavel_id = u.id) AS n_alunos,
    (SELECT GROUP_CONCAT(a.nome, ', ') FROM alunos a WHERE a.responsavel_id = u.id) AS alunos_nomes, ${S.SQL_DEVENDO} AS devendo
    FROM users u WHERE role = 'responsavel' ORDER BY nome`));
  res.render('admin/responsaveis', { lista });
});
r.get('/responsaveis/novo', (req, res) => res.render('admin/responsavel-form', { u: {}, erro: null }));
r.post('/responsaveis/novo', async (req, res) => {
  const b = req.body;
  if (!txt(b.nome)) return res.render('admin/responsavel-form', { u: b, erro: 'Informe o nome.' });
  // Pais não entram no site: o cadastro fica sem login (usuário interno e sem senha)
  const id = (await db.run("INSERT INTO users (username, password_hash, role, nome, telefone, email, trocar_senha) VALUES (?, '!', 'responsavel', ?, ?, ?, 0)",
    'resp-' + crypto.randomBytes(6).toString('hex'), txt(b.nome), txt(b.telefone) || null, txt(b.email) || null)).lastInsertRowid;
  req.flash('ok', 'Responsável cadastrado. Agora cadastre o aluno.');
  res.redirect('/adm/responsaveis/' + id);
});
r.get('/responsaveis/:id', async (req, res) => {
  const u = (await db.get("SELECT * FROM users WHERE id = ? AND role = 'responsavel'", req.params.id));
  if (!u) return res.redirect('/adm/responsaveis');
  const alunos = (await db.all('SELECT * FROM alunos WHERE responsavel_id = ? ORDER BY nome', u.id));
  const sem = U.semanaDe(/^\d{4}-\d{2}-\d{2}$/.test(req.query.ref || '') ? req.query.ref : U.hoje());
  const aulasSemana = await S.listarAulas({ responsavelId: u.id, inicio: sem.inicio, fim: sem.fim });
  res.render('admin/responsavel-form', { u, erro: null, alunos, sem, aulasSemana });
});
r.post('/responsaveis/:id', async (req, res) => {
  const id = Number(req.params.id), b = req.body;
  if (!txt(b.nome)) return res.render('admin/responsavel-form', { u: { ...b, id }, erro: 'Informe o nome.', alunos: [] });
  (await db.run("UPDATE users SET nome = ?, telefone = ?, email = ? WHERE id = ? AND role = 'responsavel'", txt(b.nome), txt(b.telefone) || null, txt(b.email) || null, id));
  req.flash('ok', 'Responsável salvo.');
  res.redirect('/adm/responsaveis/' + id);
});

// ---------- Alunos ----------
r.get('/alunos', async (req, res) => {
  const lista = (await db.all(`SELECT a.*, u.nome AS resp_nome, u.telefone AS resp_telefone FROM alunos a
    JOIN users u ON u.id = a.responsavel_id ORDER BY a.nome`));
  res.render('admin/alunos', { lista });
});
function dadosAluno(b) {
  return {
    nome_responsavel: txt(b.nome_responsavel), nome: txt(b.nome), escola: txt(b.escola), ano_serie: txt(b.ano_serie),
    endereco: txt(b.endereco), disciplinas: txt(b.disciplinas), neurodivergente: b.neurodivergente === '1' ? 1 : 0,
  };
}
r.get('/alunos/novo', async (req, res) => {
  const responsaveis = (await db.all("SELECT id, nome FROM users WHERE role = 'responsavel' ORDER BY nome"));
  res.render('admin/aluno-form', { a: { responsavel_id: Number(req.query.responsavel) || '' }, responsaveis, erro: null });
});
r.post('/alunos/novo', async (req, res) => {
  const d = dadosAluno(req.body);
  const resp = (await db.get("SELECT id FROM users WHERE id = ? AND role = 'responsavel'", req.body.responsavel_id));
  if (!resp || !d.nome || !d.nome_responsavel) {
    const responsaveis = (await db.all("SELECT id, nome FROM users WHERE role = 'responsavel' ORDER BY nome"));
    return res.render('admin/aluno-form', { a: { ...req.body }, responsaveis, erro: 'Escolha o responsável e preencha os nomes.' });
  }
  const id = (await db.run(`INSERT INTO alunos (responsavel_id, nome_responsavel, nome, escola, ano_serie, endereco, disciplinas, neurodivergente)
    VALUES (@responsavel_id, @nome_responsavel, @nome, @escola, @ano_serie, @endereco, @disciplinas, @neurodivergente)`, { ...d, responsavel_id: resp.id })).lastInsertRowid;
  req.flash('ok', 'Aluno cadastrado.');
  res.redirect('/adm/alunos/' + id);
});
r.get('/alunos/:id', async (req, res) => {
  const a = (await db.get('SELECT a.* FROM alunos a WHERE a.id = ?', req.params.id));
  if (!a) return res.redirect('/adm/alunos');
  const responsaveis = (await db.all("SELECT id, nome FROM users WHERE role = 'responsavel' ORDER BY nome"));
  const vinculos = (await db.all(`SELECT v.*, p.nome_completo AS professor_nome FROM vinculos v JOIN professores p ON p.user_id = v.professor_id WHERE v.aluno_id = ? ORDER BY p.nome_completo`, a.id));
  const professores = (await db.all('SELECT user_id AS id, nome_completo FROM professores ORDER BY nome_completo'));
  const sem = U.semanaDe(/^\d{4}-\d{2}-\d{2}$/.test(req.query.ref || '') ? req.query.ref : U.hoje());
  const aulasSemana = await S.listarAulas({ alunoId: a.id, inicio: sem.inicio, fim: sem.fim });
  const fixas = await S.listarFixas({ alunoId: a.id });
  res.render('admin/aluno-form', { a, responsaveis, vinculos, professores, erro: null, sem, aulasSemana, fixas });
});
r.post('/alunos/:id', async (req, res) => {
  const id = Number(req.params.id);
  const d = dadosAluno(req.body);
  const resp = (await db.get("SELECT id FROM users WHERE id = ? AND role = 'responsavel'", req.body.responsavel_id));
  if (!resp || !d.nome) { req.flash('erro', 'Preencha o nome e o responsável.'); return res.redirect('/adm/alunos/' + id); }
  (await db.run(`UPDATE alunos SET responsavel_id = @responsavel_id, nome_responsavel = @nome_responsavel, nome = @nome, escola = @escola,
    ano_serie = @ano_serie, endereco = @endereco, disciplinas = @disciplinas, neurodivergente = @neurodivergente WHERE id = @id`, { ...d, responsavel_id: resp.id, id }));
  req.flash('ok', 'Dados do aluno salvos.');
  res.redirect('/adm/alunos/' + id);
});
// ---------- Vínculos (professor x aluno x disciplina, com valores) ----------
r.post('/vinculos', async (req, res) => {
  const b = req.body;
  const prof = (await db.get('SELECT user_id FROM professores WHERE user_id = ?', b.professor_id));
  const aluno = (await db.get('SELECT id FROM alunos WHERE id = ?', b.aluno_id));
  if (!prof || !aluno || !txt(b.disciplina)) { req.flash('erro', 'Escolha professor, aluno e disciplina.'); return res.redirect(b.aluno_id ? '/adm/alunos/' + Number(b.aluno_id) : '/adm/alunos'); }
  try {
    (await db.run('INSERT INTO vinculos (professor_id, aluno_id, disciplina, valor_hora_responsavel, valor_hora_professor, relatorio_semanal) VALUES (?, ?, ?, ?, ?, ?)', prof.user_id, aluno.id, txt(b.disciplina), num(b.valor_hora_responsavel), num(b.valor_hora_professor), b.relatorio_semanal === '1' ? 1 : 0));
    req.flash('ok', 'Professor vinculado ao aluno.');
  } catch (e) { req.flash('erro', 'Esse vínculo (professor, aluno e disciplina) já existe.'); }
  res.redirect('/adm/alunos/' + aluno.id);
});
r.post('/vinculos/:id', async (req, res) => {
  const v = (await db.get('SELECT * FROM vinculos WHERE id = ?', req.params.id));
  if (!v) return res.redirect('/adm/alunos');
  (await db.run('UPDATE vinculos SET disciplina = ?, valor_hora_responsavel = ?, valor_hora_professor = ?, relatorio_semanal = ? WHERE id = ?', txt(req.body.disciplina) || v.disciplina, num(req.body.valor_hora_responsavel), num(req.body.valor_hora_professor), req.body.relatorio_semanal === '1' ? 1 : 0, v.id));
  req.flash('ok', 'Valores atualizados. Valem para os próximos relatórios.');
  res.redirect('/adm/alunos/' + v.aluno_id);
});

// ---------- Exclusões (somente o adm) ----------
r.post('/excluir/:tipo/:id', async (req, res) => {
  const { tipo } = req.params; const id = Number(req.params.id);
  const destinos = { professor: '/adm/professores', responsavel: '/adm/responsaveis', aluno: '/adm/alunos' };
  if (tipo === 'professor' || tipo === 'responsavel') {
    const u = (await db.get('SELECT * FROM users WHERE id = ? AND role = ?', id, tipo));
    if (u) (await db.run('DELETE FROM users WHERE id = ?', id));
  } else if (tipo === 'aluno') {
    const a = (await db.get('SELECT * FROM alunos WHERE id = ?', id));
    if (a) {
      (await db.run('DELETE FROM alunos WHERE id = ?', id));
      if (a.user_id) (await db.run('DELETE FROM users WHERE id = ?', a.user_id));
    }
  } else if (tipo === 'vinculo') {
    const v = (await db.get('SELECT * FROM vinculos WHERE id = ?', id));
    if (v) (await db.run('DELETE FROM vinculos WHERE id = ?', id));
    req.flash('ok', 'Vínculo removido.');
    return res.redirect(v ? '/adm/alunos/' + v.aluno_id : '/adm/alunos');
  } else if (tipo === 'aula') {
    // Excluir da agenda NÃO avisa o professor (pedido da coordenação)
    const a = await S.obterAula(id);
    if (a && a.fixa_id) {
      // Aula fixa: fica como cancelada (se fosse apagada, voltaria na próxima renovação)
      await db.run("UPDATE aulas SET status = 'cancelada', cancelado_por = ?, cancelado_em = datetime('now','-3 hours') WHERE id = ?", req.user.id, id);
      req.flash('ok', 'Esta é uma aula fixa: ela foi cancelada só neste dia. Para parar todas, use "Suspender" na aula fixa.');
    } else {
      (await db.run('DELETE FROM aulas WHERE id = ?', id));
      req.flash('ok', 'Aula excluída.');
    }
    return res.redirect(voltar(req.body.voltar, '/adm/agenda'));
  } else if (tipo === 'relatorio') {
    // Excluir aula dada: some o relatório, o valor do contracheque e do extrato, e a aula da agenda
    // (assim ela não volta para o professor como pendente). Sem aviso ao professor.
    const rel = await db.get('SELECT * FROM relatorios WHERE id = ?', id);
    if (rel && rel.tipo === 'aula') {
      await db.batch([
        ['DELETE FROM aulas WHERE rel_semanal_id = ? OR (id = ? AND ? IS NOT NULL)', id, rel.aula_id, rel.aula_id],
        ['DELETE FROM relatorios WHERE id = ?', id],
      ]);
    } else {
      (await db.run('DELETE FROM relatorios WHERE id = ?', id));
      if (rel && rel.tipo === 'falta' && rel.aula_id) await db.run("UPDATE aulas SET cobranca = 'pendente' WHERE id = ?", rel.aula_id);
    }
    req.flash('ok', 'Aula dada excluída (sem aviso ao professor).');
    return res.redirect(voltar(req.body.voltar, '/adm/relatorios'));
  } else if (tipo === 'lancamento') {
    (await db.run('DELETE FROM lancamentos WHERE id = ?', id));
    req.flash('ok', 'Lançamento excluído.');
    return res.redirect(voltar(req.body.voltar, '/adm/financeiro'));
  } else if (tipo === 'adiantamento') {
    (await db.run('DELETE FROM adiantamentos WHERE id = ?', id));
    req.flash('ok', 'Adiantamento excluído.');
    return res.redirect(voltar(req.body.voltar, '/adm/professores'));
  } else if (tipo === 'atestado') {
    (await db.run('DELETE FROM atestados WHERE id = ?', id));
    req.flash('ok', 'Atestado excluído.');
    return res.redirect('/adm/atestados');
  } else if (tipo === 'disponibilidade') {
    const d = (await db.get('SELECT * FROM disponibilidades WHERE id = ?', id));
    if (d) (await db.run('DELETE FROM disponibilidades WHERE id = ?', id));
    return res.redirect(d ? '/adm/professores/' + d.professor_id : '/adm/professores');
  }
  req.flash('ok', 'Excluído.');
  res.redirect(destinos[tipo] || '/adm');
});

// ---------- Agenda ----------
r.get('/agenda', async (req, res) => {
  const per = S.periodo(req.query);
  const professorId = Number(req.query.professor) || null;
  const aulas = await S.listarAulas({ inicio: per.inicio, fim: per.fim, professorId });
  const professores = (await db.all('SELECT user_id AS id, nome_completo FROM professores ORDER BY nome_completo'));
  // Aulas avulsas já concluídas não aparecem mais para escolher
  const vinculos = (await db.all(`SELECT v.id, v.disciplina, v.avulsa, a.nome AS aluno_nome, p.nome_completo AS professor_nome FROM vinculos v
    JOIN alunos a ON a.id = v.aluno_id JOIN professores p ON p.user_id = v.professor_id WHERE v.encerrado = 0 ORDER BY p.nome_completo, a.nome`));
  const alunos = await db.all('SELECT id, nome FROM alunos ORDER BY nome');
  const fixas = await S.listarFixas({ professorId });
  const grade = per.modo === 'dia' ? await S.gradeDoDia(per.inicio, aulas, professorId) : null;
  res.render('admin/agenda', { per, aulas, professores, professorId, vinculos, alunos, query: req.query, fixas, grade });
});
// Aula avulsa: cria (ou reaproveita) um vínculo só para esta aula
async function vinculoAvulso(b) {
  const prof = await db.get('SELECT user_id FROM professores WHERE user_id = ?', b.av_professor_id);
  const aluno = await db.get('SELECT id FROM alunos WHERE id = ?', b.av_aluno_id);
  const disc = txt(b.av_disciplina);
  if (!prof || !aluno || !disc) return { erro: 'Na aula avulsa, escolha o aluno, o professor e a disciplina.' };
  const existe = await db.get('SELECT * FROM vinculos WHERE professor_id = ? AND aluno_id = ? AND disciplina = ?', prof.user_id, aluno.id, disc);
  if (existe && !existe.avulsa) return { v: existe, aviso: 'Esse professor já é vinculado a esse aluno nessa disciplina: a aula foi marcada no vínculo normal.' };
  if (existe) {
    await db.run('UPDATE vinculos SET encerrado = 0, valor_hora_responsavel = ?, valor_hora_professor = ? WHERE id = ?', num(b.av_valor_responsavel), num(b.av_valor_professor), existe.id);
    return { v: { ...existe, encerrado: 0, valor_hora_responsavel: num(b.av_valor_responsavel), valor_hora_professor: num(b.av_valor_professor) }, novo: false };
  }
  const id = (await db.run('INSERT INTO vinculos (professor_id, aluno_id, disciplina, valor_hora_responsavel, valor_hora_professor, avulsa) VALUES (?, ?, ?, ?, ?, 1)',
    prof.user_id, aluno.id, disc, num(b.av_valor_responsavel), num(b.av_valor_professor))).lastInsertRowid;
  return { v: await db.get('SELECT * FROM vinculos WHERE id = ?', id), novo: true };
}
r.post('/aulas', async (req, res) => {
  const b = req.body;
  const volta = '/adm/agenda?ref=' + (/^\d{4}-\d{2}-\d{2}$/.test(b.data || '') ? b.data : '');
  const horaOk = /^\d{4}-\d{2}-\d{2}$/.test(b.data || '') && /^\d{2}:\d{2}$/.test(b.hora_inicio || '') && /^\d{2}:\d{2}$/.test(b.hora_fim || '') && b.hora_fim > b.hora_inicio;
  if (!horaOk) { req.flash('erro', 'Preencha a data e os horários (fim depois do início).'); return res.redirect(volta); }
  const avulsa = b.vinculo_id === 'avulsa';
  let v = null;
  if (!avulsa) v = await db.get('SELECT * FROM vinculos WHERE id = ? AND encerrado = 0', b.vinculo_id);
  else if (b.fixa === '1' || (parseInt(b.repetir, 10) || 1) > 1) { req.flash('erro', 'Aula avulsa é uma aula só: não pode ser fixa nem repetir.'); return res.redirect(volta); }
  if (!avulsa && !v) { req.flash('erro', 'Escolha o aluno/professor ou "Aula avulsa".'); return res.redirect(volta); }
  const status = b.status === 'confirmada' ? 'confirmada' : 'nao_confirmada';
  const fixa = b.fixa === '1';
  const semanas = fixa ? 8 : Math.min(Math.max(parseInt(b.repetir, 10) || 1, 1), 52);
  const datas = Array.from({ length: semanas }, (_, i) => U.addDays(b.data, 7 * i));
  // Confere choque de horário e disponibilidade ANTES de criar qualquer coisa
  const profId = avulsa ? Number(b.av_professor_id) : v.professor_id;
  const alunoId = avulsa ? Number(b.av_aluno_id) : v.aluno_id;
  if (avulsa && (!profId || !alunoId)) { req.flash('erro', 'Na aula avulsa, escolha o aluno, o professor e a disciplina.'); return res.redirect(volta); }
  const problema = await S.checarHorario({ professorId: profId, alunoId, datas, ini: b.hora_inicio, fim: b.hora_fim });
  if (problema) { req.flash('erro', problema + ' Nada foi agendado.'); return res.redirect(volta); }
  let avisoExtra = '';
  if (avulsa) {
    const r2 = await vinculoAvulso(b);
    if (r2.erro) { req.flash('erro', r2.erro); return res.redirect(volta); }
    v = r2.v; if (r2.aviso) avisoExtra = ' ' + r2.aviso;
  }
  const al = await db.get('SELECT nome FROM alunos WHERE id = ?', v.aluno_id);
  if (fixa) {
    const dow = U.parseDate(b.data).getUTCDay();
    if (await db.get('SELECT 1 AS x FROM fixas WHERE vinculo_id = ? AND dia_semana = ? AND hora_inicio = ? AND ativa = 1', v.id, dow, b.hora_inicio)) {
      req.flash('erro', 'Já existe uma aula fixa ativa igual a esta (mesmo aluno, professor, dia e horário).');
      return res.redirect(volta);
    }
    const fid = (await db.run('INSERT INTO fixas (vinculo_id, dia_semana, hora_inicio, hora_fim, inicio, confirmada, observacao) VALUES (?, ?, ?, ?, ?, ?, ?)',
      v.id, dow, b.hora_inicio, b.hora_fim, b.data, status === 'confirmada' ? 1 : 0, txt(b.observacao) || null)).lastInsertRowid;
    await S.gerarAulasFixas(true);
    await whatsProfessor(req, v.professor_id, 'Nova aula fixa',
      `${al.nome} (${v.disciplina}), toda ${U.diaSemana(b.data).toLowerCase()}, das ${U.fmtHora(b.hora_inicio)} às ${U.fmtHora(b.hora_fim)}, a partir de ${U.fmtData(b.data)}.`, { fixaId: fid });
    req.flash('ok', `Aula fixa criada: toda ${U.diaSemana(b.data).toLowerCase()}, das ${b.hora_inicio} às ${b.hora_fim}. Ela se renova sozinha até você suspender.`);
    return res.redirect(volta);
  }
  const ids = [];
  for (const d of datas) {
    ids.push((await db.run('INSERT INTO aulas (vinculo_id, data, hora_inicio, hora_fim, status, observacao) VALUES (?, ?, ?, ?, ?, ?)',
      v.id, d, b.hora_inicio, b.hora_fim, status, txt(b.observacao) || (v.avulsa ? 'Aula avulsa' : null))).lastInsertRowid);
  }
  const nova = { aluno_nome: al.nome, disciplina: v.disciplina, data: b.data, hora_inicio: b.hora_inicio, hora_fim: b.hora_fim };
  await whatsProfessor(req, v.professor_id, v.avulsa ? 'Nova aula avulsa' : semanas > 1 ? 'Novas aulas marcadas' : 'Nova aula marcada',
    semanas > 1 ? `${descAula(nova)}, repetindo por ${semanas} semanas.` : `${descAula(nova)}.`, { aulas: ids });
  req.flash('ok', (semanas > 1 ? `${semanas} aulas agendadas (toda ${U.diaSemana(b.data).toLowerCase()}).` : v.avulsa ? 'Aula avulsa agendada.' : 'Aula agendada.') + avisoExtra);
  res.redirect(volta);
});
const NAO_CONFIRMADA = 'Aula não confirmada, aguarde mais informações (entre em contato com a coordenação).';
r.post('/aulas/:id/status', async (req, res) => {
  const st = req.body.status;
  const antes = await S.obterAula(req.params.id);
  if (!antes) return res.redirect('/adm/agenda');
  if (st === 'cancelada_fora') {
    // Responsável avisou fora do prazo: fica pendente até a coordenação decidir (atestado ou cobrança)
    await db.run(`UPDATE aulas SET status = 'cancelada', fora_prazo = 1, cobranca = 'pendente', cancelado_por = ?, cancelado_em = datetime('now','-3 hours') WHERE id = ?`, req.user.id, antes.id);
    await whatsProfessor(req, antes.professor_id, 'Aula cancelada (fora do prazo)', `${descAula(antes)}.`);
    req.flash('ok', 'Aula cancelada fora do prazo. Decida a cobrança em Cancelamentos.');
    return res.redirect(voltar(req.body.voltar, '/adm/agenda'));
  }
  if (!U.STATUS[st]) return res.redirect('/adm/agenda');
  if (antes.status === 'cancelada' && st !== 'cancelada') {
    const problema = await S.checarHorario({ professorId: antes.professor_id, alunoId: antes.aluno_id, datas: [antes.data], ini: antes.hora_inicio, fim: antes.hora_fim, ignorarAulaId: antes.id, disponibilidade: false });
    if (problema) { req.flash('erro', problema); return res.redirect(voltar(req.body.voltar, '/adm/agenda')); }
  }
  (await db.run(`UPDATE aulas SET status = ?, fora_prazo = 0, cobranca = NULL, cancelado_por = CASE WHEN ? = 'cancelada' THEN ? ELSE NULL END,
    cancelado_em = CASE WHEN ? = 'cancelada' THEN datetime('now','-3 hours') ELSE NULL END WHERE id = ?`, st, st, req.user.id, st, antes.id));
  // Avisa o professor só quando cancela ou desconfirma (confirmar não gera aviso)
  if (st === 'cancelada') await whatsProfessor(req, antes.professor_id, 'Aula cancelada', `${descAula(antes)}.`);
  if (st === 'nao_confirmada' && antes.status === 'confirmada') await whatsProfessor(req, antes.professor_id, 'Aula não confirmada', `${descAula(antes)}. ${NAO_CONFIRMADA}`);
  req.flash('ok', 'Aula atualizada: ' + U.STATUS[st] + '.');
  res.redirect(voltar(req.body.voltar, '/adm/agenda'));
});
r.post('/aulas/:id', async (req, res) => {
  const b = req.body;
  const volta = voltar(b.voltar, '/adm/agenda');
  if (!(b.hora_fim > b.hora_inicio)) { req.flash('erro', 'O fim precisa ser depois do início.'); return res.redirect(volta); }
  const antes = await S.obterAula(req.params.id);
  if (!antes || !/^\d{4}-\d{2}-\d{2}$/.test(b.data || '')) return res.redirect(volta);
  const mudou = antes.data !== b.data || antes.hora_inicio !== b.hora_inicio || antes.hora_fim !== b.hora_fim;
  if (mudou && antes.status !== 'cancelada') {
    const problema = await S.checarHorario({ professorId: antes.professor_id, alunoId: antes.aluno_id, datas: [b.data], ini: b.hora_inicio, fim: b.hora_fim, ignorarAulaId: antes.id });
    if (problema) { req.flash('erro', problema + ' A aula não foi remarcada.'); return res.redirect(volta); }
  }
  // Guarda a data/horário original (vai sozinho para o relatório, sem o professor poder mudar)
  (await db.run(`UPDATE aulas SET data = ?, hora_inicio = ?, hora_fim = ?, observacao = ?,
    orig_data = CASE WHEN ? AND orig_data IS NULL THEN data ELSE orig_data END,
    orig_ini = CASE WHEN ? AND orig_ini IS NULL THEN hora_inicio ELSE orig_ini END,
    orig_fim = CASE WHEN ? AND orig_fim IS NULL THEN hora_fim ELSE orig_fim END WHERE id = ?`,
    b.data, b.hora_inicio, b.hora_fim, txt(b.observacao) || null, mudou ? 1 : 0, mudou ? 1 : 0, mudou ? 1 : 0, antes.id));
  if (mudou) {
    await whatsProfessor(req, antes.professor_id, 'Aula remarcada', `${antes.aluno_nome} (${antes.disciplina}). Era ${U.diaSemana(antes.data).toLowerCase()} ${U.fmtData(antes.data)}, das ${U.fmtHora(antes.hora_inicio)} às ${U.fmtHora(antes.hora_fim)}. Agora é ${U.diaSemana(b.data).toLowerCase()} ${U.fmtData(b.data)}, das ${U.fmtHora(b.hora_inicio)} às ${U.fmtHora(b.hora_fim)}.`);
  }
  req.flash('ok', 'Aula remarcada.');
  res.redirect(volta);
});

// ---------- Aulas fixas ----------
const FIXA_SUSPENSA = ['Atenção professor(a): aula fixa suspensa', 'Para dúvidas, entre em contato com a coordenação.'];
r.post('/fixas/:id/:acao', async (req, res) => {
  const id = Number(req.params.id);
  const volta = voltar(req.body.voltar, '/adm/agenda');
  const acoes = {
    confirmar: [() => S.confirmarFixas([id]), 'Aula fixa confirmada: as próximas aulas ficam confirmadas.'],
    suspender: [() => S.suspenderFixas([id], req.user.id), 'Aula fixa suspensa: as próximas aulas foram canceladas.'],
    reativar: [() => S.reativarFixas([id]), 'Aula fixa reativada: as próximas semanas voltaram para a agenda.'],
    encerrar: [async () => { await S.suspenderFixas([id], req.user.id); await db.run('DELETE FROM fixas WHERE id = ?', id); }, 'Aula fixa encerrada.'],
  };
  const a = acoes[req.params.acao];
  const f = a && (await S.listarFixas({})).find(x => x.id === id);
  if (f && req.params.acao === 'reativar') {
    const hoje = U.hoje();
    const prox = U.addDays(hoje, (f.dia_semana - U.parseDate(hoje).getUTCDay() + 7) % 7);
    const problema = await S.checarHorario({ professorId: f.professor_id, alunoId: f.aluno_id, datas: Array.from({ length: 8 }, (_, i) => U.addDays(prox, 7 * i)), ini: f.hora_inicio, fim: f.hora_fim });
    if (problema) { req.flash('erro', problema + ' A aula fixa não foi reativada.'); return res.redirect(volta); }
  }
  if (a) { await a[0](); req.flash('ok', a[1]); }
  if (f) {
    const quando = `${f.aluno_nome} (${f.disciplina}), toda ${U.DIAS[f.dia_semana].toLowerCase()}, das ${U.fmtHora(f.hora_inicio)} às ${U.fmtHora(f.hora_fim)}.`;
    if (req.params.acao === 'suspender' || req.params.acao === 'encerrar') await whatsProfessor(req, f.professor_id, FIXA_SUSPENSA[0], `${FIXA_SUSPENSA[1]} Aula: ${quando}`);
    if (req.params.acao === 'reativar') {
      await db.run('UPDATE fixas SET ciente_em = NULL, recusada_em = NULL, recusa_motivo = NULL WHERE id = ?', id);
      await whatsProfessor(req, f.professor_id, 'Aula fixa de volta na agenda', quando, { fixaId: id });
    }
  }
  res.redirect(volta);
});
r.post('/alunos/:id/fixas/:acao', async (req, res) => {
  const todas = await S.listarFixas({ alunoId: Number(req.params.id) });
  const ids = todas.map(f => f.id);
  const acao = req.params.acao;
  if (acao === 'suspender') { await S.suspenderFixas(ids, req.user.id); req.flash('ok', 'Todas as aulas fixas do aluno foram suspensas.'); }
  if (acao === 'reativar') { await S.reativarFixas(ids); req.flash('ok', 'Todas as aulas fixas do aluno foram reativadas.'); }
  if (acao === 'confirmar') { await S.confirmarFixas(ids); req.flash('ok', 'Todas as aulas fixas do aluno foram confirmadas.'); }
  if ((acao === 'suspender' || acao === 'reativar') && todas.length) {
    for (const pid of [...new Set(todas.map(f => f.professor_id))]) {
      const minhas = todas.filter(f => f.professor_id === pid);
      const lista = `${minhas[0].aluno_nome}: ${minhas.map(f => `${U.DIAS[f.dia_semana].toLowerCase()} ${U.fmtHora(f.hora_inicio)} às ${U.fmtHora(f.hora_fim)}`).join('; ')}.`;
      if (acao === 'suspender') await whatsProfessor(req, pid, FIXA_SUSPENSA[0], `${FIXA_SUSPENSA[1]} Aula: ${lista}`);
      else await whatsProfessor(req, pid, 'Aulas fixas de volta na agenda', lista);
    }
  }
  res.redirect('/adm/alunos/' + Number(req.params.id));
});

// ---------- Disponibilidades de todos os professores ----------
r.get('/disponibilidades', async (req, res) => {
  const sem = U.semanaDe(/^\d{4}-\d{2}-\d{2}$/.test(req.query.ref || '') ? req.query.ref : U.hoje());
  const professorId = Number(req.query.professor) || null;
  const dias = await S.livresDaSemana(sem.inicio, professorId);
  const professores = (await db.all('SELECT user_id AS id, nome_completo FROM professores ORDER BY nome_completo'));
  res.render('admin/disponibilidades', { dias, sem, professores, professorId });
});

// ---------- Relatórios e financeiro ----------
r.get('/relatorios', async (req, res) => {
  const cond = [], args = [];
  if (req.query.professor) { cond.push('v.professor_id = ?'); args.push(req.query.professor); }
  if (req.query.aluno) { cond.push('v.aluno_id = ?'); args.push(req.query.aluno); }
  if (req.query.mes && /^\d{4}-\d{2}$/.test(req.query.mes)) { cond.push("substr(r.data,1,7) = ?"); args.push(req.query.mes); }
  cond.push("r.situacao = 'enviado'");
  const where = 'WHERE ' + cond.join(' AND ');
  const lista = (await db.all(`SELECT r.*, v.professor_id, v.aluno_id, al.responsavel_id FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id
    JOIN alunos al ON al.id = v.aluno_id ${where} ORDER BY r.data DESC, r.hora_inicio DESC`, ...args));
  const professores = (await db.all('SELECT user_id AS id, nome_completo FROM professores ORDER BY nome_completo'));
  const alunos = (await db.all('SELECT id, nome FROM alunos ORDER BY nome'));
  res.render('admin/relatorios', { lista, professores, alunos, query: req.query });
});
r.get('/relatorios/:id/editar', async (req, res) => {
  const rel = (await db.get('SELECT r.*, v.professor_id FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE r.id = ?', req.params.id));
  if (!rel) return res.redirect('/adm/relatorios');
  if (rel.semanal) return res.render('relatorio-semanal', { rel, agenda: await S.aulasDoRelatorioSemanal(rel.id), itens: S.itensSemanal(rel), erro: null, aulaId: null, admin: true, professorNome: rel.professor_nome, acao: `/adm/relatorios/${rel.id}` });
  const vinculos = await S.vinculosDoProfessor(rel.professor_id);
  res.render('relatorio-form', { rel, vinculos, aulas: [], acao: `/adm/relatorios/${rel.id}`, admin: true, professorNome: rel.professor_nome, erro: null });
});
r.post('/relatorios/:id', async (req, res) => {
  const rel = (await db.get('SELECT r.*, v.professor_id FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE r.id = ?', req.params.id));
  if (!rel) return res.redirect('/adm/relatorios');
  if (rel.semanal) return salvarSemanalAdm(req, res, rel);
  const v = (await db.get('SELECT * FROM vinculos WHERE id = ? AND professor_id = ?', req.body.vinculo_id, rel.professor_id));
  if (!v || !(req.body.hora_fim > req.body.hora_inicio)) { req.flash('erro', 'Confira aluno e horários.'); return res.redirect(`/adm/relatorios/${rel.id}/editar`); }
  const b = req.body;
  const mudouHorario = b.hora_inicio !== rel.hora_inicio || b.hora_fim !== rel.hora_fim;
  const motivo = txt(b.motivo);
  if (mudouHorario && rel.situacao === 'enviado' && !motivo) {
    req.flash('erro', 'Você mudou o horário/CH. Escreva o que estava errado: o professor vai receber esse aviso.');
    return res.redirect(`/adm/relatorios/${rel.id}/editar`);
  }
  const dados = { ...b, aula_id: rel.aula_id };
  if (rel.tipo === 'falta') Object.assign(dados, { assunto: rel.assunto, desenvolvimento: '', desempenho: '' });
  await S.salvarRelatorio({ id: rel.id, vinculo: v, professorNome: txt(b.professor_nome) || rel.professor_nome, dados });
  if (rel.situacao === 'enviado' && (mudouHorario || motivo)) {
    const chNova = U.chMinutos(b.hora_inicio, b.hora_fim);
    const mudancas = mudouHorario
      ? `Horário: de ${rel.hora_inicio}–${rel.hora_fim} (CH ${U.fmtCH(rel.ch_minutos)}) para ${b.hora_inicio}–${b.hora_fim} (CH ${U.fmtCH(chNova)}).`
      : 'O texto do relatório foi ajustado.';
    await db.run('INSERT INTO avisos (user_id, titulo, texto) VALUES (?, ?, ?)', rel.professor_id,
      `A coordenação corrigiu o relatório de ${rel.aluno_nome} (${U.fmtData(rel.data)})`,
      `O que estava errado: ${motivo || 'não informado'}\nO que foi alterado: ${mudancas}`);
  }
  req.flash('ok', mudouHorario && rel.situacao === 'enviado' ? 'Relatório corrigido. O professor recebeu um aviso.' : 'Relatório atualizado.');
  res.redirect('/adm/relatorios');
});
// Correção de relatório semanal pela coordenação (aulas/CH, textos)
async function salvarSemanalAdm(req, res, rel) {
  const b = req.body;
  const lidos = S.lerItens(b);
  if (lidos.erro) { req.flash('erro', lidos.erro); return res.redirect(`/adm/relatorios/${rel.id}/editar`); }
  const chNova = lidos.itens.reduce((s, x) => s + U.chMinutos(x.ini, x.fim), 0);
  const mudou = chNova !== rel.ch_minutos || JSON.stringify(lidos.itens) !== rel.aulas_json;
  const motivo = txt(b.motivo);
  if (mudou && rel.situacao === 'enviado' && !motivo) {
    req.flash('erro', 'Você mudou as aulas/CH. Escreva o que estava errado: o professor vai receber esse aviso.');
    return res.redirect(`/adm/relatorios/${rel.id}/editar`);
  }
  const v = await db.get('SELECT * FROM vinculos WHERE id = ?', rel.vinculo_id);
  await S.salvarRelatorioSemanal({ id: rel.id, vinculo: v, professorNome: txt(b.professor_nome) || rel.professor_nome, itens: lidos.itens,
    dados: { ...b, disciplina: rel.disciplina, reposicao: b.reposicao !== undefined ? txt(b.reposicao) || null : rel.reposicao } });
  if (rel.situacao === 'enviado' && (mudou || motivo)) {
    await db.run('INSERT INTO avisos (user_id, titulo, texto) VALUES (?, ?, ?)', rel.professor_id,
      `A coordenação corrigiu o relatório semanal de ${rel.aluno_nome} (${U.fmtData(rel.data)})`,
      `O que estava errado: ${motivo || 'não informado'}\nO que foi alterado: ${mudou ? `aulas da semana (CH de ${U.fmtCH(rel.ch_minutos)} para ${U.fmtCH(chNova)}): ${U.textoItens(lidos.itens).join('; ')}.` : 'o texto do relatório foi ajustado.'}`);
  }
  req.flash('ok', mudou && rel.situacao === 'enviado' ? 'Relatório corrigido. O professor recebeu um aviso.' : 'Relatório atualizado.');
  res.redirect(rel.situacao === 'aguardando' ? '/adm/reposicoes' : '/adm/relatorios');
}

// ---------- Adicional de tempo (reposição) informado no relatório: a coordenação aprova a CH ou devolve ----------
r.get('/reposicoes', async (req, res) => {
  const lista = await db.all(`SELECT r.*, v.professor_id FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id
    WHERE r.reposicao_situacao IS NOT NULL ORDER BY r.situacao = 'aguardando' DESC, r.enviado_em DESC LIMIT 200`);
  const pendentes = lista.filter(x => x.situacao === 'aguardando').slice(0, 20);
  for (const x of pendentes) {
    if (x.semanal) x.agenda = await S.aulasDoRelatorioSemanal(x.id);
    else {
      const a = x.aula_id ? await S.obterAula(x.aula_id) : null;
      x.agenda = a ? [a] : [];
      x.aulas_json = JSON.stringify([{ data: x.data, ini: x.hora_inicio, fim: x.hora_fim }]);
    }
  }
  res.render('admin/reposicoes', { pendentes, historico: lista.filter(x => x.situacao !== 'aguardando') });
});
r.post('/reposicoes/:id', async (req, res) => {
  const rel = await db.get("SELECT r.*, v.professor_id FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE r.id = ? AND r.situacao = 'aguardando'", req.params.id);
  if (!rel) return res.redirect('/adm/reposicoes');
  const aprovar = req.body.decisao === 'aprovar';
  const resposta = txt(req.body.resposta);
  if (!aprovar && !resposta) { req.flash('erro', 'Para devolver, escreva o que o professor precisa corrigir.'); return res.redirect('/adm/reposicoes'); }
  if (aprovar) {
    await db.run("UPDATE relatorios SET situacao = 'enviado', reposicao_situacao = 'aprovada', reposicao_resposta = ? WHERE id = ?", resposta || null, rel.id);
    await S.relatorioValendo(rel);
  } else {
    await db.run("UPDATE relatorios SET situacao = 'rascunho', reposicao_situacao = 'negada', reposicao_resposta = ? WHERE id = ?", resposta, rel.id);
  }
  await db.run('INSERT INTO avisos (user_id, titulo, texto) VALUES (?, ?, ?)', rel.professor_id,
    aprovar ? `A coordenação aprovou o adicional de tempo no relatório de ${rel.aluno_nome} (${U.fmtData(rel.data)})` : `A coordenação não aprovou o adicional de tempo no relatório de ${rel.aluno_nome} (${U.fmtData(rel.data)})`,
    (aprovar ? `O relatório foi aceito com CH de ${U.fmtCH(rel.ch_minutos)}.` : 'Abra Relatórios, corrija e envie de novo.') + (resposta ? `\nResposta da coordenação: ${resposta}` : ''));
  req.flash('ok', aprovar ? 'Adicional de tempo aprovado. O relatório passou a valer e o professor foi avisado.' : 'Relatório devolvido ao professor para correção.');
  res.redirect('/adm/reposicoes');
});

const formaValida = f => (U.FORMAS[f] ? f : 'pix');
const dataValida = d => (/^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d : U.hoje());
// Tirar ou colocar de volta um relatório no contracheque do professor e/ou no extrato dos pais (sem aviso)
r.post('/relatorios/:id/incluir', async (req, res) => {
  const campo = req.body.onde === 'contracheque' ? 'fora_contracheque' : 'fora_extrato';
  const fora = req.body.valor === 'fora' ? 1 : 0;
  await db.run(`UPDATE relatorios SET ${campo} = ? WHERE id = ?`, fora, req.params.id);
  req.flash('ok', `${fora ? 'Retirado do' : 'Colocado de volta no'} ${campo === 'fora_contracheque' ? 'contracheque do professor' : 'extrato dos pais'}.`);
  res.redirect(voltar(req.body.voltar, '/adm/relatorios'));
});
r.post('/relatorios/:id/pago', async (req, res) => {
  const pago = req.body.valor === '1';
  const quando = pago ? dataValida(req.body.data) : null;
  if (req.body.quem === 'professor') {
    await db.run('UPDATE relatorios SET pago_professor = ?, pago_professor_em = ? WHERE id = ?', pago ? 1 : 0, quando, req.params.id);
  } else {
    await db.run('UPDATE relatorios SET pago_responsavel = ?, pago_responsavel_em = ?, forma_pagamento = ? WHERE id = ?', pago ? 1 : 0, quando, pago ? formaValida(req.body.forma) : null, req.params.id);
  }
  req.flash('ok', pago ? 'Pagamento registrado.' : 'Marcado como em aberto.');
  res.redirect(voltar(req.body.voltar, '/adm/financeiro'));
});

r.get('/financeiro', async (req, res) => {
  const mes = U.mesValido(req.query.mes);
  const primeiro = U.somarMes(mes, -11);
  // Entradas: pagamentos dos responsáveis (pelo mês em que foram pagos) + outras entradas
  const entradasAulas = await db.all(`SELECT substr(COALESCE(pago_responsavel_em, data),1,7) AS m, COALESCE(forma_pagamento,'outro') AS forma, SUM(valor_responsavel) AS v
    FROM relatorios WHERE situacao = 'enviado' AND pago_responsavel = 1 AND substr(COALESCE(pago_responsavel_em, data),1,7) BETWEEN ? AND ? GROUP BY 1, 2`, primeiro, mes);
  // Saídas: repasses aos professores (pelo mês do pagamento) + outras despesas
  const saidasAulas = await db.all(`SELECT substr(COALESCE(pago_professor_em, data),1,7) AS m, SUM(valor_professor) AS v
    FROM relatorios WHERE situacao = 'enviado' AND pago_professor = 1 AND substr(COALESCE(pago_professor_em, data),1,7) BETWEEN ? AND ? GROUP BY 1`, primeiro, mes);
  const outros = await db.all(`SELECT substr(data,1,7) AS m, tipo, COALESCE(forma,'outro') AS forma, SUM(valor) AS v FROM lancamentos
    WHERE substr(data,1,7) BETWEEN ? AND ? GROUP BY 1, 2, 3
    UNION ALL SELECT substr(data,1,7), 'entrada', COALESCE(forma,'outro'), SUM(valor) FROM pagamentos_resp
    WHERE substr(data,1,7) BETWEEN ? AND ? GROUP BY 1, 3`, primeiro, mes, primeiro, mes);
  const meses = [];
  for (let i = 0; i < 12; i++) {
    const m = U.somarMes(primeiro, i);
    const porForma = Object.fromEntries(Object.keys(U.FORMAS).map(k => [k, 0]));
    for (const x of entradasAulas.filter(x => x.m === m)) porForma[U.FORMAS[x.forma] ? x.forma : 'outro'] += x.v;
    for (const x of outros.filter(x => x.m === m && x.tipo === 'entrada')) porForma[U.FORMAS[x.forma] ? x.forma : 'outro'] += x.v;
    const repasses = saidasAulas.filter(x => x.m === m).reduce((s, x) => s + x.v, 0);
    const despesas = outros.filter(x => x.m === m && x.tipo === 'saida').reduce((s, x) => s + x.v, 0);
    const entradas = Object.values(porForma).reduce((s, v) => s + v, 0);
    meses.push({ m, porForma, entradas, repasses, despesas, saidas: repasses + despesas, saldo: entradas - repasses - despesas });
  }
  meses.forEach((x, i) => { const ant = meses[i - 1]; x.crescimento = ant && ant.entradas > 0 ? (x.entradas - ant.entradas) / ant.entradas : null; });
  const atual = meses[meses.length - 1];
  const pendente = await db.get(`SELECT COALESCE(SUM(CASE WHEN pago_professor = 0 AND fora_contracheque = 0 THEN valor_professor END),0) AS pagar FROM relatorios WHERE situacao = 'enviado'`);
  pendente.receber = await S.totalAReceber();
  const lancamentos = await db.all('SELECT * FROM lancamentos WHERE substr(data,1,7) = ? ORDER BY data, id', mes);
  const responsaveis = (await db.all(`SELECT u.id, u.nome, u.telefone, ${S.SQL_DEVENDO} AS devendo,
      COALESCE((SELECT SUM(r.valor_responsavel) FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN alunos a ON a.id = v.aluno_id
        WHERE a.responsavel_id = u.id AND r.situacao = 'enviado' AND r.fora_extrato = 0 AND r.pago_responsavel = 1), 0)
      + COALESCE((SELECT SUM(p.valor) FROM pagamentos_resp p WHERE p.responsavel_id = u.id), 0) AS pago
    FROM users u WHERE u.role = 'responsavel' AND EXISTS (SELECT 1 FROM alunos a JOIN vinculos v ON v.aluno_id = a.id JOIN relatorios r ON r.vinculo_id = v.id
      WHERE a.responsavel_id = u.id AND r.situacao = 'enviado' AND r.fora_extrato = 0)
    ORDER BY devendo DESC, u.nome`));
  const professores = (await db.all(`SELECT p.user_id AS id, p.nome_completo,
      COALESCE(SUM(CASE WHEN r.pago_professor = 0 THEN r.valor_professor END),0) AS a_repassar,
      COALESCE(SUM(CASE WHEN r.pago_professor = 1 THEN r.valor_professor END),0) AS repassado,
      COALESCE(SUM(r.ch_minutos),0) AS ch
    FROM professores p JOIN vinculos v ON v.professor_id = p.user_id JOIN relatorios r ON r.vinculo_id = v.id AND r.situacao = 'enviado' AND r.fora_contracheque = 0
    GROUP BY p.user_id ORDER BY a_repassar DESC, p.nome_completo`));
  res.render('admin/financeiro', { mes, meses, atual, pendente, lancamentos, responsaveis, professores });
});
r.post('/lancamentos', async (req, res) => {
  const b = req.body;
  const valor = num(b.valor);
  const mes = /^\d{4}-\d{2}-\d{2}$/.test(b.data || '') ? b.data.slice(0, 7) : U.hoje().slice(0, 7);
  if (!['entrada', 'saida'].includes(b.tipo) || !txt(b.descricao) || !(valor > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(b.data || '')) {
    req.flash('erro', 'Preencha tipo, data, descrição e um valor maior que zero.');
  } else {
    await db.run('INSERT INTO lancamentos (tipo, data, descricao, valor, forma) VALUES (?, ?, ?, ?, ?)', b.tipo, b.data, txt(b.descricao), valor, b.tipo === 'entrada' ? formaValida(b.forma) : null);
    req.flash('ok', 'Lançamento registrado.');
  }
  res.redirect('/adm/financeiro?mes=' + mes);
});
r.post('/financeiro/quitar', async (req, res) => {
  const id = Number(req.body.id);
  const quando = dataValida(req.body.data);
  if (req.body.quem === 'professor') {
    (await db.run("UPDATE relatorios SET pago_professor = 1, pago_professor_em = ? WHERE pago_professor = 0 AND situacao = 'enviado' AND fora_contracheque = 0 AND vinculo_id IN (SELECT id FROM vinculos WHERE professor_id = ?)", quando, id));
  } else {
    // Quitar tudo: registra um pagamento para cada mês que ainda tem valor em aberto
    const devidos = await db.all(`SELECT substr(r.data,1,7) AS mes, SUM(r.valor_responsavel) AS v FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN alunos a ON a.id = v.aluno_id
      WHERE a.responsavel_id = ? AND r.situacao = 'enviado' AND r.fora_extrato = 0 AND r.pago_responsavel = 0 GROUP BY 1`, id);
    const pagos = await db.all('SELECT mes, SUM(valor) AS v FROM pagamentos_resp WHERE responsavel_id = ? GROUP BY 1', id);
    const itens = [];
    for (const d of devidos) {
      const falta = Math.round((d.v - ((pagos.find(p => p.mes === d.mes) || {}).v || 0)) * 100) / 100;
      if (falta > 0) itens.push(['INSERT INTO pagamentos_resp (responsavel_id, mes, data, valor, forma, obs) VALUES (?, ?, ?, ?, ?, ?)', id, d.mes, quando, falta, formaValida(req.body.forma), 'Quitação total']);
    }
    if (itens.length) await db.batch(itens);
  }
  req.flash('ok', 'Pagamentos marcados como quitados.');
  res.redirect(voltar(req.body.voltar, '/adm/financeiro'));
});

// ---------- Cancelamentos fora do prazo ----------
r.get('/cancelamentos', async (req, res) => {
  const pendentes = await S.listarAulas({ cobranca: 'pendente' });
  const ids = pendentes.map(a => a.id);
  const atestados = ids.length ? await db.all(`SELECT * FROM atestados WHERE aula_id IN (${ids.map(() => '?').join(',')})`, ...ids) : [];
  const resolvidos = (await S.listarAulas({ inicio: U.addDays(U.hoje(), -60), cobranca: 'resolvida' })).reverse();
  res.render('admin/cancelamentos', { pendentes, atestados, resolvidos });
});
r.post('/cancelamentos/:id/cobrar', async (req, res) => {
  const ok = await S.cobrarFalta(req.params.id);
  req.flash(ok ? 'ok' : 'erro', ok ? 'Aula lançada como cobrada (aula dada) para o responsável e para o professor.' : 'Não foi possível cobrar essa aula.');
  res.redirect('/adm/cancelamentos');
});
r.post('/cancelamentos/:id/abonar', async (req, res) => {
  const a = await S.obterAula(req.params.id);
  if (!a || a.cobranca !== 'pendente') return res.redirect('/adm/cancelamentos');
  const b = req.body;
  let msg = 'Atestado aceito: a aula não será cobrada.';
  if (/^\d{4}-\d{2}-\d{2}$/.test(b.data || '') && /^\d{2}:\d{2}$/.test(b.hora_inicio || '') && /^\d{2}:\d{2}$/.test(b.hora_fim || '') && b.hora_fim > b.hora_inicio) {
    const problema = await S.checarHorario({ professorId: a.professor_id, alunoId: a.aluno_id, datas: [b.data], ini: b.hora_inicio, fim: b.hora_fim });
    if (problema) { req.flash('erro', problema + ' Nada foi alterado.'); return res.redirect('/adm/cancelamentos'); }
    const nid = (await db.run("INSERT INTO aulas (vinculo_id, data, hora_inicio, hora_fim, status, observacao, remarcada_de) VALUES (?, ?, ?, ?, 'confirmada', ?, ?)",
      a.vinculo_id, b.data, b.hora_inicio, b.hora_fim, `Reposição da aula de ${U.fmtData(a.data)} (atestado)`, a.id)).lastInsertRowid;
    msg += ` Reposição marcada para ${U.fmtData(b.data)} às ${b.hora_inicio}.`;
    await whatsProfessor(req, a.professor_id, 'Nova aula (reposição)', `${descAula({ ...a, data: b.data, hora_inicio: b.hora_inicio, hora_fim: b.hora_fim })} (reposição da aula de ${U.fmtData(a.data)}).`, { aulas: [nid] });
  }
  await db.run("UPDATE aulas SET cobranca = 'abonada' WHERE id = ?", a.id);
  req.flash('ok', msg);
  res.redirect('/adm/cancelamentos');
});

// ---------- Relatórios fora do prazo ----------
// Lista as aulas sem relatório depois do prazo. A coordenação pode marcar a aula como realizada
// (sem aviso ao professor): o valor vai para o extrato dos pais; o professor recebe quando entregar.
r.get('/atrasos', async (req, res) => {
  const aulas = await S.aulasAtrasadas();
  const porProfessor = await db.all(`SELECT p.user_id AS id, p.nome_completo, COUNT(*) AS n, MAX(r.enviado_em) AS ultimo
    FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN professores p ON p.user_id = v.professor_id
    WHERE r.atrasado = 1 GROUP BY p.user_id ORDER BY n DESC, p.nome_completo`);
  res.render('admin/atrasos', { aulas, porProfessor });
});
r.post('/atrasos/:aulaId/realizada', async (req, res) => {
  const ok = await S.cobrarAtraso(req.params.aulaId);
  req.flash(ok ? 'ok' : 'erro', ok ? 'Aula marcada como realizada. O valor já está no extrato dos pais. O professor recebe quando entregar o relatório.' : 'Esta aula não pode ser marcada (talvez já esteja marcada).');
  res.redirect('/adm/atrasos');
});

// ---------- Extrato do responsável e contracheque do professor ----------
r.get('/extrato/:id', async (req, res) => {
  const resp = await db.get("SELECT * FROM users WHERE id = ? AND role = 'responsavel'", req.params.id);
  if (!resp) return res.redirect('/adm/responsaveis');
  const mes = U.mesValido(req.query.mes);
  const ex = await S.extratoResponsavel(resp.id, mes);
  const tel = String(resp.telefone || '').replace(/\D/g, '');
  const linkWhats = tel ? `https://wa.me/${tel.length <= 11 ? '55' + tel : tel}?text=${encodeURIComponent(`Olá, ${resp.nome}! Segue o extrato de aulas de ${U.fmtMes(mes)} da Lispector Belém.\nTotal: ${U.fmtMoeda(ex.cobrado)}\nPago: ${U.fmtMoeda(ex.pago)}\nEm aberto: ${U.fmtMoeda(ex.aberto)}`)}` : null;
  const removidos = await db.all(`SELECT r.* FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN alunos a ON a.id = v.aluno_id
    WHERE a.responsavel_id = ? AND r.situacao = 'enviado' AND r.fora_extrato = 1 AND substr(r.data,1,7) = ? ORDER BY r.data`, resp.id, mes);
  const ajustes = await db.all('SELECT * FROM extrato_ajustes WHERE responsavel_id = ? AND mes = ? ORDER BY id DESC', resp.id, mes);
  res.render('extrato', { mes, ex, resp, base: `/adm/extrato/${resp.id}?`, admin: true, linkWhats, removidos, ajustes });
});
// Correções no extrato dos pais: cada mudança pede o motivo e fica registrada (sem aviso a ninguém)
async function relDoResponsavel(respId, relId) {
  return db.get(`SELECT r.*, v.valor_hora_responsavel AS valor_hora_atual FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN alunos a ON a.id = v.aluno_id
    WHERE r.id = ? AND a.responsavel_id = ? AND r.situacao = 'enviado'`, relId, respId);
}
const descLinha = r => `${U.fmtData(r.data)} ${r.hora_inicio}–${r.hora_fim} · ${r.aluno_nome} (${r.disciplina})`;
r.post('/extrato/:id/linha/:relId', async (req, res) => {
  const respId = Number(req.params.id), b = req.body;
  const rel = await relDoResponsavel(respId, req.params.relId);
  const volta = `/adm/extrato/${respId}?mes=${rel ? rel.data.slice(0, 7) : U.mesValido(b.mes)}`;
  const motivo = txt(b.motivo);
  if (!rel) return res.redirect(volta);
  if (!motivo) { req.flash('erro', 'Escreva o motivo da correção.'); return res.redirect(volta); }
  const ajuste = d => db.run('INSERT INTO extrato_ajustes (responsavel_id, mes, descricao, motivo) VALUES (?, ?, ?, ?)', respId, rel.data.slice(0, 7), d, motivo);
  if (b.acao === 'excluir') {
    await db.run('UPDATE relatorios SET fora_extrato = 1 WHERE id = ?', rel.id);
    await ajuste(`Excluído do extrato: ${descLinha(rel)} (${U.fmtMoeda(rel.valor_responsavel)})`);
    req.flash('ok', 'Item excluído do extrato. O motivo ficou registrado.');
  } else if (b.acao === 'voltar') {
    await db.run('UPDATE relatorios SET fora_extrato = 0 WHERE id = ?', rel.id);
    await ajuste(`Colocado de volta no extrato: ${descLinha(rel)}`);
    req.flash('ok', 'Item colocado de volta no extrato.');
  } else {
    const novo = b.acao === 'recalcular' ? U.valorPorCH(rel.valor_hora_atual, rel.ch_minutos) : num(b.valor);
    if (!(novo >= 0)) { req.flash('erro', 'Informe um valor válido (pode ser 0).'); return res.redirect(volta); }
    await db.run('UPDATE relatorios SET valor_responsavel = ?, valor_hora_responsavel = ? WHERE id = ?', novo,
      rel.ch_minutos ? Math.round(novo / (rel.ch_minutos / 60) * 100) / 100 : rel.valor_hora_responsavel, rel.id);
    await ajuste(`Valor alterado: ${descLinha(rel)}, de ${U.fmtMoeda(rel.valor_responsavel)} para ${U.fmtMoeda(novo)}`);
    req.flash('ok', `Valor alterado para ${U.fmtMoeda(novo)}.`);
  }
  res.redirect(volta);
});
// Pagamento do responsável: pode ser parte do valor (ex.: metade) ou tudo
r.post('/extrato/:id/pagamento', async (req, res) => {
  const resp = await db.get("SELECT id FROM users WHERE id = ? AND role = 'responsavel'", req.params.id);
  if (!resp) return res.redirect('/adm/responsaveis');
  const b = req.body, mes = U.mesValido(b.mes);
  const valor = num(b.valor);
  if (!(valor > 0)) { req.flash('erro', 'Informe o valor que o responsável pagou.'); return res.redirect(`/adm/extrato/${resp.id}?mes=${mes}`); }
  await db.run('INSERT INTO pagamentos_resp (responsavel_id, mes, data, valor, forma, obs) VALUES (?, ?, ?, ?, ?, ?)', resp.id, mes, dataValida(b.data), valor, formaValida(b.forma), txt(b.obs) || null);
  const ex = await S.extratoResponsavel(resp.id, mes);
  req.flash('ok', `Pagamento de ${U.fmtMoeda(valor)} registrado. ${ex.aberto > 0 ? 'Ainda falta ' + U.fmtMoeda(ex.aberto) + '.' : ex.credito > 0 ? 'Sobrou um crédito de ' + U.fmtMoeda(ex.credito) + '.' : 'O mês está quitado.'}`);
  res.redirect(`/adm/extrato/${resp.id}?mes=${mes}`);
});
r.post('/extrato/:id/pagamento/:pid/excluir', async (req, res) => {
  const p = await db.get('SELECT * FROM pagamentos_resp WHERE id = ? AND responsavel_id = ?', req.params.pid, req.params.id);
  if (!p) return res.redirect('/adm/responsaveis');
  const motivo = txt(req.body.motivo);
  if (!motivo) { req.flash('erro', 'Escreva o motivo para excluir o pagamento.'); return res.redirect(`/adm/extrato/${p.responsavel_id}?mes=${p.mes}`); }
  await db.batch([
    ['DELETE FROM pagamentos_resp WHERE id = ?', p.id],
    ['INSERT INTO extrato_ajustes (responsavel_id, mes, descricao, motivo) VALUES (?, ?, ?, ?)', p.responsavel_id, p.mes, `Pagamento excluído: ${U.fmtData(p.data)}, ${U.fmtMoeda(p.valor)}`, motivo],
  ]);
  req.flash('ok', 'Pagamento excluído. O motivo ficou registrado.');
  res.redirect(`/adm/extrato/${p.responsavel_id}?mes=${p.mes}`);
});
r.get('/contracheque/:id', async (req, res) => {
  const prof = await db.get('SELECT 1 AS x FROM professores WHERE user_id = ?', req.params.id);
  if (!prof) return res.redirect('/adm/professores');
  const mes = U.mesValido(req.query.mes);
  res.render('contracheque', { mes, liberado: true, cc: await S.contracheque(Number(req.params.id), mes), base: `/adm/contracheque/${req.params.id}?`, cnpj: await getConfig('pagamento_cnpj'), empresa: await getConfig('pagamento_favorecido') });
});

r.post('/adiantamentos', async (req, res) => {
  const b = req.body;
  const prof = await db.get('SELECT user_id FROM professores WHERE user_id = ?', b.professor_id);
  const valor = num(b.valor);
  if (!prof || !(valor > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(b.data || '')) { req.flash('erro', 'Informe a data e um valor maior que zero.'); return res.redirect(prof ? `/adm/contracheque/${prof.user_id}` : '/adm/professores'); }
  await db.run('INSERT INTO adiantamentos (professor_id, data, valor, descricao) VALUES (?, ?, ?, ?)', prof.user_id, b.data, valor, txt(b.descricao) || null);
  req.flash('ok', `Adiantamento de ${U.fmtMoeda(valor)} lançado. Ele é descontado no contracheque de ${U.fmtMes(b.data.slice(0, 7))}.`);
  res.redirect(`/adm/contracheque/${prof.user_id}?mes=${b.data.slice(0, 7)}`);
});

// ---------- Atestados ----------
r.get('/atestados', async (req, res) => {
  const lista = (await db.all(`SELECT at.*, u.nome AS enviado_por, u.role, al.nome AS aluno_nome FROM atestados at
    JOIN users u ON u.id = at.user_id LEFT JOIN alunos al ON al.id = at.aluno_id ORDER BY at.criado_em DESC`));
  res.render('admin/atestados', { lista });
});

// ---------- Configurações ----------
r.get('/config', async (req, res) => {
  res.render('admin/config', {
    cfg: { whatsapp_numero: await getConfig('whatsapp_numero'), whatsapp_mensagem: await getConfig('whatsapp_mensagem'), texto_solicitacoes: await getConfig('texto_solicitacoes'), pagamento_cnpj: await getConfig('pagamento_cnpj'), pagamento_favorecido: await getConfig('pagamento_favorecido'), pagamento_texto: await getConfig('pagamento_texto') },
  });
});
r.post('/config', async (req, res) => {
  await setConfig('whatsapp_numero', txt(req.body.whatsapp_numero).replace(/\D/g, ''));
  await setConfig('whatsapp_mensagem', txt(req.body.whatsapp_mensagem));
  await setConfig('texto_solicitacoes', txt(req.body.texto_solicitacoes));
  await setConfig('pagamento_cnpj', txt(req.body.pagamento_cnpj));
  await setConfig('pagamento_favorecido', txt(req.body.pagamento_favorecido));
  await setConfig('pagamento_texto', txt(req.body.pagamento_texto));
  req.flash('ok', 'Configurações salvas.');
  res.redirect('/adm/config');
});

module.exports = r;
