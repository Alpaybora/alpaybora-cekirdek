'use strict';
// MASA 3B sınaması (aileler/masa/masa3b, araclar/masa3b/uret.py).
// 1) Üreteç beş örnek biçimi (haç, halka, elmas + kapı, üçgen inli, 6×5 kare) küçük dokuyla üretir.
// 2) Üretilen ve çekirdekte kayıtlı her tahta GLB'si yeniden okunur: başlık, JSON/BIN uzunlukları, accessor sınırları ve min/max,
//    indis sınırları, birim normaller, UV aralığı, taban Y=0 ve merkez, WebP görseller, yerler (tanımdaki her nokta/hücre, tahta sınırında).
// 3) three.js GLTFLoader (glb3d modülündeki kopya) Node'da her GLB'yi ayrıştırır: doku haritaları ve userData.masa3b.yerler.
// 4) Katalog: glb.json'daki her glb.tahta.* dosyası var, her oyunun beş stili ve tek imza stili var; kurulum (esyalar glb.tahta.<oyun>)
//    ve kilit denetimi; Masa3B.setler() Çarşı verisi.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), vm = require('vm'), assert = require('node:assert/strict');
const KOK = path.join(__dirname, '..', '..'), M3 = path.join(KOK, 'araclar', 'masa3b'), TAHTA = path.join(KOK, 'varliklar', 'secim', 'glb', 'tahta');
const models = require('../../varliklar/secim/glb.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'masa3b-'));
let n = 0; const bak = (k, ad) => { assert(k, ad); n++; };

function glbOku(f) {
  const b = fs.readFileSync(f);
  bak(b.length > 28 && b.toString('ascii', 0, 4) === 'glTF' && b.readUInt32LE(4) === 2 && b.readUInt32LE(8) === b.length, f + ': GLB başlığı');
  const jl = b.readUInt32LE(12); bak(b.toString('ascii', 16, 20) === 'JSON' && jl % 4 === 0, f + ': JSON parçası');
  const doc = JSON.parse(b.toString('utf8', 20, 20 + jl)), bo = 20 + jl;
  bak(b.toString('ascii', bo + 4, bo + 8) === 'BIN\0' && bo + 8 + b.readUInt32LE(bo) === b.length, f + ': BIN parçası');
  const bin = b.subarray(bo + 8);
  bak(doc.buffers.length === 1 && doc.buffers[0].byteLength <= bin.length && !doc.buffers[0].uri, f + ': tek gömülü tampon');
  bak(doc.asset.version === '2.0' && doc.meshes.length && (doc.extensionsRequired || []).every(e => e === 'EXT_texture_webp'), f + ': glTF 2.0');
  for (const v of doc.bufferViews) bak(v.byteOffset + v.byteLength <= doc.buffers[0].byteLength, f + ': bufferView sınırı');
  const TS = { SCALAR: 1, VEC2: 2, VEC3: 3 }, CS = { 5126: 4, 5125: 4, 5123: 2 };
  const veri = a => { const v = doc.bufferViews[a.bufferView], k = TS[a.type], c = CS[a.componentType]; bak(a.count * k * c <= v.byteLength, f + ': accessor sınırı');
    const ab = bin.buffer.slice(bin.byteOffset + v.byteOffset, bin.byteOffset + v.byteOffset + a.count * k * c);
    return { d: a.componentType === 5126 ? new Float32Array(ab) : a.componentType === 5125 ? new Uint32Array(ab) : new Uint16Array(ab), k }; };
  const pr = doc.meshes[0].primitives[0], acc = doc.accessors;
  const P = veri(acc[pr.attributes.POSITION]), N = veri(acc[pr.attributes.NORMAL]), U = veri(acc[pr.attributes.TEXCOORD_0]), I = veri(acc[pr.indices]);
  const cnt = acc[pr.attributes.POSITION].count, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < cnt; i++) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], P.d[i * 3 + k]); mx[k] = Math.max(mx[k], P.d[i * 3 + k]); }
  const pa = acc[pr.attributes.POSITION];
  bak(pa.min.every((v, k) => Math.abs(v - mn[k]) < 1e-6) && pa.max.every((v, k) => Math.abs(v - mx[k]) < 1e-6), f + ': POSITION min/max verilerle aynı');
  const B = doc.scenes[0].extras.masa3b.yerler.boyut, e = 1e-5;   // dış sınır kutusu 0,0 merkezli; köşe yuvarlatması geometriyi kutunun içinde tutar
  bak(Math.abs(mn[1]) < 1e-6 && mn[0] >= -B[0] / 2 - e && mx[0] <= B[0] / 2 + e && mn[2] >= -B[1] / 2 - e && mx[2] <= B[1] / 2 + e
    && Math.abs(mn[0] + mx[0]) < 0.02 * B[0] && Math.abs(mn[2] + mx[2]) < 0.02 * B[1], f + ': taban Y=0, X/Z merkezli');
  let imx = 0; for (const v of I.d) imx = Math.max(imx, v);
  bak(I.d.length % 3 === 0 && imx < cnt && acc[pr.indices].max[0] === imx, f + ': indisler tepe sayısının içinde');
  for (let i = 0; i < cnt; i++) { const l = Math.hypot(N.d[i * 3], N.d[i * 3 + 1], N.d[i * 3 + 2]); if (Math.abs(l - 1) > 1e-3) bak(false, f + ': normal birim değil'); }
  for (const v of U.d) if (v < -1e-4 || v > 1 + 1e-4) bak(false, f + ': UV 0..1 dışında');
  for (const im of doc.images) { const v = doc.bufferViews[im.bufferView], s = bin.subarray(v.byteOffset, v.byteOffset + v.byteLength);
    bak(im.mimeType === 'image/webp' && s.toString('ascii', 0, 4) === 'RIFF' && s.toString('ascii', 8, 12) === 'WEBP', f + ': WebP görsel'); }
  const mt = doc.materials[0]; bak(mt.pbrMetallicRoughness.baseColorTexture && mt.normalTexture && mt.pbrMetallicRoughness.metallicRoughnessTexture, f + ': PBR dokular');
  return { doc, ek: doc.scenes[0].extras.masa3b, mn, mx, ucgen: I.d.length / 3 };
}
function yerDenetle(f, G, T) {
  const Y = G.ek.yerler, W = Y.boyut[0] / 2 + 1e-6, D = Y.boyut[1] / 2 + 1e-6;
  bak(Math.abs(Y.boyut[0] - (T.dis ? Math.max(...T.dis.map(p => p[0])) - Math.min(...T.dis.map(p => p[0])) : (T.boyut || [1])[0])) < 1e-6, f + ': yerler.boyut = tanımın dış eni');
  const hepsi = [...(T.noktalar || []).map(p => ['noktalar', p.id, p.p]), ...(T.hucreler || []).map(h => ['hucreler', h.id, [h.p.reduce((s, q) => s + q[0], 0) / h.p.length, h.p.reduce((s, q) => s + q[1], 0) / h.p.length]])];
  bak(hepsi.length > 0, f + ': tanımda yer var');
  const [dx, dy] = Y.kayma || [0, 0];   // tanım dış sınırın ortasına kaydırılır (GLB merkezli)
  for (const [k, id, p] of hepsi) {
    const y = Y[k][String(id)]; bak(!!y, f + ': yerlerde yok ' + k + ' ' + id);
    bak(Math.abs(y[0] - p[0] - dx) < 1e-4 && Math.abs(y[2] - p[1] - dy) < 1e-4, f + ': yer konumu tanımla aynı ' + id);
    bak(Math.abs(y[0]) <= W && Math.abs(y[2]) <= D && y[1] > 0 && y[1] <= G.mx[1] + 1e-6, f + ': yer tahta sınırında ' + id);
  }
  bak(Object.keys(Y.noktalar).length + Object.keys(Y.hucreler).length === hepsi.length, f + ': yerler fazla kayıt taşımıyor');
}

