// Ponto de entrada na Cloudflare Workers.
// Liga o banco D1 (binding DB) e o bucket R2 (binding ARQUIVOS) e entrega cada visita ao Express.
// A cada minuto a Cloudflare chama "scheduled": avisos automáticos e notificações na fila.
import { env } from 'cloudflare:workers';
import { handleAsNodeRequest } from 'cloudflare:node';
import app from './server.js';
import { usarD1, pronto } from './db.js';
import { usarR2 } from './storage.js';
import { rodarRotinas } from './rotinas.js';

usarD1(env.DB);
usarR2(env.ARQUIVOS);
app.listen(3000);

export default {
  async fetch(request) {
    // Informa ao Express se a visita veio por https (necessário para o cookie seguro do login)
    const headers = new Headers(request.headers);
    headers.set('x-forwarded-proto', new URL(request.url).protocol.replace(':', ''));
    return handleAsNodeRequest(3000, new Request(request, { headers }));
  },
  async scheduled(event, _env, ctx) {
    ctx.waitUntil((async () => { await pronto(); await rodarRotinas(new Date(event.scheduledTime)); })());
  },
};
