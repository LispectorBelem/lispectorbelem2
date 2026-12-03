// Aviso automático ao professor quando a agenda dele muda (marcada, cancelada, remarcada...):
// 1) aviso no site, que fica no topo até ele tocar em "Ciente";
// 2) notificação no celular/computador, se ele ativou "Avisos no celular".
const { db } = require('./db');
const { enviarPush } = require('./push');

async function avisarProfessor(professorId, titulo, texto, origem, url = '/professor/agenda') {
  await db.run('INSERT INTO avisos (user_id, titulo, texto) VALUES (?, ?, ?)', professorId, titulo, texto);
  const contato = /^https:\/\//.test(origem || '') ? origem : 'https://lispectorbelem.lispector-belem.workers.dev';
  await enviarPush(professorId, { titulo, texto, url }, contato);
}
const origemDe = req => `${req.protocol}://${req.get('host')}`;

module.exports = { avisarProfessor, origemDe };
