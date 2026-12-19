# Açılış müziği sınaması: oyun açılırken game/ses/acilis.mp3 istenir mi, gelen dosya Gulbaha'nınkiyle aynı mı, çözülüp çalınıyor mu, hata var mı.
#   python3 araclar/tavla-muzik-sina.py <oyun klasörü adı> ...   (oyunlar çekirdeğin yanındaki klasörlerdedir; kaynak: gulbaha)
import asyncio, hashlib, os, socket, subprocess, sys, time
UST = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.async_api import async_playwright
REF = hashlib.md5(open(UST + '/gulbaha/oyun/game/ses/acilis.mp3', 'rb').read()).hexdigest()
async def bir(pw, oyun):
    s = socket.socket(); s.bind(('127.0.0.1', 0)); kapi = s.getsockname()[1]; s.close()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(kapi), '--bind', '127.0.0.1'], cwd=UST + '/%s/oyun' % oyun, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    try:
        b = await pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        cx = await b.new_context(viewport={'width': 430, 'height': 900}); pg = await cx.new_page(); hata = []; gelen = {}
        pg.on('pageerror', lambda e: hata.append(str(e)[:120]))
        async def yanit(r):
            if 'ses/acilis.mp3' in r.url:
                try: gelen['md5'] = hashlib.md5(await r.body()).hexdigest(); gelen['durum'] = r.status
                except Exception as e: gelen['hata'] = str(e)[:80]
        pg.on('response', lambda r: asyncio.ensure_future(yanit(r)))
        await pg.add_init_script("""(() => { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const d = C.prototype.decodeAudioData; window.__coz = [];
          C.prototype.decodeAudioData = function () { const p = d.apply(this, arguments); if (p && p.then) p.then(b => window.__coz.push(+b.duration.toFixed(2))).catch(() => window.__coz.push(-1)); return p; };
          const st = AudioBufferSourceNode.prototype.start; window.__cal = []; AudioBufferSourceNode.prototype.start = function () { if (this.buffer && this.buffer.duration > 5) window.__cal.push(+this.buffer.duration.toFixed(2)); return st.apply(this, arguments); }; })();""")
        await pg.goto('http://127.0.0.1:%d/index.html' % kapi, wait_until='load'); await pg.wait_for_timeout(4500)
        var = await pg.evaluate("!!document.querySelector('[id$=Splash]')"); coz = await pg.evaluate('window.__coz'); cal = await pg.evaluate('window.__cal')
        bitti = False
        for _ in range(60):   # yazılım çizimiyle (swiftshader) ağır 3B sahneler yavaş akar: kapanana dek 30 sn beklenir
            await pg.wait_for_timeout(500); bitti = await pg.evaluate("!document.querySelector('[id$=Splash]')")
            if bitti: break
        ok = gelen.get('md5') == REF and gelen.get('durum') == 200 and any(abs(x - 8.15) < 0.1 for x in (cal or [])) and not hata and bitti
        print('%-17s %s | dosya %s | çözülen %s | çalınan %s | sahne 4,5 sn\'de %s, 12 sn\'de %s | hata %d %s' % (oyun, 'TAMAM' if ok else 'SORUN', 'aynı' if gelen.get('md5') == REF else gelen, coz, cal, 'açık' if var else 'yok', 'kapandı' if bitti else 'AÇIK', len(hata), hata[:1]))
        await b.close(); return ok
    finally: srv.terminate()
async def main():
    async with async_playwright() as pw:
        r = [await bir(pw, o) for o in sys.argv[1:]]
    sys.exit(0 if all(r) else 1)
asyncio.run(main())
