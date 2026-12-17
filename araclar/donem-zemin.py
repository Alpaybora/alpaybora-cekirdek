# Dönem zemin görsellerini oyuna hazırlar (17 Aralık 2026).
# Kullanım: python3 araclar/donem-zemin.py <dönem kimliği> <görsel klasörü>
#   Klasördeki zemin_<anahtar>.png (ya da .jpg/.webp) dosyalarını 1200 px kare WebP'ye (kalite 80) çevirir ve
#   aileler/tavla/varlik/dosyalar/game/img/zemin/dn_<dönem>_<anahtar>.webp olarak yazar. Yalnız game/donem.js'te
#   o dönemin zem grubunda adı geçen anahtarlar alınır; fazlası ve eksiği yazdırılır. Sonra kur.js ile oyunlara kurulur.
# Örnek: python3 araclar/donem-zemin.py yilbasi2026 ~/Indirilenler/yilbasi
import sys, os, re
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VERI = os.path.join(KOK, 'aileler/tavla/varlik/dosyalar/game/donem.js')
HEDEF = os.path.join(KOK, 'aileler/tavla/varlik/dosyalar/game/img/zemin')
KENAR, KALITE = 1200, 80   # Gulbaha rehberi, hata 8: büyük görsel telefonda geç yükleniyor


def anahtarlar(donem):
    s = open(VERI, encoding='utf-8').read()
    return sorted(set(re.findall(r"game/img/zemin/dn_" + re.escape(donem) + r"_([a-z0-9]+)\.webp", s)))


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__ or 'Kullanım: python3 araclar/donem-zemin.py <dönem> <klasör>')
    donem, klasor = sys.argv[1], os.path.expanduser(sys.argv[2])
    beklenen = anahtarlar(donem)
    if not beklenen:
        sys.exit('game/donem.js içinde ' + donem + ' için img satırı yok.')
    os.makedirs(HEDEF, exist_ok=True)
    bulunan = {}
    for ad in os.listdir(klasor):
        m = re.match(r'zemin_([a-z0-9]+)\.(png|jpe?g|webp)$', ad, re.I)
        if m:
            bulunan[m.group(1).lower()] = os.path.join(klasor, ad)
    for k in beklenen:
        if k not in bulunan:
            print('EKSİK  zemin_' + k + '.png')
            continue
        im = Image.open(bulunan[k]).convert('RGB')
        w, h = im.size
        if w != h:   # ortadan kare kırp (istem kare ister; gelmezse)
            e = min(w, h)
            im = im.crop(((w - e) // 2, (h - e) // 2, (w - e) // 2 + e, (h - e) // 2 + e))
        im = im.resize((KENAR, KENAR), Image.LANCZOS)
        yol = os.path.join(HEDEF, 'dn_' + donem + '_' + k + '.webp')
        im.save(yol, 'WEBP', quality=KALITE, method=6)
        print('YAZILDI ' + os.path.relpath(yol, KOK) + ' · ' + str(os.path.getsize(yol) // 1024) + ' KB · kaynak ' + str(w) + 'x' + str(h))
    for k in sorted(set(bulunan) - set(beklenen)):
        print('FAZLA  ' + os.path.basename(bulunan[k]) + ' (donem.js\'te yok, alınmadı)')


if __name__ == '__main__':
    main()
