# Dönem vitrini sınaması. Kullanım: python3 tools/donem-sinama.py ../<oyun>   (playwright + Chrome; KROM=chrome yolu)
# Dönem vitrini sınaması: http üzerinden açar, game/donem.js'i senaryo verisiyle değiştirir.
import sys, json, threading, http.server, functools, datetime
from playwright.sync_api import sync_playwright
import os
OYUN_KLASOR = os.path.join(os.path.abspath(sys.argv[1]), 'oyun') if os.path.isdir(os.path.join(sys.argv[1], 'oyun')) else os.path.abspath(sys.argv[1])
OYUN = os.path.basename(os.path.dirname(OYUN_KLASOR)) if OYUN_KLASOR.endswith('/oyun') else os.path.basename(OYUN_KLASOR)
KROM = os.environ.get('KROM', '/usr/bin/google-chrome')
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=OYUN_KLASOR))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/index.html'
g = datetime.date.today()
d = lambda n: (g + datetime.timedelta(days=n)).isoformat()
def veri(bas, bit, taslak=False):
    return 'window.GB_DONEM = ' + json.dumps([{ 'id': 'snm', 'taslak': taslak, 'ad': {'tr': 'Sınama dönemi', 'en': 'Test season'}, 'bas': bas, 'bit': bit,
      'tahta': {'t1': {'ad': {'tr': 'Sınama tahtası'}, 'frame': '#160a24', 'field': '#1d0f33', 'a': '#ff2e88', 'b': '#22e4ff', 'tbl': ['#120720', '#05020a'], 'acc': '#ffd23f', 'fiyat': 60}},
      'pul': {'p1': {'ad': {'tr': 'Sınama pulu'}, 'c': [['#ff2e88', '#ff9cc6', '#7a0c3d', '#ffffff', None], ['#22e4ff', '#a6f4ff', '#086a7a', '#06121a', None]], 'fiyat': 40}},
      'zar': {'z1': {'ad': {'tr': 'Sınama zarı'}, 'c': ['#1d0f33', '#ff2e88', '#22e4ff', '#05020a'], 'fiyat': 25}},
      'av': {'a1': {'ad': {'tr': 'Sınama avatarı'}, 'bg': '#ff2e88', 'fiyat': 15, 'd': '<circle cx="12" cy="12" r="6" fill="#fff"/>'}},
      'mevcut': {'av': ['x_neon_hacker', 'x_gelecek_android'], 'pul': ['ap_neon_hacker']}}]) + ';'
