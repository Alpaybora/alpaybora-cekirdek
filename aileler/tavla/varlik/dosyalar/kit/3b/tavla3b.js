// TAVLA 3B · açılış ve tanıtım sahneleri için ortak yapı taşları (14 Aralık 2026; kullanıcı: "reklam ve tanıtım seviyesinde çekirdekteki 3d tahtaları
// zarları kullan. her oyunun ki farklı olsun"). Çekirdek aileler/tavla/varlik/dosyalar/kit/3b/tavla3b.js → oyunda kit/3b/tavla3b.js; oyunda elle değiştirilmez.
// Varlıklar oyunun kendi paketinden gelir, indirme yoktur:
//   tahta: glb: 'game/glb/tahta_<oyun>.glb' (gerçek 3B tahta modeli; yoksa) model: { tema } (kodla kurulur) ya da tahta: game/img/tahta/<ad>.webp (ChatGPT'nin çizdiği gerçek görselli tahtalar; haneler ortak geometriyle, CGEO)
//   pul:   game/glb/<paket>.json#<model> (3B taş ve seramik pul modelleri; y ekseni yukarı)
//   zar:   game/img/zar/<takım>_<1-6>.webp (zar yüzleri)
// Sahnenin kurgusu (kamera, ışık, hikâye) her oyunun kendi giris-<oyun>.js dosyasındadır; bu dosya yalnız tahtayı, pulları ve zarları kurar.
// Kullanım:
//   import { tavlaKur, ortamKur } from '../kit/3b/tavla3b.js';
//   ortamKur(renderer, scene);                                    // yansımalar için stüdyo ortamı
//   const T = await tavlaKur({ tahta: 'fas', pul: ['game/glb/c1.json#gunbatimi_kehribar', 'game/glb/c1.json#erguvan_sedef'], zar: 'fildisi_altin' });
//   scene.add(T.grup); const p = T.pul(0); p.position.copy(T.yer(0, 0)); T.grup.add(p); const z = T.zar(6); ...
import * as THREE from './three.module.min.js';
import { GLTFLoader } from './addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from './addons/environments/RoomEnvironment.js';

// Tahta görsellerinin ortak geometrisi (1457 x 1079 piksel üzerinden; görsel başka boyuttaysa oranlanır). game.js'teki CGEO ile aynıdır.
export const CGEO = { w: 1457, h: 1079, cx: [112, 211, 311, 410, 510, 610, 786, 885, 984, 1083, 1183, 1282], pw: 99, top: 70, bot: 1000, ph: 370, mid: 697 };
const kok = () => new URL('./', document.baseURI).href;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const paket = {};
function glb(url) {   // 'game/glb/c1.json#ad': paket bir kez iner, içinden tek model çözülür
  const i = url.indexOf('#'), p = url.slice(0, i), ad = url.slice(i + 1);
  const pk = paket[p] || (paket[p] = fetch(new URL(p, kok()).href).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }));
  return pk.then(b => { if (!b[ad]) throw new Error('model yok: ' + ad); return loader.parseAsync(JSON.stringify(b[ad]), ''); });
}
const dokuYukle = url => new Promise((ok, red) => new THREE.TextureLoader().load(new URL(url, kok()).href, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, red));

// Yansımalar için stüdyo ortamı (PMREM). guc: ortam ışığının gücü.
export function ortamKur(renderer, scene, guc = 1) {
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env; scene.environmentIntensity = guc; pm.dispose(); return env;
}

// Görselin kenarından ortalama renk: tahtanın yan yüzleri bu renkle, biraz koyu boyanır.
function kenarRengi(img) {
  try {
    const c = document.createElement('canvas'); c.width = 64; c.height = 48; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 64, 48);
    const d = g.getImageData(0, 0, 64, 48).data; let r = 0, gg = 0, b = 0, n = 0;
    for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) if (x < 2 || y < 2 || x > 61 || y > 45) { const i = (y * 64 + x) * 4; r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
    return new THREE.Color(r / n / 255 * .55, gg / n / 255 * .55, b / n / 255 * .55).convertSRGBToLinear();
  } catch (e) { return new THREE.Color('#2a1a10'); }
}

