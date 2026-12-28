#!/usr/bin/env python3
# Masa oyununu İzkapan örneğinden Aşama 6'ya (mağaza hazırlığı) taşır: yayın modülü, ayarlar, simgeler, yerel projeler, ürün listeleri.
# Kullanım: python3 hazirla.py <oyun klasörü>   Yeniden çalıştırmak güvenlidir.
import json, os, re, shutil, subprocess, sys
K = os.path.abspath(sys.argv[1]); H = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.abspath(H + '/../../..'); IZ = KOK + '/izkapan'   # depolar yan yana
p = lambda *a: os.path.join(K, *a)
oku = lambda f: open(f, encoding='utf-8').read()
def yaz(f, s):
    os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf-8').write(s)
cap = json.loads(oku(p('capacitor.config.json'))); KIM = cap['appId']; AD = cap['appName']; KISA = KIM.split('.')[-1]
giris = [f for f in os.listdir(p('game')) if re.match(r'giris-.*\.js$', f)]
assert len(giris) == 1, giris
GIRIS = giris[0][6:-3]
# 1 · modül ayarı
m = json.loads(oku(p('masalar.json' if os.path.exists(p('masalar.json')) else 'oyun.json')))
m['moduller']['yayin'] = True; m['yollar']['web'] = '.'
m['yayin'] = {'derleme': 'www', 'derlemeKomutu': 'npm run www:yayin', 'giris': GIRIS}
yaz(p('masalar.json' if os.path.exists(p('masalar.json')) else 'oyun.json'), json.dumps(m, ensure_ascii=False, indent=1) + '\n')
# 2 · Capacitor
cap.setdefault('android', {}).update(allowMixedContent=False, webContentsDebuggingEnabled=False)
yaz(p('capacitor.config.json'), json.dumps(cap, ensure_ascii=False, indent=2) + '\n')
# 3 · package.json
k = json.loads(oku(p('package.json'))); s = k['scripts']
s['yayin'] = 'npm run www:yayin && node tools/yayin-denetle.js'
s['www:yayin'] = 'python3 tools/www.py --yayin'; s['sync:yayin'] = 'npm run www:yayin && cap sync'
yaz(p('package.json'), json.dumps(k, ensure_ascii=False, indent=2) + '\n')
# 4 · config.js
c = oku(p('config.js'))
if 'TUM_ESYA' not in c:
    c = re.sub(r'(\n  DENEME_ALIM: [^\n]*\n)', lambda x: x[1] + "  TUM_ESYA: false,     // yayın öncesi önizleme ayarı: true iken bütün eşyalar satın almadan kullanılır. Mağaza sürümünde false.\n", c, count=1)
if 'YASAL' not in c:
    c = re.sub(r'(\n  TUM_ESYA: [^\n]*\n)', lambda x: x[1] + "  YASAL: { gizlilik: 'https://claude.ai/artifact/D7o2oc7aeFuL8MVkcgpsyW', kosullar: '' },   // Alpaybora Gizlilik ve Destek sayfası (bütün oyunlarda aynı; herkese açık paylaşılmalı)\n", c, count=1)
if not re.search(r'\n  MAC:', c):
    c = re.sub(r'(\n  SERVER: [^\n]*\n)', lambda x: x[1] + "  MAC: false,          // çevrimiçi maç yok (sunucu ve oyunun ağ hamlesi yazılmadı)\n", c, count=1)
