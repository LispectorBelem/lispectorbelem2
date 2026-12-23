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
// Cabeçalhos de segurança: o navegador só carrega coisas do próprio site,
// o site não pode ser aberto dentro de outro (contra golpes de clique) e só funciona em HTTPS.
const CSP = ["default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
  "font-src 'self' data:", "connect-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self' https://wa.me https://api.whatsapp.com",
  "frame-ancestors 'none'"].join('; ');
app.use(async (req, res, next) => {
  res.set('Content-Security-Policy', CSP);
  res.set('X-Frame-Options', 'DENY');
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'same-origin');
  res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.set('Cross-Origin-Opener-Policy', 'same-origin');
  if (process.env.NODE_ENV === 'production') res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  // Páginas com dados pessoais não ficam guardadas no navegador nem em caches
  res.set('Cache-Control', 'no-store');
  res.locals.U = U;
  res.locals.I = require('./icones');
  res.locals.path = req.path;
  const numero = await getConfig('whatsapp_numero');
  const mensagem = await getConfig('whatsapp_mensagem');
  res.locals.whatsappLink = () => `https://wa.me/${numero}?text=${encodeURIComponent(mensagem || '')}`;
  next();
});
app.use(carregarUsuario);
app.use(flash);
app.use(csrf);
// Renova as aulas fixas na agenda (no máximo a cada 30 minutos)
app.use(async (req, res, next) => {
  if (req.user && req.method === 'GET') await require('./services').gerarAulasFixas();
  next();
});
// Avisos pendentes (ex.: correção de CH): aparecem em todas as páginas até clicar em "Ciente"
app.use(async (req, res, next) => {
  res.locals.avisos = req.user && req.method === 'GET'
    ? await db.all('SELECT * FROM avisos WHERE user_id = ? AND ciente_em IS NULL ORDER BY id', req.user.id) : [];
  next();
});
// ---------- Avisos no celular (notificações) ----------
const push = require('./push');
app.get('/push/chave', exigirLogin, async (req, res) => res.json({ chave: await push.chavePublica() }));
app.post('/push/inscrever', exigirLogin, async (req, res) => {
  const { endpoint, p256dh, auth } = req.body;
  if (!/^https:\/\/[^\s]{10,900}$/.test(endpoint || '') || !/^[\w-]{60,120}$/.test(p256dh || '') || !/^[\w-]{16,40}$/.test(auth || '')) return res.status(400).json({ ok: false });
  await db.run(`INSERT INTO push_inscricoes (user_id, endpoint, p256dh, auth, aparelho) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth`, req.user.id, endpoint, p256dh, auth, String(req.get('user-agent') || '').slice(0, 200));
  res.json({ ok: true });
});
app.post('/push/sair', exigirLogin, async (req, res) => {
  await db.run('DELETE FROM push_inscricoes WHERE endpoint = ? AND user_id = ?', String(req.body.endpoint || ''), req.user.id);
  res.json({ ok: true });
});
app.post('/push/teste', exigirLogin, async (req, res) => {
  const n = await push.enviarPush(req.user.id, { titulo: 'Lispector Belém', texto: 'Teste: os avisos no celular estão funcionando!', url: '/' }, `https://${req.get('host')}`);
  res.json({ ok: n > 0, enviados: n });
});

