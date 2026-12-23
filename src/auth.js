const crypto = require('crypto');
const path = require('path');
const multer = require('multer');
const { db } = require('./db');

// Carrega o usuário logado em req.user / res.locals.user
async function carregarUsuario(req, res, next) {
  res.locals.user = null;
  if (req.session && req.session.userId) {
    const u = (await db.get('SELECT id, username, role, nome, trocar_senha, sessao_versao FROM users WHERE id = ?', req.session.userId));
    // A sessão só vale se for da versão atual (trocar a senha encerra as sessões antigas)
    // Pais e alunos não entram mais no site (ficam só no cadastro)
    if (u && ['admin', 'professor'].includes(u.role) && (u.sessao_versao || 0) === (req.session.v || 0)) { req.user = u; res.locals.user = u; } else { req.session.userId = null; req.session.v = null; }
  }
  next();
}

function exigirLogin(req, res, next) {
  if (!req.user) return res.redirect('/login');
  if (req.user.trocar_senha && !['/conta/senha', '/logout'].includes(req.path) && req.method === 'GET') {
    return res.redirect('/conta/senha');
  }
  next();
}

// Cada perfil só entra na sua própria área
function exigirPerfil(...roles) {
  return async (req, res, next) => {
    if (!req.user) return res.redirect('/login');
    if (!roles.includes(req.user.role)) return res.status(403).render('erro', { titulo: 'Acesso negado', mensagem: 'Você não tem permissão para acessar esta página.' });
    next();
  };
}

// Proteção CSRF simples (token por sessão)
function csrf(req, res, next) {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString('hex');
  res.locals.csrf = req.session.csrf;
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    const token = (req.body && req.body._csrf) || req.query._csrf || req.get('x-csrf-token');
    if (token !== req.session.csrf) {
      return res.status(403).render('erro', { titulo: 'Sessão expirada', mensagem: 'Recarregue a página e tente novamente.' });
    }
  }
  next();
}

// Mensagens de aviso entre redirecionamentos
function flash(req, res, next) {
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  // Botões "Avisar professor pelo WhatsApp" depois de mudanças na agenda (só a coordenação)
  res.locals.whats = req.session.whats || null;
  delete req.session.whats;
  req.flash = (tipo, texto) => { req.session.flash = { tipo, texto }; };
  next();
}

// Upload de arquivos (atestados e fotos). Ficam na memória e depois vão para o
// armazenamento (Cloudflare R2 em produção, pasta ./data/uploads no computador).
// Só são entregues por rotas que verificam a permissão.
const TIPOS_DOC = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.heic'];
const TIPOS_IMG = ['.jpg', '.jpeg', '.png', '.webp'];
function uploader(tipos) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024 }, // arquivos pequenos: ficam na memória do servidor até irem para o R2
    fileFilter: (req, file, cb) => cb(null, tipos.includes(path.extname(file.originalname).toLowerCase())),
  });
}
const uploadDoc = uploader(TIPOS_DOC);
const uploadFoto = uploader(TIPOS_IMG);

module.exports = { carregarUsuario, exigirLogin, exigirPerfil, csrf, flash, uploadDoc, uploadFoto };
