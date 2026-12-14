#!/usr/bin/env python3
# Açılış duman sınaması (çekirdek 27, 14 Aralık 2026). Oyunu yerel sunucuda gerçek tarayıcıda açar, açılış sahnesini geçer,
# sayfa hatalarını ve konsol hatalarını sayar. Hata varsa 1 ile çıkar. Node sınamaları ve yayın denetimi temizken oyunun hiç
# açılmadığı bir hata (Taht, 13 Aralık: tanıtım turu window.GAME kurulmadan GAME.name okuyordu) bunu gerektirdi.
#   python3 ../alpaybora-cekirdek/araclar/acilis-sina.py .                  (oyun deposunun kökünden)
#   node araclar/toplu.js komut "python3 ../alpaybora-cekirdek/araclar/acilis-sina.py ." --aile tavla
# Gerekenler: pip install playwright && python3 -m playwright install chromium. Ağ istekleri (reklam, yazı tipi) hata sayılmaz.
import asyncio, json, os, socket, subprocess, sys, time

def web_klasoru(kok):
    for f in ('oyun.json', 'tavla-ortak.json', 'masalar.json'):
        p = os.path.join(kok, f)
        if os.path.exists(p):
            try:
                w = (json.load(open(p, encoding='utf-8')).get('yollar') or {}).get('web')
                if w: return os.path.join(kok, w)
            except Exception: pass
    for w in ('oyun', 'www', '.'):
        if os.path.exists(os.path.join(kok, w, 'index.html')): return os.path.join(kok, w)
    sys.exit('index.html bulunamadı: ' + kok)

def bos_kapi():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); k = s.getsockname()[1]; s.close(); return k

async def sina(web):
    from playwright.async_api import async_playwright
    kapi = bos_kapi()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(kapi), '--bind', '127.0.0.1'], cwd=web, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    hatalar = []
    try:
        time.sleep(0.8)
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
            for ad, en, boy in (('dik', 390, 844), ('yatık', 844, 390)):
                ctx = await b.new_context(viewport={'width': en, 'height': boy}, is_mobile=True, has_touch=True)
                pg = await ctx.new_page()
                pg.on('pageerror', lambda e, ad=ad: hatalar.append(ad + ' · sayfa: ' + str(e)[:200]))
                pg.on('console', lambda m, ad=ad: hatalar.append(ad + ' · konsol: ' + m.text[:200]) if m.type == 'error' and 'net::ERR' not in m.text and 'Failed to load resource' not in m.text else None)
                await pg.goto('http://127.0.0.1:%d/index.html' % kapi)
                await pg.wait_for_timeout(9000)
                await pg.mouse.click(en // 2, boy // 2); await pg.wait_for_timeout(2500)
                durum = await pg.evaluate("() => ({ game: typeof window.GAME === 'object' && !!window.GAME, ad: window.GAME && window.GAME.name || '' })")
                if not durum['game']: hatalar.append(ad + ' · window.GAME kurulmadı')
                await ctx.close()
            await b.close()
    finally:
        srv.terminate()
    return hatalar

if __name__ == '__main__':
    kok = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
    h = asyncio.run(sina(web_klasoru(kok)))
    if h:
        print('Açılış sınaması: %d hata' % len(h)); [print('  ' + x) for x in h[:12]]; sys.exit(1)
    print('Açılış sınaması temiz (dik ve yatık).')
