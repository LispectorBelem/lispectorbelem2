// Notificações no celular/computador (Web Push), grátis e sem serviço externo pago.
// O professor toca em "Ativar avisos no celular" uma vez; depois, toda mudança na agenda
// dele chega como notificação, mesmo com o site fechado.
// Padrões usados: RFC 8291 (criptografia da mensagem) e RFC 8292 (VAPID).
const { db, getConfig, setConfig } = require('./db');

const sutil = () => globalThis.crypto.subtle;
const enc = new TextEncoder();
const b64url = buf => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64url = s => new Uint8Array(Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64'));
const juntar = (...partes) => { const n = partes.reduce((s, p) => s + p.length, 0); const o = new Uint8Array(n); let i = 0; for (const p of partes) { o.set(p, i); i += p.length; } return o; };

// Chaves VAPID do site: criadas sozinhas no primeiro uso e guardadas no banco
let chaves = null;
async function chavesVapid() {
  if (chaves) return chaves;
  let jwk = await getConfig('vapid_jwk');
  if (!jwk) {
    const par = await sutil().generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    jwk = JSON.stringify(await sutil().exportKey('jwk', par.privateKey));
    await setConfig('vapid_jwk', jwk);
    jwk = (await getConfig('vapid_jwk')) || jwk; // se dois acessos criaram ao mesmo tempo, vale o gravado
  }
  const priv = JSON.parse(jwk);
  const privada = await sutil().importKey('jwk', priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const publica = b64url(juntar(new Uint8Array([4]), deB64url(priv.x), deB64url(priv.y)));
  chaves = { privada, publica };
  return chaves;
}
async function chavePublica() { return (await chavesVapid()).publica; }

const jwtCache = new Map(); // a assinatura vale 12h: reaproveita para não gastar processamento
async function jwtVapid(endpoint, contato) {
  const aud = new URL(endpoint).origin;
  const c = jwtCache.get(aud + '|' + contato);
  if (c && c.ate > Date.now()) return c.jwt;
  const jwt = await novoJwt(endpoint, contato);
  jwtCache.set(aud + '|' + contato, { jwt, ate: Date.now() + 6 * 3600 * 1000 });
  return jwt;
}
async function novoJwt(endpoint, contato) {
  const { privada } = await chavesVapid();
  const cab = b64url(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const corpo = b64url(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contato })));
  const assinatura = await sutil().sign({ name: 'ECDSA', hash: 'SHA-256' }, privada, enc.encode(`${cab}.${corpo}`));
  return `${cab}.${corpo}.${b64url(assinatura)}`;
}

async function hkdf(salt, ikm, info, bits) {
  const k = await sutil().importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await sutil().deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, bits));
}

// Criptografa a mensagem para uma inscrição (aes128gcm, RFC 8291)
async function criptografar(texto, p256dh, auth) {
  const uaPublica = deB64url(p256dh);
  const segredo = deB64url(auth);
  const efemera = await sutil().generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublica = new Uint8Array(await sutil().exportKey('raw', efemera.publicKey));
  const uaChave = await sutil().importKey('raw', uaPublica, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const compartilhado = new Uint8Array(await sutil().deriveBits({ name: 'ECDH', public: uaChave }, efemera.privateKey, 256));
  const ikm = await hkdf(segredo, compartilhado, juntar(enc.encode('WebPush: info\0'), uaPublica, asPublica), 256);
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 128);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 96);
  const chave = await sutil().importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cifrado = new Uint8Array(await sutil().encrypt({ name: 'AES-GCM', iv: nonce }, chave, juntar(enc.encode(texto), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // 4096
  return juntar(salt, rs, new Uint8Array([asPublica.length]), asPublica, cifrado);
}

// Envia { titulo, texto, url } para todos os aparelhos do usuário. Nunca derruba a página se falhar.
async function enviarPush(userId, msg, contato) {
  let lista = [];
  try { lista = await db.all('SELECT * FROM push_inscricoes WHERE user_id = ?', userId); } catch (e) { return 0; }
  let enviados = 0;
  for (const s of lista) {
    try {
      const corpo = await criptografar(JSON.stringify(msg), s.p256dh, s.auth);
      const r = await fetch(s.endpoint, {
        method: 'POST',
        headers: { Authorization: `vapid t=${await jwtVapid(s.endpoint, contato)}, k=${await chavePublica()}`, 'Content-Encoding': 'aes128gcm',
          'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' },
        body: corpo,
      });
      if (r.status === 404 || r.status === 410) await db.run('DELETE FROM push_inscricoes WHERE id = ?', s.id); // aparelho desativou
      else if (r.ok) enviados++;
      else console.log('[push] resposta', r.status, await r.text().catch(() => ''));
    } catch (e) { console.log('[push] falhou:', e && e.message); }
  }
  return enviados;
}

module.exports = { chavePublica, enviarPush, criptografar, jwtVapid, b64url, deB64url };
