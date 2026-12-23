#!/usr/bin/env python3
"""ALPAYBORA ÇEKİRDEK · cihaz sınaması (23 Aralık 2026). Kural: disiplin/UYUM.md.

Oyunu tarayıcıda açar, telefon, katlanır telefon, tablet ve bilgisayar boylarına sırayla getirir (döndürme ve katlama da böyle sınanır) ve ölçer:
  hata      sayfa hatası (JavaScript)
  tasma     sayfa yana taşıyor
  tahta     tahta ekranın dışına çıkıyor ya da çok küçük kalıyor
  dugme     bir düğme ekranın dışında ve kaydırarak da ulaşılamıyor
  pencere   Mağaza, Profil, Kurallar, Yeni oyun pencereleri ekrana sığmıyor ya da yana taşıyor
  guvenli   düğme çentiğin, ev çizgisinin ya da kamera deliğinin altında kalıyor (yalnız yeni Chrome)

  python3 araclar/cihaz-sina.py ../izkapan ../brade            yeni Chrome
  python3 araclar/cihaz-sina.py --motor /yol/chromium ../...   eski motor (npm @sparticuz/chromium 106 = Android tabanı, 103 = iOS 15'e en yakın vekil)
  python3 araclar/cihaz-sina.py --cek /tmp/kare ../...         sorunlu boyların görüntüsünü de kaydeder (--hepsi: her boyun)
Çıkış: sorun varsa 1. Gerçek cihaz sınamasının yerini tutmaz; Safari motoru değildir.
"""
import argparse, functools, http.server, os, re, sys, threading
from playwright.sync_api import sync_playwright

# ad, genişlik, yükseklik, güvenli alan (üst, sağ, alt, sol)
CIHAZ = [
    ('iPhone SE 1', 320, 568, (20, 0, 0, 0)), ('iPhone SE 1 yatay', 568, 320, (0, 0, 0, 0)),
    ('küçük Android', 360, 640, (24, 0, 0, 0)), ('küçük Android yatay', 640, 360, (0, 0, 0, 0)),
    ('iPhone 7', 375, 667, (20, 0, 0, 0)),
    ('iPhone 17', 402, 874, (62, 0, 34, 0)), ('iPhone 17 yatay', 874, 402, (0, 62, 21, 62)),
    ('uzun Android', 360, 800, (32, 0, 24, 0)), ('uzun Android yatay', 800, 360, (0, 32, 0, 32)),
    ('katlanır kapalı', 344, 882, (36, 0, 24, 0)), ('katlanır açık', 673, 841, (36, 0, 24, 0)), ('katlanır açık yatay', 841, 673, (24, 0, 24, 0)),
    ('iPad mini', 744, 1133, (24, 0, 20, 0)), ('iPad mini yatay', 1133, 744, (24, 0, 20, 0)),
    ('iPad bölünmüş ekran', 320, 1024, (24, 0, 20, 0)), ('iPad 13', 1032, 1376, (24, 0, 20, 0)), ('iPad 13 yatay', 1376, 1032, (24, 0, 20, 0)),
    ('Android tablet', 800, 1280, (24, 0, 24, 0)), ('Android tablet yatay', 1280, 800, (24, 0, 24, 0)),
]
OLC = r"""(G) => { const s = [], W = innerWidth, H = innerHeight, de = document.documentElement;
  const gor = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return null; const c = getComputedStyle(e); if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < .05) return null; return r; };
  const kayar = e => { for (let p = e.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p); if ((/auto|scroll/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 1) || (/auto|scroll/.test(c.overflowY) && p.scrollHeight > p.clientHeight + 1)) return true; } return false; };
  const ad = e => (e.id ? '#' + e.id : '.' + (e.getAttribute('class') || e.tagName).split(' ')[0]);
  if (Math.max(de.scrollWidth, document.body.scrollWidth) > W + 1 && getComputedStyle(document.body).overflowX !== 'hidden') s.push('tasma ' + Math.max(de.scrollWidth, document.body.scrollWidth) + '>' + W);
  const t = document.querySelector('#gb') || document.querySelector('#stage #board, #stage canvas, #board, #stage');
  if (t) { const r = t.getBoundingClientRect(), k = Math.min(r.width, r.height), e = Math.min(W, H);
    if (r.left < -2 || r.right > W + 2 || r.top < -2 || r.bottom > H + 2) s.push('tahta disarida ' + [r.left, r.top, r.right, r.bottom].map(Math.round));
    if (k < e * .42) s.push('tahta kucuk ' + Math.round(r.width) + 'x' + Math.round(r.height)); } else s.push('tahta yok');
  document.querySelectorAll('.app button').forEach(b => { const r = gor(b); if (!r) return;
    if (r.left < -2 || r.right > W + 2 || r.top < -2 || r.bottom > H + 2) { if (!kayar(b)) s.push('dugme disarida ' + ad(b) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); return; }
    if (G && !kayar(b)) { const x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; if (y < G[0] || x > W - G[1] || y > H - G[2] || x < G[3]) s.push('guvenli ' + ad(b)); } });
  // durum yazısı düğmelerin üstüne binmesin
  const st = document.querySelector('.app #status, .app .status'), sr = st && gor(st);
  if (sr && st.textContent.trim()) document.querySelectorAll('.app .actions .btn').forEach(b => { const r = gor(b); if (r && Math.min(r.right, sr.right) - Math.max(r.left, sr.left) > 4 && Math.min(r.bottom, sr.bottom) - Math.max(r.top, sr.top) > 4) s.push('yazi dugmenin ustunde ' + ad(b)); });
  return s; }"""
