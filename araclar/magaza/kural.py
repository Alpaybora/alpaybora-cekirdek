# Kurallar sayfasını ve ligleri okur (mağaza yazısı yazmadan önce). Kullanım: kural.py <oyun klasörü> …
import os, sys, json, subprocess, time, socket, re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch()
    for r in sys.argv[1:]:
        s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
        srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=os.path.abspath(r), stdout=-3, stderr=-3); time.sleep(.5)
        g = b.new_page(locale='tr-TR'); g.set_default_timeout(60000); g.route('**/giris-*.js*', lambda q: q.abort()); g.goto(f'http://127.0.0.1:{port}/', wait_until='domcontentloaded'); g.wait_for_timeout(2500)
        print('#####', r, g.evaluate("""()=>{document.querySelectorAll('[id$=Splash]').forEach(e=>e.remove());Kit.closeDlg();Kit.shell.showRules();const t=(document.getElementById('sheet')||{}).innerText||'';
          const st=GAME.stages.filter(Boolean).map((x,i)=>(i+1)+x.name+'/'+(x.lig||'')).join(' ');return JSON.stringify({ad:GAME.name,puzzle:!!GAME.puzzle,st,ligs:(GAME.ligs||[]).filter(Boolean).map(x=>x.name+': '+(x.desc||'').slice(0,170))})+'\\n'+t.replace(/\\n+/g,' | ').slice(0,2100)}""")); srv.terminate(); g.close()
    b.close()
