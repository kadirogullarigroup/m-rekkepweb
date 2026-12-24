# Mürekkep

Mobil uyumlu kişisel anı defteri. Kayıtlar IndexedDB'de saklanır. Yedek indir ve Yedek yükle ile taşınabilir. Yeni anılarda fotoğrafın küçültülmüş kopyası da saklanır.

## Cloudflare FLUX 9B

Cloudflare hesabında Workers Free planında kal. Ücretli plana geçme. Workers AI sayfasında REST API için Account ID ve API token gerekir. Vercel → Settings → Environment Variables bölümünde Production ortamına şunları ekle.

| Değişken | Değer |
|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID |
| `CLOUDFLARE_API_TOKEN` | Workers AI API token |
| `CLOUDFLARE_FREE_ONLY` | Ücretsiz planda olduğunu doğruladıktan sonra `1` |
| `UPSTASH_REDIS_REST_URL` | Mevcut Upstash REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Mevcut Upstash REST token |

Kaydet ve Production yeniden dağıt. Ayarlar → Çizim yöntemi → Cloudflare FLUX 9B seç. Fotoğraf çizim için Cloudflare'e gönderilir.

Yerel sayaç UTC gününde en fazla 5 denemeye izin verir. Başarısız denemeler de sayılır. Bu ayar Cloudflare planını doğrulamaz. Ücret çıkmaması için Workers Free planında kal ve ücretli plana geçme. Diğer Cloudflare kullanımın da günlük kotayı tüketir.

[Cloudflare fiyatları](https://developers.cloudflare.com/workers-ai/platform/pricing/) ve [model belgeleri](https://developers.cloudflare.com/workers-ai/models/flux-2-klein-9b/).

## Yerel çalışma

Node.js 18+ ile `node serve.js` çalıştır. Testler `node --test tests/*.test.cjs` ile çalışır ve gerçek görsel isteği göndermez.
