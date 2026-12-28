#!/usr/bin/env python3
# Açılış sahnesinin ad kartlı karesi (saat adım adım ilerletilir). Kullanım: acilis.py <oyun> <çıktı.jpg> <tr|en> <en> <boy> <ölçek> [an sn]
import sys, os, re, socket, subprocess, time
from playwright.sync_api import sync_playwright
INIT = re.search(r'INIT = """(.*?)"""', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'acilis-kare.py'), encoding='utf-8').read(), re.S)[1]
D, OUT, DIL, W, H, DS = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), float(sys.argv[6])
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
pr = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=D, stdout=-3, stderr=-3); time.sleep(.6)
gm = open(os.path.join(D, 'game/game.js'), encoding='utf-8').read(); m = re.search(r'sure: (\d{4,5})', gm); sure = int(m[1]) / 1000 if m else 7.4
an = float(sys.argv[7]) if len(sys.argv) > 7 else sure * .8
kim = re.search(r"\bid: '([a-z0-9]+)'", open(os.path.join(D, 'config.js'), encoding='utf-8').read())[1]
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        c = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=DS, is_mobile=True, locale='tr-TR' if DIL == 'tr' else 'en-US'); g = c.new_page(); g.set_default_timeout(120000)
        g.add_init_script(INIT)
        g.add_init_script("""new MutationObserver(m=>{for(const x of m)for(const n of x.addedNodes)if(n.nodeType===1&&/Splash$/.test(n.id||'')&&!window.__sp){window.__sp=n;const st=document.createElement('style'),q='#'+n.id;st.textContent=q+' .yz,'+q+' .yz *,'+q+' .dev,'+q+' .dev *{animation-delay:-20s!important;animation-play-state:running!important;transition:none!important}'+q+'{opacity:1!important}#ybKutla,.sesdokun,#sesDokun{display:none!important}.ov,.toast{visibility:hidden!important}';document.head.appendChild(st);const i=setInterval(()=>{if(n.querySelector('canvas')){clearInterval(i);window.__dur();window.__hazir=1}},5)}}).observe(document,{childList:true,subtree:true})""")
        g.add_init_script("try{localStorage.setItem('%s-ayar',JSON.stringify({goruntu:'yuksek'}))}catch(e){}" % kim)
        g.goto(f'http://127.0.0.1:{port}/index.html', wait_until='commit'); g.wait_for_function('window.__hazir', polling=200); g.wait_for_timeout(1500)
        g.evaluate("document.querySelectorAll('canvas').forEach(c=>c.style.maxWidth='none')")
        kal = int(an * 1000)
        while kal > 0:
            d = min(250 if kal > 800 else 100, kal); kal -= d; g.evaluate('__adim(%d)' % d)
        g.evaluate("[...document.querySelectorAll('body *')].forEach(e=>{if(e.children.length===0&&/^(Ses için dokun|Tap for sound)$/.test(e.textContent.trim()))e.style.visibility='hidden'})")
        g.wait_for_timeout(250); u = g.evaluate("[!!(window.__sp&&__sp.isConnected),window.__hata||'',[...document.querySelectorAll('canvas')].map(c=>[c.width,c.height,getComputedStyle(c).opacity,c.parentElement.className].join())]")
        g.screenshot(path=OUT, type='jpeg', quality=92, timeout=120000); print(os.path.basename(D), DIL, 'an %.1f/%.1f' % (an, sure), u); b.close()
finally: pr.terminate()
