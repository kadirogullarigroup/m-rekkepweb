self.addEventListener('push', e => {
  const body = e.data ? e.data.text() : 'Bugün anı defterine ne ekleyeceksin?';
  e.waitUntil(self.registration.showNotification('Mürekkep', { body, icon: '/icon.png' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow('/'));
});