// Zar: yüzleri görselli küp. v: üstteki sayı. Karşı yüzler 7'ye tamamlanır.
const ZAR_DIZ = { 1: [3, 4, 1, 6, 2, 5], 2: [3, 4, 2, 5, 6, 1], 3: [2, 5, 3, 4, 1, 6], 4: [5, 2, 4, 3, 1, 6], 5: [3, 4, 5, 2, 1, 6], 6: [3, 4, 6, 1, 5, 2] };   // [+x, -x, +y, -y, +z, -z]

export async function tavlaKur(o) {
  const W = o.genislik || 2.4, geo = o.geo || CGEO, grup = new THREE.Group();
  let TH = o.kalinlik || .09, D;
  if (o.glb) {   // gerçek 3B tahta modeli (3B-TAHTA-GLB-CHATGPT.md şartnamesi: 48 x 35,55 cm, keçenin üstü y = 0, ortalanmış)
    const gl = await loader.loadAsync(new URL(o.glb, kok()).href), m = gl.scene, b = new THREE.Box3().setFromObject(m), s = new THREE.Vector3(); b.getSize(s);
    const k = W / s.x; m.scale.setScalar(k); D = s.z * k; TH = -b.min.y * k;   // gövdenin altı zemine (y = 0), keçe y = TH'de
    m.position.set(-(b.min.x + b.max.x) / 2 * k, TH, -(b.min.z + b.max.z) / 2 * k);
    m.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); grup.add(m);
  } else if (o.model) {   // kodla kurulan tahta (modelTahta)
    const M = await modelTahta(Object.assign({ genislik: W }, o.model)); TH = 2.8 * M.K; D = 35.55 * M.K; M.grup.position.y = TH; grup.add(M.grup);
    M.grup.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
  } else {   // görselli kutu (eski yol)
    const yuzler = await dokuYukle('game/img/tahta/' + o.tahta + '.webp');
    D = W * yuzler.image.height / yuzler.image.width;
    const yan = new THREE.MeshStandardMaterial({ color: kenarRengi(yuzler.image), roughness: .45, metalness: .1 });
    const ust = new THREE.MeshStandardMaterial({ map: yuzler, roughness: .55, metalness: .05 });
    const govde = new THREE.Mesh(new THREE.BoxGeometry(W, TH, D), [yan, yan, ust, yan, yan, yan]);
    govde.position.y = TH / 2; govde.castShadow = true; govde.receiveShadow = true; grup.add(govde);
  }
  // hane konumu: ekran hanesi g (0-11 üst sıra sağdan sola, 12-23 alt sıra soldan sağa); s: hanede kaçıncı pul (kenardan içeri); kat: üst üste
  const px = x => (x / geo.w - .5) * W, pz = y => (y / geo.h - .5) * D;
  const R = geo.pw / 2 * W / geo.w * .95;
  let PH = R * .55;   // pul kalınlığı (model yüklenince gerçek oranla güncellenir)
  function yer(g, s = 0, kat = 0) {
    const top = g < 12, k = top ? 11 - g : g - 12, x = px(geo.cx[k]);
    const z = top ? pz(geo.top) + R + s * R * 2.02 : pz(geo.bot) - R - s * R * 2.02;
    return new THREE.Vector3(x, TH + .001 + kat * PH, z);
  }
  // pul modelleri: boyu tahtaya göre ölçeklenir, tabanı y = 0'a oturur
  const modeller = await Promise.all(o.pul.map(u => glb(u).then(gl => {
    const m0 = gl.scene, m = new THREE.Group(); m.add(m0);
    const b = new THREE.Box3().setFromObject(m0), s = new THREE.Vector3(); b.getSize(s);
    // modeller yüzü kameraya (z ya da x eksenine) bakacak biçimde çizilmiş olabilir: en ince eksen yukarı (y) çevrilir, pul yatar
    if (s.z < s.y && s.z <= s.x) m0.rotation.x = -Math.PI / 2; else if (s.x < s.y && s.x < s.z) m0.rotation.z = Math.PI / 2;
    m.updateMatrixWorld(true); const b1 = new THREE.Box3().setFromObject(m), s1 = new THREE.Vector3(); b1.getSize(s1);
    const k = (2 * R) / Math.max(s1.x, s1.z), kap = new THREE.Group(); m.scale.multiplyScalar(k); m.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(m), c = new THREE.Vector3(); b2.getCenter(c); m.position.sub(new THREE.Vector3(c.x, b2.min.y, c.z));
    m.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); kap.add(m); PH = (b2.max.y - b2.min.y); return kap;
  })));
  const pul = P => modeller[P].clone(true);
  // zarlar
  const zYuz = o.zar ? await Promise.all([1, 2, 3, 4, 5, 6].map(n => dokuYukle('game/img/zar/' + o.zar + '_' + n + '.webp').catch(() => null))) : [];
  const ZB = o.zarBoy || R * 1.55;
  const zMat = zYuz.map(t => t ? new THREE.MeshStandardMaterial({ map: t, roughness: .35, metalness: .05 }) : new THREE.MeshStandardMaterial({ color: '#f4ecd8' }));
  function zar(v) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(ZB, ZB, ZB), ZAR_DIZ[v].map(n => zMat[n - 1] || zMat[0]));
    m.castShadow = true; m.receiveShadow = true; m.userData.boy = ZB; return m;
  }
  return { grup, W, D, TH, R, get PH() { return PH; }, yer, pul, zar, ZB, px, pz, geo };
}

