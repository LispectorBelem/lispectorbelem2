// Banco de dados.
// - Em produção (Cloudflare Workers): Cloudflare D1, pelo binding DB.
// - No computador (desenvolvimento): arquivo SQLite local em ./data.
// As duas opções usam o mesmo SQL. Todas as funções são assíncronas.
const path = require('path');
const fs = require('fs');
const { gerarHash } = require('./senha');

const DATA_DIR = (typeof process !== 'undefined' && process.env.DATA_DIR) || path.join(typeof __dirname !== 'undefined' ? __dirname : '.', '..', 'data');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','professor','responsavel','aluno')),
  nome TEXT NOT NULL,
  telefone TEXT,
  email TEXT,
  trocar_senha INTEGER NOT NULL DEFAULT 1,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

-- Dados do professor (1:1 com users)
CREATE TABLE IF NOT EXISTS professores (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  nome_completo TEXT NOT NULL,
  disciplinas TEXT,
  aniversario TEXT,
  foto TEXT
);

-- Cadastro do aluno (preenchido pelo responsável)
CREATE TABLE IF NOT EXISTS alunos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  responsavel_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  nome_responsavel TEXT NOT NULL,
  nome TEXT NOT NULL,
  escola TEXT,
  ano_serie TEXT,
  endereco TEXT,
  disciplinas TEXT,
  neurodivergente INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

-- Vínculo professor x aluno x disciplina, com valores definidos pelo adm
CREATE TABLE IF NOT EXISTS vinculos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  professor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  disciplina TEXT NOT NULL,
  valor_hora_responsavel REAL NOT NULL DEFAULT 0,
  valor_hora_professor REAL NOT NULL DEFAULT 0,
  UNIQUE (professor_id, aluno_id, disciplina)
);

-- Horários disponíveis informados pelo professor
CREATE TABLE IF NOT EXISTS disponibilidades (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  professor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  hora_inicio TEXT NOT NULL,
  hora_fim TEXT NOT NULL
);

-- Agendamentos (aulas)
CREATE TABLE IF NOT EXISTS aulas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vinculo_id INTEGER NOT NULL REFERENCES vinculos(id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  hora_inicio TEXT NOT NULL,
  hora_fim TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'nao_confirmada'
    CHECK (status IN ('nao_confirmada','confirmada','cancelada','realizada')),
  cancelado_por INTEGER REFERENCES users(id) ON DELETE SET NULL,
  cancelado_em TEXT,
  observacao TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

-- Relatórios de aula (cada um gera débito ao responsável e repasse ao professor)
CREATE TABLE IF NOT EXISTS relatorios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vinculo_id INTEGER NOT NULL REFERENCES vinculos(id) ON DELETE CASCADE,
  aula_id INTEGER REFERENCES aulas(id) ON DELETE SET NULL,
  professor_nome TEXT NOT NULL,
  aluno_nome TEXT NOT NULL,
  disciplina TEXT NOT NULL,
  data TEXT NOT NULL,
  hora_inicio TEXT NOT NULL,
  hora_fim TEXT NOT NULL,
  ch_minutos INTEGER NOT NULL,
  aulas_label TEXT,
  assunto TEXT,
  desenvolvimento TEXT,
  desempenho TEXT,
  valor_hora_responsavel REAL NOT NULL,
  valor_hora_professor REAL NOT NULL,
  valor_responsavel REAL NOT NULL,
  valor_professor REAL NOT NULL,
  pago_responsavel INTEGER NOT NULL DEFAULT 0,
  pago_professor INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours')),
  atualizado_em TEXT
);

-- Atestados enviados por responsáveis e professores
CREATE TABLE IF NOT EXISTS atestados (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  aluno_id INTEGER REFERENCES alunos(id) ON DELETE CASCADE,
  data_inicio TEXT,
  data_fim TEXT,
  descricao TEXT,
  arquivo TEXT NOT NULL,
  arquivo_nome TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

CREATE TABLE IF NOT EXISTS config (
  chave TEXT PRIMARY KEY,
  valor TEXT
);

-- Avisos para um usuário (ex.: correção de CH pelo adm). Fecham só com "Ciente".
CREATE TABLE IF NOT EXISTS avisos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  texto TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours')),
  ciente_em TEXT
);

