#!/usr/bin/env node
// Masa oyunlarının simge kaynakları (çekirdek 61): oyunun icon.svg'sinden assets/ klasörüne @capacitor/assets'in beklediği PNG'leri yazar.
// Derleme akışı (.github/workflows) Android ve iOS simgelerini ve açılış ekranını bu klasörden üretir; klasör yoksa derleme simge adımında düşer.
// Kullanım: node araclar/simge-uret.js <oyun klasörü> [...]  [--zorla]   (--zorla: var olan assets/ PNG'lerinin üstüne yazar)
// Yazdıkları (assets/ zaten varsa ve --zorla yoksa dokunmaz; Blender ile işlenmiş simgeler korunur):
//   icon-only.png 1024     : tam simge, köşeleri zemin rengiyle dolu (App Store simgesi saydam ve yuvarlak köşeli olamaz)
//   icon-foreground.png 1024 : Android uyarlanır simgenin ön katmanı: zemin dikdörtgeni çıkarılmış çizim, güvenli alanda (%66), saydam
//   icon-background.png 1024 : zemin rengi
//   splash.png, splash-dark.png 2732 : zemin rengi üstünde ortada simge
// Zemin rengi: icon.svg'nin ilk <rect>'inin dolgusu (yoksa capacitor.config.json backgroundColor). Çizim: başsız Chrome (/usr/bin/google-chrome).
// Bunlar düz (2B) simgedir; oyuna Blender ya da ChatGPT ile işlenmiş simge gelince assets/ onlarla değiştirilir.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const argv = process.argv.slice(2), zorla = argv.includes('--zorla');

function ciz(html, w, h, cikti) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'simge-')), f = path.join(d, 'a.html');
  fs.writeFileSync(f, '<!doctype html><html><head><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}</style></head><body>' + html + '</body></html>');
  execFileSync(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000',
    '--window-size=' + w + ',' + h, '--screenshot=' + cikti, 'file://' + f], { stdio: 'ignore' });
  fs.rmSync(d, { recursive: true, force: true });
  if (!fs.existsSync(cikti)) throw new Error('çizilemedi: ' + cikti);
}

function oyun(kok) {
  const ad = path.basename(kok), svgYol = path.join(kok, 'icon.svg');
  if (!fs.existsSync(svgYol)) throw new Error(ad + ': icon.svg yok');
  const A = path.join(kok, 'assets');
  if (fs.existsSync(path.join(A, 'icon-only.png')) && !zorla) { console.log(ad + ': assets/ zaten var, dokunulmadı (--zorla ile yeniden üretilir)'); return; }
  const svg = fs.readFileSync(svgYol, 'utf8').replace(/<\?xml[^>]*>\s*/, '');
  const ilkRect = (svg.match(/<rect\b[^>]*>/) || [])[0] || '';
  const cap = JSON.parse(fs.readFileSync(path.join(kok, 'capacitor.config.json'), 'utf8'));
  const zemin = ((ilkRect.match(/fill="(#[0-9a-fA-F]{3,8})"/) || [])[1]) || cap.backgroundColor || '#000000';
  const boyut = s => s.replace(/<svg\b/, '<svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');
  // ön katman: zemini çizen ilk dikdörtgen (tam boy, yuvarlak köşeli) çıkarılır
  const onSvg = /width="(64|100%|\d+)"/.test(ilkRect) && /height=/.test(ilkRect) ? svg.replace(ilkRect, '') : svg;
  fs.mkdirSync(A, { recursive: true });
  const kutu = (ic, pay) => '<div style="width:100vw;height:100vh;display:flex;align-items:center;justify-content:center;background:' + (ic.zemin || 'transparent') + '"><div style="width:' + pay + '%;height:' + pay + '%">' + ic.svg + '</div></div>';
  ciz(kutu({ zemin, svg: boyut(svg) }, 100), 1024, 1024, path.join(A, 'icon-only.png'));
  fs.copyFileSync(path.join(A, 'icon-only.png'), path.join(A, 'icon.png'));
  ciz(kutu({ svg: boyut(onSvg) }, 66), 1024, 1024, path.join(A, 'icon-foreground.png'));
  ciz('<div style="width:100vw;height:100vh;background:' + zemin + '"></div>', 1024, 1024, path.join(A, 'icon-background.png'));
  ciz(kutu({ zemin, svg: boyut(svg) }, 28), 2732, 2732, path.join(A, 'splash.png'));
  fs.copyFileSync(path.join(A, 'splash.png'), path.join(A, 'splash-dark.png'));
  console.log(ad + ': assets/ yazıldı (zemin ' + zemin + ')');
}

const yerler = argv.filter(a => !a.startsWith('--'));
if (!yerler.length) { console.log('Kullanım: node araclar/simge-uret.js <oyun klasörü> [...] [--zorla]'); process.exit(1); }
let hata = 0;
for (const y of yerler) { try { oyun(path.resolve(y)); } catch (e) { hata++; console.log('HATA ' + e.message); } }
process.exit(hata ? 1 : 0);
