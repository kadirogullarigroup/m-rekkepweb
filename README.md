# Mürekkep

Kişisel anı defteri. Gemini Flash-Lite fotoğrafı analiz ederek renk, kontrast ve sıcaklık ayarları önerir. Çizim filtresi tarayıcıda uygulanır. Nano Banana kullanılmaz. Bu yöntem fotoğrafı yeni bir sahne olarak üretmez.

## Vercel

Production ortamında `GEMINI_API_KEY`, `GEMINI_REQUEST_LIMIT`, `UPSTASH_REDIS_REST_URL` ve `UPSTASH_REDIS_REST_TOKEN` tanımlanır. İstek sınırı toplam deneme sayısıdır, en fazla 200. Sıfır sınırı Gemini'yi kapatır. Google'ın gerçek kotası ayrıca geçerlidir.

Değişkenleri kaydettikten sonra yeniden dağıt. Ayarlar → Çizim yöntemi → Gemini Flash-Lite + yerel çizim seç. Fotoğraf analiz için Google'a gönderilir. Ücretsiz katmanda kullanım sınırları vardır. Ücretli katmanda maliyet oluşabilir.

Defter kayıtları tarayıcıda saklanır. Cihaz değiştirirken Ayarlar → Yedek indir / Yedek yükle kullan.

## Yerel çalışma

Node.js 18+ ile `node serve.js` çalıştır. Testler `node --test tests/*.test.cjs` ile çalışır.