PENCERE = r"""() => { const s = [], W = innerWidth, H = innerHeight, d = document.querySelector('#sheet') || document.querySelector('[role=dialog]'); if (!d) return ['pencere yok'];
  const r = d.getBoundingClientRect(); if (r.width < 2) return ['pencere acilmadi'];
  if (r.left < -2 || r.right > W + 2) s.push('pencere yana tasiyor'); if (r.top < -2 || r.bottom > H + 2) s.push('pencere sigmiyor ' + [r.top, r.bottom].map(Math.round));
  const L = [d, ...d.querySelectorAll('*')]; let dik = d.scrollHeight <= d.clientHeight + 2;
  for (const e of L) { const c = getComputedStyle(e); if (/auto|scroll/.test(c.overflowY)) dik = true; }
  if (!dik) s.push('pencere kaydirilamiyor');
  d.querySelectorAll('button').forEach(b => { const q = b.getBoundingClientRect(); if (q.width < 2) return; if (q.right > W + 2 || q.left < -2) { for (let p = b.parentElement; p && p !== d.parentElement; p = p.parentElement) { const c = getComputedStyle(p); if (/auto|scroll/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 1) return; } s.push('pencere dugmesi disarida ' + (b.id || b.className || b.textContent.trim().slice(0, 16))); } });
  return [...new Set(s)].slice(0, 4); }"""
HAZIR = "() => { try { Kit.closeDlg(); } catch (e) {} const S = window.Kit && Kit.shell; if (S && S.startGame) { S.opts && (S.opts.mode = 'ai'); S.startGame(); } }"
KAPAT = "() => { try { Kit.closeDlg(); } catch (e) {} }"


class Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def kok(d):
    for a in ('oyun', 'www', ''):
        if os.path.exists(os.path.join(d, a, 'index.html')) and (a != 'www' or not os.path.exists(os.path.join(d, 'index.html'))): return os.path.join(d, a)


def yatayYok(d):   # telefonda yalnız dik çalışan oyun (Info.plist): yatay telefon boyları sınanmaz
    for a in ('ios/App/App/Info.plist', 'oyun/ios/App/App/Info.plist'):
        f = os.path.join(d, a)
        if os.path.exists(f):
            m = re.search(r'<key>UISupportedInterfaceOrientations</key>\s*<array>(.*?)</array>', open(f, encoding='utf8').read(), re.S); return bool(m) and 'Landscape' not in m[1]
    return False