-- Outras entradas e saídas de dinheiro (além das aulas), lançadas pelo adm
CREATE TABLE IF NOT EXISTS lancamentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada','saida')),
  data TEXT NOT NULL,
  descricao TEXT NOT NULL,
  valor REAL NOT NULL,
  forma TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

-- Pedidos do professor para entregar relatório depois do prazo semanal
CREATE TABLE IF NOT EXISTS liberacoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  aula_id INTEGER NOT NULL REFERENCES aulas(id) ON DELETE CASCADE,
  professor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  motivo TEXT NOT NULL,
  prazo TEXT NOT NULL,
  situacao TEXT NOT NULL DEFAULT 'pendente' CHECK (situacao IN ('pendente','aprovada','negada')),
  resposta TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours')),
  decidido_em TEXT
);

-- Aulas fixas: repetem toda semana no mesmo dia e horário até a coordenação suspender
CREATE TABLE IF NOT EXISTS fixas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vinculo_id INTEGER NOT NULL REFERENCES vinculos(id) ON DELETE CASCADE,
  dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  hora_inicio TEXT NOT NULL,
  hora_fim TEXT NOT NULL,
  inicio TEXT NOT NULL,
  confirmada INTEGER NOT NULL DEFAULT 0,
  ativa INTEGER NOT NULL DEFAULT 1,
  observacao TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

-- Aparelhos (celular/computador) que recebem notificações do site
CREATE TABLE IF NOT EXISTS push_inscricoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  aparelho TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

-- Adiantamentos ao professor (descontados no contracheque do mês)
CREATE TABLE IF NOT EXISTS adiantamentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  professor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  valor REAL NOT NULL,
  descricao TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

