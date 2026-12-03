// Botão "Ativar avisos no celular": inscreve este aparelho para receber notificações do site.
(function () {
  const caixa = document.getElementById('push-caixa');
  if (!caixa) return;
  const csrf = caixa.dataset.csrf;
  const msg = document.getElementById('push-msg');
  const bAtivar = document.getElementById('push-ativar'), bTestar = document.getElementById('push-testar'), bSair = document.getElementById('push-sair');
  const mostrar = (el, sim) => { if (el) el.style.display = sim ? '' : 'none'; };
  const dizer = t => { msg.textContent = t; };
  const post = (url, dados) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ _csrf: csrf, ...dados }) });
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const instalado = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    mostrar(bAtivar, false);
    dizer(ios && !instalado
      ? 'No iPhone: toque no botão Compartilhar (quadrado com seta) e depois em "Adicionar à Tela de Início". Abra o site pelo novo ícone da Lispector, entre de novo e toque em "Ativar avisos no celular".'
      : 'Este navegador não recebe notificações. No celular, use o Chrome (Android) ou o Safari (iPhone).');
    return;
  }
  const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
  const paraTexto = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  let reg = null;
  async function estado() {
    reg = await navigator.serviceWorker.register('/sw.js');
    const sub = await reg.pushManager.getSubscription();
    mostrar(bAtivar, !sub); mostrar(bTestar, !!sub); mostrar(bSair, !!sub);
    if (caixa.dataset.compacto) mostrar(caixa, !sub); // na agenda, some depois de ativado
    dizer(sub ? 'Avisos ativados neste aparelho. Você vai receber uma notificação sempre que uma aula sua for marcada, cancelada ou remarcada.'
      : Notification.permission === 'denied' ? 'As notificações estão bloqueadas para este site. Libere nas configurações do navegador (Notificações) e toque em Ativar de novo.'
      : 'Toque em "Ativar avisos no celular" e depois em "Permitir".');
  }
  bAtivar.addEventListener('click', async () => {
    try {
      bAtivar.disabled = true;
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { dizer('Você não permitiu as notificações. Toque de novo e escolha "Permitir".'); return; }
      const { chave } = await (await fetch('/push/chave')).json();
      reg = reg || await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(chave) });
      const r = await post('/push/inscrever', { endpoint: sub.endpoint, p256dh: paraTexto(sub.getKey('p256dh')), auth: paraTexto(sub.getKey('auth')) });
      if (!r.ok) throw new Error('falha ao salvar');
      await post('/push/teste', {});
      await estado();
    } catch (e) { console.error(e); dizer('Não foi possível ativar agora. Tente de novo em instantes.'); }
    finally { bAtivar.disabled = false; }
  });
  bTestar.addEventListener('click', async () => {
    const r = await (await post('/push/teste', {})).json().catch(() => ({}));
    dizer(r.ok ? 'Aviso de teste enviado. Ele deve aparecer em alguns segundos.' : 'O aviso de teste não saiu. Toque em "Desativar" e ative de novo.');
  });
  bSair.addEventListener('click', async () => {
    const sub = reg && await reg.pushManager.getSubscription();
    if (sub) { await post('/push/sair', { endpoint: sub.endpoint }); await sub.unsubscribe(); }
    await estado();
  });
  estado().catch(e => { console.error(e); dizer('Não foi possível verificar os avisos neste aparelho.'); });
})();
