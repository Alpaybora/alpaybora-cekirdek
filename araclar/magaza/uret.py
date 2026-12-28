#!/usr/bin/env python3
# Bir oyunu baştan sona mağaza hazırlığına getirir. Kullanım: uret.py <içerik modülü> <oyun klasörü> [--atla-cekim]
import importlib, json, os, pprint, re, subprocess, sys, glob, shutil
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.getcwd(), H]
O = importlib.import_module(sys.argv[1]).O; g = sys.argv[2]; KOK = os.path.abspath(H + '/../../..'); K = os.path.join(KOK, g); o = O[g]; p = lambda *a: os.path.join(K, *a)
CEK = os.path.abspath(H + '/../..'); GIZ = 'https://claude.ai/artifact/D7o2oc7aeFuL8MVkcgpsyW'; _t = __import__('datetime').date.today(); BUGUN = '%d %s %d' % (_t.day, 'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split()[_t.month - 1], _t.year)
def kos(c, cwd=K, sessiz=True):
    r = subprocess.run(c, cwd=cwd, shell=isinstance(c, str), capture_output=True, text=True)
    if r.returncode: print('!! ', c if isinstance(c, str) else ' '.join(c)[:120], '\n', (r.stdout + r.stderr)[-1500:])
    return r
oku = lambda f: open(f, encoding='utf-8').read()
def yaz(f, s): os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf-8').write(s)
print(kos(['python3', H + '/hazirla.py', K]).stdout.strip())
kos(['node', CEK + '/araclar/kur.js', K])
r = subprocess.run([H + '/node_modules/.bin/capacitor-assets', 'generate', '--assetPath', 'assets', '--android', '--ios'], cwd=K, capture_output=True, text=True)
if r.returncode: print('!! simge', (r.stdout + r.stderr)[-600:])
cap = json.loads(oku(p('capacitor.config.json'))); KIM, AD = cap['appId'], cap['appName']
# çekim
EKR = (('magaza-gorselleri', '430', '932', '2'), ('magaza-gorselleri/ipad', '1032', '1376', '2'))
def ac():
    for kl, w, h, ds in EKR:
        os.makedirs(p(kl), exist_ok=True)
        for dil in ('tr', 'en'):
            r = kos(['python3', H + '/acilis.py', K, p(kl, dil + '_1_acilis.jpg'), dil, w, h, ds] + ([str(o['an'])] if 'an' in o else [])); print(r.stdout.strip())
if '--atla-cekim' not in sys.argv:
    plan = json.dumps([c for c in o['cekim'] if c['tip'] != 'acilis'])
    if '--yalniz-acilis' not in sys.argv:
        for f in glob.glob(p('magaza-gorselleri/*.jpg')) + glob.glob(p('magaza-gorselleri/ipad/*.jpg')): os.remove(f)
        for kl, w, h, ds in EKR:
            r = kos(['python3', H + '/cek.py', K, p(kl), plan, w, h, ds])
            for l in r.stdout.split('\n'):
                if "'hata': []" not in l or not l.strip().endswith('[]') or "'bitti': True" in l: print('??', l) if l.strip() else 0
    ac()
# tema
kar = [{'ham': c['ad'], 'tr': b[0], 'en': b[1]} for c, b in zip(o['cekim'], o['baslik'])]
t = oku(H + '/tema_sablon.py').replace('{KIMLIK}', o['kimlik']).replace('{KARELER}', pprint.pformat(kar, width=170)).replace('{TEMA}', pprint.pformat(o['tema'], width=170, sort_dicts=False))
t += '''
def one_cikan():
    """Google Play öne çıkan görseli (1024 × 500)."""
    for dil in ('tr', 'en'):
        W, H = 1024, 500; im = dikey(W, H, T['zemin']).convert('RGBA'); im.alpha_composite(sus(W, H, .45, 2)); d = ImageDraw.Draw(im)
        k = KARELER[1]; e = ekran(ham(dil, k['ham']), 330, 26, lambda c, r: ImageDraw.Draw(c).rounded_rectangle((0, 0, c.size[0] - 1, c.size[1] - 1), r, fill=hex2(T['cerceve'])), 7).rotate(-9, Image.BICUBIC, expand=True)
        im.alpha_composite(e, (610, -150), ) if False else im.paste(e, (610, -150), e)
        bas = AD if dil == 'tr' else AD_EN; px = 84
        while d.textlength(bas, font=yazi(T['font'], px)) > 530: px -= 3
        d.text((52, 150), bas, font=yazi(T['font'], px), fill=hex2(T['yazi'])); y = 150 + px * 1.35
        for q in sar(d, KARELER[0][dil][0], yt('med', 30), 500): d.text((54, y), q, font=yt('med', 30), fill=hex2(T['alt'])); y += 40
        os.makedirs(os.path.join(HAM, 'tanitim', 'play'), exist_ok=True); im.convert('RGB').save(os.path.join(HAM, 'tanitim', 'play', 'one-cikan_%s.png' % dil))
AD = %r
AD_EN = %e
'''.replace('%r', repr(AD)).replace('%e', repr(o['en']['ad'].split(':')[0] if 'en' in o else AD))
yaz('/tmp/tema_%s.py' % g, t); kos(['python3', CEK + '/araclar/tanitim/kur-tanitim.py', K, '/tmp/tema_%s.py' % g])
f = p('tools/tanitim-gorsel.py'); s = oku(f); s = s.replace("if __name__ == '__main__':\n    main()", "if __name__ == '__main__':\n    main(); one_cikan()"); yaz(f, s)
print(kos(['python3', f]).stdout.strip())
# iPad: ham kareler 2064 × 2752
from PIL import Image
for i, c in enumerate(o['cekim'], 1):
    for dil in ('tr', 'en'):
        a = p('magaza-gorselleri/ipad/%s_%s.jpg' % (dil, c['ad']))
        if not os.path.exists(a) and '--yalniz-acilis' in sys.argv: continue
        m = Image.open(a).convert('RGB'); assert m.size == (2064, 2752), m.size
        m.save(p('magaza-gorselleri/ipad/%s_%d.jpg' % (dil, i)), quality=88); os.remove(a)
# belgeler
js = oku(p('game/game.js')); BUL = bool(re.search(r'\bpuzzle\b\s*[:,]', js)); ZAR = 'zar' in o; ROZ = bool(re.search(r'\bbadges *:', js))
urun = len(oku(p('docs/urunler.csv')).strip().split('\n')) - 1
gen = p('docs/MAGAZA.md')
FORM = f'''## Bilgiler ve formlar

| Alan | Değer |
|---|---|
| Paket kimliği | `{KIM}` (Android ve iOS) |
| Kategori | Oyunlar → Masa Oyunu (ikincil: Strateji) |
| Telif | 2026 Alpay Bora Altıntaş (`TELIF.md`) |
| Gizlilik ve destek adresi | {GIZ} (`config.js` → `YASAL.gizlilik` ile aynı; sayfa herkese açık paylaşılmalı, destek e-postası yazılmalı) |
| Yaş derecelendirmesi | Kumar ve benzetimli kumar yok{' (oyunda atış var; bahis ve para karşılığı atış yok)' if ZAR else ''}. Sohbet yok (sunucu bağlı değil) |
| Uygulama gizliliği / Veri güvenliği | Reklam kuşağı açılınca: cihaz kimliği ve reklam verisi, Google'a üçüncü taraf reklam için; kimliğe bağlı değil; izleme: evet (iOS'ta izin sorulur). Hesap yok |
| Reklam beyanı (Play) | AdMob kimlikleri girilirse **Evet**; girilmeden çıkılırsa **Hayır** |
| Şifreleme | `ITSAppUsesNonExemptEncryption = false` |
| iPhone 6,9" ekran görüntüleri | `magaza-gorselleri/tanitim/ios/{{tr,en}}_1..5.jpg` (1290 × 2796) |
| iPad 13" ekran görüntüleri | `magaza-gorselleri/ipad/{{tr,en}}_1..5.jpg` (2064 × 2752, gerçek oyun ekranı) |
| Google Play telefon | `magaza-gorselleri/tanitim/play/{{tr,en}}_1..5.jpg` (1080 × 1920) |
| Google Play öne çıkan görsel | `magaza-gorselleri/tanitim/play/one-cikan_{{tr,en}}.png` (1024 × 500) |
| Google Play simgesi | `icon-512.png` |
| Ürünler | `docs/urunler.csv` ({urun}) |
'''
YASTR = f'Kulüp üyeliği isteğe bağlı, otomatik yenilenen bir aboneliktir (1, 6 ya da 12 ay). Süre bitmeden en az 24 saat önce mağaza hesabının ayarlarından iptal edilmezse yenilenir.\nGizlilik politikası: {GIZ} · Kullanım koşulları: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'
YASEN = f'Club membership is an optional auto-renewing subscription (1, 6 or 12 months). It renews unless cancelled in your store account settings at least 24 hours before the period ends.\nPrivacy policy: {GIZ} · Terms of use: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'
if 'tr' in o:
    ATR = '\n'.join((['• Her gün herkese aynı konumla günün bulmacası.'] if BUL else []) + ['• Aynı telefonda iki kişilik oyun.', '• İpucu; alıştırmada geri alma.', '• Farklı malzeme ve kültürlerden tahtalar, taşlar ve zeminler.', '• Günlük hediye, görevler ve rozetler.' if ROZ else '• Günlük hediye ve görevler.', '• Hesap açmak gerekmez; ilerlemen cihazında saklanır.'])
    AEN = '\n'.join((['• A daily puzzle with the same position for everyone.'] if BUL else []) + ['• Two players on one device.', '• Hints, and undo in practice.', '• Boards, pieces and backgrounds from many materials and cultures.', '• Daily gift, tasks and badges.' if ROZ else '• Daily gift and tasks.', '• No account needed; your progress stays on your device.'])
    al = lambda s: '\n'.join('> ' + x if x else '>' for x in s.split('\n'))
    def blok(d, b, son, yas, L): return f"### {b}\n" + '\n'.join(f'- **{x} ({n}):** {d[k]}' for x, n, k in L) + f"\n- **{'Açıklama' if b == 'Türkçe' else 'Description'}:**\n\n" + al(d['metin'].strip() + '\n\n' + son + '\n\n' + yas) + '\n'
    LT = [('Ad', 30, 'ad'), ('Alt başlık', 30, 'alt'), ('Tanıtım metni', 170, 'tanitim'), ('Kısa açıklama, Google Play', 80, 'kisa'), ('Anahtar sözcükler', 100, 'anahtar')]
    LE = [('Name', 30, 'ad'), ('Subtitle', 30, 'alt'), ('Promotional text', 170, 'tanitim'), ('Short description, Google Play', 80, 'kisa'), ('Keywords', 100, 'anahtar')]
    yaz(gen, f"# {AD} · App Store ve Google Play gönderim paketi ({BUGUN})\n\nKimlik: **{o['kimlik']}**. Strateji açısı: {o['aci']}.\nPaket kimliği `{KIM}`, sürüm 1.0.0, iPhone ve iPad, Android API 24-36. Geliştirici: Alpaybora. Mağazaya gönderim kullanıcının sözüyle yapılır.\n\n## Mağaza metinleri\n\n"
        + blok(o['tr'], 'Türkçe', 'VE DAHASI\n' + ATR, YASTR, LT) + '\n' + blok(o['en'], 'English', 'AND MORE\n' + AEN, YASEN, LE) + '\n' + FORM)
else:
    s = oku(gen)
    s = re.sub(r'(?m)^- (?!\*\*)([^:\n]*≤\d+\)): (.*?)(?: \(\d+\))?$', r'- **\1:** \2', s)
    if GIZ not in s:
        i = 0
        def ek(m):
            global i; i += 1; return m[0][:-3].rstrip() + '\n\n' + (YASTR if i == 1 else YASEN) + '\n```'
        s = re.sub(r'(?s)```\n.*?\n```', ek, s); s = s.split('## Ekran görüntüleri ve tanıtım')[0].rstrip() + '\n\n' + FORM
        s = re.sub(r'(?m)^(Açıklama) \(\d+ karakter\)', r'\1', s)
    yaz(gen, s)
R = o['reklam']; zam = ['0-3', '3-7', '7-16', '16-25', '25-30']
yaz(p('docs/istemler/reklam-animasyonu.md'), f'''# {AD} · oynanış animasyonu istemi (ChatGPT ya da Grok video)

```
Oyun: {AD}, iki kişilik strateji masa oyunu.
Tahta: {R['tahta']}
Taşlar: {R['taslar']}

Kurallara uy:
''' + '\n'.join('- ' + x for x in R['kurallar']) + f'''
''' + ('' if ZAR else '- Zar yoktur.\n') + f'''- Tahtada anlatılandan fazla ya da farklı taş yoktur.

Sahneler (30 sn, 9:16, 1080 × 1920):
''' + '\n'.join(f'{z:<6}{x}' for z, x in zip(zam, R['sahne'])) + f''' Yazı: "{AD}" / "Geliştirici Alpaybora".

Müzik: oyuna özgü, gerilen ve meydan okuyan. Konuşma yok.
Kesimler: 15 sn (0-7, 16-20, 25-29), 16:9 ve 1:1. İngilizce yazılar: {' '.join(R['en'])} "{o['en']['ad'].split(':')[0] if 'en' in o else AD}" / "Developer Alpaybora".
Öteki Alpaybora oyunlarına benzemesin: bu oyunun kimliği "{o['kimlik']}".
Yapılmayacak: insan yüzü, el, marka, bayrak, din simgesi, para, kumar çağrışımı.
```
''')
pl = p('docs/tanitim-plani.md'); TAN = f'''## Tanıtım seti ({BUGUN})
- Üretim: `python3 tools/tanitim-gorsel.py` (Pillow). Ham kareler `magaza-gorselleri/{{tr,en}}_*.jpg`, oyunun gerçek ekranı.
- Kareler: {' · '.join(b[0][0] for b in o['baslik'])}.
- Oynanış animasyonu istemi: `docs/istemler/reklam-animasyonu.md`.
'''
if os.path.exists(pl):
    s = oku(pl); s = re.sub(r'(?s)## Tanıtım seti \([^\n]*\n.*?(?=\n## |\Z)', lambda m: TAN, s) if '## Tanıtım seti' in s else s.rstrip() + '\n\n' + TAN
else: s = f"# {AD} · tanıtım planı\n\n**Kimlik: {o['kimlik']}.** Strateji açısı: {o['aci']}.\n\n" + TAN + f'''
## Öne çıkan görsel için ChatGPT istemi (isteğe bağlı; kodla çizileni hazır)
```
Dosya adı: {KIM.split('.')[-1]}_one_cikan_1024x500.png
Ölçü: 1024 × 500 px, saydamlık yok
Ne: {R['tahta']} {R['taslar']}
Stil: sinematik, alçak açı, sığ alan derinliği; sol üçte bir sade ve koyu.
Öteki Alpaybora oyunlarına benzemesin: bu oyunun kimliği "{o['kimlik']}".
Yapılmayacak: yazı, logo, insan yüzü, el, marka, bayrak, din simgesi.
```
'''
yaz(pl, s)
yaz(p('docs/yayin.md'), f'''# {AD} · yayın durumu

Son güncelleme: {BUGUN}. Metin ve görseller: `docs/MAGAZA.md`, `docs/tanitim-plani.md`.
Denetim: `npm test`, `npm run yayin` (mağaza derlemesini `www/`'ye hazırlar ve denetler; hiçbir yere göndermez). Yerel projelere kopyalama: `npm install && npm run sync:yayin`.

## Hazır (kod ve malzeme)
- Mağaza ayarları (`config.js`: gizlilik adresi, ürün kimlikleri, deneme reklamı kapalı), Android ve iOS projeleri (`android/`, `ios/`), izin metinleri, iOS gizlilik bildirimi, simgeler ve açılış ekranı.
- Mağaza yazıları (TR + EN), iPhone, iPad ve Play görselleri, öne çıkan görsel, reklam animasyonu istemi, ürün listesi (`docs/urunler.csv`).

## Sahipte
1. Paket kimliğinin onayı: `{KIM}` (ilk mağaza yüklemesinden sonra değişmez).
2. Gerçek telefonda deneme: açılış, eğitim, 30 dakika oyun, satın alma, geri yükleme, bildirim, ses. **Hiç yapılmadı.**
3. Gizlilik ve destek sayfasını herkese açmak, destek e-postası.
4. App Store Connect ve Play Console kayıtları, ürünler ve fiyatlar (fiyatlar öneridir), imza.
5. AdMob kimlikleri (`node tools/reklam-kur.js …`). Girilmeden çıkılırsa reklam kuşağı görünmez.
6. Reklam animasyonu (`docs/istemler/reklam-animasyonu.md`).

## Yayına girince (Claude)
- Çekirdekte Oyun Ağı kataloğunda `gizli` kalkar, `yayin` ve mağaza numarası yazılır; öteki oyunlar güncellenir. Sonraki her sürümde `game.js` `surumNotu`.

## Bilinen eksikler
- Android ve iOS derlemesi bu hazırlıkta çalıştırılmadı. Diller TR ve EN; ötekiler en sona.
''')
y = kos('npm test'); print('SINAMA', 'temiz' if not y.returncode else 'HATA')
y = subprocess.run('npm run yayin', cwd=K, shell=True, capture_output=True, text=True); print('\n'.join(x for x in y.stdout.split('\n') if 'HATA' in x or 'BEKLİYOR' in x or 'temiz' in x))
