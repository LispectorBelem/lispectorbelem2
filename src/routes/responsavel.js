// Portal do responsável: só vê os próprios filhos
const express = require('express');
const { db, getConfig } = require('../db');
const U = require('../util');
const { guardar } = require('../storage');
const S = require('../services');
const { avisarProfessor, origemDe } = require('../avisar');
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
    WHERE a.responsavel_id = ? AND r.situacao = 'enviado' AND r.tipo = 'aula' ORDER BY r.data DESC, r.hora_inicio DESC`, req.user.id));
  res.render('responsavel/relatorios', { lista });
});

// ---------- Pagamentos ----------
r.get('/pagamentos', async (req, res) => {
  const lista = (await db.all(`SELECT r.id, r.data, r.hora_inicio, r.hora_fim, r.aluno_nome, r.disciplina, r.ch_minutos, r.valor_hora_responsavel,
      r.valor_responsavel, r.pago_responsavel, r.tipo, r.forma_pagamento
    FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN alunos a ON a.id = v.aluno_id
    WHERE a.responsavel_id = ? AND r.situacao = 'enviado' ORDER BY r.pago_responsavel, r.data DESC`, req.user.id));
  const devendo = lista.filter(x => !x.pago_responsavel).reduce((s, x) => s + x.valor_responsavel, 0);
  const pago = lista.filter(x => x.pago_responsavel).reduce((s, x) => s + x.valor_responsavel, 0);
  const alunos = (await db.all('SELECT nome FROM alunos WHERE responsavel_id = ? ORDER BY nome', req.user.id)).map(a => a.nome);
  // Pedido de boleto ou link de cartão: abre o WhatsApp da empresa com a mensagem pronta
  const numero = await getConfig('whatsapp_numero');
  const pedido = forma => `https://wa.me/${numero}?text=${encodeURIComponent(
    `Olá! Sou ${req.user.nome}${alunos.length ? ` (responsável por ${alunos.join(', ')})` : ''}. Gostaria de receber ${forma} para pagar as aulas em aberto` +
    (devendo > 0 ? ` (total de ${U.fmtMoeda(devendo)}).` : '.'))}`;
  const linkComprovante = `https://wa.me/${numero}?text=${encodeURIComponent(`Olá! Sou ${req.user.nome}${alunos.length ? ` (responsável por ${alunos.join(', ')})` : ''}. Segue o comprovante de pagamento das aulas.`)}`;
  res.render('responsavel/pagamentos', { lista, devendo, pago, cnpj: await getConfig('pagamento_cnpj'), favorecido: await getConfig('pagamento_favorecido'),
    instrucoes: await getConfig('pagamento_texto'), linkBoleto: pedido('um boleto'), linkCartao: pedido('um link de pagamento no cartão de crédito'), linkComprovante });
});

// ---------- Agenda ----------
r.get('/agenda', async (req, res) => {
  const per = S.periodo(req.query);
  const aulas = (await S.listarAulas({ responsavelId: req.user.id, inicio: per.inicio, fim: per.fim }))
    .map(a => ({ ...a, podeCancelar: U.podeCancelar(a), foraDoPrazo: U.podeCancelarForaDoPrazo(a), prazo: U.textoPrazo(a) }));
  const sem = U.semanaDe(per.ref);
  const aulasSemana = per.modo === 'semana' ? aulas : await S.listarAulas({ responsavelId: req.user.id, inicio: sem.inicio, fim: sem.fim });
  res.render('responsavel/agenda', { per, aulas, sem, aulasSemana });
});
async function minhaAula(req) {
  const aula = await S.obterAula(req.params.id);
  return aula && aula.responsavel_id === req.user.id ? aula : null;
}
// Página de cancelamento: no prazo é grátis; fora do prazo é cobrada, a não ser que haja atestado médico
r.get('/aulas/:id/cancelar', async (req, res) => {
  const aula = await minhaAula(req);
  if (!aula) return res.status(404).render('erro', { titulo: 'Aula não encontrada', mensagem: '' });
  const atestados = await db.all('SELECT * FROM atestados WHERE aula_id = ? AND user_id = ?', aula.id, req.user.id);
  res.render('responsavel/cancelar', { aula, noPrazo: U.podeCancelar(aula), foraDoPrazo: U.podeCancelarForaDoPrazo(aula), prazo: U.textoPrazo(aula), atestados });
});
r.post('/aulas/:id/cancelar', uploadDoc.single('arquivo'), async (req, res) => {
  const aula = await minhaAula(req);
  if (!aula) return res.status(404).render('erro', { titulo: 'Aula não encontrada', mensagem: '' });
  const voltar = '/responsavel/agenda?ref=' + aula.data;
  const noPrazo = U.podeCancelar(aula);
  const pendente = aula.status === 'cancelada' && aula.fora_prazo && aula.cobranca === 'pendente';
  if (!noPrazo && !U.podeCancelarForaDoPrazo(aula) && !pendente) {
    req.flash('erro', 'Essa aula não pode mais ser cancelada pelo site. Fale com a coordenação pelo WhatsApp.');
    return res.redirect(voltar);
  }
  if (req.file) {
    await db.run('INSERT INTO atestados (user_id, aluno_id, aula_id, data_inicio, data_fim, descricao, arquivo, arquivo_nome) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      req.user.id, aula.aluno_id, aula.id, aula.data, aula.data, txt(req.body.descricao) || `Atestado da aula de ${U.fmtData(aula.data)}`, await guardar(req.file), req.file.originalname);
  }
  if (pendente) {
    req.flash(req.file ? 'ok' : 'erro', req.file ? 'Atestado enviado. A coordenação vai analisar e remarcar a aula.' : 'Anexe o atestado (PDF ou foto, até 4 MB).');
    return res.redirect(voltar);
  }
  if (noPrazo) {
    await db.run("UPDATE aulas SET status = 'cancelada', cancelado_por = ?, cancelado_em = datetime('now','-3 hours') WHERE id = ?", req.user.id, aula.id);
    req.flash('ok', 'Aula cancelada (dentro do prazo, sem cobrança).');
  } else {
    await db.run("UPDATE aulas SET status = 'cancelada', cancelado_por = ?, cancelado_em = datetime('now','-3 hours'), fora_prazo = 1, cobranca = 'pendente' WHERE id = ?", req.user.id, aula.id);
    req.flash('ok', req.file
      ? 'Aula cancelada fora do prazo, com atestado. A coordenação vai analisar o atestado e remarcar a aula (sem cobrança).'
      : 'Aula cancelada fora do prazo. Sem atestado médico, ela será cobrada. Se tiver atestado, envie pela agenda.');
  }
  // O professor vê o aviso no site (fecha com "Ciente") e a aula some da agenda dele
  await avisarProfessor(aula.professor_id, `Aula cancelada pelo responsável: ${aula.aluno_nome} (${U.fmtData(aula.data)})`,
    `A aula de ${aula.disciplina} de ${U.diaSemana(aula.data).toLowerCase()} ${U.fmtData(aula.data)}, das ${U.fmtHora(aula.hora_inicio)} às ${U.fmtHora(aula.hora_fim)}, foi cancelada pelo responsável${noPrazo ? '' : ' (fora do prazo)'}.`, origemDe(req));
  res.redirect(voltar);
});

// ---------- Extrato do mês (aulas, cancelamentos e valores) ----------
r.get('/extrato', async (req, res) => {
  const mes = U.mesValido(req.query.mes);
  res.render('extrato', { mes, ex: await S.extratoResponsavel(req.user.id, mes), resp: req.user, base: '/responsavel/extrato?', admin: false });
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
