// 3B inceleme: bir GLB modelini küçük bir tuvalde gösterir; parmakla ya da fareyle döner.
// Tek bir WebGL bağlamı kullanılır (telefonlarda bağlam sayısı sınırlı); tuval belgeden çıkınca çizim durur.
import * as THREE from './three.module.min.js';
import { GLTFLoader } from './addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from './addons/environments/RoomEnvironment.js';

let R = null, scene, cam, model = null, loop = 0;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = {}, paket = {};
// 'paket.json#ad': paket bir kez iner, içinden tek model çözülür. Yalın adres de olur.
function yukle(url) {
  const i = url.indexOf('#'); if (i < 0) return loader.loadAsync(url);
  const p = url.slice(0, i), ad = url.slice(i + 1);
  const pk = paket[p] || (paket[p] = fetch(p).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete paket[p]; throw e; }));
  return pk.then(b => { if (!b[ad]) throw new Error('yok ' + ad); return loader.parseAsync(JSON.stringify(b[ad]), ''); });
}

function kur() {
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping;
  scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
  const d = new THREE.DirectionalLight(0xffffff, 1.1); d.position.set(-0.4, 0.8, 1); scene.add(d);
  cam = new THREE.PerspectiveCamera(22, 1, 0.01, 10); cam.position.set(0, 0, 0.11);
}

export async function ac(host, url, sakin, rozet = false) {
  if (!R) kur();
  const W = Math.max(160, Math.min(320, host.clientWidth || 260));
  R.setSize(W, W); host.appendChild(R.domElement); R.domElement.style.touchAction = 'none';
  if (model) { scene.remove(model); model = null; }
  cancelAnimationFrame(loop);
  host.classList.add('yuk');
  const g = cache[url] || (cache[url] = yukle(url));
  let gltf; try { gltf = await g; } catch (e) { delete cache[url]; host.classList.remove('yuk'); host.classList.add('hata'); return; }
  if (!R.domElement.isConnected || R.domElement.parentNode !== host) return;   // bu arada başka pencere açıldı
  host.classList.remove('yuk');
  model = new THREE.Group(); model.add(gltf.scene.clone()); if (rozet) model.scale.setScalar(0.017);
  scene.add(model);
  // Kendiliğinden: yüzü öne bakarak hafifçe salınır (arka yüz dönüp gelmez). Parmakla çevrilince o açıda kalır, sonra yavaşça salınıma döner.
  let ox = 0, oy = 0, t0 = performance.now(), drag = null;
  const el = R.domElement;
  el.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => { if (!drag) return; oy += (e.clientX - drag.x) * 0.012; ox += (e.clientY - drag.y) * 0.012; drag = { x: e.clientX, y: e.clientY }; };
  el.onpointerup = el.onpointercancel = () => { drag = null; };
  cancelAnimationFrame(loop);
  const ciz = now => {
    if (!el.isConnected || el.parentNode !== host || (rozet && host.closest('[hidden]'))) { if (model) { scene.remove(model); model = null; } return; }
    const t = ((now || performance.now()) - t0) / 1000, k = sakin ? 0 : 1;
    if (!drag) { ox *= 0.985; oy *= 0.985; }
    const rx = Math.max(-1.5, Math.min(1.5, (rozet ? 0 : -0.62) + 0.12 * Math.sin(t * 0.7) * k + ox)), ry = 0.55 * Math.sin(t * 0.5) * k + oy;
    model.rotation.set(rx, ry, 0); R.render(scene, cam); loop = requestAnimationFrame(ciz);
  };
  ciz();
}
