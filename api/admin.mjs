import crypto from 'node:crypto';
const env = process.env;
const REDIS_URL = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
const REDIS_TOKEN = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
const USER = env.ADMIN_USER || 'şuheda';
const MAIL = env.ADMIN_EMAIL || 'muratakb6169@gmail.com';
const SITE = env.SITE_URL || 'https://murekkep-ten.vercel.app';

async function redis(...cmd) {
  const r = await fetch(REDIS_URL, { method: 'POST', headers: { Authorization: `Bearer ${REDIS_TOKEN}` }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const mac = s => crypto.createHmac('sha256', env.SESSION_SECRET).update(s).digest('hex');
const same = (a, b) => crypto.timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));
const norm = s => String(s || '').trim().normalize('NFC').toLocaleLowerCase('tr');
const hash = (p, salt = crypto.randomBytes(16).toString('hex')) => `${salt}:${crypto.scryptSync(p, salt, 32).toString('hex')}`;

async function passwordOk(p) {
  const saved = await redis('GET', 'admin:pass');
  if (saved) return same(hash(p, saved.split(':')[0]), saved);
  return !!env.ADMIN_PASSWORD && same(p, env.ADMIN_PASSWORD);
}
async function limited(key, max, seconds) {
  const n = await redis('INCR', key);
  if (n === 1) await redis('EXPIRE', key, seconds);
  return n > max;
}
async function cookie(res, age) {
  const data = `${Date.now() + age * 1000}.${(await redis('GET', 'admin:ver')) || 0}`;
  res.setHeader('Set-Cookie', `ms=${data}.${mac(data)}; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=${age}`);
}
async function loggedIn(req) {
  const [exp, ver, sig] = ((req.headers.cookie || '').match(/(?:^|; )ms=([^;]+)/)?.[1] || '').split('.');
  if (!sig || !same(sig, mac(`${exp}.${ver}`)) || Date.now() > Number(exp)) return false;
  return ver === String((await redis('GET', 'admin:ver')) || 0);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const send = (code, body) => res.status(code).json(body);
  try {
    if (!REDIS_URL || !REDIS_TOKEN || !env.SESSION_SECRET) return send(500, { error: 'Sunucu ayarları eksik (Upstash veya SESSION_SECRET).' });
    if (req.method !== 'POST' || !String(req.headers['content-type']).startsWith('application/json')) return send(405, { error: 'Geçersiz istek.' });
    const b = req.body || {};
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0];

    if (b.action === 'login') {
      if (await limited(`rl:login:${ip}`, 5, 900)) return send(429, { error: 'Çok fazla deneme. 15 dakika sonra tekrar dene.' });
      if (norm(b.user) !== norm(USER) || !(await passwordOk(String(b.password || '')))) return send(401, { error: 'Kullanıcı adı veya şifre yanlış.' });
      await redis('DEL', `rl:login:${ip}`);
      await cookie(res, 86400);
      return send(200, { ok: true });
    }
    if (b.action === 'forgot') {
      if (await limited('rl:forgot', 3, 3600)) return send(429, { error: 'Çok fazla istek. Bir saat sonra tekrar dene.' });
      if (!env.RESEND_API_KEY) return send(500, { error: 'E-posta ayarı eksik (RESEND_API_KEY).' });
      if (norm(b.user) === norm(USER)) {
        const token = crypto.randomBytes(32).toString('hex');
        await redis('SET', 'admin:reset', sha(token), 'EX', 900);
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: env.MAIL_FROM || 'Mürekkep <onboarding@resend.dev>', to: [MAIL], subject: 'Mürekkep şifre sıfırlama', text: `Yeni şifre belirlemek için (15 dakika geçerli):\n${SITE}/admin.html#reset=${token}` })
        });
        if (!r.ok) return send(502, { error: 'E-posta gönderilemedi. Resend ayarlarını kontrol et.' });
      }
      return send(200, { ok: true });
    }
    if (b.action === 'reset') {
      const p = String(b.password || '');
      if (p.length < 6) return send(400, { error: 'Şifre en az 6 karakter olmalı.' });
      const saved = await redis('GET', 'admin:reset');
      if (!saved || !same(sha(String(b.token || '')), saved)) return send(400, { error: 'Bağlantı geçersiz veya süresi dolmuş.' });
      await redis('SET', 'admin:pass', hash(p));
      await redis('DEL', 'admin:reset');
      await redis('INCR', 'admin:ver');
      return send(200, { ok: true });
    }

    if (!(await loggedIn(req))) return send(401, { error: 'Giriş yapman gerekiyor.' });
    if (b.action === 'logout') { await cookie(res, 0); return send(200, { ok: true }); }
    if (b.action === 'info') return send(200, { info: JSON.parse((await redis('GET', 'bk:info')) || 'null') });
    if (b.action === 'put') {
      if (b.i === 0) await redis('DEL', 'bk:tmp');
      await redis('RPUSH', 'bk:tmp', String(b.data));
      return send(200, { ok: true });
    }
    if (b.action === 'commit') {
      if ((await redis('LLEN', 'bk:tmp')) !== b.total) return send(400, { error: 'Yedek eksik yüklendi, tekrar dene.' });
      await redis('RENAME', 'bk:tmp', 'bk:data');
      await redis('SET', 'bk:info', JSON.stringify({ total: b.total, size: b.size, date: new Date().toISOString() }));
      return send(200, { ok: true });
    }
    if (b.action === 'get') return send(200, { data: await redis('LINDEX', 'bk:data', Number(b.i)) });
    return send(400, { error: 'Bilinmeyen işlem.' });
  } catch (e) {
    console.error(e);
    return send(500, { error: 'Sunucu hatası. Vercel kayıtlarına bak.' });
  }
}
