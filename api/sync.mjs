// Ortak defter. Giriş kontrolü middleware.js tarafından yapılır.
const env = process.env;
async function redis(...cmd) {
  const r = await fetch(env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN}` },
    body: JSON.stringify(cmd)
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST' || !String(req.headers['content-type']).startsWith('application/json')) return res.status(405).json({ error: 'Geçersiz istek.' });
  const b = req.body || {};
  try {
    if (b.action === 'list') {
      const flat = (await redis('HGETALL', 'mk:v')) || [], v = {};
      for (let i = 0; i < flat.length; i += 2) v[flat[i]] = flat[i + 1];
      return res.status(200).json({ v, owner: (await redis('GET', 'mk:owner')) || '' });
    }
    if (b.action === 'owner') { await redis('SET', 'mk:owner', String(b.owner).slice(0, 30)); return res.status(200).json({ ok: true }); }
    const id = String(Number(b.id));
    if (b.action === 'get') return res.status(200).json({ entry: JSON.parse((await redis('HGET', 'mk:e', id)) || 'null') });
    if (b.action === 'del') {
      await redis('HSET', 'mk:v', id, 'x');
      await redis('HDEL', 'mk:e', id);
      return res.status(200).json({ ok: true });
    }
    if (b.action === 'put' && b.entry) {
      const cur = await redis('HGET', 'mk:v', id), upd = Number(b.entry.upd) || 0;
      if (cur !== 'x' && (cur === null || upd > Number(cur))) {
        await redis('HSET', 'mk:e', id, JSON.stringify(b.entry));
        await redis('HSET', 'mk:v', id, String(upd));
      }
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: 'Bilinmeyen işlem.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Ortak deftere ulaşılamadı (depolama dolmuş olabilir).' });
  }
}
