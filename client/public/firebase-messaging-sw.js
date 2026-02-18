/**
 * Firebase Cloud Messaging Service Worker
 * Recebe notificações push em background
 */

importScripts('https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/12.9.0/firebase-messaging.js');

// Inicializar Firebase (configuração será injetada pelo app)
const firebaseConfig = {
  // Será preenchido pelo app
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Receber mensagens em background
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message:', payload);

  const notificationTitle = payload.notification.title || 'ElCorretor';
  const notificationOptions = {
    body: payload.notification.body || 'Nova notificação',
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    tag: 'elcorretor-notification',
    requireInteraction: false,
    data: payload.data || {},
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Clicar na notificação
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification clicked:', event);

  event.notification.close();

  const urlToOpen = event.notification.data.link || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Procurar por uma aba aberta
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      // Se não encontrar, abrir nova aba
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
