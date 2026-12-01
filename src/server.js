const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cookieSession = require('cookie-session');
const { gerarHash, conferir } = require('./senha');
const { db, getConfig, setConfig, pronto } = require('./db');
const U = require('./util');
const { carregarUsuario, exigirLogin, csrf, flash } = require('./auth');
const { enviar } = require('./storage');
const views = require('./views');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Arquivos de public/ (CSS, imagens, gerador de PDF). Na Cloudflare eles são servidos
// direto pela rede da Cloudflare, antes de chegar aqui.
if (typeof __dirname !== 'undefined') {
  app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: '7d', index: false }));
}
app.use(views.middleware);
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// Prepara o banco e a sessão (cookie assinado) na primeira requisição
let sessao = null;
app.use(async (req, res, next) => {
  await pronto();
  if (!sessao) {
    let segredo = process.env.SESSION_SECRET || await getConfig('session_secret');
    if (!segredo) { segredo = crypto.randomBytes(32).toString('hex'); await setConfig('session_secret', segredo); }
    sessao = cookieSession({
      name: 'lispector', keys: [segredo], httpOnly: true, sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production', maxAge: 1000 * 60 * 60 * 12,
    });
  }
  sessao(req, res, next);
});
app.use(async (req, res, next) => {
  res.set('X-Frame-Options', 'DENY');
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'same-origin');
  res.locals.U = U;
  res.locals.path = req.path;
  const numero = await getConfig('whatsapp_numero');
  const mensagem = await getConfig('whatsapp_mensagem');
  res.locals.whatsappLink = () => `https://wa.me/${numero}?text=${encodeURIComponent(mensagem || '')}`;
  next();
});
app.use(carregarUsuario);
app.use(flash);
app.use(csrf);

const HOME = { admin: '/adm', professor: '/professor', responsavel: '/responsavel', aluno: '/aluno' };

// ---------- Login ----------
app.get('/', (req, res) => res.redirect(req.user ? HOME[req.user.role] : '/login'));

app.get('/login', async (req, res) => {
  if (req.user) return res.redirect(HOME[req.user.role]);
  res.render('login', { erro: null, username: '' });
});

const tentativas = new Map(); // limite simples contra força bruta
app.post('/login', async (req, res) => {
  const chave = req.get('cf-connecting-ip') || req.ip;
  const t = tentativas.get(chave) || { n: 0, ate: 0 };
  if (t.ate > Date.now()) return res.status(429).render('login', { erro: 'Muitas tentativas. Aguarde alguns minutos.', username: '' });
  const username = String(req.body.username || '').trim();
  const u = (await db.get('SELECT * FROM users WHERE username = ?', username));
  if (!u || !await conferir(String(req.body.password || ''), u.password_hash)) {
    t.n += 1; if (t.n >= 8) { t.ate = Date.now() + 10 * 60 * 1000; t.n = 0; }
    tentativas.set(chave, t);
    return res.status(401).render('login', { erro: 'Usuário ou senha incorretos.', username });
  }
  tentativas.delete(chave);
  req.session = { userId: u.id, csrf: crypto.randomBytes(24).toString('hex') };
  res.redirect(HOME[u.role]);
});

app.post('/logout', (req, res) => { req.session = null; res.redirect('/login'); });

// ---------- Conta ----------
app.get('/conta/senha', exigirLogin, (req, res) => res.render('senha', { erro: null }));
app.post('/conta/senha', exigirLogin, async (req, res) => {
  const u = (await db.get('SELECT * FROM users WHERE id = ?', req.user.id));
  const { atual, nova, confirma } = req.body;
  let erro = null;
  if (!await conferir(String(atual || ''), u.password_hash)) erro = 'Senha atual incorreta.';
  else if (!nova || nova.length < 6) erro = 'A nova senha precisa ter pelo menos 6 caracteres.';
  else if (nova !== confirma) erro = 'A confirmação não confere.';
  if (erro) return res.render('senha', { erro });
  (await db.run('UPDATE users SET password_hash = ?, trocar_senha = 0 WHERE id = ?', await gerarHash(nova), u.id));
  req.flash('ok', 'Senha alterada com sucesso.');
  res.redirect(HOME[u.role]);
});

// ---------- Arquivos protegidos ----------
// Foto do professor: visível para o próprio professor e o adm
app.get('/arquivos/foto/:profId', exigirLogin, async (req, res) => {
  const profId = Number(req.params.profId);
  if (req.user.role !== 'admin' && req.user.id !== profId) return res.sendStatus(403);
  const p = (await db.get('SELECT foto FROM professores WHERE user_id = ?', profId));
  if (!p || !p.foto) return res.redirect('/img/sem-foto.svg');
  await enviar(res, p.foto);
});

// Atestado: quem enviou e o adm
app.get('/arquivos/atestado/:id', exigirLogin, async (req, res) => {
  const a = (await db.get('SELECT * FROM atestados WHERE id = ?', req.params.id));
  if (!a) return res.sendStatus(404);
  if (req.user.role !== 'admin' && a.user_id !== req.user.id) return res.sendStatus(403);
  await enviar(res, a.arquivo, a.arquivo_nome || undefined);
});

// ---------- Relatórios (ver; o PDF é gerado no navegador) ----------
function podeVerRelatorio(user, r) {
  if (user.role === 'admin') return true;
  if (user.role === 'professor') return r.professor_id === user.id;
  if (user.role === 'responsavel') return r.responsavel_id === user.id;
  return false; // alunos não veem relatórios: ficam só com os pais
}
async function carregarRelatorio(id) {
  return (await db.get(`
    SELECT r.*, v.professor_id, al.responsavel_id, al.id AS aluno_id
    FROM relatorios r JOIN vinculos v ON v.id = r.vinculo_id JOIN alunos al ON al.id = v.aluno_id
    WHERE r.id = ?`, id));
}
app.get('/relatorios/:id', exigirLogin, async (req, res) => {
  const r = await carregarRelatorio(req.params.id);
  if (!r || !podeVerRelatorio(req.user, r)) return res.status(404).render('erro', { titulo: 'Relatório não encontrado', mensagem: '' });
  res.render('relatorio-ver', { r, baixar: !!req.query.baixar });
});
// ---------- Portais ----------
app.use('/adm', require('./routes/admin'));
app.use('/professor', require('./routes/professor'));
app.use('/responsavel', require('./routes/responsavel'));
app.use('/aluno', require('./routes/aluno'));

app.use((req, res) => res.status(404).render('erro', { titulo: 'Página não encontrada', mensagem: '' }));
app.use((err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    const volta = (req.get('referer') || '/').replace(/^https?:\/\/[^/]+/, '');
    req.flash('erro', 'Arquivo muito grande. O limite é 4 MB (dica: tire a foto com qualidade menor ou envie em PDF).');
    return res.redirect(/^\/[^/\\]/.test(volta) ? volta : '/');
  }
  console.error(err);
  res.status(500).render('erro', { titulo: 'Erro', mensagem: 'Algo deu errado. Tente novamente.' });
});

const PORT = process.env.PORT || 3000;
if (typeof require !== 'undefined' && require.main === module) {
  app.listen(PORT, () => console.log(`[lispector] Site no ar em http://localhost:${PORT}`));
}
module.exports = app;
