# Oyunun görselli tahtalarının ölçülerini (çalışırken geçerli olan geo) döker: python3 set-dok.py <oyun klasörü> <çıktı.json>
import asyncio, subprocess, sys, time, json
from playwright.async_api import async_playwright
OYUN, CIKTI = sys.argv[1], sys.argv[2]
async def main():
    cfg = open(OYUN + '/oyun/config.js', encoding='utf-8').read().replace('TUM_ESYA: false', 'TUM_ESYA: true')
    web = subprocess.Popen([sys.executable, '-m', 'http.server', '8767'], cwd=OYUN + '/oyun', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            cx = await b.new_context(reduced_motion='reduce'); pg = await cx.new_page()
            await cx.route('**/config.js*', lambda r: r.fulfill(body=cfg, content_type='application/javascript'))
            await pg.goto('http://localhost:8767/index.html'); await pg.wait_for_function("typeof Kit !== 'undefined' && Kit.eco && Kit.eco.sets", timeout=60000); await asyncio.sleep(1.5)
            d = await pg.evaluate("Object.keys(Kit.eco.sets).filter(k => Kit.eco.sets[k].geo && Kit.eco.sets[k].img).map(k => ({ id: k, img: Kit.eco.sets[k].img, name: Kit.eco.sets[k].name, geo: Kit.eco.sets[k].geo }))")
            json.dump(d, open(CIKTI, 'w'), ensure_ascii=False); print(len(d), 'tahta')
            await b.close()
    finally: web.terminate()
asyncio.run(main())
