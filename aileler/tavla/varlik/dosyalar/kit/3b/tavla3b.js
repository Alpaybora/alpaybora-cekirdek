// TAVLA 3B · açılış ve tanıtım sahneleri için ortak yapı taşları (14 Aralık 2026; kullanıcı: "reklam ve tanıtım seviyesinde çekirdekteki 3d tahtaları
// zarları kullan. her oyunun ki farklı olsun"). Çekirdek aileler/tavla/varlik/dosyalar/kit/3b/tavla3b.js → oyunda kit/3b/tavla3b.js; oyunda elle değiştirilmez.
// Varlıklar oyunun kendi paketinden gelir, indirme yoktur:
//   tahta: game/img/tahta/<ad>.webp (ChatGPT'nin çizdiği gerçek görselli tahtalar; haneler ortak geometriyle, CGEO)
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
  const W = o.genislik || 2.4, TH = o.kalinlik || .09, geo = o.geo || CGEO;
  const yuzler = await dokuYukle('game/img/tahta/' + o.tahta + '.webp');
  const D = W * yuzler.image.height / yuzler.image.width;
  const yan = new THREE.MeshStandardMaterial({ color: kenarRengi(yuzler.image), roughness: .45, metalness: .1 });
  const ust = new THREE.MeshStandardMaterial({ map: yuzler, roughness: .55, metalness: .05 });
  const grup = new THREE.Group();
  const govde = new THREE.Mesh(new THREE.BoxGeometry(W, TH, D), [yan, yan, ust, yan, yan, yan]);
  govde.position.y = TH / 2; govde.castShadow = true; govde.receiveShadow = true; grup.add(govde);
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
