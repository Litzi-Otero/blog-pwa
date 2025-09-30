self.addEventListener('install', function(event) {
  console.log('Service Worker instalado');
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', function(event) {
  console.log('Service Worker activado');
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function(event) {
  console.log('Notificación push recibida:', event);
  const data = event.data ? event.data.json() : { title: 'PatoPost', body: 'Nueva notificación' };
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icon-192.png'
    })
  );
});

self.addEventListener('notificationclick', function(event) {
  console.log('Notificación clicada:', event.notification);
  event.notification.close();
  event.waitUntil(
    clients.openWindow('/')
  );
});