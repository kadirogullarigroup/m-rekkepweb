import webpush from 'web-push';
import { redis, keys } from '../lib/push.mjs';
const MESSAGES = [
  'Bugün anı defterine ne ekleyeceksin?',
  'Günün en güzel anı hangisiydi? Deftere yaz.',
  'Uyumadan önce bugünden bir iz bırak.',
  'Bugün seni ne gülümsetti?',
  'Bir fotoğraf, iki satır: bugünün sayfası hazır mı?',
  'Bugünü yıllar sonra nasıl hatırlamak istersin?',
  'Defterin bu akşam seni bekliyor.'
];
export default async function handler(req, res) {
  // Şifre yerine: yalnızca İstanbul saatiyle 22:00-22:59 arasında ve günde bir kez gönderir.
  const now = new Date(Date.now() + 3 * 3600000);
  if (now.getUTCHours() !== 22) return res.status(200).json({ skipped: 'saat uygun değil' });
  if (!await redis('SET', `mk:remind:${now.toISOString().slice(0, 10)}`, '1', 'NX', 'EX', '172800'))
    return res.status(200).json({ skipped: 'bugün gönderildi' });
  const { publicKey, privateKey } = await keys();
  webpush.setVapidDetails('https://murekkep-ten.vercel.app', publicKey, privateKey);
  const body = MESSAGES[Math.floor(Date.now() / 86400000) % MESSAGES.length];
  const flat = (await redis('HGETALL', 'mk:push')) || [];
  let sent = 0, failed = 0;
  for (let i = 0; i < flat.length; i += 2) {
    try { await webpush.sendNotification(JSON.parse(flat[i + 1]), body, { TTL: 7200 }); sent++; }
    catch (e) {
      failed++;
      if (e.statusCode === 404 || e.statusCode === 410) await redis('HDEL', 'mk:push', flat[i]);
      else console.error(e.statusCode, e.body);
    }
  }
  return res.status(200).json({ sent, failed });
}