try {
  // 1) örnekler
  // Üreteç numpy ve PIL ister; bulunmazsa (ör. GitHub Actions'taki ortak-guncelle işi) örnek üretimi atlanır, kayıtlı GLB'ler yine sınanır.
  const py = cp.spawnSync('python3', ['-c', 'import numpy, PIL'], { encoding: 'utf8' }).status === 0;
  const orn = py ? { hac: 'a', halka: 'b', elmas: 'c,d', in: 'e', kare65: 'd,b' } : {}, uretilen = [];
  if (!py) console.log('atlandı  üreteç sınaması: python3 numpy/PIL yok (kayıtlı tahtalar sınanıyor)');
  for (const [ad, st] of Object.entries(orn)) {
    const r = cp.spawnSync('python3', [path.join(M3, 'uret.py'), path.join(M3, 'ornek', ad + '.json'), '--stil', st, '--cikti', tmp, '--doku', '192'], { encoding: 'utf8' });
    assert.equal(r.status, 0, 'uret.py ' + ad + ': ' + r.stderr);
    for (const h of st.split(',')) uretilen.push([path.join(tmp, 'ornek-' + ad + '.' + h + '.glb'), JSON.parse(fs.readFileSync(path.join(M3, 'ornek', ad + '.json'), 'utf8'))]);
  }
  // 2) çekirdekte kayıtlı tahtalar
  const kayitli = Object.entries(models).filter(([k]) => k.startsWith('glb.tahta.'));
  const oyunlar = {};
  for (const [id, [tr, en, src]] of kayitli) {
    const f = path.join(KOK, 'varliklar', src); bak(fs.existsSync(f), id + ': dosya var'); bak(tr && en, id + ': TR ve EN ad');
    const [, , oyun, h] = id.split('.'); (oyunlar[oyun] = oyunlar[oyun] || []).push(h);
    uretilen.push([f, JSON.parse(fs.readFileSync(path.join(TAHTA, oyun + '.tanim.json'), 'utf8')), id]);
  }
  for (const f of fs.readdirSync(TAHTA).filter(f => f.endsWith('.glb'))) bak(kayitli.some(([, v]) => v[2] === 'secim/glb/tahta/' + f), f + ': glb.json kaydı var');
  const imzalar = {};
  for (const [f, T, id] of uretilen) {
    const G = glbOku(f); yerDenetle(path.basename(f), G, T);
    bak(G.ek.surum >= 1 && G.ek.parlaklik > 0 && G.ek.ad.tr && G.ek.ad.en, path.basename(f) + ': extras');
    if (id) { if (G.ek.imza) imzalar[G.ek.oyun] = (imzalar[G.ek.oyun] || 0) + 1; bak(models[id][0] === G.ek.ad.tr, id + ': katalog adı GLB adıyla aynı'); }
  }
  for (const [o, l] of Object.entries(oyunlar)) { bak(l.sort().join('') === 'abcde', o + ': beş stil'); bak(imzalar[o] === 1, o + ': tek imza stili'); }
  // 3) three.js GLTFLoader (Node)
  const nk = path.join(tmp, 'node'); fs.mkdirSync(path.join(nk, 'kit'), { recursive: true });
  fs.cpSync(path.join(KOK, 'cekirdek', 'glb3d', 'dosyalar', 'vendor'), path.join(nk, 'kit', 'vendor'), { recursive: true });
  fs.writeFileSync(path.join(nk, 'package.json'), '{"type":"module"}');
  fs.writeFileSync(path.join(nk, 'yukle.mjs'), `import fs from 'node:fs';
globalThis.self = globalThis;
globalThis.Image = class { set src(v) { setTimeout(() => { this.width = this.height = 1; this.onload && this.onload(); }, 0); } };
globalThis.createImageBitmap = async b => { const s = Buffer.from(await b.arrayBuffer()); if (s.toString('ascii', 8, 12) !== 'WEBP') throw Error('WebP değil'); return { width: 1, height: 1, close() {} }; };
const { GLTFLoader } = await import('./kit/vendor/addons/GLTFLoader.js');
const out = [];
for (const f of process.argv.slice(2)) {
  const b = fs.readFileSync(f), g = await new Promise((ok, no) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), '', ok, no));
  let m = null; g.scene.traverse(o => { if (o.isMesh) m = o; });
  const ek = g.scene.userData.masa3b || {}, mt = m.material;
  out.push({ f, tepe: m.geometry.attributes.position.count, uv: !!m.geometry.attributes.uv, harita: ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].every(k => mt[k]), isik: !!mt.emissiveMap, yer: !!(ek.yerler && ek.yerler.yuz) });
}
console.log(JSON.stringify(out));`);
  const r = cp.spawnSync('node', ['--no-warnings', path.join(nk, 'yukle.mjs'), ...uretilen.map(u => u[0])], { encoding: 'utf8', cwd: nk });
  assert.equal(r.status, 0, 'GLTFLoader: ' + r.stderr);
  const L = JSON.parse(r.stdout.trim().split('\n').pop());
  for (const x of L) bak(x.tepe > 0 && x.uv && x.harita && x.yer, path.basename(x.f) + ': GLTFLoader ayrıştırdı');
  bak(L.some(x => x.isik), 'cam ve ışık stilinde ışık haritası');
  // 4) kurulum: esyalar glb.tahta.<oyun> → beş stil; masa3b modülü
  const oy = Object.keys(oyunlar)[0], g = path.join(tmp, 'oyun');
  fs.mkdirSync(g); fs.writeFileSync(path.join(g, 'oyun.json'), JSON.stringify({ oyun: 'demo', aile: 'masa', yollar: { kit: 'kit', oyun: 'game' }, moduller: { glb3d: true, masa3b: true }, esyalar: ['glb.tahta.' + oy] }));
  const { kur, denetle } = require('../kur');
  assert.equal(kur(g, { komutsuz: true }), 0); assert.equal(denetle(g), 0);
  const kat = JSON.parse(fs.readFileSync(path.join(g, 'game', 'esya', 'katalog.json'), 'utf8'));
  bak(kat.length === 5 && kat.every(i => i.id.startsWith('glb.tahta.' + oy + '.') && fs.existsSync(path.join(g, 'game', i.url))), 'kurulum: beş tahta ve katalog');
  bak(['masa3b.js', 'masa3b-set.js', 'vendor/three.module.min.js'].every(f => fs.existsSync(path.join(g, 'kit', f))), 'kurulum: masa3b ve three.js');
  const js = fs.readFileSync(path.join(g, 'kit', 'masa3b.js'), 'utf8');
  bak(/from '\.\/vendor\/three\.module\.min\.js'/.test(js) && !/https?:\/\//.test(js.replace(/\/\/.*$/gm, '')), 'masa3b.js yerel three.js kullanır, dış adres yok');
  // Çarşı verisi: Masa3B.setler
  const ctx = { window: {}, document: { currentScript: { src: 'http://x/kit/masa3b-set.js' }, createElement: () => ({}) }, location: { protocol: 'http:' }, navigator: {}, console, URL };
  const sozluk = {}; ctx.addLang = (k, d) => Object.assign(sozluk, d); ctx.tx = s => s;
  vm.runInNewContext(fs.readFileSync(path.join(g, 'kit', 'masa3b-set.js'), 'utf8'), ctx);
  const S = ctx.window.Masa3B.setler('alquerque', { imza: 'b', ad: ['Endülüs mermeri', 'Andalusian marble'], fiyat: 30, vars: r => ({ '--x': r.yuz }) });
  const ks = Object.keys(S);
  bak(ks.length === 5 && ks[0] === 't3b-b' && S['t3b-b'].price === 0 && S['t3b-b'].imza && ks.slice(1).every(k => S[k].price === 30), 'setler: imza önce ve bedava, öteki dördü inciyle');
  bak(ks.every(k => S[k].t3b === 'glb.tahta.alquerque.' + k.slice(4) && S[k].vars['--x']), 'setler: katalog kimliği ve SVG yedek renkleri');
  bak(sozluk['Endülüs mermeri'] === 'Andalusian marble' && sozluk['Oyma taş'] === undefined && sozluk['Kakma ahşap'] === 'Inlaid wood', 'setler: İngilizce adlar sözlükte');
  bak(ctx.window.Masa3B.resim('glb.tahta.alquerque.b') === null, 'resim: WebGL yokken null (SVG yedeği)');
  bak(ctx.window.Masa3B.karis('#000000', '#ffffff', 0.5) === '#808080' && /^<image class="t3b" href="u" x="-50\.00" y="-60\.00" width="100\.00" height="120\.00"/.test(ctx.window.Masa3B.image('u', 0, 0, 100, [1, 1.2])), 'karis ve image yardımcıları');
  console.log('MASA 3B: ' + n + ' denetim geçti (' + uretilen.length + ' GLB, ' + Object.keys(oyunlar).length + ' oyun)');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