// Zar atışı: zarı a noktasından b'ye yuvarlar, x (0-1) ilerlemede; sonunda üst yüz zarın kendi sayısıdır (dönüş sıfıra iner).
export function zarAt(z, a, b, x, tur = 2.5, yuk = .35) {
  const e = 1 - Math.pow(1 - x, 3), kalan = 1 - e;
  z.position.set(a.x + (b.x - a.x) * e, b.y + z.userData.boy / 2 + Math.abs(Math.sin(e * Math.PI * 2.2)) * yuk * kalan, a.z + (b.z - a.z) * e);
  z.rotation.set(kalan * tur * Math.PI * 2, kalan * tur * 1.3, kalan * tur * Math.PI * 1.6);
}

// ── Kodla kurulan 3B tahta (14 Aralık 2026; kullanıcının gönderdiği gerçekçi tahta resmi örnek alındı: "bi dene") ──
// Ölçüler 3B-TAHTA-ISTEMLERI.md şartnamesindendir (48 x 35,55 cm, haneler CGEO ile aynı yerde). Birim: santimetre x K (K = genislik / 48).
// Keçenin üstü y = 0; çerçeve CER cm yükselir, gövde aşağı iner. Renkler ve kakma deseni o (tema) ile verilir; doku dosyası gerekmez,
// verilirse (o.dokular: { agac, kakma, kece } görsel yolları) onlar kullanılır.
const SP = { W: 48, D: 35.55, cx: [3.69, 6.95, 10.25, 13.51, 16.80, 20.10, 25.89, 29.16, 32.42, 35.68, 38.97, 42.23], pw: 3.26, ph: 12.19,
  arka: 2.31, on: 32.94, solA: 2.06, solB: 21.73, sagA: 24.26, sagB: 43.86, olA: 44.62, olB: 46.86, olOrta: 17.78 };