c = re.sub(r"ads: \{ ios: \{.*?\} \}(?=\s*\n)", 'ads: null', c, flags=re.S)
c = re.sub(r'(STORE_YAYIN: \{\s*)test: true', r'\1test: false', c)
c = re.sub(r"  // Reklam kimlikleri şimdilik[^\n]*\n", "  // Reklam: ads null iken kuşak görünmez, deneme reklamı da çıkmaz. AdMob kimlikleri node tools/reklam-kur.js ile yazılır (ya da ADMOB_* gizlileri: tools/www.py --yayin).\n", c)
for need in ('TUM_ESYA: false', 'YASAL:', 'MAC: false', 'ads: null', 'test: false'): assert need in c, need
yaz(p('config.js'), c)
# 5 · araçlar
shutil.copy(IZ + '/tools/www.py', p('tools/www.py'))
eski = oku(p('tools/native_ayar.py')); on = re.search(r'(\w+)_KEYSTORE', eski)[1]
yaz(p('tools/native_ayar.py'), oku(IZ + '/tools/native_ayar.py').replace('IZK_', on + '_'))
# 6 · simgeler: icon.svg → 1024/512/180 (köşesiz, saydamsız), assets/
from playwright.sync_api import sync_playwright
svg = oku(p('icon.svg')); tam = re.sub(r'(<rect [^>]*?)\srx="[^"]*"', r'\1', svg, count=1)
bg = (re.search(r'<rect [^>]*fill="(#[0-9a-fA-F]{3,6})"', svg) or [0, cap['backgroundColor']])[1]
from PIL import Image
HAZIR = os.path.exists(p('assets/icon-only.png')) and not subprocess.run(['git','ls-files','--error-unmatch','assets/icon-only.png'], cwd=K, capture_output=True).returncode
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1024, 'height': 1024})
    pg.set_content('<style>*{margin:0}svg{width:1024px;height:1024px;display:block}body{background:%s}</style>%s' % (bg, tam))
    pg.screenshot(path='/tmp/simge_%s.png' % KISA + ''); b.close()
im = Image.open(p('assets/icon-only.png') if HAZIR else '/tmp/simge_%s.png' % KISA + '').convert('RGB').resize((1024, 1024), Image.LANCZOS)
for n in (1024, 512, 180): im.resize((n, n), Image.LANCZOS).save(p('icon-%d.png' % n))
if not HAZIR:
    os.makedirs(p('assets'), exist_ok=True); im.save(p('assets/icon-only.png'))
    arka = tuple(int(cap['backgroundColor'][i:i+2], 16) for i in (1, 3, 5))
    fg = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); fg.paste(im.resize((680, 680), Image.LANCZOS), (172, 172)); fg.save(p('assets/icon-foreground.png'))
    Image.new('RGB', (1024, 1024), tuple(int(bg[i:i+2], 16) for i in (1, 3, 5)) if len(bg) == 7 else arka).save(p('assets/icon-background.png'))
    from PIL import ImageDraw
    mask = Image.new('L', (720, 720), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, 719, 719), 160, fill=255)
    sp = Image.new('RGB', (2732, 2732), arka); sp.paste(im.resize((720, 720), Image.LANCZOS), (1006, 1006), mask)
    sp.save(p('assets/splash.png')); sp.save(p('assets/splash-dark.png'))
# 7 · yerel projeler: İzkapan'ın sınanmış projeleri, kimlik ve ad değişmiş
KLS = {'/'.join('com.izkapan.izkapan'.split('.')): '/'.join(KIM.split('.'))}
for d in ('android', 'ios'):
    if os.path.exists(p(d)): continue
    shutil.copytree(IZ + '/' + d, p(d), ignore=shutil.ignore_patterns('build', '.gradle', 'public', 'DerivedData', 'capacitor.config.json', 'config.xml', 'local.properties'))
    for kok, _, fs in os.walk(p(d)):
        for f in fs:
            q = os.path.join(kok, f)
            try: t = oku(q)
            except UnicodeDecodeError: continue
            y = t.replace('com.izkapan.izkapan', KIM).replace('com/izkapan/izkapan', KIM.replace('.', '/')).replace('İzkapan', AD).replace('IZK_', on + '_')
            if y != t: yaz(q, y)
if os.path.exists(p('android/app/src/main/java/com/izkapan')):
    h = p('android/app/src/main/java', *KIM.split('.')); os.makedirs(h, exist_ok=True)
    shutil.move(p('android/app/src/main/java/com/izkapan/izkapan/MainActivity.java'), h); shutil.rmtree(p('android/app/src/main/java/com/izkapan'))
