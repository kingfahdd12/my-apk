self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => self.clients.claim());
self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window'}).then(clients=>{
    if (clients.length) clients[0].focus();
    else self.clients.openWindow('/');
  }));
});
