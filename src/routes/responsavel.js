// Portal do responsável: só vê os próprios filhos
const express = require('express');
const { db, getConfig } = require('../db');
const U = require('../util');
const { guardar } = require('../storage');
const S = require('../services');
const { exigirLogin, exigirPerfil, uploadDoc } = require('../auth');

const r = express.Router();
r.use(exigirLogin, exigirPerfil('responsavel'));
r.use(async (req, res, next) => {
  req.filhos = (await db.all('SELECT * FROM alunos WHERE responsavel_id = ? ORDER BY nome', req.user.id));
  res.locals.filhos = req.filhos;
  next();
});
const txt = v => String(v == null ? '' : v).trim();
const meuFilho = (req, id) => req.filhos.find(a => a.id === Number(id));

r.get('/', async (req, res) => {
  if (!req.filhos.length) return res.redirect('/responsavel/cadastro');
  res.redirect('/responsavel/agenda');
});

// ---------- Cadastro do aluno ----------
r.get('/cadastro', async (req, res) => {
  const a = req.query.aluno ? meuFilho(req, req.query.aluno) : (req.query.novo ? null : req.filhos[0]);
  res.render('responsavel/cadastro', { a: a || { nome_responsavel: req.user.nome } , novo: !a });
});
r.post('/cadastro', async (req, res) => {
  const b = req.body;
  const d = {
    nome_responsavel: txt(b.nome_responsavel), nome: txt(b.nome), escola: txt(b.escola), ano_serie: txt(b.ano_serie),
    endereco: txt(b.endereco), disciplinas: txt(b.disciplinas), neurodivergente: b.neurodivergente === '1' ? 1 : 0,
  };
  if (!d.nome_responsavel || !d.nome) {
    req.flash('erro', 'Preencha o nome do responsável e o nome do aluno.');
    return res.redirect('/responsavel/cadastro' + (b.id ? '?aluno=' + Number(b.id) : '?novo=1'));
  }
  let id;
  if (b.id) {
    const a = meuFilho(req, b.id);
    if (!a) return res.status(404).render('erro', { titulo: 'Aluno não encontrado', mensagem: '' });
    (await db.run(`UPDATE alunos SET nome_responsavel=@nome_responsavel, nome=@nome, escola=@escola, ano_serie=@ano_serie, endereco=@endereco,
      disciplinas=@disciplinas, neurodivergente=@neurodivergente WHERE id=@id AND responsavel_id=@resp`, { ...d, id: a.id, resp: req.user.id }));
    id = a.id;
  } else {
    id = (await db.run(`INSERT INTO alunos (responsavel_id, nome_responsavel, nome, escola, ano_serie, endereco, disciplinas, neurodivergente)
      VALUES (@resp, @nome_responsavel, @nome, @escola, @ano_serie, @endereco, @disciplinas, @neurodivergente)`, { ...d, resp: req.user.id })).lastInsertRowid;
  }
  req.flash('ok', 'Cadastro do aluno salvo.');
  res.redirect('/responsavel/cadastro?aluno=' + id);
});

// ---------- Relatórios (só visualizar e baixar) ----------
r.get('/relatorios', async (req, res) => {
  const lista = (await db.all(`SELECT r.* FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN alunos a ON a.id = v.aluno_id
    WHERE a.responsavel_id = ? ORDER BY r.data DESC, r.hora_inicio DESC`, req.user.id));
  res.render('responsavel/relatorios', { lista });
});

// ---------- Pagamentos ----------
r.get('/pagamentos', async (req, res) => {
  const lista = (await db.all(`SELECT r.id, r.data, r.hora_inicio, r.hora_fim, r.aluno_nome, r.disciplina, r.ch_minutos, r.valor_hora_responsavel,
      r.valor_responsavel, r.pago_responsavel
    FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN alunos a ON a.id = v.aluno_id
    WHERE a.responsavel_id = ? ORDER BY r.pago_responsavel, r.data DESC`, req.user.id));
  const devendo = lista.filter(x => !x.pago_responsavel).reduce((s, x) => s + x.valor_responsavel, 0);
  const pago = lista.filter(x => x.pago_responsavel).reduce((s, x) => s + x.valor_responsavel, 0);
  res.render('responsavel/pagamentos', { lista, devendo, pago });
});

// ---------- Agenda ----------
r.get('/agenda', async (req, res) => {
  const per = S.periodo(req.query);
  const aulas = (await S.listarAulas({ responsavelId: req.user.id, inicio: per.inicio, fim: per.fim }))
    .map(a => ({ ...a, podeCancelar: U.podeCancelar(a), prazo: U.textoPrazo(a) }));
  res.render('responsavel/agenda', { per, aulas });
});
r.post('/aulas/:id/cancelar', async (req, res) => {
  const aula = await S.obterAula(req.params.id);
  if (!aula || aula.responsavel_id !== req.user.id) return res.status(404).render('erro', { titulo: 'Aula não encontrada', mensagem: '' });
  if (!U.podeCancelar(aula)) {
    req.flash('erro', `O prazo para cancelar essa aula já passou (${U.textoPrazo(aula)}). Fale com a coordenação pelo WhatsApp.`);
    return res.redirect('/responsavel/agenda?ref=' + aula.data);
  }
  (await db.run("UPDATE aulas SET status = 'cancelada', cancelado_por = ?, cancelado_em = datetime('now','-3 hours') WHERE id = ?", req.user.id, aula.id));
  req.flash('ok', 'Aula cancelada.');
  res.redirect('/responsavel/agenda?ref=' + aula.data);
});

// ---------- Solicitações ----------
r.get('/solicitacoes', async (req, res) => res.render('responsavel/solicitacoes', { texto: await getConfig('texto_solicitacoes') }));

// ---------- Atestados ----------
r.get('/atestados', async (req, res) => {
  const lista = (await db.all('SELECT at.*, al.nome AS aluno_nome FROM atestados at LEFT JOIN alunos al ON al.id = at.aluno_id WHERE at.user_id = ? ORDER BY at.criado_em DESC', req.user.id));
  res.render('atestados', { lista, alunos: req.filhos, acao: '/responsavel/atestados' });
});
r.post('/atestados', uploadDoc.single('arquivo'), async (req, res) => {
  const a = meuFilho(req, req.body.aluno_id);
  if (!req.file || !a) { req.flash('erro', 'Escolha o aluno e anexe o atestado (PDF ou foto, até 4 MB).'); return res.redirect('/responsavel/atestados'); }
  (await db.run('INSERT INTO atestados (user_id, aluno_id, data_inicio, data_fim, descricao, arquivo, arquivo_nome) VALUES (?, ?, ?, ?, ?, ?, ?)', req.user.id, a.id, req.body.data_inicio || null, req.body.data_fim || null, txt(req.body.descricao), await guardar(req.file), req.file.originalname));
  req.flash('ok', 'Atestado enviado à coordenação.');
  res.redirect('/responsavel/atestados');
});

module.exports = r;
