from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
failures=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 ctx=b.new_context(offline=True,locale='tr-TR')
 p=ctx.new_page();p.set_default_timeout(9500)
 p.on('pageerror',lambda e:print("ERR",str(e)[:110],flush=True))
 p.on('console',lambda e:print(e.type,e.text[:120],flush=True) if e.type in ['warning','error'] and 'GPU stall' not in e.text else None)
 p.on('request',lambda r:print('network',r.url[:95]) if r.url.startswith('http') else None)
 p.route('https://offline.test/',lambda r:r.fulfill(path='Alpaybora.html',content_type='text/html; charset=utf-8'));p.goto('https://offline.test/')
 for d in sys.argv[1:] or ['izkapan']+Path('oyunlar.txt').read_text().split():
  try:
   p.locator('a[href="#'+d+'"]').click()
   p.wait_for_selector('iframe')
   f=p.frames[-1]
   if d=='izkapan':
    f.wait_for_selector('#cells button');assert not f.locator('#stage.flat').count()
    f.locator('#cells button').nth(12).click()
    f.wait_for_selector('#cells span');f.click('#undo')
    print(d,f.locator('#cells button').count(),flush=True)
    for opt in f.locator('#theme option').all()[1:]:
     f.select_option('#theme',opt.get_attribute('value'))
     f.wait_for_function("!document.querySelector('#stage').inert",timeout=18000)
     assert not f.locator('#stage.flat').count()
    print('9 boards OK',flush=True)
   else:
    f.wait_for_function('document.documentElement.dataset.glb==="ready"')
    ok=f.evaluate('''d=>{
      start(0);
      if(['senet','royal-game-of-ur'].includes(d)){
       for(let i=0;i<12;i++){roll();if(s.roll!==null && R.legal(s).length)break;start(0)}
      }
      const before=JSON.stringify(s), m=R.choose(s,0);
      if(d==='konane')move(m.from,m.to);else move(m);
      return before!==JSON.stringify(s)
    }''',d)
    assert ok
    print(d,ok,flush=True)
  except Exception as e:failures.append(d);print(d,'FAIL',str(e)[:120],flush=True)
  p.locator('nav button').click()
 b.close()
if failures:sys.exit(', '.join(failures))
