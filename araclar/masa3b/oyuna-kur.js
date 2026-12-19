#!/usr/bin/env node
// MASA 3B · bir masa oyununa 3B tahtanın ortak adımlarını uygular (yerinde, tekrar çalıştırılabilir):
//   1) oyun.json / masalar.json: moduller glb3d + masa3b, esyalar "glb.tahta.<oyun>"
//   2) index.html: <script src=".../masa3b-set.js"> game/logic.js'ten (yoksa ilk oyun betiğinden) önce
//   3) package.json test: "node tools/tahta3b.js --denetle" (tools/tahta3b.js varsa)
//   4) --uret: tahta3b.json → çekirdekte beş GLB (uret.py --katalog); ardından kur.js ile kurulum
// Oyuna özel kalanlar (elle): tools/tahta3b.js (tanım), game.js'te Masa3B.setler ve build() içinde Masa3B.resim/image. Rehber: disiplin/ESYA.md.
//   node araclar/masa3b/oyuna-kur.js ../<oyun> [--uret]
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const KOK = path.join(__dirname, '..', '..'), oyun = path.resolve(process.argv[2] || '.'), uret = process.argv.includes('--uret');
const ayarAd = ['oyun.json', 'masalar.json'].find(f => fs.existsSync(path.join(oyun, f)));
if (!ayarAd) { console.log('oyun.json ya da masalar.json yok: ' + oyun); process.exit(1); }
const ayarYol = path.join(oyun, ayarAd), ham = fs.readFileSync(ayarYol, 'utf8'), A = JSON.parse(ham), girinti = (/\n( +)"/.exec(ham) || [, ' '])[1].length;
const yap = [];
A.moduller = A.moduller || {};
for (const m of ['glb3d', 'masa3b']) if (!A.moduller[m]) { A.moduller[m] = true; yap.push('modül ' + m); }
const id = 'glb.tahta.' + A.oyun; A.esyalar = A.esyalar || [];
if (!A.esyalar.includes(id)) { A.esyalar.push(id); yap.push('eşya ' + id); }
if (yap.length) fs.writeFileSync(ayarYol, JSON.stringify(A, null, girinti) + '\n');
const Y = A.yollar || {}, web = path.join(oyun, Y.web || '.'), html = path.join(web, 'index.html');
if (fs.existsSync(html)) {
  let h = fs.readFileSync(html, 'utf8');
  if (!/masa3b-set\.js/.test(h)) {
    const kit = path.relative(web, path.join(oyun, Y.kit || 'kit')).split(path.sep).join('/'), oy = path.relative(web, path.join(oyun, Y.oyun || 'game')).split(path.sep).join('/');
    const k = oy.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), m = new RegExp('<script src="' + k + '/logic\\.js[^"]*"').exec(h) || new RegExp('<script src="' + k + '/(?!lang/)[^"]+"').exec(h);
    if (!m) console.log('UYARI: index.html içinde ' + oy + '/ betiği bulunamadı; masa3b-set.js elle eklenmeli');
    else { const v = (/\?v=(\d+)/.exec(m[0]) || [, ''])[1]; h = h.slice(0, m.index) + '<script src="' + kit + '/masa3b-set.js' + (v ? '?v=' + v : '') + '"></script>\n' + h.slice(m.index); fs.writeFileSync(html, h); yap.push('index.html betiği'); }
  }
}
const pj = path.join(oyun, 'package.json');
if (fs.existsSync(pj) && fs.existsSync(path.join(oyun, 'tools', 'tahta3b.js'))) {
  const P = JSON.parse(fs.readFileSync(pj, 'utf8'));
  if (P.scripts && P.scripts.test && !/tahta3b\.js --denetle/.test(P.scripts.test)) { P.scripts.test = 'node tools/tahta3b.js --denetle && ' + P.scripts.test; fs.writeFileSync(pj, JSON.stringify(P, null, 2) + '\n'); yap.push('npm test denetimi'); }
}
console.log(yap.length ? 'yapıldı: ' + yap.join(', ') : 'ortak adımlar zaten yapılmış');
if (uret) {
  const t = path.join(oyun, 'tahta3b.json');
  if (!fs.existsSync(t)) { console.log('tahta3b.json yok: önce node tools/tahta3b.js'); process.exit(1); }
  cp.execFileSync('python3', [path.join(__dirname, 'uret.py'), t, '--katalog'], { stdio: 'inherit' });
  cp.execFileSync('node', [path.join(KOK, 'araclar', 'kur.js'), oyun], { stdio: 'inherit' });
}
if (!fs.existsSync(path.join(oyun, 'tools', 'tahta3b.js'))) console.log('kalan: tools/tahta3b.js (tanım) yazılmalı');
if (!/\.setler\(['"]/.test(fs.readFileSync(path.join(oyun, Y.oyun || 'game', 'game.js'), 'utf8'))) console.log('kalan: game.js → Masa3B.setler ve build() içinde Masa3B.resim/image');