def main():
    A = argparse.ArgumentParser(); A.add_argument('oyun', nargs='+'); A.add_argument('--motor', default='/usr/bin/google-chrome'); A.add_argument('--cek'); A.add_argument('--hepsi', action='store_true'); A.add_argument('--yalniz', help='yalnız adında bu geçen cihazlar'); a = A.parse_args()
    eski = 'google-chrome' not in a.motor; D = os.path.dirname(os.path.abspath(a.motor)); toplam = 0
    ek = ['--headless', '--use-gl=swiftshader'] if eski else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    if a.cek: os.makedirs(a.cek, exist_ok=True)
    with sync_playwright() as p:
        for yol in a.oyun:
            ad = os.path.basename(os.path.normpath(yol)); srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Sessiz, directory=kok(yol))); threading.Thread(target=srv.serve_forever, daemon=True).start()
            b = p.chromium.launch(executable_path=a.motor, args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] + ek, env={**os.environ, 'LD_LIBRARY_PATH': D + ':' + D + '/lib'} if eski else None)
            sorun = []; dik = yatayYok(yol)
            try:
                c = b.new_context(viewport={'width': 390, 'height': 780}, locale='tr-TR', reduced_motion='reduce', has_touch=True); g = c.new_page()
                g.on('pageerror', lambda e: sorun.append(('sayfa', 'hata ' + str(e)[:180])))
                cdp = None if eski else c.new_cdp_session(g)
                g.goto('http://127.0.0.1:%d/index.html' % srv.server_port); g.wait_for_timeout(6000)
                g.evaluate(HAZIR); g.wait_for_timeout(1500); g.evaluate(KAPAT); g.wait_for_timeout(900)
                dug = g.evaluate("() => ['bShop','bProfile','bRules','bNew'].filter(i => document.getElementById(i))")
                for n, w, h, ga in CIHAZ:
                    if a.yalniz and a.yalniz not in n: continue
                    if dik and 'yatay' in n and min(w, h) < 600: continue
                    g.set_viewport_size({'width': w, 'height': h})
                    if cdp:
                        try: cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': dict(zip(('top', 'right', 'bottom', 'left'), ga))})
                        except Exception: cdp = None
                    g.wait_for_timeout(900); L = g.evaluate(OLC, list(ga) if cdp else None)
                    if L: g.wait_for_timeout(2500); L = g.evaluate(OLC, list(ga) if cdp else None)   # dönüş canlandırması sürerken ölçülmüş olabilir
                    if a.cek and (L or a.hepsi): g.screenshot(path='%s/%s_%s.jpg' % (a.cek, ad, n.replace(' ', '-')), type='jpeg', quality=70)
                    if n in ('iPhone SE 1', 'iPhone SE 1 yatay', 'uzun Android yatay', 'katlanır kapalı', 'iPad 13'):
                        for i in dug:
                            g.evaluate("i => document.getElementById(i).click()", i); g.wait_for_timeout(450); P = [i + ' ' + x for x in g.evaluate(PENCERE)]
                            if P and a.cek: g.screenshot(path='%s/%s_%s_%s.jpg' % (a.cek, ad, n.replace(' ', '-'), i), type='jpeg', quality=70)
                            L += P; g.evaluate(KAPAT); g.wait_for_timeout(250)
                    sorun += [(n, x) for x in L]
            except Exception as e:
                sorun.append(('sınama', 'durdu ' + str(e)[:200]))
            b.close(); srv.shutdown(); toplam += len(sorun)
            print('%s: %s' % (ad, 'temiz' if not sorun else '%d sorun' % len(sorun)), flush=True)
            for n, x in sorun: print('   %s · %s' % (n, x), flush=True)
    sys.exit(1 if toplam else 0)


if __name__ == '__main__': main()
