// Desenha as telas a partir das funções pré-compiladas (src/views.generated.js).
const path = require('path').posix;
const telas = require('./views.generated');

function render(nome, dados) {
  const fn = telas[nome];
  if (!fn) throw new Error('Tela não encontrada: ' + nome);
  const include = (rel, extra) => render(path.normalize(path.join(path.dirname(nome), rel)), { ...dados, ...(extra || {}) });
  return fn(dados, null, include);
}

// Substitui res.render do Express (que procuraria os arquivos no disco)
function middleware(req, res, next) {
  res.render = (nome, dados = {}) => {
    const html = render(nome, { ...req.app.locals, ...res.locals, ...dados });
    res.type('html').send(html);
  };
  next();
}

module.exports = { render, middleware };
