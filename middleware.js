// Giriş yapmayana sayfa, dosya ve API gönderilmez (giriş ekranı hariç).
const OPEN = ['/admin', '/admin.html', '/api/admin', '/favicon.ico', '/sw.js', '/manifest.webmanifest', '/icon.png', '/api/remind'];
const enc = new TextEncoder();

async function valid(req) {
  const env = process.env;
  const c = (req.headers.get('cookie') || '').match(/(?:^|; )ms=([^;]+)/)?.[1] || '';
  const [exp, ver, sig] = c.split('.');
  if (!env.SESSION_SECRET || !/^[0-9a-f]{64}$/.test(sig || '') || !(Date.now() < Number(exp))) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const bytes = Uint8Array.from(sig.match(/../g), h => parseInt(h, 16));
  if (!(await crypto.subtle.verify('HMAC', key, bytes, enc.encode(`${exp}.${ver}`)))) return false;
  // Şifre değiştiyse eski oturumlar geçersiz
  const r = await fetch(env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN}` },
    body: JSON.stringify(['GET', 'admin:ver'])
  });
  const j = await r.json();
  return !j.error && ver === String(j.result || 0);
}

export default async function middleware(req) {
  const url = new URL(req.url);
  if (OPEN.includes(url.pathname)) return;
  if (await valid(req).catch(() => false)) return;
  if (url.pathname.startsWith('/api/')) return Response.json({ error: 'Giriş yapman gerekiyor.' }, { status: 401 });
  return Response.redirect(new URL('/admin.html?next=defter', url), 307);
}
