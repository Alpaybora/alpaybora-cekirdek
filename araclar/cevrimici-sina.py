#!/usr/bin/env python3
"""Çevrimiçi maçın tarayıcı denemesi (19 Aralık 2026): gerçek sunucu (sunucu/sunucu.js) ve aynı oyunun iki tarayıcı sayfası.
İki sayfa hızlı eşleşir; her sayfa sırası gelince kurala uygun rastgele bir adım atar (oyunun kendi step işlevi, DEV_TOOLS kancası window.__adim).
Her adımdan sonra iki sayfanın tahtası sunucunun son bildirdiği durumla karşılaştırılır; sayfa hatası ya da kopma (sunucu durumuna zorla dönüş) hata sayılır.
Kullanım: python3 araclar/cevrimici-sina.py <oyun klasörü> [adım sayısı=70]      (oyunun config.js'i sayfaya DEV_TOOLS ve MAC açık olarak verilir; dosya değişmez)
"""
import asyncio, json, os, subprocess, sys, time, random
from playwright.async_api import async_playwright

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OYUN = os.path.abspath(sys.argv[1]); ADIM = int(sys.argv[2]) if len(sys.argv) > 2 else 70
WEB, WS = 8766, 8791
ON = "window.KIT_SERVER='ws://localhost:%d/ag'; window.__durum=[]; window.__kopma=0;" % WS + r"""
(() => { const W = window.WebSocket; window.WebSocket = function (u, p) { const w = p ? new W(u, p) : new W(u);
  w.addEventListener('message', e => { try { const m = JSON.parse(e.data); if (m.t === 'state') { window.__durum.push({ ply: m.ply, G: m.G, m: m.m }); if (window.__durum.length > 4) window.__durum.shift();
    const G = window.Kit && Kit.shell && Kit.shell.G; if (G && m.m && m.ply !== G.ply + 1 && m.ply !== G.ply) window.__kopma++; if (G && !m.m) window.__kopma++; } if (m.t === 'over') window.__bitti = m; } catch (x) {} });
  return w; }; window.WebSocket.prototype = W.prototype; ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'].forEach(k => { window.WebSocket[k] = W[k]; }); })();
"""
BAK = r"""() => { const G = Kit.shell.G, d = window.__durum[window.__durum.length - 1]; if (!G || G.mode !== 'online') return { yok: 1 };
  const fark = []; if (d && d.ply === G.ply) for (const k of Object.keys(d.G)) { if (k === 'seed' || k === 'rolls' || k === 'players') continue; if (JSON.stringify(d.G[k]) !== JSON.stringify(G[k])) fark.push(k); }
  return { ply: G.ply, sira: Kit.shell.myTurn(), bitti: !!(G.netOver || G.done), fark, esit: !!(d && d.ply === G.ply), kopma: window.__kopma, adimlar: Rules.moves(G), zar: G.dice ? 1 : 0 }; }"""

async def main():
    config = open(os.path.join(OYUN, 'oyun', 'config.js'), encoding='utf-8').read().replace('DEV_TOOLS: false', 'DEV_TOOLS: true').replace('MAC: false', 'MAC: true')
    veri = '/tmp/cevrimici-veri-%d' % os.getpid()
    sunucu = subprocess.Popen(['node', os.path.join(KOK, 'sunucu', 'sunucu.js')], env=dict(os.environ, PORT=str(WS), VERI_DIZINI=veri), stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    web = subprocess.Popen([sys.executable, '-m', 'http.server', str(WEB)], cwd=os.path.join(OYUN, 'oyun'), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2); hata = []; rnd = random.Random(7)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            S = []
            for ad in 'AB':
                cx = await b.new_context(viewport={'width': 900, 'height': 700}, locale='tr-TR', reduced_motion='reduce'); pg = await cx.new_page()   # hareketi azalt: açılış sahnesi durağan kalır (yazılım WebGL'de iki sayfa ana işi kilitlemesin)
                pg.on('pageerror', lambda e, ad=ad: hata.append(ad + ' sayfa hatası: ' + str(e)[:200]))
                await cx.route('**/config.js*', lambda r: r.fulfill(body=config, content_type='application/javascript'))
                await pg.add_init_script(ON); await pg.goto('http://localhost:%d/index.html' % WEB); S.append(pg)
            for pg in S: await pg.wait_for_function("typeof Kit !== 'undefined' && Kit.net && Kit.shell && typeof Rules !== 'undefined'", timeout=90000)
            await asyncio.sleep(2.0)
            for i, pg in enumerate(S):
                await pg.evaluate("""(ad) => { const s = document.getElementById('gbSplash'); if (s) s.remove(); if (Kit.cineOn && Kit.skipCine) Kit.skipCine(); Kit.closeDlg(); Kit.settings.sound = false;
                    Kit.net.name = ad; Kit.net.go('hizli'); }""", 'Deneme' + 'AB'[i])
                await asyncio.sleep(0.8)
            for _ in range(60):   # eşleşme ve maçın iki sayfada da açılması beklenir (en çok 15 sn)
                await asyncio.sleep(0.25); d = [await pg.evaluate(BAK) for pg in S]
                if not any('yok' in x for x in d): break
            if any('yok' in x for x in d): hata.append('eşleşme başlamadı: ' + json.dumps(d)[:200])
            atilan = 0; zar = 0; bos = 0
            while not hata and atilan < ADIM and bos < 60:
                d = [await pg.evaluate(BAK) for pg in S]
                if any(x.get('bitti') for x in d): break
                for i, x in enumerate(d):
                    if x['kopma']: hata.append('AB'[i] + ' sunucu durumuna zorla döndü (kopma)')
                    if x['esit'] and x['fark']: hata.append('AB'[i] + ' tahtası sunucudan farklı: ' + ','.join(x['fark']) + ' (ply %d)' % x['ply'])
                kim = [i for i, x in enumerate(d) if x['sira']]
                if len(kim) != 1 or d[0]['ply'] != d[1]['ply']: bos += 1; await asyncio.sleep(0.25); continue
                bos = 0; i = kim[0]; L = d[i]['adimlar']
                pul = [m for m in L if m['f'] >= 0]; m = rnd.choice(pul) if pul and rnd.random() < 0.95 else rnd.choice(L)
                await S[i].evaluate("m => window.__adim(m)", {'f': m['f'], 't': m['t']}); atilan += 1; zar += m['f'] == -1
                await asyncio.sleep(1.3 if m['f'] in (-1, -3) else 0.45)
            if bos >= 60: hata.append('maç ilerlemedi: ' + json.dumps([{k: x.get(k) for k in ('ply', 'sira', 'bitti', 'esit')} for x in d]))
            await asyncio.sleep(1.0); d = [await pg.evaluate(BAK) for pg in S]
            for i, x in enumerate(d):
                if x.get('fark'): hata.append('AB'[i] + ' son tahta sunucudan farklı: ' + ','.join(x['fark']))
            print('%s: %d adım (%d zar), ply %s, %s' % (os.path.basename(OYUN), atilan, zar, d[0].get('ply'), 'HATA: ' + ' | '.join(hata[:4]) if hata else 'temiz'))
            await b.close()
    finally:
        web.terminate(); sunucu.terminate()
        try: err = sunucu.stderr.read().decode()[-300:]
        except Exception: err = ''
        if err.strip() and hata: print('sunucu:', err)
    sys.exit(1 if hata else 0)
asyncio.run(main())
