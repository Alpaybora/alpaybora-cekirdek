# App Store önizlemesi

Oyun kökünde macOS, Xcode, yüklü iOS simülatörleri, Node 22+, Python 3.10+ ve ffmpeg / ffprobe gerekir. Yazılı kayıtta ffmpeg drawtext filtresini içermelidir. Gerektiğinde Homebrew ffmpeg-full paketini kullanın.

```sh
npm ci
npm test
npm run yayin
node araclar/onizleme/sina.cjs gulbaha
python3 araclar/onizleme/kayit.py gulbaha iphone tr
python3 araclar/onizleme/denetle.py magaza-gorselleri/onizleme/tr/iphone.mp4
```

İkinci girdi iphone, ipad veya hepsi, üçüncü tr, en veya hepsi olabilir. --yazi ile docs/MAGAZA.md kaynağındaki onaylı satırları kullanın. yazi/ altında dile özel JSON varsa en çok dört satır kullanılır. Yoksa o dildeki Ad veya Name alanı aranır. Metinde bulunamayan başlıklar kabul edilmez. Her dilin altında cihaz başına ayrı poster ve ortak poster.jpg bulunur. Ortak poster ikisi de üretildiğinde iPhone içindir.

GitHub Actions → Önizleme işini oyunun kendi deposunda adıyla çalıştırın. Yalnız doğrulanan çıktılar onizleme dalına gider. Normal dağıtım paketinde vitrin çağrısı yoktur. Araç geçici www kopyasında parametreyi ve senaryoyu ekler, her kayıt için temiz simülatör oluşturur. Gerçek maçtan kesit seçimi baştan aynı hamleleri oynatarak yapılır. Zar, süre, el değişimi veya sonuç uyuşmazsa kayıt durur.

Yayımdan önce gerçek cihaz görüntüsünü, akıcılığı, dili, reklam ve bildirim bulunmadığını ayrıca inceleyin. Teknik denetim bu gözden geçirmenin yerini tutmaz.
