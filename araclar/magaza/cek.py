#!/usr/bin/env python3
# Oyunun gerçek ekranını çeker. Kullanım: cek.py <oyun klasörü> <çıktı klasörü> '<json plan>'  [genislik yukseklik olcek]
# plan: [{"ad":"1_x","tip":"oyun|ders|bulmaca","k":5,"hamle":12,"set":"id","js":"ek kod"}]
import json, os, sys, subprocess, time, socket
from playwright.sync_api import sync_playwright
K, OUT, plan = os.path.abspath(sys.argv[1]), sys.argv[2], json.loads(sys.argv[3])
W, H, DS = (int(sys.argv[4]), int(sys.argv[5]), float(sys.argv[6])) if len(sys.argv) > 6 else (430, 932, 2)
os.makedirs(OUT, exist_ok=True)
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=K, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.6)
SUR = '''async (P) => {
  const S = Kit.shell, R = window.Rules, bek = ms => new Promise(r => setTimeout(r, ms)), hata = [];
  document.querySelectorAll('[id$=Splash]').forEach(e => e.remove());
  document.querySelectorAll('canvas').forEach(e => { if (e.parentElement === document.body) e.remove(); });
  const E = Kit.eco; E.p.full = 1; (E.p.rec = E.p.rec || {}).okul = 1;
  if (P.set) { if (!GAME.sets[P.set]) hata.push('set yok ' + P.set); else { if (E.p.sets.indexOf(P.set) < 0) E.p.sets.push(P.set); E.p.set = P.set; if (E.applySet) E.applySet(); } }
  if (P.js) (0, eval)(P.js);
  Kit.closeDlg && Kit.closeDlg();
  const st = document.createElement('style'); st.textContent = '#adband,.toast{display:none!important}'; document.head.appendChild(st);
  E.p.name = E.p.name || ''; E.p.rec.okul = 1;
  if (P.tas && E.p.rec) { const t = E.p.rec.tas = E.p.rec.tas || { own: [], on: 'std' }; if (t.own && t.own.indexOf(P.tas) < 0) t.own.push(P.tas); t.on = P.tas; }
  if (P.tip === 'ders') {
    E.p.rec.okul = 0; E.p.rec.ders = P.k; GAME.lessons(); await bek(900);
    if (!P.dlg) { const h = document.querySelector('#sheet [data-act="kapat"]'); if (h) { h.click(); await bek(700); } }
    return { hata, ders: S.G && S.G.ders, dlg: Kit.dlg && Kit.dlg.kind };
  }
  if (P.tip === 'bulmaca') { S.opts.puz = true; S.opts.train = false; S.startGame(); }
  else { S.opts.mode = 'ai'; E.p.kmax = 12; E.p.akce = 48250; E.p.inci = 36; Kit.online = () => true; S.opts.train = false; S.opts.puz = false; S.opts.k = P.k || 1; S.startGame(); }
  await bek(200); if (Kit.skipCine) Kit.skipCine(); await bek(700); if (Kit.cineOn && Kit.skipCine) Kit.skipCine(); Kit.closeDlg && Kit.closeDlg();
  const G = S.G; let n = 0;
  const st0 = window.setTimeout; window.setTimeout = (f, ms, ...x) => st0(f, Math.min(ms || 0, 5), ...x);
  Kit.gen++; const sfx = Kit.sfx; Kit.sfx = () => {};
  for (let i = 0; i < (P.hamle || 0); i++) {
    if (GAME.over(G) || (P.raunt && G.rounds && G.rounds.length)) break;
    try { await Promise.race([new Promise(r => GAME.aiTurn(G, r)), new Promise(r => st0(r, 6000))]); n++; } catch (e) { hata.push(String(e).slice(0, 160)); break; }
  }
  window.setTimeout = st0; Kit.sfx = sfx; if (Kit.skipCine && Kit.cineOn) Kit.skipCine(); Kit.closeDlg && Kit.closeDlg();
  S.say && S.say(''); S.render(); await bek(1200); S.render(); await bek(400);
  return { n, hata, bitti: !!GAME.over(G) };
}'''
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for dil in ('tr', 'en'):
            for P in plan:
                c = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=DS, is_mobile=True, has_touch=True, reduced_motion='no-preference', locale='tr-TR' if dil == 'tr' else 'en-US')
                g = c.new_page(); g.clock.set_system_time('2027-02-10T12:00:00Z'); er = []; g.on('pageerror', lambda e: er.append(str(e)[:160]))
                g.set_default_timeout(90000)
                if P['tip'] != 'acilis': g.route('**/giris-*.js*', lambda r: r.abort())
                g.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded')
                if P['tip'] == 'setler': g.wait_for_timeout(2500); print(g.evaluate('()=>({s:Object.keys(GAME.sets).join(" "),r:GAME.sets[Kit.eco.p.set]?Kit.eco.p.set:0,ders:Kit.shell&&!!GAME.lessons})')); break
                if P['tip'] == 'acilis': g.wait_for_timeout(P.get('ms', 6000)); r = {}
                else: g.wait_for_timeout(2600); r = g.evaluate(SUR, P)
                g.screenshot(path=f"{OUT}/{dil}_{P['ad']}.jpg", type='jpeg', quality=92); print(dil, P['ad'], r, er); c.close()
        b.close()
finally: srv.terminate()