-- Pagamentos recebidos dos responsáveis (parcial ou total), pelo mês de referência do extrato
CREATE TABLE IF NOT EXISTS pagamentos_resp (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  responsavel_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mes TEXT NOT NULL,
  data TEXT NOT NULL,
  valor REAL NOT NULL,
  forma TEXT,
  obs TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

-- Histórico das correções no extrato dos pais (valor alterado, item excluído, pagamento excluído)
CREATE TABLE IF NOT EXISTS extrato_ajustes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  responsavel_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mes TEXT NOT NULL,
  descricao TEXT NOT NULL,
  motivo TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

-- Notificações no celular esperando envio (enviadas aos poucos pela rotina automática)
CREATE TABLE IF NOT EXISTS push_fila (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  texto TEXT NOT NULL,
  url TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now','-3 hours'))
);

-- Tentativas de login erradas (proteção contra quem tenta adivinhar senhas)
CREATE TABLE IF NOT EXISTS login_tentativas (
  chave TEXT PRIMARY KEY,
  n INTEGER NOT NULL DEFAULT 0,
  bloqueado_ate INTEGER NOT NULL DEFAULT 0,
  atualizado INTEGER NOT NULL DEFAULT 0
);
`;

// Colunas novas em tabelas que já existem no banco em uso. Cada item roda uma vez só;
// se a coluna já existir, o erro é ignorado. Os dados antigos são mantidos.
const MIGRACOES = [
  // Relatório: 'aula' (aula dada) ou 'falta' (cancelada fora do prazo sem atestado, cobrada)
  "ALTER TABLE relatorios ADD COLUMN tipo TEXT NOT NULL DEFAULT 'aula'",
  // 'rascunho' (professor revisando) ou 'enviado' (entregue à coordenação)
  "ALTER TABLE relatorios ADD COLUMN situacao TEXT NOT NULL DEFAULT 'enviado'",
  'ALTER TABLE relatorios ADD COLUMN enviado_em TEXT',
  'ALTER TABLE relatorios ADD COLUMN forma_pagamento TEXT',
  'ALTER TABLE relatorios ADD COLUMN pago_responsavel_em TEXT',
  'ALTER TABLE relatorios ADD COLUMN pago_professor_em TEXT',
  // Cancelamento fora do prazo: cobranca = 'pendente' | 'cobrada' | 'abonada'
  'ALTER TABLE aulas ADD COLUMN fora_prazo INTEGER NOT NULL DEFAULT 0',
  'ALTER TABLE aulas ADD COLUMN cobranca TEXT',
  'ALTER TABLE aulas ADD COLUMN remarcada_de INTEGER',
  'ALTER TABLE atestados ADD COLUMN aula_id INTEGER',
  // Trocar a senha desconecta os outros aparelhos
  'ALTER TABLE users ADD COLUMN sessao_versao INTEGER NOT NULL DEFAULT 0',
  // Relatório entregue depois do prazo semanal (com liberação da coordenação)
  'ALTER TABLE relatorios ADD COLUMN atrasado INTEGER NOT NULL DEFAULT 0',
  // Aulas geradas por uma aula fixa (fixa_data = dia em que a fixa cairia, mesmo se remarcada)
  'ALTER TABLE aulas ADD COLUMN fixa_id INTEGER',
  'ALTER TABLE aulas ADD COLUMN fixa_data TEXT',
  'ALTER TABLE aulas ADD COLUMN suspensa INTEGER NOT NULL DEFAULT 0',
  // Link secreto da agenda do professor (Google Agenda / celular)
  'ALTER TABLE professores ADD COLUMN cal_token TEXT',
  // Relatório semanal único (professor marcado no vínculo faz 1 relatório para as aulas da semana)
  'ALTER TABLE vinculos ADD COLUMN relatorio_semanal INTEGER NOT NULL DEFAULT 0',
  'ALTER TABLE aulas ADD COLUMN rel_semanal_id INTEGER',
  'ALTER TABLE relatorios ADD COLUMN semanal INTEGER NOT NULL DEFAULT 0',
  'ALTER TABLE relatorios ADD COLUMN aulas_json TEXT',
  // Reposição/mudança de horário informada no relatório semanal: a coordenação aprova
  'ALTER TABLE relatorios ADD COLUMN reposicao TEXT',
  'ALTER TABLE relatorios ADD COLUMN reposicao_situacao TEXT',
  'ALTER TABLE relatorios ADD COLUMN reposicao_resposta TEXT',
  // Aula avulsa: vínculo só para uma aula; depois do relatório enviado, some da lista do professor
  'ALTER TABLE vinculos ADD COLUMN avulsa INTEGER NOT NULL DEFAULT 0',
  'ALTER TABLE vinculos ADD COLUMN encerrado INTEGER NOT NULL DEFAULT 0',
  // Professor responde a aula nova: Ciente ou Recusar
  'ALTER TABLE aulas ADD COLUMN ciente_em TEXT',
  'ALTER TABLE aulas ADD COLUMN recusada_em TEXT',
  'ALTER TABLE aulas ADD COLUMN recusa_motivo TEXT',
  'ALTER TABLE fixas ADD COLUMN ciente_em TEXT',
  'ALTER TABLE fixas ADD COLUMN recusada_em TEXT',
  'ALTER TABLE fixas ADD COLUMN recusa_motivo TEXT',
  'ALTER TABLE avisos ADD COLUMN aulas TEXT',
  'ALTER TABLE avisos ADD COLUMN fixa_id INTEGER',
  // Data/horário original quando a coordenação remarca (vai sozinho para o relatório)
  'ALTER TABLE aulas ADD COLUMN orig_data TEXT',
  'ALTER TABLE aulas ADD COLUMN orig_ini TEXT',
  'ALTER TABLE aulas ADD COLUMN orig_fim TEXT',
  'ALTER TABLE relatorios ADD COLUMN remarcacao TEXT',
  // Horário indisponível (com bairro onde o professor está)
  "ALTER TABLE disponibilidades ADD COLUMN tipo TEXT NOT NULL DEFAULT 'disponivel'",
  'ALTER TABLE disponibilidades ADD COLUMN bairro TEXT',
  // Relatório entregue com atraso: valor do professor fica retido até o dia 10 do mês seguinte
  'ALTER TABLE relatorios ADD COLUMN retido INTEGER NOT NULL DEFAULT 0',
  'ALTER TABLE relatorios ADD COLUMN liberado_em TEXT',
  // Cobrança lançada pela coordenação (aula marcada como realizada sem relatório no prazo)
  'ALTER TABLE relatorios ADD COLUMN cobra_aula_id INTEGER',
  // A coordenação pode tirar (ou colocar de volta) uma aula do contracheque e/ou do extrato dos pais
  'ALTER TABLE relatorios ADD COLUMN fora_contracheque INTEGER NOT NULL DEFAULT 0',
  'ALTER TABLE relatorios ADD COLUMN fora_extrato INTEGER NOT NULL DEFAULT 0',
];
// Mude este texto sempre que mudar SCHEMA, MIGRACOES ou as configurações padrão
const VERSAO_BANCO = '2026-12-23a';
async function migrar() {
  const linha = await db.get("SELECT valor FROM config WHERE chave = 'schema_versao'");
  const feitas = Number(linha && linha.valor) || 0;
  if (feitas >= MIGRACOES.length) return;
  try {
    await db.batch([...MIGRACOES.slice(feitas).map(sql => [sql]),
      ["INSERT INTO config (chave, valor) VALUES ('schema_versao', ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor", String(MIGRACOES.length)]]);
    return;
  } catch (e) { /* alguma coluna já existia: faz uma por uma */ }
  for (let i = feitas; i < MIGRACOES.length; i++) {
    try { await db.run(MIGRACOES[i]); } catch (e) { if (!/duplicate column/i.test(String(e && e.message))) throw e; }
    await db.run("INSERT INTO config (chave, valor) VALUES ('schema_versao', ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor", String(i + 1));
  }
}

// Aceita parâmetros posicionais (?, ?) ou um objeto com nomes (@campo)
function normalizar(sql, params) {
  let args = params;
  if (params.length === 1 && params[0] && typeof params[0] === 'object' && !Array.isArray(params[0])) {
    const obj = params[0];
    args = [];
    sql = sql.replace(/@(\w+)/g, (_, k) => { args.push(obj[k]); return '?'; });
  }
  args = args.map(v => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v));
  return { sql, args };
}

// ---------- Driver Cloudflare D1 (binding do Worker) ----------
function driverD1(D) {
  const st = (sql, args) => (args.length ? D.prepare(sql).bind(...args) : D.prepare(sql));
  return {
    async all(sql, args) { return (await st(sql, args).all()).results || []; },
    async get(sql, args) { return (await st(sql, args).first()) || undefined; },
    async run(sql, args) { const r = await st(sql, args).run(); return { lastInsertRowid: r.meta.last_row_id, changes: r.meta.changes }; },
    async batch(itens) { if (itens.length) await D.batch(itens.map(i => st(i.sql, i.args))); },
    async exec(sql) {
      const partes = sql.split(';').map(x => x.trim()).filter(Boolean);
      await D.batch(partes.map(x => D.prepare(x)));
    },
  };
}

// ---------- Driver SQLite local (computador) ----------
function driverLocal() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const modulo = 'better-sqlite3'; // carregado só no computador (não entra no pacote da Cloudflare)
  const Database = require(modulo);
  const sq = new Database(process.env.DB_FILE || path.join(DATA_DIR, 'lispector.db'));
  sq.pragma('journal_mode = WAL');
  sq.pragma('foreign_keys = ON');
  return {
    async all(sql, args) { return sq.prepare(sql).all(...args); },
    async get(sql, args) { return sq.prepare(sql).get(...args); },
    async run(sql, args) { const r = sq.prepare(sql).run(...args); return { lastInsertRowid: Number(r.lastInsertRowid), changes: r.changes }; },
    async batch(itens) { sq.transaction(() => itens.forEach(i => sq.prepare(i.sql).run(...i.args)))(); },
    async exec(sql) { sq.exec(sql); },
  };
}

// Na Cloudflare, o worker chama usarD1(env.DB) ao iniciar. No computador, usa o SQLite local.
let driver = null;
let tipo = 'SQLite local';
function usarD1(binding) { driver = driverD1(binding); tipo = 'Cloudflare D1'; }
function drv() { if (!driver) driver = driverLocal(); return driver; }

const db = {
  get tipo() { return tipo; },
  all: (sql, ...p) => { const n = normalizar(sql, p); return drv().all(n.sql, n.args); },
  get: (sql, ...p) => { const n = normalizar(sql, p); return drv().get(n.sql, n.args); },
  run: (sql, ...p) => { const n = normalizar(sql, p); return drv().run(n.sql, n.args); },
  // Vários comandos de escrita de uma vez (em transação)
  batch: itens => drv().batch(itens.map(([sql, ...p]) => normalizar(sql, p))),
  exec: sql => drv().exec(sql),
};

const WHATSAPP_ANTIGO = '5591985750140';
const defaults = {
  whatsapp_numero: '5591982855057',
  whatsapp_mensagem: 'Olá! Gostaria de entrar em contato com a coordenação da Lispector Belém.',
  texto_solicitacoes: 'Para qualquer solicitação (remarcação, troca de professor, dúvidas sobre pagamento ou outros assuntos), entre em contato com a coordenação pelo WhatsApp.',
  pagamento_cnpj: '41.047.258/0001-20',
  pagamento_favorecido: 'LISPECTOR AULAS PARTICULARES',
  pagamento_texto: 'A coordenação confere e dá baixa no pagamento.',
};

// Configurações ficam em memória por 1 minuto para não consultar o banco a cada página
let cacheCfg = null, cacheAte = 0;
async function getConfig(chave) {
  if (!cacheCfg || Date.now() > cacheAte) {
    const linhas = await db.all('SELECT chave, valor FROM config');
    cacheCfg = Object.fromEntries(linhas.map(l => [l.chave, l.valor]));
    cacheAte = Date.now() + 60 * 1000;
  }
  return cacheCfg[chave] ?? null;
}
async function setConfig(chave, valor) {
  cacheCfg = null;
  await db.run('INSERT INTO config (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor', chave, valor);
}

// Prepara o banco na primeira requisição (cria tabelas, configurações e o primeiro adm)
let preparando = null;
function pronto() {
  if (!preparando) {
    preparando = (async () => {
      // Caminho rápido: banco já preparado nesta versão (1 consulta só). O plano gratuito
      // da Cloudflare permite no máximo 50 consultas ao banco por acesso.
      try {
        const v = await db.get("SELECT valor FROM config WHERE chave = 'banco_pronto'");
        if (v && v.valor === VERSAO_BANCO) return;
      } catch (e) { /* banco novo: segue e cria tudo */ }
      await db.exec(SCHEMA);
      await migrar();
      await db.batch(Object.entries(defaults).map(([k, v]) => ['INSERT OR IGNORE INTO config (chave, valor) VALUES (?, ?)', k, v]));
      // Troca o número antigo do WhatsApp pelo novo, se ainda estiver o antigo
      await db.run("UPDATE config SET valor = ? WHERE chave = 'whatsapp_numero' AND valor = ?", defaults.whatsapp_numero, WHATSAPP_ANTIGO);
      const temAdmin = await db.get("SELECT 1 AS x FROM users WHERE role = 'admin' LIMIT 1");
      if (!temAdmin) {
        const user = process.env.ADMIN_USER || 'admin';
        const pass = process.env.ADMIN_PASSWORD || 'lispector123';
        await db.run("INSERT INTO users (username, password_hash, role, nome, trocar_senha) VALUES (?, ?, 'admin', 'Administração', 1)", user, await gerarHash(pass));
        console.log(`[lispector] Administrador inicial criado: usuário "${user}". Troque a senha no primeiro acesso.`);
      }
      await db.run("INSERT INTO config (chave, valor) VALUES ('banco_pronto', ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor", VERSAO_BANCO);
    })().catch(e => { preparando = null; throw e; });
  }
  return preparando;
}

module.exports = { db, usarD1, DATA_DIR, getConfig, setConfig, pronto };
