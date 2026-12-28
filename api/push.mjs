import { redis, keys } from '../lib/push.mjs';
const HOSTS = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.status(200).json({ key: (await keys()).publicKey });
    const sub = req.body?.sub;
    const url = new URL(sub?.endpoint);
    if (req.method !== 'POST' || url.protocol !== 'https:' || !HOSTS.test(url.hostname)) return res.status(400).json({ error: 'Geçersiz istek.' });
    await redis('HSET', 'mk:push', sub.endpoint, JSON.stringify(sub));
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Kaydedilemedi.' });
  }
}