# İzkapan'ın kendi Oyun Ağı adresi çıkarılır (tools/ag_yerel.py bu oyununkini yazar); kardeş oyun sorguları kalır
f = p('android/app/src/main/AndroidManifest.xml'); t = oku(f)
t = re.sub(r'\s*<!-- Alpaybora Oyun Ağı: öteki oyunlarımız bu oyunu alpaybora-izkapan://ag[^>]*-->', '', t)
t = re.sub(r'\s*<intent-filter>(?:(?!</intent-filter>).)*alpaybora-izkapan"(?:(?!</intent-filter>).)*</intent-filter>', '', t, flags=re.S); yaz(f, t)
f = p('ios/App/App/Info.plist'); t = oku(f)
t = re.sub(r'\s*<dict><key>CFBundleURLName</key><string>alpaybora\.izkapan</string>.*?</array></dict>', '', t, flags=re.S); yaz(f, t)
# GitHub derlemesi: proje depoda varsa yeniden kurulmaz (İzkapan'daki gibi)
for f, x in (('android-apk.yml', 'android'), ('ios-ipa.yml', 'ios')):
    q = p('.github/workflows', f)
    if os.path.exists(q): yaz(q, oku(q).replace('- run: npx cap add ' + x, "- run: '[ -d %s ] || npx cap add %s'" % (x, x)))
# 8 · ürün listeleri
U = {'tam': ('T', 'Tam sürüm', 'Full version', 199.99), 'reklamsiz': ('T', 'Reklamsız oyun', 'Ad-free game', 49.99), 'baslangic': ('T', 'Başlangıç paketi', 'Starter pack', 14.99),
 'kulup': ('A', 'Kulüp üyeliği · 1 ay', 'Club membership · 1 month', 49.99), 'kulup6': ('A', 'Kulüp üyeliği · 6 ay', 'Club membership · 6 months', 249.99), 'kulup12': ('A', 'Kulüp üyeliği · 12 ay', 'Club membership · 12 months', 449.99),
 'sezon': ('K', 'Sezon bileti', 'Season ticket', 39.99), 'kumbara': ('K', 'Kumbara', 'Piggy bank', 24.99), 'inci60': ('K', 'İnci kesesi (60)', 'Pearl purse (60)', 29.99), 'inci250': ('K', 'İnci sandığı (250)', 'Chest of pearls (250)', 79.99),
 'koleksiyon': ('T', 'Koleksiyon paketi', 'Collection pack', 99.99), 'piyon_hayvan': ('T', 'Otantik hayvanlar', 'Authentic animals', 79.99), 'piyon_sembol': ('T', '3B semboller', '3D symbols', 49.99), 'piyon_hepsi': ('T', 'Bütün piyonlar', 'All pawns', 109.99), 'tas_seramik': ('T', 'Seramik taşlar', 'Ceramic stones', 49.99)}
TUR = {'T': 'Tek seferlik (tüketilmeyen)', 'A': 'Abonelik', 'K': 'Tüketilen'}
ids = json.loads(subprocess.check_output(['node', '-e', 'const window={};new Function("window",require("fs").readFileSync(process.argv[1],"utf8"))(window);console.log(JSON.stringify(window.GAMECFG.STORE_YAYIN.products))', p('config.js')]))
bilinmeyen = [x for x in ids if x not in U]
out = 'Ürün kimliği (mağaza),Oyun içi kimlik,Tür,Türkçe ad,İngilizce ad,Örnek fiyat (TRY),Not\n'
for x in U:
    if x not in ids: continue
    t, tr, en, f = U[x]; n = {'reklamsiz': 'Reklam kimliği girilene kadar oyunda görünmez; reklam çalışmadan incelemeye gönderilmez', 'kulup': '"Üç üyelik aynı abonelik grubunda: 1, 6, 12 ay"'}.get(x, '')
    assert ids[x] == KIM + '.' + x, ids[x]
    out += ','.join([ids[x], x, TUR[t], tr, en, '%.2f' % f, n]) + '\n'
yaz(p('docs/urunler.csv'), out)
gi = re.sub(r'(?m)^(android|ios)/\n', '', oku(p('.gitignore'))) if os.path.exists(p('.gitignore')) else ''
for x in ('node_modules/', '__pycache__/', 'www/', 'package-lock.json'):
    if x not in gi: gi += ('' if gi.endswith('\n') or not gi else '\n') + x + '\n'
yaz(p('.gitignore'), gi)
print(AD, KIM, on, 'giriş', GIRIS, '· ürün', len(ids), '· bilinmeyen ürün', bilinmeyen)