const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tohum = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function agacDokusu(renk) {   // ahşap damarı: uzun, dalgalı, açık-koyu şeritler
  const r = tohum(7);
  return tuval(1024, 1024, (g, w, h) => {
    g.fillStyle = renk; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const y0 = r() * h, a = r() * 14 + 4, f = r() * 3 + 1, k = r() < .5;
      g.strokeStyle = k ? `rgba(30,8,2,${.08 + r() * .22})` : `rgba(255,190,120,${.05 + r() * .12})`; g.lineWidth = r() * 5 + .6;
      g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y0 + Math.sin(x / w * Math.PI * 2 * f + i) * a); g.stroke();
    }
    const d = g.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (r() - .5) * 14; p[i] += n; p[i + 1] += n; p[i + 2] += n; } g.putImageData(d, 0, 0);
  });
}
function kakmaDokusu(t) {   // tekrar eden kakma şeridi: koyu zemin, açık zincir, ortada küçük baklavalar
  const [ac, orta, koyu] = t.kakma;
  return tuval(256, 32, (g, w, h) => {
    g.fillStyle = koyu; g.fillRect(0, 0, w, h);
    g.fillStyle = t.cizgi; g.fillRect(0, 1, w, 2); g.fillRect(0, h - 3, w, 2);
    for (let i = 0; i < 8; i++) {
      const x = i * 32 + 16;
      g.strokeStyle = ac; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 16, 16); g.lineTo(x, 6); g.lineTo(x + 16, 16); g.lineTo(x, 26); g.closePath(); g.stroke();
      g.fillStyle = orta; g.beginPath(); g.moveTo(x - 6, 16); g.lineTo(x, 11); g.lineTo(x + 6, 16); g.lineTo(x, 21); g.closePath(); g.fill();
      g.fillStyle = ac; g.fillRect(x - 1.5, 14.5, 3, 3);
    }
  });
}
function keceDokusu(t, PXC) {   // bütün oyun yüzeyi: keçe + 24 hane (şartnamenin yerlerinde), ince yaldız kenar
  const r = tohum(3);
  return tuval(Math.round(SP.W * PXC), Math.round(SP.D * PXC), (g, w, h) => {
    g.fillStyle = t.kece; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const x = r() * w, y = r() * h, rr = 20 + r() * 90, gg = g.createRadialGradient(x, y, 0, x, y, rr), a = r() < .5 ? 'rgba(0,0,0,' : 'rgba(255,255,255,';
      gg.addColorStop(0, a + (.008 + r() * .012) + ')'); gg.addColorStop(1, a + '0)'); g.fillStyle = gg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    for (let i = 0; i < 60000; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.06)'; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
    g.fillStyle = t.olukTaban; g.fillRect((SP.olA - .3) * PXC, 0, (SP.olB - SP.olA + .6) * PXC, h);   // toplama oluklarının tabanı
    SP.cx.forEach((cx, k) => [0, 1].forEach(sira => {
      const x = cx * PXC, yb = (sira ? SP.on : SP.arka) * PXC, yt = (sira ? SP.on - SP.ph : SP.arka + SP.ph) * PXC, yw = SP.pw / 2 * PXC;
      g.beginPath(); g.moveTo(x - yw, yb); g.lineTo(x + yw, yb); g.lineTo(x, yt); g.closePath();
      g.fillStyle = t.hane[(k + sira) % 2]; g.fill(); g.strokeStyle = t.cizgi; g.lineWidth = PXC * .07; g.stroke();
    }));
  });
}
const TEMA0 = { agac: '#7c3818', kece: '#1b5c54', hane: ['#e3806a', '#efe5d2'], cizgi: '#d8b273', kakma: ['#efe3c8', '#2a8a76', '#2b170c'], olukTaban: '#2a2622', pirinc: '#c99a5b' };

