// Armazenamento dos arquivos enviados (fotos e atestados).
// - Na Cloudflare: bucket R2 privado (binding ARQUIVOS), configurado pelo worker com usarR2().
// - No computador: pasta ./data/uploads.
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { DATA_DIR } = require('./db');

let bucket = null;
function usarR2(binding) { bucket = binding; }

const TIPOS = { '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.heic': 'image/heic' };

// Guarda o arquivo enviado (multer, em memória) e devolve o nome gerado
async function guardar(file) {
  const ext = path.extname(file.originalname).toLowerCase();
  const nome = crypto.randomBytes(16).toString('hex') + ext;
  if (bucket) {
    await bucket.put(nome, file.buffer, { httpMetadata: { contentType: TIPOS[ext] || 'application/octet-stream' } });
  } else {
    const dir = path.join(DATA_DIR, 'uploads');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, nome), file.buffer);
  }
  return nome;
}

// Entrega o arquivo para quem tem permissão (a rota verifica antes)
async function enviar(res, nome, baixarComo) {
  nome = path.basename(nome);
  const tipo = TIPOS[path.extname(nome).toLowerCase()] || 'application/octet-stream';
  let dados;
  if (bucket) {
    const obj = await bucket.get(nome);
    if (!obj) return res.sendStatus(404);
    dados = Buffer.from(await obj.arrayBuffer());
  } else {
    const arq = path.join(DATA_DIR, 'uploads', nome);
    if (!fs.existsSync(arq)) return res.sendStatus(404);
    dados = fs.readFileSync(arq);
  }
  res.set('Content-Type', tipo);
  res.set('Cache-Control', 'private, max-age=300');
  if (baixarComo) res.set('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(baixarComo)}`);
  res.send(dados);
}

module.exports = { guardar, enviar, usarR2 };
