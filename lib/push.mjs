import webpush from 'web-push';
const env = process.env;
export async function redis(...cmd) {
  const r = await fetch(env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN}` },
    body: JSON.stringify(cmd)
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
// Anahtarlar ilk kullanımda üretilip Upstash'te saklanır.
export async function keys() {
  let k = await redis('GET', 'mk:vapid');
  if (!k) {
    await redis('SET', 'mk:vapid', JSON.stringify(webpush.generateVAPIDKeys()), 'NX');
    k = await redis('GET', 'mk:vapid');
  }
  return JSON.parse(k);
}