sonuc, hatalar = [], []
def ok(ad, kosul, ek=''):
    sonuc.append((ad, bool(kosul))); print(('GEÇTİ ' if kosul else 'KALDI ') + ad + (' · ' + str(ek) if ek else ''))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=KROM)
    ctx = b.new_context(viewport={'width': 400, 'height': 860})
    cur = {'v': veri(d(-1), d(10))}
    ctx.route('**/game/donem.js*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=cur['v']))
    pg = ctx.new_page(); pg.on('pageerror', lambda e: hatalar.append(str(e)))
    def ac():
        pg.goto(URL); pg.wait_for_timeout(2500)
        pg.evaluate("() => { try { Kit.closeDlg && Kit.closeDlg() } catch (e) {} }")
    # 1. Açık dönem
    ac()
    L = pg.evaluate('Kit.donem.liste()')
    ok('açık dönem: 4 yeni + 3 mevcut öğe satışta', len(L) == 7 and all(x['satista'] for x in L), len(L))
    keys = pg.evaluate('Object.keys(GAME.sets)')
    i = keys.index('dn_snm_t1') if 'dn_snm_t1' in keys else -1
    ok('tahta lig/VIP\'den hemen sonra', 0 < i <= 2, keys[:4])
    ok('tahta adı ⏳ ile ve bitiş tarihi açıklamada', pg.evaluate("GAME.sets.dn_snm_t1.name.startsWith('⏳') && /tarihine kadar|until/.test(GAME.sets.dn_snm_t1.desc)"))
    raf = pg.evaluate("GAME.shopCat ? GAME.shopCat('one') : GAME.shopTop()")
    ok('Öne çıkan sekmesinde dönem rafı ve 7 düğme', 'dn-raf' in raf and pg.evaluate('Kit.donem.raf()').count('data-act=') == 7)
    ok('öteki sekmelerde dönem rafı yok', 'dn-raf' not in (pg.evaluate("GAME.shopCat ? GAME.shopCat('pul') : ''") or ''))
    ok('mevcut: avatar ⏳ ile ve dönem rafında', pg.evaluate("GAME.aks.av.x_neon_hacker.name.startsWith('⏳') && Kit.donem.raf().indexOf('av:x_neon_hacker') >= 0 && Kit.donem.raf().indexOf('pul:ap_neon_hacker') >= 0"))
    # Satın alma: inci ver, pulu ve tahtayı al
    pg.evaluate("() => { Kit.eco.p.inci = 500; Kit.eco.save && Kit.eco.save(); Kit.shell && Kit.shell.carsi ? Kit.shell.carsi() : null }")
    pg.evaluate("() => { Kit.act('aks', { dataset: { val: 'pul:dn_snm_p1' } }); Kit.act('set', { dataset: { val: 'dn_snm_t1' } }); Kit.act('aks', { dataset: { val: 'av:x_neon_hacker' } }); }")
    pg.wait_for_timeout(600)
    sah = pg.evaluate("({ set: Kit.eco.owns('dn_snm_t1'), pul: Kit.eco.p.rec.aks.pul.own.indexOf('dn_snm_p1') >= 0, inci: Kit.eco.p.inci })")
    ok('satın alındı (tahta ve pul), inci düştü', sah['set'] and sah['pul'] and sah['inci'] < 500, sah)
    pg.evaluate("() => { Kit.eco.save && Kit.eco.save() }")
    # 2. Dönem bitti: alınanlar kalır, alınmayanlar yok
    cur['v'] = veri(d(-20), d(-1)); ac()
    L = {x['id']: x['satista'] for x in pg.evaluate('Kit.donem.liste()')}
    ok('bitti: alınan tahta ve pul yüklü, satışta değil', L.get('dn_snm_t1') is False and L.get('dn_snm_p1') is False, L)
    ok('bitti: alınmayan zar ve avatar yüklenmedi', 'dn_snm_z1' not in L and 'dn_snm_a1' not in L)
    ok('bitti: ad ⏳ taşımıyor, not "sende kalır"', pg.evaluate("!GAME.sets.dn_snm_t1.name.startsWith('⏳') && /sende kalır|yours to keep/.test(GAME.sets.dn_snm_t1.desc)"))
    ok('bitti: sahiplik ve kullanılan tahta korunuyor', pg.evaluate("Kit.eco.owns('dn_snm_t1') && Kit.eco.p.set === 'dn_snm_t1' && Kit.eco.p.rec.aks.pul.own.indexOf('dn_snm_p1') >= 0"))
    raf = pg.evaluate("GAME.shopCat ? GAME.shopCat('one') : GAME.shopTop()")
    ok('bitti: dönem rafı görünmüyor', 'dn-raf' not in raf)
    av = pg.evaluate("GAME.shopCat ? GAME.shopCat('av') : GAME.shopExtra()")
    ok('mevcut bitti: alınmayan avatar tek tek satılmıyor (pk), alınan duruyor', pg.evaluate("GAME.aks.av.x_gelecek_android.pk === 'donem' && !GAME.aks.av.x_neon_hacker.pk && Kit.eco.p.rec.aks.av.own.indexOf('x_neon_hacker') >= 0") and 'x_gelecek_android' not in av.split('Avatar paketleri')[-1].split('</div></div>')[-2:][0] if False else pg.evaluate("GAME.aks.av.x_gelecek_android.pk === 'donem' && !GAME.aks.av.x_neon_hacker.pk && Kit.eco.p.rec.aks.av.own.indexOf('x_neon_hacker') >= 0"))
    ok('mevcut bitti: alınmayan avatarın Al düğmesi rafta yok (paket içeriğinde duruyor)', 'data-act="aks" data-val="av:x_gelecek_android"' not in av and 'Neon Android' in av)
    # 3. Başlamamış dönem: hiçbir şey yok (yeni oyuncu)
    ctx2 = b.new_context(viewport={'width': 400, 'height': 860})
    cur2 = {'v': veri(d(5), d(20))}
    ctx2.route('**/game/donem.js*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=cur2['v']))
    pg2 = ctx2.new_page(); pg2.on('pageerror', lambda e: hatalar.append(str(e))); pg2.goto(URL); pg2.wait_for_timeout(2500)
    ok('başlamamış dönem: yüklenmedi', pg2.evaluate('Kit.donem.liste().length') == 0)
    # 4. Taslak, DEV_TOOLS kapalı: görünmez
    cur2['v'] = veri(d(-1), d(10), True); pg2.goto(URL); pg2.wait_for_timeout(2500)
    ok('taslak (DEV kapalı): görünmez', pg2.evaluate('Kit.donem.liste().length') == 0)
    # 5. Gerçek veri dosyası (ctx3, yönlendirme yok)
    pg3 = b.new_context().new_page(); pg3.on('pageerror', lambda e: hatalar.append(str(e))); pg3.goto(URL); pg3.wait_for_timeout(2500)
    gv = pg3.evaluate("({ n: Kit.donem.liste().length, ad: GAME.aks.av.x_neon_hacker.name, pk: GAME.aks.av.x_neon_hacker.pk || null })")
    ok('gerçek veri (neon2026, bugün açık ise): Neon Hacker ⏳ ile dönem rafında', (gv['n'] == 4 and gv['ad'].startswith('⏳')) or (gv['n'] == 0), gv)
    # Ekran: açık dönemle çarşının Öne çıkan sekmesi
    cur2['v'] = veri(d(-1), d(10)); pg2.goto(URL); pg2.wait_for_timeout(2500)
    pg2.evaluate("() => { try { Kit.closeDlg && Kit.closeDlg() } catch (e) {} ; Kit.act('carsi') }")
    pg2.wait_for_timeout(900); pg2.screenshot(path=f'donem-{OYUN}.png')
    b.close()
ok('sayfa hatası yok', not hatalar, hatalar[:3])
print(f"{sum(1 for _, k in sonuc if k)}/{len(sonuc)} geçti"); srv.shutdown()
