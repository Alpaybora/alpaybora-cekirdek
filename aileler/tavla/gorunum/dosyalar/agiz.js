// AĞIZ · tavla ailesinin ortak söz havuzu (çekirdek aileler/tavla/gorunum/agiz.js → kit/agiz.js; oyunda elle değiştirilmez).
// Kullanıcı (14 Aralık 2026): "sokak ağzı, kahvehane ağzı, ev ağzı, arkadaş ağzı ve kibar ağız diye oyun içi seslendirme seçenekleri sunalım",
// "bazen bir ses grubunu kullanıcıya ödül olarak bir oyun için verelim", "multiplayerda ses grubunu oyuna başlayan taraf belirlesin. başlarken hatırlatma verelim",
// "en tercih edilmeyen bedava diğerleri mağazada satış olsun". Önce Limuzin'de denendi; 14 Aralık 2026'da bütün tavla oyunlarına yayıldı ("Ağız seslerini yay").
// Yalnız Türkçe arayüzde konuşur. Oyunun game.js'i bu tabloyu AKS.agz olarak çarşıya koyar; sözü olayı yaşayan taraf söyler.
// AGZ: ad (TR), en (EN adı, sahip olunanlar listesi için), d (TR açıklama), price (inci; 0 bedava). "yok": oyunun anlatıcısı konuşur (varsayılan).
(function (root) {
  const AGZ = {
    yok: { ad: 'Yok: anlatıcı konuşur', en: 'None: the narrator speaks', price: 0 },
    kibar: { ad: 'Kibar ağız', en: 'Polite talk', price: 0, d: 'Beyefendi masası: "üstadım", "müsaadenizle".' },
    arkadas: { ad: 'Arkadaş ağzı', en: 'Buddy talk', price: 40, d: 'Kanka sohbeti: takılır, rövanşı hemen ister.' },
    ev: { ad: 'Ev ağzı', en: 'Family talk', price: 40, d: 'Aile masası: bulaşık, çay, "kuzum".' },
    kahve: { ad: 'Kahvehane ağzı', en: 'Coffeehouse talk', price: 40, d: 'Çay ocağı: "öğren de gel", "çaylar senden".' },
    sokak: { ad: 'Sokak ağzı', en: 'Street talk', price: 40, d: 'Mahalle ağzı: lafı gediğine koyar, küfürsüz.' },
  };
  // Sözler bütün tavla türlerine uyacak biçimde yazılır (toplaması ya da kırması olmayan oyunlar da var). Olaylar: basla, cift, kotu, kirdi, kirildi, yavas, kazandi, kaybetti, mars, mac, rovans. Kırması olmayan oyunlarda "kirdi" hiç çağrılmaz.
  const SOZ = {
 kibar: {
  basla: ['Buyurun üstadım, zarlar sizi bekliyor.', 'Hoş geldiniz efendim, keyifli bir oyun dilerim.', 'Müsaadenizle başlayalım.'],
  cift: ['Zar bu akşam bana pek nazik.', 'Efendim, çift geldi; affınıza sığınırım.', 'Talih de kibar insanları seviyor.'],
  kotu: ['Zar bugün pek misafirperver değil.', 'Bu atış hiç yakışık almadı.', 'Hay aksi, böyle de olur efendim.'],
  kirdi: ['Kusura bakmayın üstadım, mecburdum.', 'Pulunuzu başa göndermek zorunda kaldım, affola.', 'Nezaketle ama kırdım efendim.'],
  kirildi: ['Bu darbeyi hak etmemiştim efendim.', 'Ah, ne zarif bir kırış.', 'Pekâlâ, yola yeniden çıkarım.'],
  yavas: ['Acele yok üstadım, ama çayım soğuyor.', 'Düşünmeniz takdire şayan efendim.', 'Hamlenizi sabırsızlıkla bekliyorum.'],
  kazandi: ['Üstadım, ben bunun kitabını yazdım.', 'Bu oyun bende kaldı efendim, kusura bakmayın.', 'Güzel oynadınız ama yetmedi efendim.'],
  kaybetti: ['Tebrik ederim üstadım, hakkınızdır.', 'Elinize sağlık, nefis oynadınız.', 'Bu sefer sizin gününüzmüş efendim.'],
  mars: ['Mars, efendim; affınıza sığınırım.', 'Çifte puan efendim; hakkınızı helal edin.', 'Çifte puanla müsaadenizi isterim.'],
  mac: ['Maç bende kaldı; ders saatlerimi sonra bildiririm.', 'Keyifli bir maçtı üstadım, kitabın sonraki cildinde görüşürüz.', 'Şeref bana ait efendim.'],
  rovans: ['Bir rövanş lütfeder misiniz?', 'Mağlubiyeti kabul ediyorum, ama yarın yine buradayım.', 'Tebrikler üstadım, bugün sizin günündü.'],
 },
 arkadas: {
  basla: ['Hadi kanka, kim kaybederse çaylar ondan.', 'Hazır mısın? Bugün affım yok.', 'Kur bakalım, bir el atalım.'],
  cift: ['Çift geldi kanka, şanslı geceme denk geldin.', 'Görüyor musun bu zarları?', 'Bu zarlar beni seviyor abi.'],
  kotu: ['Ya bu ne zar kanka?', 'Zar bana küsmüş galiba.', 'Bu atışı görmedin, tamam mı?'],
  kirdi: ['Kusura bakma kanka, işim bu.', 'Pulun gitti, baştan yürü bakalım.', 'Bunu grupta anlatacağım.'],
  kirildi: ['Bana bunu sen mi yaptın kanka?', 'Tamam, intikam soğuk yenir.', 'Yazıyorum bunu bir kenara.'],
  yavas: ['Kanka, telefonla mı oynuyoruz satrançla mı?', 'Uyudun mu, hamle bekliyorum.', 'Hadi ya, düşündüğün yeter.'],
  kazandi: ['Kanka, bu işin hocası benim.', 'Gördün mü? Bir dahakine.', 'Kolay oldu biraz, söyleyeyim.'],
  kaybetti: ['Tamam tamam, bu sefer sen.', 'Şanstı kanka, kabul et.', 'Bir el daha, kaçmak yok.'],
  mars: ['Mars kanka! Hikâyeye atıyorum.', 'Çifte puan kanka, bunu unutmazsın!', 'Bunu kimseye söylemem, söz. Belki.'],
  mac: ['Maç benim kanka, akşam yemeği senden.', 'Şampiyon kim? Söyle bakalım.', 'Rövanş istersen buradayım, ama boşuna.'],
  rovans: ['Rövanş, şimdi, hemen.', 'Bu sayılmaz, ısınma turuydu.', 'Tamam kanka, bir dahaki benim.'],
 },
 ev: {
  basla: ['Yemekten önce bir el atalım.', 'Hadi, çaylar demlenene kadar oynarız.', 'Kim kaybederse bulaşık onda, anlaştık mı?'],
  cift: ['Ooo, çift geldi, annem dua etmiş.', 'Bak bak, zar da bizden.', 'Maşallah, çift geldi.'],
  kotu: ['Aman, bu zar da ne böyle?', 'Yine mi yek? Of ya.', 'Bu zarla bulaşık bana kalacak.'],
  kirdi: ['Kızma kuzum, oyun bu.', 'Pulun eve döndü, baştan gel.', 'Gücenme ama kırdım.'],
  kirildi: ['Kardeşine bunu yapar mısın?', 'Anneme söylerim bak.', 'Tamam, bunu unutmam.'],
  yavas: ['Çay soğudu, hadi.', 'Hamleyi akşam yemeğinden önce yapsan?', 'Düşünürken uyuma kuzum.'],
  kazandi: ['Bulaşıklar sende.', 'Aferin bana, çay demlemek senden.', 'Evin şampiyonu belli oldu.'],
  kaybetti: ['Tamam, bulaşığı yıkarım, söylenme.', 'Bu sefer sen kazandın kuzum.', 'Aferin, güzel oynadın.'],
  mars: ['Mars! Bütün hafta bulaşık sende.', 'Çifte puan; bulaşık iki hafta sende.', 'Babana anlatacağım bunu.'],
  mac: ['Maç bitti, çayları ben koymuyorum artık.', 'Evin tavla şampiyonu burada.', 'Kupayı vitrine koyalım.'],
  rovans: ['Yarın akşam rövanş var.', 'Tamam, bu akşam senin akşamın.', 'Bir daha oynamam seninle. Yarın oynarız ama.'],
 },
 kahve: {
  basla: ['Kur bakalım tahtayı, çaylar kaybedenden.', 'Ocakçı, iki çay! Maç başlıyor.', 'Hadi ustam, göster hünerini.'],
  cift: ['Hoppala, düşeş!', 'Zarlar konuşuyor ustam.', 'Çift geldi, önünü al bakalım.'],
  kotu: ['Şeş beş yerine yek dü attım.', 'Bu zar da kahve falı gibi çıktı.', 'Bu zarla ancak çay ısmarlanır.'],
  kirdi: ['Vurdum kapıya, aç ustam.', 'Pulun başa döndü, yolun uzun.', 'Tek bıraktın, ben de aldım.'],
  kirildi: ['Bunu da mı vuracaktın be ustam?', 'Tamam, intikamım acı olur.', 'Kırdın ama oyun bitmedi.'],
  yavas: ['Ustam, çaylar soğudu.', 'Oyna artık, ocakçı kapatacak.', 'Bu kadar düşünen tavla değil satranç oynar.'],
  kazandi: ['Öğren de gel.', 'Bu tahtanın sahibi belli.', 'Çaylar senden ustam.'],
  kaybetti: ['Zar seni sevdi bugün.', 'Bu sefer kurtardın, yarın görüşürüz.', 'Çayları ben ısmarlıyorum, sus.'],
  mars: ['Mars kokusu geliyordu zaten.', 'Çifte yazıyorum ustam, defter kabarık.', 'Mars oldun, git çayları söyle.'],
  mac: ['Kahvenin ustası belli oldu.', 'Bu masa benim, sıradaki gelsin.', 'Öğren de öyle gel ustam.'],
  rovans: ['Bir el daha, zar dönecek.', 'Yarın aynı saatte, aynı masa.', 'Bugünlük senin, ama defter açık.'],
 },
 sokak: {
  basla: ['Gel bakalım, kim kimdir görelim.', 'Hazırsan başlıyoruz, kaçmak yok.', 'Bu mahallede tavla benden sorulur.'],
  cift: ['Çift attım, kenara çekil.', 'Zarlar benim adamım.', 'Gördün mü bu zarı? Bak ve öğren.'],
  kotu: ['Bu zar beni satıyor.', 'Hay bu zarın da!', 'Böyle zar mı olur kardeşim?'],
  kirdi: ['Yol ver, pul geliyor.', 'Tek gezmeyeceksin bu mahallede.', 'Pulunu topla, baştan gel.'],
  kirildi: ['Bu yaptığını unutmam.', 'Sen bunu bana mı yaptın?', 'Tamam, sıra bende.'],
  yavas: ['Hadi be kardeşim, oyna artık.', 'Sabaha kadar mı bekleyeceğiz?', 'Düşündükçe batıyorsun, oyna.'],
  kazandi: ['Al koltuğunun altına, kursa yazıl.', 'Bu iş böyle oynanır kardeşim.', 'Git biraz daha çalış, sonra gel.'],
  kaybetti: ['Tesadüf bu, bir daha olmaz.', 'Bu sefer senin, rövanş benim.', 'Sevinme, daha bitmedi.'],
  mars: ['Mars! Çifte puan, unutma bunu.', 'Al sana mars, hatıra olsun.', 'Çifte puan aldım, kenara yaz.'],
  mac: ['Mahallenin şampiyonu kim? Söyle.', 'Maç benim, tahta benim.', 'Kursa yazıl dedim, dinlemedin.'],
  rovans: ['Rövanş var, kaçma.', 'Yarın aynı yer, aynı saat.', 'Bu iş burada bitmez.'],
 },
};
  // Anlatıcı olayı → ağız olayı ve konuşan taraf (0: sen, 1: rakip). Kazanan, kıran, çift atan konuşur. Eşleşmeyen olayda oyunun anlatıcısı konuşur.
  const OLAY = { basla: ['basla', 1], cift: ['cift', 0], rakip_cift: ['cift', 1], zar_kucuk: ['kotu', 0], kirdin: ['kirdi', 0], kirildin: ['kirdi', 1], bekle: ['yavas', 1],
    oyun_kazan: ['kazandi', 0], oyun_kaybet: ['kazandi', 1], mars: ['mars', 0], kapili: ['mars', 0], rakip_mars: ['mars', 1], mac_kazan: ['mac', 0], mac_kaybet: ['mac', 1] };
  // Ağıza göre hız ve ton: [hız, ton]
  const SES = { kibar: [.92, 1], arkadas: [1.05, 1.05], ev: [.98, 1.06], kahve: [1.04, .94], sokak: [1.1, .9] };
  root.AGIZ = { AGZ: AGZ, SOZ: SOZ, OLAY: OLAY, SES: SES };
})(typeof window !== 'undefined' ? window : globalThis);
