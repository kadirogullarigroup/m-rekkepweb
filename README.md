# Mürekkep

Mobil uyumlu kişisel anı defteri. Kayıtlar IndexedDB'de saklanır. Yedek indir ve Yedek yükle ile taşınabilir. Yeni anılarda fotoğrafın küçültülmüş kopyası da saklanır.

## Cloudflare FLUX 9B ve 4B

Cloudflare hesabında Workers Free planında kal. Ücretli plana geçme. Workers AI sayfasında REST API için Account ID ve API token gerekir. Vercel → Settings → Environment Variables bölümünde Production ortamına şunları ekle.

| Değişken | Değer |
|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID |
| `CLOUDFLARE_API_TOKEN` | Workers AI API token |
| `CLOUDFLARE_FREE_ONLY` | Ücretsiz planda olduğunu doğruladıktan sonra `1` |
| `UPSTASH_REDIS_REST_URL` | Mevcut Upstash REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Mevcut Upstash REST token |

Kaydet ve Production yeniden dağıt. Ayarlar → Çizim yöntemi → Cloudflare FLUX 9B + 4B seç. Fotoğraf çizim için Cloudflare'e gönderilir.

Yerel sayaç UTC gününde önce 5 adet 9B, ardından en fazla 26 adet 4B denemesine izin verir. Başarısız denemeler de sayılır. Bu sınırlar 480 pikseli aşmayan referans ve 1 MP'yi aşmayan çıktı için güncel fiyatlardan yapılan yaklaşık hesaba dayanır. Modeller aynı Cloudflare kotasını paylaşır. Cloudflare kotası dolarsa 4B de çalışmayabilir. Bu ayar Cloudflare planını doğrulamaz. Workers Free planında kal ve ücretli plana geçme. Diğer Cloudflare kullanımın da günlük kotayı tüketir.

[Cloudflare fiyatları](https://developers.cloudflare.com/workers-ai/platform/pricing/) ve [model belgeleri](https://developers.cloudflare.com/workers-ai/models/flux-2-klein-9b/).

## Yerel çalışma

Node.js 18+ ile `node serve.js` çalıştır. Testler `node --test tests/*.test.cjs` ile çalışır ve gerçek görsel isteği göndermez.