export async function modelTahta(o = {}) {
  const t = Object.assign({}, TEMA0, o.tema || {}), K = (o.genislik || 2.4) / SP.W, CER = o.cerceve ?? 1.2, ALT = 2.8, BEV = .22;
  const grup = new THREE.Group(); grup.name = 'tahta';
  const doku = (c, rx = 1, ry = 1) => { const d = c.isTexture ? c : new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 8; d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(rx, ry); return d; };
  const gorsel = async (k, yedek) => (o.dokular && o.dokular[k]) ? dokuYukle(o.dokular[k]).catch(() => yedek()) : yedek();
  const agacT = await gorsel('agac', () => agacDokusu(t.agac)), kakT = await gorsel('kakma', () => kakmaDokusu(t));
  // dikdörtgen yardımcıları (santimetre, sol-arka köşe 0,0); şekil düzleminde y = -z, döndürünce +z olur
  const kare = (x0, z0, x1, z1, s = new THREE.Shape()) => { s.moveTo(x0, -z0); s.lineTo(x1, -z0); s.lineTo(x1, -z1); s.lineTo(x0, -z1); s.closePath(); return s; };
  const delik = (x0, z0, x1, z1) => { const p = new THREE.Path(); p.moveTo(x0, -z0); p.lineTo(x0, -z1); p.lineTo(x1, -z1); p.lineTo(x1, -z0); p.closePath(); return p; };
  const govdeSekli = kare(BEV, BEV, SP.W - BEV, SP.D - BEV);
  const alanZ0 = SP.arka - .3, alanZ1 = SP.on + .3, b = BEV;
  govdeSekli.holes.push(delik(SP.solA - .25 - b, alanZ0 - b, SP.solB + .25 + b, alanZ1 + b), delik(SP.sagA - .25 - b, alanZ0 - b, SP.sagB + .25 + b, alanZ1 + b),
    delik(SP.olA - b, alanZ0 - b, SP.olB + b, SP.olOrta - .55 + b), delik(SP.olA - b, SP.olOrta + .55 - b, SP.olB + b, alanZ1 + b));
  const ex = new THREE.ExtrudeGeometry(govdeSekli, { depth: CER + ALT - 2 * BEV, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelSegments: 4, curveSegments: 4 });
  ex.rotateX(-Math.PI / 2); ex.translate(0, -ALT + BEV, 0); ex.scale(K, K, K); ex.translate(-SP.W * K / 2, 0, -SP.D * K / 2);
  // dokunun yönü: kapak yüzlerinde uv = (x, y) santimetre; ahşap boyu 48 cm'de bir tekrar
  const agacM = new THREE.MeshStandardMaterial({ map: doku(agacT, 1 / 30, 1 / 30), roughness: .38, metalness: 0, envMapIntensity: .9 });
  agacM.map.rotation = .02;
  const cerceve = new THREE.Mesh(ex, agacM); cerceve.name = 'cerceve'; cerceve.castShadow = cerceve.receiveShadow = true; grup.add(cerceve);
  // yan yüzlerde (grup 1) damar yatay aksın: uv'leri yeniden yaz
  { const pos = ex.attributes.position, uv = ex.attributes.uv, n = ex.attributes.normal;
    for (let i = 0; i < pos.count; i++) if (Math.abs(n.getY(i)) < .5) { const yatay = Math.abs(n.getX(i)) > Math.abs(n.getZ(i)) ? pos.getZ(i) : pos.getX(i); uv.setXY(i, yatay / K / 30, pos.getY(i) / K / 6); } }
  // keçe ve haneler
  const PXC = o.cozunurluk || 40, keceM = new THREE.MeshStandardMaterial({ map: doku(await gorsel('kece', () => keceDokusu(t, PXC))), roughness: .95, metalness: 0, envMapIntensity: .35 });
  const kece = new THREE.Mesh(new THREE.PlaneGeometry(SP.W * K, SP.D * K), keceM); kece.rotation.x = -Math.PI / 2; kece.name = 'yuzey'; kece.receiveShadow = true; grup.add(kece);
  // toplama olukları: koyu taban, pirinç kenar
  const pirM = new THREE.MeshStandardMaterial({ color: t.pirinc, roughness: .28, metalness: 1 });
  [[alanZ0, SP.olOrta - .55], [SP.olOrta + .55, alanZ1]].forEach(([z0, z1]) => {
    const sekil = kare(SP.olA - .15, z0 - .15, SP.olB + .15, z1 + .15); sekil.holes.push(delik(SP.olA + .05, z0 + .05, SP.olB - .05, z1 - .05));
    const h = new THREE.ExtrudeGeometry(sekil, { depth: .12, bevelEnabled: false }); h.rotateX(-Math.PI / 2); h.scale(K, K, K); h.translate(-SP.W * K / 2, (CER - .05) * K, -SP.D * K / 2);
    grup.add(new THREE.Mesh(h, pirM));
  });
  // orta çubuk: yuvarlatılmış kabarık sırt, üstünde kakma
  const cubukG = new THREE.CapsuleGeometry(1, 1, 6, 20); const cubukEn = SP.sagA - SP.solB, cubukBoy = alanZ1 - alanZ0;
  cubukG.rotateX(Math.PI / 2); cubukG.scale(cubukEn / 2 * .86 * K, 1.25 * K, (cubukBoy / 3) * K / 1.02);
  const cubuk = new THREE.Mesh(cubukG, agacM); cubuk.position.set((SP.solB + cubukEn / 2 - SP.W / 2) * K, (CER - .55) * K, (SP.olOrta - SP.D / 2) * K);
  cubuk.scale.z = 1; cubuk.name = 'cubuk'; cubuk.castShadow = cubuk.receiveShadow = true; grup.add(cubuk);
  // kakma şeritleri: çerçevenin üst yüzünde dış kenara paralel, bir de çubuğun sırtında
  const kakM = (uzun, en) => new THREE.MeshStandardMaterial({ map: doku(kakT, uzun / (en * 8), 1), roughness: .4, metalness: .05, polygonOffset: true, polygonOffsetFactor: -2 });
  const serit = (x0, z0, x1, z1, y) => {
    const yatay = Math.abs(x1 - x0) > Math.abs(z1 - z0), uzun = yatay ? x1 - x0 : z1 - z0, en = yatay ? z1 - z0 : x1 - x0;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(uzun * K, en * K), kakM(uzun, en)); m.rotation.x = -Math.PI / 2; if (!yatay) m.rotation.z = Math.PI / 2;
    m.position.set(((x0 + x1) / 2 - SP.W / 2) * K, y * K, ((z0 + z1) / 2 - SP.D / 2) * K); grup.add(m); return m;
  };
  const e = .62, ic = .55, y = CER + .001;
  serit(ic, ic, SP.W - ic, ic + e, y); serit(ic, SP.D - ic - e, SP.W - ic, SP.D - ic, y);
  serit(ic, ic + e, ic + e, SP.D - ic - e, y); serit(SP.W - ic - e, ic + e, SP.W - ic, SP.D - ic - e, y);
  serit(SP.solB + cubukEn / 2 - .3, alanZ0 + 1.2, SP.solB + cubukEn / 2 + .3, alanZ1 - 1.2, CER + .71);
  return { grup, K, SP, CER };
}

