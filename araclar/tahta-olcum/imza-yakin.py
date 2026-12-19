# Oyun içinde, her görselli tahtada sağ üst ve sağ alt hanedeki ilk pulun kenarla buluştuğu yeri yakından çeker ve sayfalara dizer.
# python3 kenar-yakin.py <oyun> <setler.json> <önek> [id,id,...]
import asyncio, subprocess, sys, time, json, os, io
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
OYUN, SETLER, ONEK = sys.argv[1], sys.argv[2], sys.argv[3]
IDS = sys.argv[4].split(',') if len(sys.argv) > 4 else [s['id'] for s in json.load(open(SETLER))]
W, H, D = 754, 558, 52
IMZA = json.load(open(os.environ['IMZA'])) if os.environ.get('IMZA') else {}   # başka oyunların imza tahtalarını (ortak ölçüyle tanımlı) bu oyunda ölçmek için: {dosya: oyun klasörü}
async def main():
    cfg = open(OYUN + '/oyun/config.js', encoding='utf-8').read().replace('TUM_ESYA: false', 'TUM_ESYA: true').replace('DEV_TOOLS: false', 'DEV_TOOLS: true')
    web = subprocess.Popen([sys.executable, '-m', 'http.server', '8767'], cwd=OYUN + '/oyun', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); K = {'u': [], 'a': []}
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            cx = await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=3, locale='tr-TR', reduced_motion='reduce'); pg = await cx.new_page()
            await cx.route('**/config.js*', lambda r: r.fulfill(body=cfg, content_type='application/javascript'))
            if IMZA:
                js = open(OYUN + '/oyun/game/game.js', encoding='utf-8').read().split('\n'); n = [i for i, l in enumerate(js) if l.startswith("  G3('gulbahce'")][0]
                js.insert(n + 1, '  ' + json.dumps(list(IMZA)) + ".forEach(f => { if (!SETS[f + '3']) G3(f, f, '', {}); });"); js = '\n'.join(js)
                await cx.route('**/game/game.js*', lambda r: r.fulfill(body=js, content_type='application/javascript'))
                async def gorsel(r):
                    ad = r.request.url.split('/')[-1].split('?')[0]; f = ad.replace('_k.webp', '').replace('.webp', '')
                    if f in IMZA and os.path.exists('/home/claude/%s/oyun/game/img/tahta/%s' % (IMZA[f], ad)): await r.fulfill(path='/home/claude/%s/oyun/game/img/tahta/%s' % (IMZA[f], ad))
                    else: await r.continue_()
                await cx.route('**/img/tahta/*', gorsel)
            await pg.goto('http://localhost:8767/index.html'); await pg.wait_for_function("typeof Kit !== 'undefined' && Kit.shell && Kit.eco", timeout=60000); await asyncio.sleep(2.5)
            await pg.evaluate("""() => { const s = document.getElementById('gbSplash'); if (s) s.remove(); if (Kit.cineOn && Kit.skipCine) Kit.skipCine(); Kit.closeDlg();
                const E = Kit.eco; E.p.rec = E.p.rec || {}; E.p.rec.okul = 1; E.p.rec.agzIlk = 1; Kit.settings.egim = false; Kit.settings.sound = false; }""")
            for i, sid in enumerate(IDS):
                g = await pg.evaluate("id => { Kit.eco.useSet(id); Kit.closeDlg(); Kit.shell.render && Kit.shell.render(); document.querySelectorAll('.toast,#gbNot').forEach(e => e.style.display = 'none'); return Kit.eco.sets[id].geo; }", sid)
                await asyncio.sleep(0.55 if i else 1.3)
                r = await pg.evaluate("(() => { const r = document.querySelector('.gb').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()")
                s = r[2] / W; k = min(W / g['w'], H / g['h']); ox = (W - g['w'] * k) / 2; oy = (H - g['h'] * k) / 2; X = ox + g['cx'][11] * k
                for ad, y in (('u', oy + g['top'] * k - 16), ('a', oy + g['bot'] * k - 28)):
                    png = await pg.screenshot(clip={'x': r[0] + (X - 34) * s, 'y': r[1] + y * s, 'width': 68 * s, 'height': 44 * s})
                    t = Image.open(io.BytesIO(png)).convert('RGB').resize((250, 162)); d = ImageDraw.Draw(t)
                    yy = (16 if ad == 'u' else 28) * 162 / 44; d.line([(0, yy), (14, yy)], fill=(0, 255, 0), width=2); d.line([(236, yy), (250, yy)], fill=(0, 255, 0), width=2)   # yeşil: şimdiki kenar değeri
                    d.rectangle([0, 148, 110, 162], fill=(0, 0, 0)); d.text((3, 149), sid, fill=(255, 255, 0)); K[ad].append(t)
            await b.close()
    finally: web.terminate()
    for ad in 'ua':
        for i in range(0, len(K[ad]), 30):
            grup = K[ad][i:i + 30]; sayfa = Image.new('RGB', (6 * 254, ((len(grup) + 5) // 6) * 166), (30, 30, 30))
            for j, t in enumerate(grup): sayfa.paste(t, ((j % 6) * 254, (j // 6) * 166))
            sayfa.save('%s-%s%d.png' % (ONEK, ad, i // 30))
    print(len(IDS), 'tahta')
asyncio.run(main())
