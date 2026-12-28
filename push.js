// Ayarlar penceresine akşam hatırlatması butonu ekler.
(() => {
  const box = document.querySelector('#settings');
  const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'secondary', textContent: 'Akşam 22:00 hatırlatmasını aç' });
  const note = Object.assign(document.createElement('p'), { className: 'hint' });
  box.append(btn, note);
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (!supported) {
    btn.hidden = true;
    note.textContent = 'Hatırlatma için siteyi Safari’de Paylaş → Ana Ekrana Ekle ile ekleyip o ikondan aç.';
    return;
  }
  const api = async body => {
    const r = await fetch('/api/push', body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('Sunucuya ulaşılamadı.');
    return r.json();
  };
  const toBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  let key;
  const ready = navigator.serviceWorker.register('/sw.js').then(async () => { key = (await api()).key; });
  ready.catch(() => {});
  btn.onclick = async () => {
    try {
      // İzin, dokunuşun hemen ardından istenmeli (iOS kuralı).
      if (await Notification.requestPermission() !== 'granted') { note.textContent = 'Bildirim izni verilmedi.'; return; }
      await ready;
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(key) });
      await api({ sub });
      note.textContent = 'Hatırlatma açık. Her akşam bildirim gelecek.';
    } catch (e) { note.textContent = 'Açılamadı: ' + e.message; }
  };
})();