const voltarAoReferer = (req, res) => {
  const volta = (req.get('referer') || '/').replace(/^https?:\/\/[^/]+/, '');
  res.redirect(/^\/[^/\\]/.test(volta) ? volta : '/');
};
// Aulas/fixa de um aviso que pertencem a este professor
async function aulasDoAviso(av, profId) {
  const ids = String(av.aulas || '').split(',').map(Number).filter(Boolean);
  const aulas = ids.length ? await db.all(`SELECT a.id FROM aulas a JOIN vinculos v ON v.id = a.vinculo_id WHERE v.professor_id = ? AND a.id IN (${ids.map(() => '?').join(',')})`, profId, ...ids) : [];
  const fixa = av.fixa_id ? await db.get('SELECT f.id FROM fixas f JOIN vinculos v ON v.id = f.vinculo_id WHERE f.id = ? AND v.professor_id = ?', av.fixa_id, profId) : null;
  return { ids: aulas.map(a => a.id), fixa };
}
app.post('/avisos/:id/ciente', exigirLogin, async (req, res) => {
  const av = await db.get('SELECT * FROM avisos WHERE id = ? AND user_id = ? AND ciente_em IS NULL', req.params.id, req.user.id);
  if (av) {
    await db.run("UPDATE avisos SET ciente_em = datetime('now','-3 hours') WHERE id = ?", av.id);
    // Aula nova: "Ciente" fica registrado na agenda (a coordenação não recebe mensagem)
    if (req.user.role === 'professor' && (av.aulas || av.fixa_id)) {
      const { ids, fixa } = await aulasDoAviso(av, req.user.id);
      if (ids.length) await db.run(`UPDATE aulas SET ciente_em = datetime('now','-3 hours') WHERE id IN (${ids.map(() => '?').join(',')})`, ...ids);
      if (fixa) await db.batch([["UPDATE fixas SET ciente_em = datetime('now','-3 hours') WHERE id = ?", fixa.id],
        ["UPDATE aulas SET ciente_em = datetime('now','-3 hours') WHERE fixa_id = ? AND ciente_em IS NULL", fixa.id]]);
    }
  }
  voltarAoReferer(req, res);
});
// Professor recusa a aula nova: a coordenação recebe na hora (aviso no site + celular)
app.post('/avisos/:id/recusar', exigirLogin, async (req, res) => {
  const av = await db.get('SELECT * FROM avisos WHERE id = ? AND user_id = ? AND ciente_em IS NULL', req.params.id, req.user.id);
  if (!av || req.user.role !== 'professor' || !(av.aulas || av.fixa_id)) return voltarAoReferer(req, res);
  const motivo = String(req.body.motivo || '').trim().slice(0, 500);
  const { ids, fixa } = await aulasDoAviso(av, req.user.id);
  const itens = [["UPDATE avisos SET ciente_em = datetime('now','-3 hours') WHERE id = ?", av.id]];
  if (ids.length) itens.push([`UPDATE aulas SET recusada_em = datetime('now','-3 hours'), recusa_motivo = ? WHERE id IN (${ids.map(() => '?').join(',')})`, motivo || null, ...ids]);
  if (fixa) {
    itens.push(["UPDATE fixas SET recusada_em = datetime('now','-3 hours'), recusa_motivo = ? WHERE id = ?", motivo || null, fixa.id]);
    itens.push(["UPDATE aulas SET recusada_em = datetime('now','-3 hours'), recusa_motivo = ? WHERE fixa_id = ? AND data >= ? AND status <> 'cancelada'", motivo || null, fixa.id, U.hoje()]);
  }
  await db.batch(itens);
  const prof = await db.get('SELECT nome_completo FROM professores WHERE user_id = ?', req.user.id);
  const { avisarAdmins, origemDe } = require('./avisar');
  await avisarAdmins(`AULA RECUSADA por ${prof ? prof.nome_completo : req.user.nome}`,
    `${av.titulo}: ${av.texto}${motivo ? `\nMotivo: ${motivo}` : ''}\nVeja na Agenda e remarque com outro professor ou outro horário.`, origemDe(req), true, '/adm/agenda');
  req.flash('ok', 'Aula recusada. A coordenação já foi avisada.');
  voltarAoReferer(req, res);
});

const HOME = { admin: '/adm', professor: '/professor' };
// Só a gestão e os professores entram no site. Pais e alunos ficam apenas no cadastro.
const PODE_ENTRAR = ['admin', 'professor'];

// ---------- Login ----------
app.get('/', (req, res) => res.redirect(req.user ? HOME[req.user.role] : '/login'));

app.get('/login', async (req, res) => {
  if (req.user) return res.redirect(HOME[req.user.role]);
  res.render('login', { erro: null, username: '' });
});

