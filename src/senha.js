// Senhas: PBKDF2-SHA256 pela Web Crypto (funciona igual no Node e na Cloudflare).
// O número de repetições é ajustado ao limite de processamento do plano gratuito da Cloudflare.
const ITERACOES = 20000;
const subtle = globalThis.crypto.subtle;
const b64 = buf => Buffer.from(buf).toString('base64');

async function derivar(senha, sal, iter) {
  const chave = await subtle.importKey('raw', new TextEncoder().encode(String(senha)), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iter }, chave, 256));
}

async function gerarHash(senha) {
  const sal = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return ['pbkdf2', ITERACOES, b64(sal), b64(await derivar(senha, sal, ITERACOES))].join('$');
}

async function conferir(senha, hash) {
  const [tipo, iter, sal, esperado] = String(hash || '').split('$');
  if (tipo !== 'pbkdf2') return false;
  const obtido = await derivar(senha, new Uint8Array(Buffer.from(sal, 'base64')), Number(iter));
  const alvo = Buffer.from(esperado, 'base64');
  if (alvo.length !== obtido.length) return false;
  let dif = 0;
  for (let i = 0; i < alvo.length; i++) dif |= alvo[i] ^ obtido[i];
  return dif === 0;
}

module.exports = { gerarHash, conferir };
