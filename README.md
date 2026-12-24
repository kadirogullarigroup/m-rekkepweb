# Mürekkep

Kişisel anı defteri. Node.js 18 veya üzeri ile çalışır.

## Yerel açılış

PowerShell'de proje klasöründe `node serve.js` çalıştır. Tarayıcıda `http://127.0.0.1:8765` adresini aç. Bu haliyle yerel filtreler kullanılır.

## Dola Seedream 4.5

1. [BytePlus ModelArk](https://www.byteplus.com/en/product/modelark) hesabında Seedream 4.5 erişimini ve kalan ücretsiz deneme kotanı kontrol et.
2. Sunucuyu başlatmadan önce aşağıdaki değişkenleri kendi bilgisayarında tanımla. Örnekteki 10 sayısını hesabında doğruladığın kalan ücretsiz görsel sayısını aşmayacak şekilde değiştir.

```powershell
$env:BYTEPLUS_API_KEY = "API_ANAHTARIN"
$env:BYTEPLUS_REQUEST_LIMIT = "10"
node serve.js
```

3. Siteyi yeniden aç. Ayarlar → Çizim yöntemi bölümünde Dola Seedream 4.5 seçilebilir.

Yerel sınır en fazla 200 istektir. Başarısız istekler de sayılır. Sayaç `.seedream-usage.json` dosyasında tutulur. Bu sayaç BytePlus hesabındaki gerçek ücretsiz kotayı veya faturalandırmayı doğrulamaz. Kota başka yerde kullanılırsa ya da hesap ücretlendirmeye açıksa ücret doğabilir. Güncel koşulları [BytePlus fiyat sayfasından](https://www.byteplus.com/en/product/modelark/pricing) kontrol et.

Fotoğraf yalnızca Seedream seçilip Çiz ve kaydet düğmesine basıldığında BytePlus'a gönderilir. API anahtarı sunucu ortamında tutulur.

## Mobil kullanım

Telefonun web uygulamasının çalıştığı sunucuya erişebilmesi gerekir. Aynı yerel ağda denemek için sunucuyu aşağıdaki gibi başlatıp telefonda bilgisayarının yerel IP adresi ve 8765 portunu kullanabilirsin.

```powershell
$env:HOST = "0.0.0.0"
node serve.js
```

BytePlus için yukarıdaki değişkenlerin aynı oturumda tanımlı olması gerekir. Bilgisayar açık kalmalıdır. İnternetten her yerden kullanım için uygulamanın bir sunucuda barındırılması gerekir. Bu sürüm herkese açık kullanım için bir yönetici girişi içermiyor. Yerel ağ dışına açık yayınlama, istek kotasının başkaları tarafından tüketilmesine yol açabilir.

Defter kayıtları kullanılan tarayıcıya ve adrese bağlıdır. Adres veya cihaz değiştirirken Ayarlar → Yedek indir ve Yedek yükle seçeneklerini kullan.