// ── Açılışlar için imza tahtası (15 Aralık 2026): ChatGPT'nin GLB tahtası (48 x 35,55 cm, keçe y = 0, haneler CGEO'da) ──
// tahtaGlb(url, genislik) → { grup, W, D, TH, R, yer(g, s) }. Grubun y = 0'ı keçenin üstüdür; gövde TH kadar aşağı iner.
// yer(g, s): hane g'deki s. pulun keçe üstündeki yeri (g < 12 üst sıra, k = 11 - g; g >= 12 alt sıra, k = g - 12), açılışların sayımıyla aynı.
export async function tahtaGlb(url, genislik = 2.4) {
  const gl = await loader.loadAsync(new URL(url, kok()).href), m = gl.scene, b = new THREE.Box3().setFromObject(m), s = new THREE.Vector3(); b.getSize(s);
  const k = genislik / s.x, grup = new THREE.Group(); grup.name = 'imzaTahta';
  m.scale.setScalar(k); m.position.set(-(b.min.x + b.max.x) / 2 * k, 0, -(b.min.z + b.max.z) / 2 * k);
  m.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); grup.add(m);
  const W = genislik, D = s.z * k, g0 = CGEO, px = x => (x / g0.w - .5) * W, pz = y => (y / g0.h - .5) * D, R = g0.pw / 2 * W / g0.w * .95;
  const yer = (g, st = 0) => { const top = g < 12, kk = top ? 11 - g : g - 12;
    return new THREE.Vector3(px(g0.cx[kk]), 0, top ? pz(g0.top) + R + st * R * 2.02 : pz(g0.bot) - R - st * R * 2.02); };
  return { grup, W, D, TH: -b.min.y * k, R, yer };
}
