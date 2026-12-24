# Mürekkep

Kişisel anı defteri. Fotoğraflar seçilen mürekkep stiliyle çizime dönüştürülür. Başlık, yer, etiket ve not kullanıcı tarafından yazılır. Kayıtlar tarayıcının IndexedDB alanında saklanır. Cihaz değiştirirken Ayarlar → Yedek indir / Yedek yükle kullanılır.

## Gemini ile Vercel

Vercel projesinde Settings → Environment Variables bölümüne Production için şu değerleri ekle.

| Değişken | Değer |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio API anahtarın |
| `GEMINI_REQUEST_LIMIT` | Toplam istek üst sınırı. Varsayılan 0, en fazla 200 |
| `UPSTASH_REDIS_REST_URL` | Upstash REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash REST token |
| `GEMINI_IMAGE_MODEL` | İsteğe bağlı. Varsayılan `gemini-3.1-flash-lite-image` |

**Önemli:** Gemini görsel üretimi ücretli olabilir. Google'ın güncel fiyatlarını https://ai.google.dev/gemini-api/docs/pricing adresinden kontrol et. Sıfır harcama istiyorsan sınırı 0 bırak ve yerel filtreyi kullan. Pozitif sınır ücret doğmasını önlemez. Sayaç başarısız denemeleri de sayar ve Google faturasını göstermez. Herkese açık siteyi ziyaret edenler de sınırı tüketebilir.

Değişkenleri ekledikten sonra yeniden dağıt. `/api/gemini-status` yapılandırılmış sayacı gösterir. Ayarlar → Çizim yöntemi → Gemini Nano Banana seçip kaydet. Gemini seçildiğinde fotoğraf çizim için Google'a gönderilir.

Anahtarları kaynak dosyalara veya sohbet mesajlarına koyma. Eski BytePlus uçları geriye uyumluluk için duruyor. Gemini bunları kullanmaz.

## Yerel çalıştırma

Node.js 18 veya üzeri ile `node serve.js` çalıştır. `http://127.0.0.1:8765` adresini aç. Gemini için aynı ortam değişkenlerinin sunucu oturumunda tanımlı olması gerekir.

Testler `node --test tests/*.test.cjs` ile çalıştırılır. Testler gerçek API çağrısı yapmaz.
