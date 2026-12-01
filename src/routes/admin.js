// Portal do administrativo: acesso total
const express = require('express');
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
r.get('/', async (req, res) => {
  const sem = U.semanaDe(U.hoje());
  const aulas = await S.listarAulas({ inicio: sem.inicio, fim: sem.fim, incluirCanceladas: false });
  const c = async q => (await db.get(q)).n;
  const t = {
      professores: await c("SELECT COUNT(*) n FROM users WHERE role = 'professor'"),
      responsaveis: await c("SELECT COUNT(*) n FROM users WHERE role = 'responsavel'"),
      alunos: await c('SELECT COUNT(*) n FROM alunos'),
      naoConfirmadas: await c(`SELECT COUNT(*) n FROM aulas WHERE status = 'nao_confirmada' AND data >= '${U.hoje()}'`),
      aReceber: await c('SELECT COALESCE(SUM(valor_responsavel),0) n FROM relatorios WHERE pago_responsavel = 0'),
      aRepassar: await c('SELECT COALESCE(SUM(valor_professor),0) n FROM relatorios WHERE pago_professor = 0'),
      atestados: await c("SELECT COUNT(*) n FROM atestados WHERE date(criado_em) >= date('now','-3 hours','-7 day')"),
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
    (SELECT COALESCE(SUM(rel.valor_responsavel),0) FROM relatorios rel JOIN vinculos v ON v.id = rel.vinculo_id JOIN alunos a ON a.id = v.aluno_id
     WHERE a.responsavel_id = u.id AND rel.pago_responsavel = 0) AS devendo
    FROM users u WHERE role = 'responsavel' ORDER BY nome`));
  res.render('admin/responsaveis', { lista });
});
r.get('/responsaveis/novo', (req, res) => res.render('admin/responsavel-form', { u: {}, erro: null }));
r.post('/responsaveis/novo', async (req, res) => {
  const b = req.body;
  const erro = !txt(b.nome) ? 'Informe o nome.' : (!b.senha ? 'Informe uma senha inicial.' : await erroUsuario(b.username, b.senha));
  if (erro) return res.render('admin/responsavel-form', { u: b, erro });
  const id = await criarUsuario({ ...b, role: 'responsavel' });
  req.flash('ok', 'Responsável cadastrado. Ele já pode entrar e preencher o cadastro do aluno.');
  res.redirect('/adm/responsaveis/' + id);
});
r.get('/responsaveis/:id', async (req, res) => {
  const u = (await db.get("SELECT * FROM users WHERE id = ? AND role = 'responsavel'", req.params.id));
  if (!u) return res.redirect('/adm/responsaveis');
  const alunos = (await db.all('SELECT * FROM alunos WHERE responsavel_id = ? ORDER BY nome', u.id));
  res.render('admin/responsavel-form', { u, erro: null, alunos });
});
r.post('/responsaveis/:id', async (req, res) => {
  const id = Number(req.params.id), b = req.body;
  const erro = !txt(b.nome) ? 'Informe o nome.' : await erroUsuario(b.username, b.senha, id);
  if (erro) return res.render('admin/responsavel-form', { u: { ...b, id }, erro, alunos: [] });
  (await db.run('UPDATE users SET username = ?, nome = ?, telefone = ?, email = ? WHERE id = ?', txt(b.username), txt(b.nome), txt(b.telefone) || null, txt(b.email) || null, id));
  if (b.senha) (await db.run('UPDATE users SET password_hash = ?, trocar_senha = 1 WHERE id = ?', await gerarHash(b.senha), id));
  req.flash('ok', 'Responsável salvo.');
  res.redirect('/adm/responsaveis/' + id);
});

// ---------- Alunos ----------
r.get('/alunos', async (req, res) => {
  const lista = (await db.all(`SELECT a.*, u.nome AS resp_nome, ua.username AS login_aluno FROM alunos a
    JOIN users u ON u.id = a.responsavel_id LEFT JOIN users ua ON ua.id = a.user_id ORDER BY a.nome`));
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
  const a = (await db.get('SELECT a.*, ua.username AS login_aluno FROM alunos a LEFT JOIN users ua ON ua.id = a.user_id WHERE a.id = ?', req.params.id));
  if (!a) return res.redirect('/adm/alunos');
  const responsaveis = (await db.all("SELECT id, nome FROM users WHERE role = 'responsavel' ORDER BY nome"));
  const vinculos = (await db.all(`SELECT v.*, p.nome_completo AS professor_nome FROM vinculos v JOIN professores p ON p.user_id = v.professor_id WHERE v.aluno_id = ? ORDER BY p.nome_completo`, a.id));
  const professores = (await db.all('SELECT user_id AS id, nome_completo FROM professores ORDER BY nome_completo'));
  res.render('admin/aluno-form', { a, responsaveis, vinculos, professores, erro: null });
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
// Login próprio do aluno
r.post('/alunos/:id/login', async (req, res) => {
  const a = (await db.get('SELECT * FROM alunos WHERE id = ?', req.params.id));
  if (!a) return res.redirect('/adm/alunos');
  const b = req.body;
  if (a.user_id) {
    const erro = await erroUsuario(b.username, b.senha, a.user_id);
    if (erro) { req.flash('erro', erro); return res.redirect('/adm/alunos/' + a.id); }
    (await db.run('UPDATE users SET username = ?, nome = ? WHERE id = ?', txt(b.username), a.nome, a.user_id));
    if (b.senha) (await db.run('UPDATE users SET password_hash = ?, trocar_senha = 1 WHERE id = ?', await gerarHash(b.senha), a.user_id));
  } else {
    const erro = !b.senha ? 'Informe uma senha inicial.' : await erroUsuario(b.username, b.senha);
    if (erro) { req.flash('erro', erro); return res.redirect('/adm/alunos/' + a.id); }
    const uid = await criarUsuario({ username: b.username, senha: b.senha, role: 'aluno', nome: a.nome });
    (await db.run('UPDATE alunos SET user_id = ? WHERE id = ?', uid, a.id));
  }
  req.flash('ok', 'Login do aluno salvo.');
  res.redirect('/adm/alunos/' + a.id);
});

// ---------- Vínculos (professor x aluno x disciplina, com valores) ----------
r.post('/vinculos', async (req, res) => {
  const b = req.body;
  const prof = (await db.get('SELECT user_id FROM professores WHERE user_id = ?', b.professor_id));
  const aluno = (await db.get('SELECT id FROM alunos WHERE id = ?', b.aluno_id));
  if (!prof || !aluno || !txt(b.disciplina)) { req.flash('erro', 'Escolha professor, aluno e disciplina.'); return res.redirect(b.aluno_id ? '/adm/alunos/' + Number(b.aluno_id) : '/adm/alunos'); }
  try {
    (await db.run('INSERT INTO vinculos (professor_id, aluno_id, disciplina, valor_hora_responsavel, valor_hora_professor) VALUES (?, ?, ?, ?, ?)', prof.user_id, aluno.id, txt(b.disciplina), num(b.valor_hora_responsavel), num(b.valor_hora_professor)));
    req.flash('ok', 'Professor vinculado ao aluno.');
  } catch (e) { req.flash('erro', 'Esse vínculo (professor, aluno e disciplina) já existe.'); }
  res.redirect('/adm/alunos/' + aluno.id);
});
r.post('/vinculos/:id', async (req, res) => {
  const v = (await db.get('SELECT * FROM vinculos WHERE id = ?', req.params.id));
  if (!v) return res.redirect('/adm/alunos');
  (await db.run('UPDATE vinculos SET disciplina = ?, valor_hora_responsavel = ?, valor_hora_professor = ? WHERE id = ?', txt(req.body.disciplina) || v.disciplina, num(req.body.valor_hora_responsavel), num(req.body.valor_hora_professor), v.id));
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
    (await db.run('DELETE FROM aulas WHERE id = ?', id));
    req.flash('ok', 'Aula excluída.');
    return res.redirect(voltar(req.body.voltar, '/adm/agenda'));
  } else if (tipo === 'relatorio') {
    (await db.run('DELETE FROM relatorios WHERE id = ?', id));
    req.flash('ok', 'Relatório excluído.');
    return res.redirect('/adm/relatorios');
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
  const vinculos = (await db.all(`SELECT v.id, v.disciplina, a.nome AS aluno_nome, p.nome_completo AS professor_nome FROM vinculos v
    JOIN alunos a ON a.id = v.aluno_id JOIN professores p ON p.user_id = v.professor_id ORDER BY p.nome_completo, a.nome`));
  res.render('admin/agenda', { per, aulas, professores, professorId, vinculos, query: req.query });
});
r.post('/aulas', async (req, res) => {
  const b = req.body;
  const v = (await db.get('SELECT * FROM vinculos WHERE id = ?', b.vinculo_id));
  const ok = v && /^\d{4}-\d{2}-\d{2}$/.test(b.data || '') && /^\d{2}:\d{2}$/.test(b.hora_inicio || '') && /^\d{2}:\d{2}$/.test(b.hora_fim || '') && b.hora_fim > b.hora_inicio;
  if (!ok) { req.flash('erro', 'Preencha aluno/professor, data e horários (fim depois do início).'); return res.redirect('/adm/agenda?ref=' + (b.data || '')); }
  const semanas = Math.min(Math.max(parseInt(b.repetir, 10) || 1, 1), 52);
  const status = b.status === 'confirmada' ? 'confirmada' : 'nao_confirmada';
  const itens = [];
  for (let i = 0; i < semanas; i++) {
    itens.push(['INSERT INTO aulas (vinculo_id, data, hora_inicio, hora_fim, status, observacao) VALUES (?, ?, ?, ?, ?, ?)',
      v.id, U.addDays(b.data, 7 * i), b.hora_inicio, b.hora_fim, status, txt(b.observacao) || null]);
  }
  await db.batch(itens);
  req.flash('ok', semanas > 1 ? `${semanas} aulas agendadas (toda ${U.diaSemana(b.data).toLowerCase()}).` : 'Aula agendada.');
  res.redirect('/adm/agenda?ref=' + b.data);
});
r.post('/aulas/:id/status', async (req, res) => {
  const st = req.body.status;
  if (!U.STATUS[st]) return res.redirect('/adm/agenda');
  (await db.run(`UPDATE aulas SET status = ?, cancelado_por = CASE WHEN ? = 'cancelada' THEN ? ELSE NULL END,
    cancelado_em = CASE WHEN ? = 'cancelada' THEN datetime('now','-3 hours') ELSE NULL END WHERE id = ?`, st, st, req.user.id, st, req.params.id));
  req.flash('ok', 'Aula atualizada: ' + U.STATUS[st] + '.');
  res.redirect(voltar(req.body.voltar, '/adm/agenda'));
});
r.post('/aulas/:id', async (req, res) => {
  const b = req.body;
  if (!(b.hora_fim > b.hora_inicio)) { req.flash('erro', 'O fim precisa ser depois do início.'); return res.redirect(voltar(b.voltar, '/adm/agenda')); }
  (await db.run('UPDATE aulas SET data = ?, hora_inicio = ?, hora_fim = ?, observacao = ? WHERE id = ?', b.data, b.hora_inicio, b.hora_fim, txt(b.observacao) || null, req.params.id));
  req.flash('ok', 'Aula remarcada.');
  res.redirect(voltar(b.voltar, '/adm/agenda'));
});

// ---------- Disponibilidades de todos os professores ----------
r.get('/disponibilidades', async (req, res) => {
  const lista = (await db.all(`SELECT d.*, p.nome_completo FROM disponibilidades d JOIN professores p ON p.user_id = d.professor_id
    ORDER BY d.dia_semana, d.hora_inicio, p.nome_completo`));
  res.render('admin/disponibilidades', { lista });
});

// ---------- Relatórios e financeiro ----------
r.get('/relatorios', async (req, res) => {
  const cond = [], args = [];
  if (req.query.professor) { cond.push('v.professor_id = ?'); args.push(req.query.professor); }
  if (req.query.aluno) { cond.push('v.aluno_id = ?'); args.push(req.query.aluno); }
  if (req.query.mes && /^\d{4}-\d{2}$/.test(req.query.mes)) { cond.push("substr(r.data,1,7) = ?"); args.push(req.query.mes); }
  const where = cond.length ? 'WHERE ' + cond.join(' AND ') : '';
  const lista = (await db.all(`SELECT r.*, v.professor_id, v.aluno_id, al.responsavel_id FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id
    JOIN alunos al ON al.id = v.aluno_id ${where} ORDER BY r.data DESC, r.hora_inicio DESC`, ...args));
  const professores = (await db.all('SELECT user_id AS id, nome_completo FROM professores ORDER BY nome_completo'));
  const alunos = (await db.all('SELECT id, nome FROM alunos ORDER BY nome'));
  res.render('admin/relatorios', { lista, professores, alunos, query: req.query });
});
r.get('/relatorios/:id/editar', async (req, res) => {
  const rel = (await db.get('SELECT r.*, v.professor_id FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE r.id = ?', req.params.id));
  if (!rel) return res.redirect('/adm/relatorios');
  const vinculos = await S.vinculosDoProfessor(rel.professor_id);
  res.render('relatorio-form', { rel, vinculos, aulas: [], acao: `/adm/relatorios/${rel.id}`, admin: true, professorNome: rel.professor_nome, erro: null });
});
r.post('/relatorios/:id', async (req, res) => {
  const rel = (await db.get('SELECT r.*, v.professor_id FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id WHERE r.id = ?', req.params.id));
  if (!rel) return res.redirect('/adm/relatorios');
  const v = (await db.get('SELECT * FROM vinculos WHERE id = ? AND professor_id = ?', req.body.vinculo_id, rel.professor_id));
  if (!v || !(req.body.hora_fim > req.body.hora_inicio)) { req.flash('erro', 'Confira aluno e horários.'); return res.redirect(`/adm/relatorios/${rel.id}/editar`); }
  await S.salvarRelatorio({ id: rel.id, vinculo: v, professorNome: txt(req.body.professor_nome) || rel.professor_nome, dados: { ...req.body, aula_id: rel.aula_id } });
  req.flash('ok', 'Relatório atualizado.');
  res.redirect('/adm/relatorios');
});
r.post('/relatorios/:id/pago', async (req, res) => {
  const campo = req.body.quem === 'professor' ? 'pago_professor' : 'pago_responsavel';
  (await db.run(`UPDATE relatorios SET ${campo} = ? WHERE id = ?`, req.body.valor === '1' ? 1 : 0, req.params.id));
  res.redirect(voltar(req.body.voltar, '/adm/financeiro'));
});

r.get('/financeiro', async (req, res) => {
  const responsaveis = (await db.all(`SELECT u.id, u.nome, u.telefone,
      COALESCE(SUM(CASE WHEN r.pago_responsavel = 0 THEN r.valor_responsavel END),0) AS devendo,
      COALESCE(SUM(CASE WHEN r.pago_responsavel = 1 THEN r.valor_responsavel END),0) AS pago,
      COUNT(r.id) AS n
    FROM users u JOIN alunos a ON a.responsavel_id = u.id JOIN vinculos v ON v.aluno_id = a.id JOIN relatorios r ON r.vinculo_id = v.id
    GROUP BY u.id ORDER BY devendo DESC, u.nome`));
  const professores = (await db.all(`SELECT p.user_id AS id, p.nome_completo,
      COALESCE(SUM(CASE WHEN r.pago_professor = 0 THEN r.valor_professor END),0) AS a_repassar,
      COALESCE(SUM(CASE WHEN r.pago_professor = 1 THEN r.valor_professor END),0) AS repassado,
      COALESCE(SUM(r.ch_minutos),0) AS ch
    FROM professores p JOIN vinculos v ON v.professor_id = p.user_id JOIN relatorios r ON r.vinculo_id = v.id
    GROUP BY p.user_id ORDER BY a_repassar DESC, p.nome_completo`));
  res.render('admin/financeiro', { responsaveis, professores });
});
r.post('/financeiro/quitar', async (req, res) => {
  const id = Number(req.body.id);
  if (req.body.quem === 'professor') {
    (await db.run('UPDATE relatorios SET pago_professor = 1 WHERE pago_professor = 0 AND vinculo_id IN (SELECT id FROM vinculos WHERE professor_id = ?)', id));
  } else {
    (await db.run(`UPDATE relatorios SET pago_responsavel = 1 WHERE pago_responsavel = 0 AND vinculo_id IN
      (SELECT v.id FROM vinculos v JOIN alunos a ON a.id = v.aluno_id WHERE a.responsavel_id = ?)`, id));
  }
  req.flash('ok', 'Pagamentos marcados como quitados.');
  res.redirect('/adm/financeiro');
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
    cfg: { whatsapp_numero: await getConfig('whatsapp_numero'), whatsapp_mensagem: await getConfig('whatsapp_mensagem'), texto_solicitacoes: await getConfig('texto_solicitacoes') },
  });
});
r.post('/config', async (req, res) => {
  await setConfig('whatsapp_numero', txt(req.body.whatsapp_numero).replace(/\D/g, ''));
  await setConfig('whatsapp_mensagem', txt(req.body.whatsapp_mensagem));
  await setConfig('texto_solicitacoes', txt(req.body.texto_solicitacoes));
  req.flash('ok', 'Configurações salvas.');
  res.redirect('/adm/config');
});

module.exports = r;
