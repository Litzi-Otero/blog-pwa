self.addEventListener('push', (event) => {
  const data = event.data.json();
  const { title, body } = data;

  const options = {
    body,
    icon: '/icon.png', // Opcional: ruta a un ícono para la notificación
    badge: '/badge.png', // Opcional: badge para la notificación
    vibrate: [200, 100, 200], // Vibración (opcional)
    data: {
      url: 'http://localhost:3000', // URL a abrir al hacer clic en la notificación
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url) // Abrir la URL al hacer clic
  );
});