// Proteção contra quem tenta adivinhar senhas: depois de 5 erros seguidos no mesmo usuário
// (ou 20 do mesmo endereço de internet), o login fica bloqueado por 15 minutos.
// Fica guardado no banco, então vale para todos os servidores da Cloudflare.
const LIMITES = { usuario: 5, ip: 20 }, BLOQUEIO_MS = 15 * 60 * 1000;
async function bloqueado(chaves) {
  const agora = Date.now();
  for (const c of chaves) { const t = await db.get('SELECT bloqueado_ate FROM login_tentativas WHERE chave = ?', c); if (t && t.bloqueado_ate > agora) return true; }
  return false;
}
async function registrarErro(chave, limite) {
  const agora = Date.now();
  const t = await db.get('SELECT * FROM login_tentativas WHERE chave = ?', chave);
  // Erros antigos (mais de 1 hora) não contam
  const n = (t && agora - t.atualizado < 60 * 60 * 1000 ? t.n : 0) + 1;
  const ate = n >= limite ? agora + BLOQUEIO_MS : 0;
  await db.run(`INSERT INTO login_tentativas (chave, n, bloqueado_ate, atualizado) VALUES (?, ?, ?, ?)
    ON CONFLICT(chave) DO UPDATE SET n = excluded.n, bloqueado_ate = excluded.bloqueado_ate, atualizado = excluded.atualizado`, chave, ate ? 0 : n, ate, agora);
}
app.post('/login', async (req, res) => {
  const username = String(req.body.username || '').trim().slice(0, 80);
  const chaves = ['ip:' + (req.get('cf-connecting-ip') || req.ip), 'u:' + username.toLowerCase()];
  if (await bloqueado(chaves)) return res.status(429).render('login', { erro: 'Muitas tentativas erradas. Por segurança, o acesso foi bloqueado por 15 minutos.', username: '' });
  const u = (await db.get('SELECT * FROM users WHERE username = ?', username));
  if (u && !PODE_ENTRAR.includes(u.role)) return res.status(403).render('login', { erro: 'O acesso ao site é só para a gestão e os professores.', username: '' });
  if (!u || !await conferir(String(req.body.password || ''), u.password_hash)) {
    await registrarErro(chaves[0], LIMITES.ip);
    await registrarErro(chaves[1], LIMITES.usuario);
    return res.status(401).render('login', { erro: 'Usuário ou senha incorretos.', username });
  }
  await db.run('DELETE FROM login_tentativas WHERE chave = ?', chaves[1]);
  req.session = { userId: u.id, v: u.sessao_versao || 0, csrf: crypto.randomBytes(24).toString('hex') };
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
  else if (!nova || nova.length < 8) erro = 'A nova senha precisa ter pelo menos 8 caracteres.';
  else if (!/[a-zA-Z]/.test(nova) || !/[0-9]/.test(nova)) erro = 'Use letras e números na nova senha.';
  else if (nova === atual) erro = 'A nova senha precisa ser diferente da atual.';
  else if (nova !== confirma) erro = 'A confirmação não confere.';
  if (erro) return res.render('senha', { erro });
  // Trocar a senha desconecta os outros aparelhos (quem tiver uma sessão antiga sai)
  const versao = (u.sessao_versao || 0) + 1;
  (await db.run('UPDATE users SET password_hash = ?, trocar_senha = 0, sessao_versao = ? WHERE id = ?', await gerarHash(nova), versao, u.id));
  req.session.v = versao;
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
  if (user.role === 'responsavel') return r.responsavel_id === user.id && r.situacao === 'enviado';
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
// ---------- Agenda do professor para Google Agenda / celular (link secreto, sem login) ----------
app.get('/calendario/:arquivo', async (req, res) => {
  const token = String(req.params.arquivo).replace(/\.ics$/, '');
  if (!/^[a-f0-9]{32,64}$/.test(token)) return res.sendStatus(404);
  const prof = await db.get('SELECT user_id, nome_completo FROM professores WHERE cal_token = ?', token);
  if (!prof) return res.sendStatus(404);
  const S = require('./services');
  const aulas = await S.listarAulas({ professorId: prof.user_id, inicio: U.addDays(U.hoje(), -30), fim: U.addDays(U.hoje(), 120), incluirCanceladas: false });
  const agora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const linhas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lispector Belem//Agenda//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:' + U.icsTexto('Aulas Lispector – ' + prof.nome_completo), 'X-WR-TIMEZONE:America/Belem', 'REFRESH-INTERVAL;VALUE=DURATION:PT6H'];
  for (const a of aulas) {
    linhas.push('BEGIN:VEVENT', `UID:aula-${a.id}@lispectorbelem`, 'DTSTAMP:' + agora,
      'DTSTART:' + U.icsData(a.data, a.hora_inicio), 'DTEND:' + U.icsData(a.data, a.hora_fim),
      'SUMMARY:' + U.icsTexto(`Aula: ${a.aluno_nome} (${a.disciplina})${a.status === 'nao_confirmada' ? ' – a confirmar' : ''}`),
      'DESCRIPTION:' + U.icsTexto(`Lispector Belém – ${U.STATUS[a.status]}`),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + U.icsTexto('Aula em 1 hora'), 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT');
  }
  linhas.push('END:VCALENDAR');
  res.set('Content-Type', 'text/calendar; charset=utf-8');
  res.set('Cache-Control', 'private, max-age=900');
  res.send(linhas.join('\r\n') + '\r\n');
});

// ---------- Portais ----------
app.use('/adm', require('./routes/admin'));
app.use('/professor', require('./routes/professor'));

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
