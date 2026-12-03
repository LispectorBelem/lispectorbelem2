const test = require('node:test');
const assert = require('node:assert');
const U = require('../src/util');

test('aula à tarde: pode cancelar até 12h do dia', () => {
  const aula = { data: '2026-12-10', hora_inicio: '15:00', status: 'confirmada' };
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-10', 11, 59)), true);
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-10', 12, 0, 0)), true);
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-10', 12, 0, 1)), false);
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-09', 20, 0)), true);
});

test('aula de manhã: pode cancelar só até o dia anterior', () => {
  const aula = { data: '2026-12-10', hora_inicio: '09:00', status: 'nao_confirmada' };
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-09', 23, 59)), true);
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-10', 0, 1)), false);
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-10', 7, 0)), false);
});

test('aula às 12h conta como tarde', () => {
  const aula = { data: '2026-12-10', hora_inicio: '12:00', status: 'confirmada' };
  assert.equal(U.prazoCancelamento(aula.data, aula.hora_inicio).periodo, 'tarde');
});

test('aula cancelada ou realizada não pode ser cancelada', () => {
  const ref = U.instanteBelem('2026-01-01');
  assert.equal(U.podeCancelar({ data: '2026-12-10', hora_inicio: '15:00', status: 'cancelada' }, ref), false);
  assert.equal(U.podeCancelar({ data: '2026-12-10', hora_inicio: '15:00', status: 'realizada' }, ref), false);
});

test('CH e valores', () => {
  assert.equal(U.chMinutos('15:00', '16:30'), 90);
  assert.equal(U.fmtCH(90), '1h30');
  assert.equal(U.fmtCH(60), '1h');
  assert.equal(U.valorPorCH(60, 90), 90);
});

test('relatório só libera depois que a aula termina (horário de Belém)', () => {
  // aula de 14:00 às 15:30 em Belém = 17:00 às 18:30 UTC
  assert.strictEqual(U.aulaTerminou('2026-12-01', '15:30', new Date('2026-12-01T18:29:59Z')), false);
  assert.strictEqual(U.aulaTerminou('2026-12-01', '15:30', new Date('2026-12-01T18:30:00Z')), true);
  assert.strictEqual(U.aulaTerminou('2026-12-02', '08:00', new Date('2026-12-01T20:00:00Z')), false);
});

test('prazo semanal do relatório: sábado 14h, ou 21h para quem tem aula no sábado', () => {
  assert.strictEqual(U.sabadoDaSemana('2026-12-01'), '2026-12-05'); // terça -> sábado
  assert.strictEqual(U.sabadoDaSemana('2026-12-05'), '2026-12-05'); // sábado -> mesmo dia
  assert.strictEqual(U.sabadoDaSemana('2026-12-06'), '2026-12-12'); // domingo -> sábado seguinte
  assert.strictEqual(U.prazoRelatorio('2026-12-01', false).toISOString(), '2026-12-05T17:00:00.000Z'); // 14h em Belém
  assert.strictEqual(U.prazoRelatorio('2026-12-01', true).toISOString(), '2026-12-06T00:00:00.000Z');  // 21h em Belém
});

test('disponibilidade menos aulas marcadas', () => {
  assert.deepStrictEqual(U.subtrairHorarios('09:00', '19:00', [['16:00', '17:00']]), [['09:00', '16:00'], ['17:00', '19:00']]);
  assert.deepStrictEqual(U.subtrairHorarios('09:00', '10:00', [['08:00', '11:00']]), []);
});

test('notificação no celular: mensagem criptografada no padrão Web Push (RFC 8291) e assinatura VAPID válida', async () => {
  const os = require('os'); const fs = require('fs'); const path = require('path');
  process.env.DATA_DIR = process.env.DATA_DIR || fs.mkdtempSync(path.join(os.tmpdir(), 'lispector-push-'));
  const nc = require('crypto');
  const { pronto } = require('../src/db');
  await pronto();
  const push = require('../src/push');
  // "celular" de teste: chaves do navegador
  const ua = nc.createECDH('prime256v1'); ua.generateKeys();
  const auth = nc.randomBytes(16);
  const b64u = b => Buffer.from(b).toString('base64url');
  const corpo = Buffer.from(await push.criptografar('{"titulo":"Aula remarcada"}', b64u(ua.getPublicKey()), b64u(auth)));
  // o celular decifra (implementação independente, com node:crypto)
  const salt = corpo.subarray(0, 16), idlen = corpo[20], asPub = corpo.subarray(21, 21 + idlen), cifrado = corpo.subarray(21 + idlen);
  const shared = ua.computeSecret(asPub);
  const ikm = Buffer.from(nc.hkdfSync('sha256', shared, auth, Buffer.concat([Buffer.from('WebPush: info\0'), ua.getPublicKey(), asPub]), 32));
  const cek = Buffer.from(nc.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
  const nonce = Buffer.from(nc.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
  const d = nc.createDecipheriv('aes-128-gcm', cek, nonce);
  d.setAuthTag(cifrado.subarray(cifrado.length - 16));
  const claro = Buffer.concat([d.update(cifrado.subarray(0, cifrado.length - 16)), d.final()]);
  assert.equal(claro.subarray(0, -1).toString(), '{"titulo":"Aula remarcada"}');
  assert.equal(claro[claro.length - 1], 2);
  // assinatura VAPID confere com a chave pública do site
  const jwt = await push.jwtVapid('https://fcm.googleapis.com/fcm/send/abc', 'https://exemplo.com');
  const [h, c, s] = jwt.split('.');
  const pub = Buffer.from(await push.chavePublica(), 'base64url');
  const chave = nc.createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33)) }, format: 'jwk' });
  assert.ok(nc.verify('sha256', Buffer.from(`${h}.${c}`), { key: chave, dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url')));
  assert.equal(JSON.parse(Buffer.from(c, 'base64url')).aud, 'https://fcm.googleapis.com');
});
