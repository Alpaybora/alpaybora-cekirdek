# Bir oyunun tahtasını seçip ekran görüntüsü alır: python3 tahta-cek.py <oyun klasörü> <set id> <çıktı.png> [egim]
import asyncio, subprocess, sys, time, os
from playwright.async_api import async_playwright
OYUN, SET, CIKTI = sys.argv[1], sys.argv[2], sys.argv[3]; EGIM = len(sys.argv) > 4
async def main():
    cfg = open(OYUN + '/oyun/config.js', encoding='utf-8').read().replace('TUM_ESYA: false', 'TUM_ESYA: true').replace('DEV_TOOLS: false', 'DEV_TOOLS: true')
    web = subprocess.Popen([sys.executable, '-m', 'http.server', '8767'], cwd=OYUN + '/oyun', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            cx = await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=2, locale='tr-TR', reduced_motion='reduce'); pg = await cx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await cx.route('**/config.js*', lambda r: r.fulfill(body=cfg, content_type='application/javascript'))
            await pg.goto('http://localhost:8767/index.html'); await pg.wait_for_function("typeof Kit !== 'undefined' && Kit.shell && Kit.eco", timeout=60000); await asyncio.sleep(2.5)
            print(await pg.evaluate("""([set, egim]) => { const s = document.getElementById('gbSplash'); if (s) s.remove(); if (Kit.cineOn && Kit.skipCine) Kit.skipCine(); Kit.closeDlg();
                const E = Kit.eco; E.p.rec = E.p.rec || {}; E.p.rec.okul = 1; Kit.settings.egim = !!egim; Kit.settings.sound = false;
                const ok = E.useSet ? E.useSet(set) : 'useSet yok'; Kit.shell.start && Kit.shell.start({ mode: 'ai', k: 3 }); return JSON.stringify({ ok, set: E.p.set, G: !!Kit.shell.G }); }""", [SET, EGIM]))
            await asyncio.sleep(2.0); await pg.evaluate("Kit.closeDlg()"); await asyncio.sleep(0.8)
            el = await pg.query_selector('#stage'); await (el or pg).screenshot(path=CIKTI); print('hata:', errs[:2])
            await b.close()
    finally: web.terminate()
asyncio.run(main())
