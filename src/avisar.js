// Avisos automáticos: aviso no site (fica no topo até tocar em "Ciente")
// + notificação no celular/computador de quem ativou "Avisos no celular".
const { db } = require('./db');
const { enviarPush } = require('./push');

const CONTATO_PADRAO = 'https://lispectorbelem.lispector-belem.workers.dev';
const contatoDe = origem => (/^https:\/\//.test(origem || '') ? origem : CONTATO_PADRAO);
const origemDe = req => `${req.protocol}://${req.get('host')}`;

// extra.aulas = [ids] ou extra.fixaId: o aviso mostra "Ciente" e "Recusar aula"
async function avisarProfessor(professorId, titulo, texto, origem, extra = {}, url = '/professor/agenda') {
  await db.run('INSERT INTO avisos (user_id, titulo, texto, aulas, fixa_id) VALUES (?, ?, ?, ?, ?)', professorId, titulo, texto,
    extra.aulas && extra.aulas.length ? extra.aulas.join(',') : null, extra.fixaId || null);
  await enviarPush(professorId, { titulo, texto, url }, contatoDe(origem));
}

// Para a coordenação (todos os usuários adm). agora = true envia a notificação na hora;
// senão, entra na fila e sai pela rotina automática (para não pesar o servidor gratuito).
async function avisarAdmins(titulo, texto, origem, agora = true, url = '/adm') {
  const adms = await db.all("SELECT id FROM users WHERE role = 'admin'");
  if (!adms.length) return;
  await db.batch(adms.map(a => ['INSERT INTO avisos (user_id, titulo, texto) VALUES (?, ?, ?)', a.id, titulo, texto]));
  for (const a of adms) {
    if (agora) await enviarPush(a.id, { titulo, texto, url }, contatoDe(origem));
    else await db.run('INSERT INTO push_fila (user_id, titulo, texto, url) VALUES (?, ?, ?, ?)', a.id, titulo, texto, url);
  }
}

// Vários professores de uma vez (rotinas automáticas): aviso no site na hora, celular pela fila
async function avisarVarios(userIds, titulo, textoDe, url = '/') {
  if (!userIds.length) return;
  const textos = userIds.map(id => [id, typeof textoDe === 'function' ? textoDe(id) : textoDe]);
  await db.batch(textos.map(([id, t]) => ['INSERT INTO avisos (user_id, titulo, texto) VALUES (?, ?, ?)', id, titulo, t]));
  await db.batch(textos.map(([id, t]) => ['INSERT INTO push_fila (user_id, titulo, texto, url) VALUES (?, ?, ?, ?)', id, titulo, t, url]));
}

// Envia algumas notificações da fila (a rotina roda a cada minuto)
async function processarFila(limite = 4) {
  const itens = await db.all('SELECT * FROM push_fila ORDER BY id LIMIT ?', limite);
  if (!itens.length) return 0;
  await db.run(`DELETE FROM push_fila WHERE id IN (${itens.map(() => '?').join(',')})`, ...itens.map(i => i.id));
  for (const i of itens) await enviarPush(i.user_id, { titulo: i.titulo, texto: i.texto, url: i.url || '/' }, CONTATO_PADRAO);
  return itens.length;
}

module.exports = { avisarProfessor, avisarAdmins, avisarVarios, processarFila, origemDe };
