# Masaüstü sürümü (Mac ve Windows)

Bu klasör çekirdekten gelir (`alpaybora-cekirdek/cekirdek/masaustu`); burada elle değiştirilmez. Ayrıntı: çekirdekte `disiplin/PLATFORMLAR.md`.

- **Mac:** Intel ve Apple Silicon, macOS 13 Ventura ve sonrası. 2019 Mac'lerin hepsi Ventura'ya güncellenebilir.
- **Windows:** 10 (1809 ve sonrası) ve 11.
- **Ödeme:** Mac'te App Store, Windows'ta Microsoft Store. Ürün kimlikleri mobildekiyle aynıdır.
- **Reklam:** masaüstünde reklam yoktur.

## Deneme paketi (hemen)

1. Actions'ta **Masaüstü** iş akışını açın ve **Run workflow** düğmesine basın. Başka bir yol, gönderim iletisine `[derle]` yazmaktır.
2. İş bitince deponun **Releases** sayfasında **masaustu-deneme** sürümü oluşur:
   - Mac için `<Oyun>_<sürüm>_universal.dmg`
   - Windows için `<Oyun>_<sürüm>_x64-setup.exe`
3. **Mac'te açmak:**
   - DMG'yi açın ve oyunu Uygulamalar klasörüne sürükleyin.
   - İlk açılışta "doğrulanamadı" uyarısı çıkarsa Sistem Ayarları > Gizlilik ve Güvenlik > **Yine de Aç** yolunu izleyin.
4. **Windows'ta açmak:** SmartScreen uyarısında Ek bilgi > **Yine de çalıştır** deyin.
5. Deneme paketinde ödeme çalışmaz; ürünler satıştan kalkar. Oyunun açılması, oynanışı, ekranı ve sesi denenir.

## Mac App Store

1. **App Store Connect'te Mac'i ekleyin.** Oyunun kaydına girin, sol üstteki **+** ile **macOS** platformunu ekleyin. Yeni kayıt açmayın: aynı kayıtta kalınca satın almalar iPhone/iPad ile ortak olur (Universal Purchase).
2. **Kimlik ve profil (developer.apple.com):**
   - Identifiers'ta aynı paket kimliğinin **macOS** kullanımını açın.
   - Profiles bölümünde **Mac App Store** dağıtım profili oluşturun.
   - Certificates bölümünden **Apple Distribution** ve **Mac Installer Distribution** sertifikalarını `.p12` olarak dışa aktarın; ikisine aynı parolayı verin.
3. **GitHub gizlileri:** `MAC_DIST_P12`, `MAC_INSTALLER_P12` ve `MAC_PROFIL` (base64 olarak), ayrıca `MAC_P12_PAROLA`. Base64 için Mac'te `base64 -i dosya | pbcopy` komutunu kullanın. iOS'taki `APPLE_TEAM_ID`, `ASC_*` gizlileri yeniden kullanılır.
4. **Gönderin:** Masaüstü iş akışını çalıştırın. Paket App Store Connect > TestFlight (macOS) bölümüne gelir. Oradan Mac'inizde deneyip incelemeye gönderin.
5. **Bilmeniz gereken:** Mac sürümü yayınlanınca Apple Silicon Mac'lerde iPad sürümünün yerini alır. Bu beklenen bir durumdur.

## Microsoft Store

1. **Hesap:** Partner Center'da geliştirici hesabı açın: https://partner.microsoft.com/dashboard
2. **Uygulama ve kimlik:**
   - Yeni uygulama oluşturun ve adı ayırın.
   - Ürün yönetimi > **Ürün kimliği** sayfasındaki `Package/Identity/Name` ve `Package/Identity/Publisher` değerlerini oyunun ayarına yazın: `masaustu.windows.kimlik` ve `masaustu.windows.yayinci`.
3. **Eklentiler (Add-ons):** her ürün için bir eklenti açın. **Ürün kimliği** mobildeki ürün kimliğiyle aynı olmalı (ör. `com.alpaybora.gulbaha.tam`). Tür şöyle seçilir:
   - inci ve sezon: tüketilen
   - diğerleri: kalıcı
   - Kulüp: abonelik
4. **Paket:** iş akışı `..._x64.msix` paketini Releases'e koyar. Partner Center > Gönderim > Paketler bölümüne yükleyin. Microsoft paketi kendisi imzalar.
5. **Yaş derecelendirmesi ve görseller:** Partner Center formlarından doldurulur.
