#!/usr/bin/env python3
"""Hafif görünümün açılış karesi: 3B açılış sahnesinin yazısız bir anını <oyun>/game/acilis-kare.webp olarak yazar.
Kullanım: python3 araclar/acilis-kare.py ../<oyun> [ani_sn]      (ani: sahnenin kaçıncı saniyesi; verilmezse süresinin %78'i)
Sayfanın saati durdurulup adım adım ilerletilir; ekran kartı olmayan bilgisayarda da doğru an çıkar. Çekirdek Kit.goruntu.acilis bu dosyayı gösterir."""
import asyncio, io, os, sys, socket, json
from playwright.async_api import async_playwright
from PIL import Image, ImageStat
D = os.path.abspath(sys.argv[1]); K = os.path.join(D, 'oyun') if os.path.isdir(os.path.join(D, 'oyun', 'game')) else D
AN = float(sys.argv[2]) if len(sys.argv) > 2 else 0
INIT = """(()=>{let t=0,s=1,q=new Map,z=new Map;const D0=Date.now();window.__on=false;const P=performance.now.bind(performance),R=requestAnimationFrame.bind(window),T=setTimeout.bind(window);let kay=0,don=0;
 const simdi=()=>window.__on?don:P()+kay;performance.now=simdi;
 window.requestAnimationFrame=f=>{if(!window.__on)return R(n=>window.__on?q.set(s++,f):f(simdi()));q.set(s,f);return s++};
 window.__dur=()=>{don=P();window.__on=true};window.__adim=ms=>{don+=ms;const L=[...q.values()];q.clear();L.forEach(f=>{try{f(don)}catch(e){window.__hata=String(e)}})};
 const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st(()=>{if(window.__on&&ms>300)return;typeof f==='function'&&f(...a)},ms)})()"""
async def main():
    s = socket.socket(); s.bind(('', 0)); port = s.getsockname()[1]; s.close()
    pr = await asyncio.create_subprocess_exec('python3', '-m', 'http.server', str(port), cwd=K, stdout=-3, stderr=-3); await asyncio.sleep(.6)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            c = await b.new_context(viewport={'width': 480, 'height': 900}, locale='tr-TR'); pg = await c.new_page(); await pg.add_init_script(INIT)
            await pg.add_init_script("""new MutationObserver((m,o)=>{for(const x of m)for(const n of x.addedNodes)if(n.nodeType===1&&/Splash$/.test(n.id||'')&&!window.__sp){window.__sp=n;const st=document.createElement('style');st.textContent='#'+n.id+' .yz,#'+n.id+' .dev,#'+n.id+' .gec{visibility:hidden!important}#'+n.id+'{opacity:1!important}#ybKutla{display:none!important}';document.head.appendChild(st);const i=setInterval(()=>{if(n.querySelector('canvas')){clearInterval(i);window.__dur();window.__hazir=1}},5)}}).observe(document,{childList:true,subtree:true})""")
            await pg.add_init_script("try{for(const k of ['%s'])localStorage.setItem(k+'-ayar',JSON.stringify({goruntu:'yuksek'}))}catch(e){}" % os.path.basename(D))
            await pg.goto(f'http://localhost:{port}/index.html', wait_until='commit')
            await pg.wait_for_function('window.__hazir', timeout=60000, polling=200); await pg.wait_for_timeout(1500)   # sahnenin görselleri yüklensin
            sure = 0
            js = [f for f in os.listdir(os.path.join(K, 'game')) if f == 'game.js']
            import re
            m = re.search(r'oynat\(sk, \{ sure: (\d+)', open(os.path.join(K, 'game', 'game.js'), encoding='utf-8').read()); sure = int(m[1]) / 1000 if m else 7.4
            an = AN or sure * .78; adim = .1; n = int(an / adim)
            for i in range(n):
                await pg.evaluate("__adim(100)")
                if i % 10 == 9: await pg.wait_for_timeout(60)
            await pg.wait_for_timeout(200)
            u = await pg.evaluate("[!!(window.__sp&&__sp.isConnected),__sp&&__sp.className,window.__hata||'']")
            r = await pg.screenshot(timeout=120000); im = Image.open(io.BytesIO(r)).convert('RGB'); st = ImageStat.Stat(im)
            im.save(os.path.join(K, 'game', 'acilis-kare.webp'), quality=78, method=6)
            kb = os.path.getsize(os.path.join(K, 'game', 'acilis-kare.webp')) // 1024
            print(os.path.basename(D), 'an %.1f/%.1f' % (an, sure), kb, 'KB', 'sapma %.0f' % (sum(st.stddev) / 3), u, 'ZAYIF' if sum(st.stddev) / 3 < 8 or not u[0] else 'tamam', flush=True); await b.close()
    finally: pr.terminate()
asyncio.run(main())
