/* =========================================================
   MJ AGENCY — Le service worker du tableau de bord

   Il ne fait qu'une chose : afficher les alertes envoyées par le
   serveur (nouvelle demande, résumé du lundi), même quand le tableau
   de bord est fermé. Aucune mise en cache : /stats doit toujours
   montrer des chiffres frais.
   ========================================================= */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { texte: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titre || 'MJ Agency', {
    body: d.texte || '',
    icon: '/assets/img/app/icone-192.png',
    badge: '/assets/img/app/icone-192.png',
    tag: d.tag || 'mj',
    renotify: true,
    data: { url: d.url || '/stats' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/stats', self.location.origin).href;
  /* Une alerte de demande porte l'adresse /stats#d-123 : si le tableau
     de bord est déjà ouvert, on lui dit quelle demande ouvrir ; sinon on
     l'ouvre directement sur elle. */
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(fenetres => {
    for (const f of fenetres) {
      if (f.url.startsWith(self.location.origin + '/stats') && 'focus' in f) {
        f.postMessage({ ouvrir: url });
        return f.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
