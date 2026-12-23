// İZKAPAN · 3B sahne (23 Aralık 2026; kullanıcı: "İzkapan'ı geliştirmeliyiz. Grafikleri berbat"). Baştan yazıldı.
// Tuval bütün ekranı kaplar ve arayüzün arkasında durur; tahta #stage kutusuna eğik bakışla sığdırılır. Klasik zeminde sahne "Doruk"tur:
// şafakta bulut denizinin üstünde taş masa, karlı tepeler (açılış animasyonuyla aynı yer). Öteki zeminlerde aynı ışıkla masa yüzeyi çizilir.
// Tahta: çerçeveli, damarlı ahşap (ya da kumaş / görselli doku), pirinç halkalı oyuk yuvalar ve yuvaları bağlayan pirinç yollar.
// Kural bilmez; arayüz eski Board3D ile aynıdır: mount, build, update, resize, setCalm, snapshot, destroy, supported, aspect, holeScreen.
// Ölçü: tahta grubu eski birimlerle (yuva aralığı 100) kurulur, sahneye 1/100 ölçekle girer.
import * as THREE from '../kit/vendor/three.module.min.js';
import { pisirici, wood, canvasTex as tuval } from './pisir.js';

// Renkleri soldurmayan ton eşleme (Khronos PBR Neutral); bu Three sürümünde hazır gelmez, özel eşleme yerine konur.
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\(\s*vec3 color\s*\)\s*\{\s*return color;\s*\}/,
  'vec3 CustomToneMapping(vec3 color){color*=toneMappingExposure;float x=min(color.r,min(color.g,color.b));float o=x<.08?x-6.25*x*x:.04;color-=o;float p=max(color.r,max(color.g,color.b));if(p<.76)return color;float d=.24;float n=1.-d*d/(p+d-.76);color*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(color,vec3(n),g);}');

const TAU = Math.PI * 2, U = .01, TOP = 46, HR = 36, DISC_HEIGHT = 17, HIT_RADIUS = 62, TAP = 8;
let container = null, cv = null, renderer = null, scene = null, camera = null, root = null, dunya = null, BP = null, opts = null, geo = null, look = null, state = null;
let boardCenter = { x: 0, z: 0 }, halfSpan = { x: 400, z: 400 }, hullPts = [], webglLost = false, failed = false, reduced = false, raf = 0, activeMove = null, pulseEnds = 0;
let textures = new Set(), press = null, tapAllowed = false, lastMotionKey = '', resizeObserver = null, imza = '', sonKare = 0, ambTimer = 0, tikler = [], sunL = null, MOB = false, kayTimer = 0;
let discs = [null, null], slotToHole = [[], []], holeToSlot = [new Map(), new Map()], pawn = null, trail = null, H = {}, WHITE, DIM, TMP_OBJECT;

function ready() { return !!(renderer && scene && camera && root && !failed && !webglLost); }
let destek = null;
function supported() {
  if (destek !== null) return destek;
  try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); destek = !!g; const e = g && g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } catch (e) { destek = false; }
  return destek;
}
function fail(why) { if (failed) return; failed = true; console.warn('[Board3D]', why); try { opts && opts.onFail && opts.onFail(why); } catch (e) {} }
function makeMaterial(type, p) { return new THREE[type](p); }
function geometryMaterial(g, m, cast = false) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; }
function sil(o) { if (!o) return; o.traverse(n => { if (n.geometry && !n.userData.ortak) n.geometry.dispose(); if (n.isInstancedMesh) n.dispose(); if (!n.userData.ortak) [].concat(n.material || []).forEach(m => m.dispose()); }); if (o.parent) o.parent.remove(o); }
const hx = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
function loadTexture(url, rep) { const t = new THREE.TextureLoader().load(url, () => requestDraw(), undefined, () => console.warn('[Board3D] doku yok:', url)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep, rep); textures.add(t); return t; }
function cloneGeo(g) {
  if (!g || !['k', 'h'].includes(g.shape) || !(g.count > 0) || g.x.length !== g.count || g.y.length !== g.count) {
    throw Error('Invalid Geo: shape, count and x/y positions must match');
  }
  return {
    shape: g.shape, n: g.n, count: g.count,
    x: Float32Array.from(g.x), y: Float32Array.from(g.y),
    outline: g.outline.map(p => [Number(p[0]), Number(p[1])]),
    box: { ...g.box }
  };
}
function convexHull(points) {
  const pts = points.map(p => ({x: p[0], y: p[1]}))
    .sort((a,b) => a.x-b.x || a.y-b.y);
  const cross = (a,b,c) => (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  const lower=[], upper=[];
  for (const p of pts) { while (lower.length>=2 && cross(lower.at(-2),lower.at(-1),p)<=0) lower.pop(); lower.push(p); }
  for (const p of [...pts].reverse()) { while (upper.length>=2 && cross(upper.at(-2),upper.at(-1),p)<=0) upper.pop(); upper.push(p); }
  lower.pop(); upper.pop();
  return lower.concat(upper);
}
function offsetOutline(outline, radius = 88, steps = 6) {
  // Convex Minkowski offset: rounded bulges extend outward by ~radius.
  const hull = convexHull(outline);
  if (hull.length < 3) throw Error('Geo.outline needs at least three non-collinear points');
  const out=[];
  for (let i=0; i<hull.length; i++) {
    const a = hull[(i+hull.length-1)%hull.length], b=hull[i], c=hull[(i+1)%hull.length];
    const e0 = {x:b.x-a.x, y:b.y-a.y}, e1={x:c.x-b.x,y:c.y-b.y};
    const l0 = Math.hypot(e0.x,e0.y), l1 = Math.hypot(e1.x,e1.y);
    let ang0=Math.atan2(-e0.x,e0.y), ang1=Math.atan2(-e1.x,e1.y);
    while (ang1<=ang0) ang1+=TAU;
    // For normal convex corners the increment is exterior angle < PI.
    if (ang1-ang0>Math.PI) ang1-=TAU;
    for (let j=0;j<=steps;j++) {
      const ang=ang0+(ang1-ang0)*j/steps;
      out.push({x:b.x+radius*Math.cos(ang),y:b.y+radius*Math.sin(ang)});
    }
  }
  return out;
}

// ---------- Tahta ----------
const yol = (P, s) => { P.forEach((p, i) => { const x = p.x - boardCenter.x, y = -(p.y - boardCenter.z); i ? s.lineTo(x, y) : s.moveTo(x, y); }); s.closePath(); return s; };
function uvDuzle(g, w) { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getZ(i) / w + .5); }
function addBoard() {
  const C = look.plate.colors, ks = look.plate.kumas, S0 = 2 * Math.max(halfSpan.x, halfSpan.z) + 40;
  const dis = offsetOutline(geo.outline, 92, 10), ic = offsetOutline(geo.outline, 66, 8); hullPts = dis.map(p => ({ x: p.x - boardCenter.x, z: p.y - boardCenter.z }));
  // çerçeve: pahlı, koyu ahşap; içi alçak kalır, oyun yüzü onun içine oturur
  const cer = BP.mat({ tex: wood(hx(C.lo, '#2a1408', .55), hx(C.plate, '#6a3c1c', .6), hx(C.lo, '#120703', .6), { dims: [7, 7], freq: 1.5, fiddle: .35, pore: .45, rbase: .3, seed: 3.3 }), clearcoat: 1, clearcoatRoughness: .08, ns: .5 });
  const taban = new THREE.ExtrudeGeometry(yol(dis, new THREE.Shape()), { depth: 22, bevelEnabled: true, bevelThickness: 5, bevelSize: 5, bevelSegments: 3 }); taban.rotateX(-Math.PI / 2); taban.translate(0, 5, 0); uvDuzle(taban, S0); root.add(geometryMaterial(taban, cer, true));
  const hs = yol(dis, new THREE.Shape()); hs.holes.push(yol(ic.slice().reverse(), new THREE.Path())); const cita = new THREE.ExtrudeGeometry(hs, { depth: 18, bevelEnabled: true, bevelThickness: 5, bevelSize: 4.5, bevelSegments: 4 }); cita.rotateX(-Math.PI / 2); cita.translate(0, 31, 0); uvDuzle(cita, S0); root.add(geometryMaterial(cita, cer, true));
  // oyun yüzü: yuvaları gerçekten delik
  const ys = yol(ic, new THREE.Shape()); for (let i = 0; i < geo.count; i++) { const h = new THREE.Path(); h.absarc(geo.x[i] - boardCenter.x, -(geo.y[i] - boardCenter.z), HR, 0, TAU, true); ys.holes.push(h); }
  const yuz = new THREE.ShapeGeometry(ys, 20); yuz.rotateX(-Math.PI / 2); yuz.translate(0, TOP, 0);
  let ym, cukur = hx(C.plate, C.lo, .7);
  if (look.plate.tex) {
    uvDuzle(yuz, 420); const t = loadTexture(look.plate.tex); ym = new THREE.MeshPhysicalMaterial({ map: t, roughness: .38, clearcoat: .8, clearcoatRoughness: .12, bumpMap: t, bumpScale: .6 }); cukur = hx(C.plate, C.lo, .6);
  } else {
    uvDuzle(yuz, S0);
    ym = ks ? BP.mat({ tex: { kind: 3, cA: C.plate, dims: [9, 9], nstr: 1.6 }, buyuk: 1, noRough: true, roughness: .95, sheen: .8, sheenRoughness: .5, sheenColor: C.hi })
      : BP.mat({ tex: wood(hx(C.plate, C.lo, .35), hx(C.plate, C.hi, .55), hx(C.lo, C.plate, .25), { dims: [8, 8], freq: 1.15, angle: .5, fiddle: .75, pore: .3, rbase: .32, seed: 5.1 }), buyuk: 1, clearcoat: 1, clearcoatRoughness: .1, ns: .45 });
  }
  root.add(geometryMaterial(yuz, ym));
  // canlı tahta: yüzeyde gezinen ışık
  if (look.plate.fx) { const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, color: '#fff2d0', blending: THREE.AdditiveBlending, depthWrite: false, alphaMap: canvasTex(128, (g, N) => { const q = g.createLinearGradient(0, 0, N, 0); q.addColorStop(0, '#000'); q.addColorStop(.5, '#777'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, N, N); }) }); m.alphaMap.wrapS = THREE.ClampToEdgeWrapping; const o = new THREE.Mesh(yuz.clone(), m); o.position.y = .6; root.add(o); uvDuzle(o.geometry, S0 * .45); fxObjs.push({ o, tick: t => { const u = (t * .08) % 1; m.alphaMap.offset.x = 1.6 - u * 3.2; m.opacity = .5 * Math.sin(u * Math.PI); } }); }
  { const k = new THREE.Color(C.plate); if (.2126 * k.r + .7152 * k.g + .0722 * k.b > .35) cukur = hx(C.lo, '#141a2c', .62); }   // açık tahtada yuvalar koyu: altın işaretler seçilsin
  // pirinç: iç kenar filetosu, yuva halkaları ve yuvaları bağlayan yollar
  const pir = new THREE.MeshPhysicalMaterial({ color: look.plate.gumus ? '#cfd6dc' : '#d8ac58', metalness: 1, roughness: .24 }), kv = ic.map(p => new THREE.Vector3(p.x - boardCenter.x, TOP + .6, p.y - boardCenter.z));
  root.add(geometryMaterial(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kv, true, 'chordal'), 260, 2, 6, true), pir));
  const kd = offsetOutline(geo.outline, 79, 10).map(p => new THREE.Vector3(p.x - boardCenter.x, 53.6, p.y - boardCenter.z)); root.add(geometryMaterial(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kd, true, 'chordal'), 260, 1.3, 5, true), pir));
  const hal = new THREE.InstancedMesh(new THREE.TorusGeometry(HR + 1, 2, 8, 44), pir, geo.count), ck = [[HR, 0], [HR - 1, -2.6], [HR - 5, -6], [HR - 12, -8.6], [HR - 22, -9.8], [0, -10]].map(p => new THREE.Vector2(p[0], p[1])).reverse();
  const golge = canvasTex(64, (g, N) => { const q = g.createLinearGradient(0, N, 0, 0); q.addColorStop(0, '#fff'); q.addColorStop(.55, '#d8d8d8'); q.addColorStop(1, '#6e6e6e'); g.fillStyle = q; g.fillRect(0, 0, N, N); });
  const cuk = new THREE.InstancedMesh(new THREE.LatheGeometry(ck, 40), new THREE.MeshPhysicalMaterial({ color: cukur, map: golge, roughness: ks ? .9 : .34, clearcoat: ks ? 0 : .9, clearcoatRoughness: .15, side: THREE.DoubleSide }), geo.count);
  for (let i = 0; i < geo.count; i++) { const x = geo.x[i] - boardCenter.x, z = geo.y[i] - boardCenter.z; TMP_OBJECT.scale.set(1, 1, 1); TMP_OBJECT.rotation.set(-Math.PI / 2, 0, 0); TMP_OBJECT.position.set(x, TOP + .4, z); TMP_OBJECT.updateMatrix(); hal.setMatrixAt(i, TMP_OBJECT.matrix); TMP_OBJECT.rotation.set(0, 0, 0); TMP_OBJECT.position.set(x, TOP, z); TMP_OBJECT.updateMatrix(); cuk.setMatrixAt(i, TMP_OBJECT.matrix); }
  hal.castShadow = true; hal.receiveShadow = cuk.receiveShadow = true; hal.frustumCulled = cuk.frustumCulled = false; root.add(hal, cuk);
  const kom = []; for (let i = 0; i < geo.count; i++) for (let j = i + 1; j < geo.count; j++) { const dx = geo.x[j] - geo.x[i], dy = geo.y[j] - geo.y[i]; if (Math.hypot(dx, dy) < 112) kom.push([(geo.x[i] + geo.x[j]) / 2 - boardCenter.x, (geo.y[i] + geo.y[j]) / 2 - boardCenter.z, Math.atan2(-dy, dx)]); }
  const yl = new THREE.InstancedMesh(new THREE.BoxGeometry(24, .8, 1.9), pir, kom.length); kom.forEach((k, i) => { TMP_OBJECT.position.set(k[0], TOP + .2, k[1]); TMP_OBJECT.rotation.set(0, k[2], 0); TMP_OBJECT.updateMatrix(); yl.setMatrixAt(i, TMP_OBJECT.matrix); }); yl.receiveShadow = true; yl.frustumCulled = false; root.add(yl);
  // Kendi tahtan: çerçevenin ön kenarındaki yazı
  if (look.plate.yazi && look.plate.yazi.t) { const t = canvasTex2(1024, 128, g => { g.font = '700 84px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = look.plate.yazi.c; g.fillText(look.plate.yazi.t.toLocaleUpperCase('tr').split('').join(' '), 512, 68); }); const zs = hullPts.map(p => p.z), pl = new THREE.Mesh(new THREE.PlaneGeometry(180, 22.5), new THREE.MeshStandardMaterial({ map: t, transparent: true, metalness: .6, roughness: .35, depthWrite: false })); pl.rotation.x = -Math.PI / 2; pl.position.set(0, 54.4, Math.max(...zs) - 13); root.add(pl); }
}
const canvasTex2 = (w, h, f) => { const t = tuval(w, h, f); textures.add(t); return t; };

// ---------- Taşlar ve piyon ----------
const TAS_P = [[0, 0], [36, 0], [39.5, 1.6], [41, 5], [41, 11], [39.6, 14.6], [36.4, 16.8], [33, 17], [31, 16.2], [29.6, 14.4], [27.6, 13.7], [14, 13], [0, 12.8]];
const tasGeo = () => { const g = new THREE.LatheGeometry(TAS_P.map(p => new THREE.Vector2(p[0], p[1] - DISC_HEIGHT / 2)), 56), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 84 + .5, .5 - p.getZ(i) / 84); return g; };
// Çok koyu taş koyu tahtada kaybolmasın: kendi açık tonuna doğru açılır
const acikla = c => { const k = new THREE.Color(c.base), l = .2126 * k.r + .7152 * k.g + .0722 * k.b; return l < .035 ? hx(c.base, c.hi, .55) : c.base; };
function tasMat(d) { const metal = d.finish === 2, mat = d.finish === 0; return new THREE.MeshPhysicalMaterial({ color: d.tex ? '#ffffff' : acikla(d.colors), map: d.tex ? loadTexture(d.tex) : null, metalness: metal ? .9 : 0, roughness: metal ? .22 : mat ? .75 : .3, clearcoat: mat ? 0 : 1, clearcoatRoughness: .08, sheen: 0 }); }
function addDiscs() {
  discs = []; slotToHole = [[], []]; holeToSlot = [new Map(), new Map()];
  for (let k = 0; k < 2; k++) {
    const d = look.discs[k], mesh = new THREE.InstancedMesh(tasGeo(), tasMat(d), geo.count); mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; root.add(mesh); discs.push(mesh);
    if (d.glb) glbDisc(d.glb).then(r => { if (!r || !discs.includes(mesh)) return; mesh.geometry.dispose(); mesh.geometry = r.geometry.clone(); mesh.material = [].concat(r.materials).map(m => m.clone()); if (mesh.material.length === 1) mesh.material = mesh.material[0]; kase(k, mesh); requestDraw(true); }).catch(e => console.warn('[Board3D] pul modeli:', e));
  }
}
async function glbLoad(url,GLTFLoader,MeshoptDecoder){
  const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), i=url.indexOf('#');
  if(i<0){const buf=await fetch(new URL(url,document.baseURI).href).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();});return L.parseAsync(buf,'');}
  const p=new URL(url.slice(0,i),document.baseURI).href,ad=url.slice(i+1);
  const pk=glbPack[p]||(glbPack[p]=fetch(p).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}));
  const b=await pk;if(!b[ad])throw new Error('yok '+ad);return L.parseAsync(JSON.stringify(b[ad]),'');
}
// Gerçek 3B piyon modeli: en uzun eksen dik (Y), yükseklik 128 birim, tabanı y=0'da; gölge düşürür.
const pawnCache={};
function glbPawn(url){
  if(pawnCache[url])return pawnCache[url];
  return (pawnCache[url]=(async()=>{
    gltfMods=gltfMods||Promise.all([import('../kit/vendor/addons/GLTFLoader.js'),import('../kit/vendor/addons/meshopt_decoder.module.js'),import('../kit/vendor/addons/BufferGeometryUtils.js')]);
    const [{GLTFLoader},{MeshoptDecoder}]=await gltfMods;
    const gltf=await glbLoad(url,GLTFLoader,MeshoptDecoder), o=gltf.scene;
    o.traverse(m=>{if(m.isMesh){if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals();m.castShadow=true;m.receiveShadow=true;
      const ms=Array.isArray(m.material)?m.material:[m.material];for(const q of ms){if(q.map)q.map.colorSpace=THREE.SRGBColorSpace;if(q.isMeshStandardMaterial)q.envMapIntensity=.85;}}});
    let b=new THREE.Box3().setFromObject(o),z=b.getSize(new THREE.Vector3());
    if(z.z>z.y&&z.z>=z.x)o.rotation.x=-Math.PI/2;else if(z.x>z.y&&z.x>z.z)o.rotation.z=Math.PI/2;
    o.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(o);z=b.getSize(new THREE.Vector3());
    const k=128/Math.max(z.y,1e-6);o.scale.multiplyScalar(k);o.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(o);
    const c=b.getCenter(new THREE.Vector3());o.position.x-=c.x;o.position.z-=c.z;o.position.y-=b.min.y;
    const w=new THREE.Group();w.add(o);w.name='GLB_pawn';w.userData.r=Math.max(z.x,z.z)*k/2;return w;
  })());
}
// Gülbahar'ın gerçek 3B pul modelleri ('game/glb/s1.json#ad': meshopt sıkıştırılmış glTF paketi). İlk kullanımda yüklenir; olmazsa silindir kalır.
const glbPack={}, glbCache={};
let gltfMods=null;
function glbDisc(url){
  if(glbCache[url])return glbCache[url];
  return (glbCache[url]=(async()=>{
    gltfMods=gltfMods||Promise.all([import('../kit/vendor/addons/GLTFLoader.js'),import('../kit/vendor/addons/meshopt_decoder.module.js'),import('../kit/vendor/addons/BufferGeometryUtils.js')]);
    const [{GLTFLoader},{MeshoptDecoder},BGU]=await gltfMods;
    const gltf=await glbLoad(url,GLTFLoader,MeshoptDecoder);
    gltf.scene.updateMatrixWorld(true);
    const geoms=[],mats=[];
    gltf.scene.traverse(o=>{if(o.isMesh){const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
      if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!g.attributes.normal)g.computeVertexNormals();
      const ng=g.index?g.toNonIndexed():g;
      for(const k of Object.keys(ng.attributes)){const a=ng.attributes[k];if(!(a.array instanceof Float32Array)||a.normalized){const f=new Float32Array(a.count*a.itemSize);for(let j=0;j<a.count;j++)for(let c=0;c<a.itemSize;c++)f[j*a.itemSize+c]=a.getComponent?a.getComponent(j,c):[a.getX(j),a.getY(j),a.getZ(j),a.getW(j)][c];ng.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize));}}
      if(o.material&&o.material.isMeshStandardMaterial)o.material.envMapIntensity=.85;   // ortam yansıması yumuşak (renkler beyaza kaçmasın)
      geoms.push(ng);mats.push(o.material);}});
    if(!geoms.length)return null;
    const g=geoms.length>1?BGU.mergeGeometries(geoms,true):geoms[0];if(!g)throw new Error('birleştirilemedi');
    // en ince eksen pulun ekseni: Y'ye çevrilir, çap 88, kalınlık DISC_HEIGHT olacak şekilde ölçeklenir, merkezlenir.
    g.computeBoundingBox();const bb=g.boundingBox,sz=new THREE.Vector3();bb.getSize(sz);
    if(sz.z<sz.x&&sz.z<sz.y)g.rotateX(-Math.PI/2);else if(sz.x<sz.y&&sz.x<sz.z)g.rotateZ(Math.PI/2);
    g.computeBoundingBox();g.boundingBox.getSize(sz);const c=new THREE.Vector3();g.boundingBox.getCenter(c);g.translate(-c.x,-c.y,-c.z);
    g.scale(88/Math.max(sz.x,sz.z),DISC_HEIGHT/Math.max(sz.y,1e-6),88/Math.max(sz.x,sz.z));
    if(!g.groups.length)g.addGroup(0,g.attributes.position.count,0);
    for(const m of mats){ if(m.map)m.map.colorSpace=THREE.SRGBColorSpace; }
    return {geometry:g,materials:mats.length>1?mats:mats[0]};
  })());
}

const PIY_P = [[0, 0], [29, 0], [31, 2], [31, 7], [28.5, 10], [26, 11.5], [25, 15], [20.5, 19], [16, 26], [12.4, 36], [10.4, 48], [9.8, 60], [10.6, 68], [15.5, 71], [18, 74], [17.4, 77.5], [12.5, 80], [10.6, 83], [14.4, 86.5], [18.6, 92], [20.4, 99], [19.6, 106.5], [15.4, 113], [8.4, 117.4], [0, 118.6]];
function addPawn() {
  pawn = new THREE.Group(); pawn.userData.r = 31;
  const eg = new THREE.SplineCurve(PIY_P.map(p => new THREE.Vector2(p[0], p[1]))), pg = new THREE.LatheGeometry(PIY_P.map(p => new THREE.Vector2(p[0], p[1])), 56);
  pawn.add(geometryMaterial(pg, new THREE.MeshPhysicalMaterial({ color: hx(look.pawn.colors.base, look.pawn.colors.hi, .2), metalness: .12, roughness: .22, clearcoat: 1, clearcoatRoughness: .06, emissive: look.pawn.colors.lo, emissiveIntensity: .22 }), true));
  if (look.pawn.glb) { const P = pawn; glbPawn(look.pawn.glb).then(m => { if (pawn !== P || !m) return; P.children.slice().forEach(c => { c.visible = false; }); const k = m.clone(); k.traverse(n => { n.userData.ortak = 1; }); P.add(k); P.userData.r = m.userData.r || 38; drawHighlights(); requestDraw(true); }).catch(e => console.warn('[Board3D] piyon modeli:', e)); }
  else if (look.pawn.img) { const P = pawn, t = loadTexture(look.pawn.img), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, alphaTest: .4 })); s.scale.set(118, 145, 1); s.center.set(.5, .04); P.children[0].visible = false; P.add(s); }
  pawn.visible = false; root.add(pawn);
}
function addHighlights() {
  const N = geo.count, A = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }, ham = (g, m) => { const o = new THREE.InstancedMesh(g, m, N); o.count = 0; o.frustumCulled = false; root.add(o); return o; }, yat = g => { g.rotateX(-Math.PI / 2); return g; };
  const isik = canvasTex(128, (g, n) => { const q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); q.addColorStop(0, 'rgba(255,214,120,.95)'); q.addColorStop(.35, 'rgba(255,190,80,.42)'); q.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); });
  H.isik = ham(yat(new THREE.PlaneGeometry(92, 92)), new THREE.MeshBasicMaterial({ map: isik, ...A, toneMapped: false }));
  H.nokta = ham(new THREE.SphereGeometry(10, 20, 14).scale(1, .55, 1), new THREE.MeshPhysicalMaterial({ color: '#ffc845', emissive: '#ff9d1c', emissiveIntensity: .75, roughness: .2, clearcoat: 1 }));
  const par = () => new THREE.MeshBasicMaterial({ color: '#ffd76a', toneMapped: false });
  H.sic1 = ham(yat(new THREE.TorusGeometry(HR + 5, 3.4, 10, 48)), par()); H.sic2 = ham(yat(new THREE.TorusGeometry(HR - 11, 2.6, 10, 44)), par());
  H.say = ham(yat(new THREE.TorusGeometry(HR + 8, 3.6, 10, 48)), new THREE.MeshBasicMaterial({ color: '#ffcf5a', toneMapped: false }));
  // getiri halkaları (yeşil: kapan sana, kırmızı: rakibe) ve kapan mühürleri: üç taşın ortasına oturan, altın kenarlı üçgen
  H.iyi = ham(yat(new THREE.TorusGeometry(HR + 4, 4, 10, 48)), new THREE.MeshBasicMaterial({ color: '#35d676', toneMapped: false })); H.kotu = ham(yat(new THREE.TorusGeometry(HR + 4, 4, 10, 48)), new THREE.MeshBasicMaterial({ color: '#ff3d2e', toneMapped: false }));
  const ucg = (r0, h) => new THREE.CylinderGeometry(r0 * .86, r0, h, 3, 1);
  H.kenar = new THREE.InstancedMesh(ucg(33, 6), new THREE.MeshPhysicalMaterial({ color: '#d8ac58', metalness: 1, roughness: .22 }), geo.count * 2); H.muhur = new THREE.InstancedMesh(ucg(26, 6), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .25, clearcoat: 1, clearcoatRoughness: .06 }), geo.count * 2);
  for (const m of [H.kenar, H.muhur]) { m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; root.add(m); }
  H.ipucu = new THREE.Mesh(yat(new THREE.TorusGeometry(HR + 5, 4.4, 10, 48)), new THREE.MeshBasicMaterial({ color: '#7fe3ff', toneMapped: false })); H.ipucu.visible = false; root.add(H.ipucu);
  // son yol: pirinç rengi ışıklı şerit
  const it = canvasTex2(256, 32, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(255,196,90,0)'); q.addColorStop(1, 'rgba(255,214,130,.85)'); g.fillStyle = q; g.fillRect(0, h * .3, w, h * .4); g.globalAlpha = .35; g.fillRect(0, 0, w, h); });
  trail = new THREE.Mesh(yat(new THREE.PlaneGeometry(1, 13)), new THREE.MeshBasicMaterial({ map: it, ...A, toneMapped: false })); trail.visible = false; root.add(trail);
}
function placeInstanced(m, L, y, s = 1) { let j = 0; for (const i of L) { if (!Number.isInteger(i) || i < 0 || i >= geo.count) continue; TMP_OBJECT.position.set(geo.x[i] - boardCenter.x, y, geo.y[i] - boardCenter.z); TMP_OBJECT.rotation.set(0, 0, 0); TMP_OBJECT.scale.setScalar(s); TMP_OBJECT.updateMatrix(); m.setMatrixAt(j++, TMP_OBJECT.matrix); } m.count = j; m.instanceMatrix.needsUpdate = true; }
function drawDiscInstances() {
  slotToHole = [[], []]; holeToSlot = [new Map(), new Map()]; if (!state) return;
  for (let k = 0; k < 2; k++) { let s = 0; const m = discs[k]; for (let i = 0; i < geo.count; i++) { if (state.board[i] !== k + 1) continue; TMP_OBJECT.position.set(geo.x[i] - boardCenter.x, TOP + 2 + DISC_HEIGHT / 2, geo.y[i] - boardCenter.z); TMP_OBJECT.rotation.set(0, (i * 2.4) % TAU, 0); TMP_OBJECT.scale.set(1, 1, 1); TMP_OBJECT.updateMatrix(); m.setMatrixAt(s, TMP_OBJECT.matrix); m.setColorAt(s, !state.ended || state.scoring.includes(i) ? WHITE : DIM); slotToHole[k].push(i); holeToSlot[k].set(i, s++); } m.count = s; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
}
const ust = i => (state.board[i] ? TOP + 2 + DISC_HEIGHT * .78 : TOP - 9.6);
// Kapanlar: yeni kapanan, piyonun hareketi bitince belirir
const KR = [new THREE.Color(), new THREE.Color(), new THREE.Color()];
function drawKapan() {
  const y = TOP + 2 + DISC_HEIGHT + 2.5; KR[1].set(acikla(look.discs[0].colors)); KR[2].set(acikla(look.discs[1].colors)); let j = 0;
  for (const k of state.kapan) {
    if (activeMove && k.n.includes(activeMove.prev)) continue;
    const x = (geo.x[k.n[0]] + geo.x[k.n[1]] + geo.x[k.n[2]]) / 3, z = (geo.y[k.n[0]] + geo.y[k.n[1]] + geo.y[k.n[2]]) / 3, sonuk = state.kazanan && state.kazanan !== k.c;
    TMP_OBJECT.scale.setScalar(1); TMP_OBJECT.rotation.set(0, Math.atan2(geo.x[k.n[0]] - x, geo.y[k.n[0]] - z), 0); TMP_OBJECT.position.set(x - boardCenter.x, y, z - boardCenter.z); TMP_OBJECT.updateMatrix(); H.kenar.setMatrixAt(j, TMP_OBJECT.matrix); H.kenar.setColorAt(j, sonuk ? DIM : WHITE);
    TMP_OBJECT.position.y = y + 2.6; TMP_OBJECT.updateMatrix(); H.muhur.setMatrixAt(j, TMP_OBJECT.matrix); H.muhur.setColorAt(j, sonuk ? KR[0].copy(KR[k.c]).multiplyScalar(.35) : KR[k.c]); j++;
  }
  for (const m of [H.kenar, H.muhur]) { m.count = j; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
}
function drawHighlights() {
  if (!state) return; const L = [...state.legal, ...state.jump];
  placeInstanced(H.isik, L, TOP + 3); placeInstanced(H.nokta, L, TOP - 4.5); placeInstanced(H.sic1, state.jump, TOP + 3); placeInstanced(H.sic2, state.jump, TOP - 2); placeInstanced(H.say, state.ended ? state.scoring : [], TOP + DISC_HEIGHT * .5);
  placeInstanced(H.iyi, state.iyi, TOP + 3); placeInstanced(H.kotu, state.kotu, TOP + 3); drawKapan();
  H.ipucu.visible = state.hint >= 0 && state.hint < geo.count; if (H.ipucu.visible) H.ipucu.position.set(geo.x[state.hint] - boardCenter.x, TOP + 5, geo.y[state.hint] - boardCenter.z);
  const v = state.pawn >= 0 && state.pawn < geo.count; pawn.visible = v;
  if (v) { pawn.scale.setScalar(state.board[state.pawn] ? Math.min(1, 33 / (pawn.userData.r || 31)) : Math.min(1, 35 / (pawn.userData.r || 31))); pawn.position.set(geo.x[state.pawn] - boardCenter.x, ust(state.pawn), geo.y[state.pawn] - boardCenter.z); }
  trail.visible = v && state.prev >= 0 && state.prev < geo.count && state.prev !== state.pawn;
  if (trail.visible) { const a = [geo.x[state.prev] - boardCenter.x, geo.y[state.prev] - boardCenter.z], b = [geo.x[state.pawn] - boardCenter.x, geo.y[state.pawn] - boardCenter.z], d = [b[0] - a[0], b[1] - a[1]]; trail.scale.set(Math.hypot(...d), 1, 1); trail.position.set((a[0] + b[0]) / 2, TOP + 1.6, (a[1] + b[1]) / 2); trail.rotation.y = Math.atan2(-d[1], d[0]); }
}

// ---------- Çevre ----------
const gur = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}`;
let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const h3 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, n3 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j); return (h3(i, j) * (1 - u) + h3(i + 1, j) * u) * (1 - v) + (h3(i, j + 1) * (1 - u) + h3(i + 1, j + 1) * u) * v; };
const sirt = (x, y) => { let a = .5, s = 0, f = 1; for (let k = 0; k < 6; k++) { s += a * (1 - Math.abs(2 * n3(x * f + k * 9.1, y * f + k * 3.7) - 1)); f *= 2.07; a *= .5; } return s; };
const BULUT_Y = -34;
function doruk(R) {   // şafakta zirve: taş masa, altında bulut denizi, içinden çıkan karlı tepeler
  scene.background = new THREE.Color('#1a1c3c');
  const bm = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: 'varying vec3 w;uniform float t;' + gur + `void main(){vec2 p=w.xz*.036+vec2(t*.012,t*.004);vec2 q=vec2(fb(p),fb(p+4.7));float a=fb(p*1.3+q*1.5);float b=fb(p*1.3+q*1.5+vec2(.09,-.13));float is=clamp(.5+(a-b)*4.2,0.,1.);
      vec3 g=mix(vec3(.018,.026,.085),vec3(.12,.12,.27),smoothstep(.28,.66,a));vec3 c=mix(g,vec3(.78,.42,.27),pow(is,1.6)*smoothstep(.38,.72,a)*.85);c+=vec3(.3,.15,.05)*pow(is,5.)*smoothstep(.5,.75,a);
      float u=smoothstep(15.,150.,-w.z);c=mix(c,vec3(.95,.5,.3),u*.6);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` });
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), bm); bl.rotation.x = -Math.PI / 2; bl.position.y = BULUT_Y; dunya.add(bl); tikler.push(t => { bm.uniforms.t.value = t; });
  // tepeler
  const tepe = (x, z, r, h, tohum) => { const n = MOB ? 96 : 130, g = new THREE.PlaneGeometry(2 * r, 2 * r, n, n); g.rotateX(-Math.PI / 2); const p = g.attributes.position, c = []; const K = new THREE.Color(), bul = new THREE.Color('#3a3a63'), kaya = new THREE.Color('#1f2138'), kaya2 = new THREE.Color('#3b3a52'), kar = new THREE.Color('#e9ecff');
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), d = Math.hypot(X, Z) / r, s = sirt(X / r * 2.3 + tohum, Z / r * 2.3 + tohum * .7); p.setY(i, h * Math.max(0, 1 - Math.pow(d, .85)) * (.42 + s * .82) - h * .1 * d); }
    g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h, e = nn.getY(i); K.copy(kaya).lerp(kaya2, h3(p.getX(i), p.getZ(i))); K.lerp(kar, smooth(.42, .66, e + y * .22) * smooth(.12, .4, y)); K.lerp(bul, 1 - smooth(.02, .2, y)); c.push(K.r, K.g, K.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 })); m.position.set(x, BULUT_Y - .6, z); dunya.add(m); };
  [[-11, -30, 14, 19, 1.3], [13, -36, 16, 23, 4.1], [32, -24, 14, 16, 7.7], [-33, -34, 17, 21, 2.9], [0, -62, 22, 27, 9.2], [38, -64, 24, 26, 5.5], [-20, -4, 11, 14, 6.1], [20, -3, 11, 15, 3.3], [-12, 14, 10, 11, 8.4], [13, 15, 10, 11, 1.9]].forEach(a => tepe(...a));
  // taş masa: yontulmuş koyu granit, kenarında kar
  const gr = canvasTex2(1024, 1024, (g, w) => { g.fillStyle = '#4a4a55'; g.fillRect(0, 0, w, w); for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * w, r = 60 + rnd() * 170, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rnd() < .5 ? 'rgba(150,140,160,.16)' : 'rgba(30,26,44,.2)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '215,208,224' : '22,18,32'},${.05 + rnd() * .16})`; const s = .8 + rnd() * 2.4; g.fillRect(rnd() * w, rnd() * w, s, s); }
    g.lineCap = 'round'; for (let i = 0; i < 16; i++) { let x = rnd() * w, y = rnd() * w, a = rnd() * 7; g.strokeStyle = 'rgba(18,14,28,.4)'; g.lineWidth = 1 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { a += (rnd() - .5) * .9; x += Math.cos(a) * 20; y += Math.sin(a) * 20; g.lineTo(x, y); } g.stroke(); } });
  const kn = 64, kp = []; for (let i = 0; i < kn; i++) { const a = i / kn * TAU, r = R * (1 + .035 * Math.sin(a * 3 + 1) + .05 * (n3(Math.cos(a) * 2.6 + 9, Math.sin(a) * 2.6 + 9) - .5)); kp.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
  const mg = new THREE.ExtrudeGeometry(new THREE.Shape(kp), { depth: .5, bevelEnabled: true, bevelThickness: .1, bevelSize: .12, bevelSegments: 3 }); mg.rotateX(-Math.PI / 2); mg.translate(0, -.6, 0); uvDuzle(mg, R * 2.3); gr.wrapS = gr.wrapT = THREE.RepeatWrapping;
  const masa = geometryMaterial(mg, new THREE.MeshStandardMaterial({ map: gr, roughness: .72, bumpMap: gr, bumpScale: 1.2 }), true); dunya.add(masa);
  const ay = new THREE.CylinderGeometry(R * .7, R * 1.25, 16, 26, 12, true), ap = ay.attributes.position; for (let i = 0; i < ap.count; i++) { const x = ap.getX(i), y = ap.getY(i), z = ap.getZ(i), a = Math.atan2(z, x), k = .72 + .5 * sirt(Math.cos(a) * 2 + 5, y * .28 + Math.sin(a) * 2); ap.setX(i, x * k); ap.setZ(i, z * k); } ay.computeVertexNormals(); const kay = geometryMaterial(ay, new THREE.MeshStandardMaterial({ map: gr, color: '#8c8ca4', roughness: .95 })); kay.position.y = -8.6; dunya.add(kay);
  // savrulan kar taneleri
  const n = MOB ? 70 : 130, pa = new Float32Array(n * 3), sp = []; for (let i = 0; i < n; i++) sp.push([rnd() * 22, rnd() * 7, (rnd() - .5) * 18, .25 + rnd() * .5, rnd() * 7]); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pa, 3));
  const po = new THREE.Points(pg, new THREE.PointsMaterial({ map: glowTex(), size: .075, transparent: true, opacity: .75, depthWrite: false })); po.frustumCulled = false; dunya.add(po); const kar = t => { sp.forEach((s, i) => { pa[i * 3] = (s[0] + t * s[3]) % 22 - 11; pa[i * 3 + 1] = (s[1] - t * .1 + 700) % 7; pa[i * 3 + 2] = s[2] + Math.sin(t * .5 + s[4]) * .4; }); pg.attributes.position.needsUpdate = true; }; kar(0); tikler.push(kar);
  return { env: BP.envFrom([.08, .085, .13], [[26, 6, 0, 4, -13.8, 0, 0, [2.2, 1.35, .8]], [10, 8, -12.8, 8, -4, 0, Math.PI / 2, [3.4, 2.5, 1.7]], [28, 7, 12.8, 5, 0, 0, -Math.PI / 2, [.35, .4, .7]], [24, 24, 0, 14.6, 0, Math.PI / 2, 0, [.26, .28, .4]], [4, 4, -4, 14.4, -5, Math.PI / 2, 0, [6, 5.4, 4.6]]]), envI: .85, gok: ['#c6ccf0', '#4a3a3a', .5], gun: ['#ffe2bd', 3.1, [-6, 7.6, -4.6]] };
}
function masaYuzey(F, R) {   // seçilen zemin: aynı ışıkta gerçek masa yüzeyi
  const t = typeof F.tex === 'string' ? loadTexture(F.tex) : F.tex, w = (F.rep || 520) * U; let m;
  if (F.tex && F.tex.isTexture !== true && typeof F.tex !== 'string') { const c = new THREE.CanvasTexture(F.tex); c.colorSpace = THREE.SRGBColorSpace; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.anisotropy = 8; textures.add(c); m = c; } else m = t;
  scene.background = new THREE.Color(F.fog || '#0b0a09'); scene.fog = new THREE.Fog(F.fog || '#0b0a09', 22, 46);
  const g = new THREE.PlaneGeometry(90, 90); g.rotateX(-Math.PI / 2); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, -p.getZ(i) / w + .5);
  dunya.add(geometryMaterial(g, new THREE.MeshPhysicalMaterial({ map: m, roughness: F.par ? .3 : .7, clearcoat: F.par ? .7 : 0, clearcoatRoughness: .2, bumpMap: m, bumpScale: .5 })));
  return salon();
}
function resimli() {   // manzara resimli zemin: resim sayfadan görünür, tahta koyu ahşap masanın üstünde durur
  scene.background = null; const R = Math.max(halfSpan.x, halfSpan.z) * U * 1.2, g = new THREE.CylinderGeometry(R, R * .97, .3, 90); g.translate(0, -.15, 0); uvDuzle(g, 9); dunya.add(geometryMaterial(g, BP.mat({ tex: wood('#2c190c', '#5c3a1f', '#160b05', { dims: [9, 9], freq: 1.2, fiddle: .4, rbase: .3 }), buyuk: 1, clearcoat: 1, clearcoatRoughness: .08, ns: .5 }), true)); return salon();
}
const salon = () => ({ env: BP.envFrom([.07, .058, .048], [[5, 5, -4, 13, -5, Math.PI / 2, 0, [7, 5.8, 4.2]], [3, 3, 5, 13, 1, Math.PI / 2, 0, [4, 3.4, 2.6]], [26, 5, 0, 6, -13.6, 0, 0, [.7, .55, .42]], [28, 6, 12.6, 6, 0, 0, -Math.PI / 2, [.3, .34, .5]], [24, 24, 0, 14.4, 0, Math.PI / 2, 0, [.3, .27, .24]]]), envI: .95, gok: ['#cfd3ff', '#4a3524', .45], gun: ['#ffe0b6', 3, [-4.6, 8.5, -4.4]], havuz: 1 });
// oyuncuların taş kâseleri: tahtanın boş köşelerinde
let kaseler = [];
function addBowls() {
  kaseler = []; const zs = hullPts.map(p => p.z), xs = hullPts.map(p => p.x), ucgen = geo.shape === 'k', bx = Math.max(...xs) * (ucgen ? .9 : .93), bz = Math.min(...zs) * (ucgen ? .97 : .84) - 6;
  const pr = [[0, 4], [30, 4], [34, 0], [40, 0], [46, 8], [62, 26], [70, 48], [71, 54], [67, 55], [64, 48], [55, 28], [40, 14], [0, 10]].map(p => new THREE.Vector2(p[0], p[1])), m = BP.mat({ tex: wood('#4a2912', '#8a5a30', '#241206', { dims: [3, 2], freq: 1.6, pore: .5, rbase: .35 }), clearcoat: .9, clearcoatRoughness: .1, ns: .5 }); m.side = THREE.DoubleSide;
  for (const k of [0, 1]) { const g = new THREE.Group(); g.position.set((k ? 1 : -1) * bx, 0, bz); g.scale.setScalar(ucgen ? .72 : .62); g.add(geometryMaterial(new THREE.LatheGeometry(pr, 56), m, true)); const c = new THREE.Mesh(new THREE.TorusGeometry(69, 1.8, 8, 60), new THREE.MeshStandardMaterial({ color: '#d8ac58', metalness: 1, roughness: .25 })); c.rotation.x = Math.PI / 2; c.position.y = 54.5; g.add(c); root.add(g); kaseler.push(g); kase(k, discs[k]); }
}
function kase(k, mesh) {
  const g = kaseler[k]; if (!g || !mesh) return; const e = g.userData.p; if (e) { g.remove(e); e.dispose(); }
  const L = [[0, 0, 0, .1, .1], [22, 0, 3, .34, .1], [-20, 8, 5, .1, -.36], [4, -23, 6, -.38, .1], [-3, 22, 9, .4, .12], [-24, -14, 14, .2, .42], [22, 14, 16, .16, -.4], [0, 2, 24, .14, .2], [18, -17, 24, -.34, -.24]], p = new THREE.InstancedMesh(mesh.geometry, mesh.material, L.length); p.castShadow = p.receiveShadow = true; p.userData.ortak = 1;
  L.forEach((a, i) => { TMP_OBJECT.position.set(a[0], 24 + a[2], a[1]); TMP_OBJECT.rotation.set(a[3], i, a[4]); TMP_OBJECT.scale.setScalar(.8); TMP_OBJECT.updateMatrix(); p.setMatrixAt(i, TMP_OBJECT.matrix); p.setColorAt(i, WHITE); }); g.add(p); g.userData.p = p;
}

let fxObjs = [];
function canvasTex(N, paint, rep) {
  const c=document.createElement('canvas');c.width=c.height=N;paint(c.getContext('2d'),N);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);}textures.add(t);return t;
}
const glowTex=()=>canvasTex(64,(g,N)=>{const q=g.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,240,200,.6)');q.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=q;g.fillRect(0,0,N,N);});
function addFloorFx(list) {
  const r=Math.max(halfSpan.x,halfSpan.z);
  const add=(o,tick)=>{root.add(o);fxObjs.push({o,tick});};
  const pts=(n,f,col,size,op)=>{const a=new Float32Array(n*3),ph=new Float32Array(n);for(let i=0;i<n;i++){const v=f(i);a[i*3]=v[0];a[i*3+1]=v[1];a[i*3+2]=v[2];ph[i]=Math.random()*6.28;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));
    const m=makeMaterial('PointsMaterial',{map:glowTex(),color:col,size,sizeAttenuation:true,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending});
    const p=new THREE.Points(g,m);p.userData.ph=ph;p.frustumCulled=false;return p;};
  for(const f of list){
    if(f==='toz'){
      const p=pts(150,()=>[(Math.random()-.5)*r*2.4,20+Math.random()*420,(Math.random()-.5)*r*1.8],0xffd98a,18,.95);
      add(p,t=>{const a=p.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)+.35;if(y>460)y=20;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(t*.6+p.userData.ph[i])*.25);}a.needsUpdate=true;p.material.opacity=.65+.25*Math.sin(t*1.7);});
    }
    if(f==='yildiz'){
      for(let k=0;k<3;k++){const p=pts(70,()=>{let x,z;do{x=(Math.random()-.5)*r*5;z=(Math.random()-.5)*r*4;}while(Math.abs(x)<r*1.05&&Math.abs(z)<r*.95);return [x,2,z];},k?0xffffff:0xffe9b0,14,.9);
        add(p,t=>{p.material.opacity=.25+.7*Math.max(0,Math.sin(t*(1.3+k*.4)+k*2.1));});}
    }
    if(f==='mum'){
      for(const sx of [-1,1]){const L=new THREE.PointLight(0xffa24a,1.6,r*4.2,1.4);L.position.set(sx*r*1.02,70,r*.62);
        const fl=new THREE.Sprite(makeMaterial('SpriteMaterial',{map:glowTex(),color:0xffb35a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.9}));fl.scale.set(90,130,1);fl.position.copy(L.position);
        const g=new THREE.Group();g.add(L,fl);const ph=Math.random()*9;
        add(g,t=>{const k=.75+.18*Math.sin(t*9+ph)+.12*Math.sin(t*23+ph*2);L.intensity=1.6*k;fl.material.opacity=.55+.4*k;fl.scale.set(80+18*k,120+30*k,1);});}
    }
    if(f==='su'){
      const tex=canvasTex(256,(g,N)=>{g.clearRect(0,0,N,N);for(let i=0;i<70;i++){const x=Math.random()*N,y=Math.random()*N,w=10+Math.random()*30;g.strokeStyle='rgba(170,225,255,'+(.15+Math.random()*.3)+')';g.lineWidth=1.5+Math.random()*2;
        for(const dx of [-N,0,N])for(const dy of [-N,0,N]){g.beginPath();g.ellipse(x+dx,y+dy,w,w*.45,Math.random()*3,0,Math.PI*1.3);g.stroke();}}},r*6/180);
      const m=makeMaterial('MeshBasicMaterial',{map:tex,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending});
      const pl=new THREE.Mesh(new THREE.PlaneGeometry(r*6,r*6),m);pl.rotation.x=-Math.PI/2;pl.position.y=1;
      add(pl,t=>{tex.offset.set(t*.012,Math.sin(t*.3)*.05);m.opacity=.35+.12*Math.sin(t*.8);});
    }
    if(f==='parilti'){
      const tex=canvasTex(256,(g,N)=>{const q=g.createLinearGradient(0,0,N,0);q.addColorStop(0,'rgba(255,235,190,0)');q.addColorStop(.5,'rgba(255,235,190,.5)');q.addColorStop(1,'rgba(255,235,190,0)');g.fillStyle=q;g.fillRect(0,0,N,N);});
      const m=makeMaterial('MeshBasicMaterial',{map:tex,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending});
      const pl=new THREE.Mesh(new THREE.PlaneGeometry(r*.9,r*7),m);pl.rotation.x=-Math.PI/2;pl.rotation.z=.55;pl.position.y=1.5;
      add(pl,t=>{const u=((t*.09)%1);pl.position.x=(u*2-1)*r*3.2;m.opacity=.35*Math.sin(u*Math.PI);});
    }
    if(f==='duman'){
      for(let i=0;i<6;i++){const sp=new THREE.Sprite(makeMaterial('SpriteMaterial',{map:glowTex(),color:0xd9d2c8,transparent:true,opacity:.09,depthWrite:false}));const ph=Math.random()*20;sp.scale.set(420,420,1);
        add(sp,t=>{const u=((t*.025+ph/20)%1);sp.position.set((ph-10)*r*.18,40+u*520,-r*.9+Math.sin(t*.2+ph)*60);sp.material.opacity=.12*Math.sin(u*Math.PI);sp.scale.set(300+u*300,300+u*300,1);});}
    }
  }
}

function fxTick(t) { for (const f of fxObjs) f.tick(t); for (const f of tikler) f(t); }
function build(rawGeo, rawLook) {
  if (!renderer || failed) return;
  try {
    temizle(); geo = cloneGeo(rawGeo); look = rawLook; const b = geo.box; boardCenter = { x: (b.minX + b.maxX) / 2, z: (b.minY + b.maxY) / 2 }; halfSpan = { x: (b.maxX - b.minX) / 2 + 92, z: (b.maxY - b.minY) / 2 + 92 };
    rs = 7; root = new THREE.Group(); root.scale.setScalar(U); dunya = new THREE.Group(); scene.add(dunya, root); fxObjs = []; tikler = []; H = {};
    addBoard(); addDiscs(); addPawn(); addHighlights(); addBowls();
    const F = look.floor || {}, R = Math.max(halfSpan.x, halfSpan.z) * U * 1.22, E = F.kip === 'doruk' ? doruk(R) : F.kip === 'resim' ? resimli() : masaYuzey(F, R);
    if (F.fx && F.kip !== 'doruk') addFloorFx(F.fx);
    scene.environment = E.env; scene.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m.isMeshStandardMaterial && !m.userData.ek) { m.userData.ek = 1; m.envMapIntensity *= E.envI; } }); });
    dunya.add(new THREE.HemisphereLight(...E.gok)); const r = Math.max(halfSpan.x, halfSpan.z) * U;
    sunL = new THREE.DirectionalLight(E.gun[0], E.gun[1]); sunL.position.set(...E.gun[2]).normalize().multiplyScalar(r * 3); sunL.castShadow = true; sunL.shadow.mapSize.setScalar(MOB ? 1536 : 2048); Object.assign(sunL.shadow.camera, { left: -r * 2, right: r * 2, top: r * 2, bottom: -r * 2, near: .5, far: r * 6 }); sunL.shadow.bias = -.0004; sunL.shadow.normalBias = .012; sunL.shadow.radius = 3.2; dunya.add(sunL, sunL.target);
    if (E.havuz) { const s = new THREE.SpotLight('#ffe9c8', r * r * 9, 0, Math.PI / 5, .9, 2); s.position.set(0, r * 2.6, -r * .3); dunya.add(s, s.target); }
    if (state) { drawDiscInstances(); drawHighlights(); } imza = ''; requestDraw(true);
  } catch (e) { fail(e && e.message || 'kurulamadı'); }
}
function temizle() { if (root) sil(root); if (dunya) sil(dunya); root = dunya = null; if (scene) { scene.background = null; scene.fog = null; scene.environment = null; } if (BP) BP.birak(); textures.forEach(t => t.dispose()); textures.clear(); discs = [null, null]; kaseler = []; activeMove = null; state = null; }

// ---------- Kamera: tahta #stage kutusuna sığar, tuval bütün ekranı doldurur ----------
const VV = new THREE.Vector3();
function cameraFit() {
  const W = innerWidth, Hh = innerHeight, r = container.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return false;
  const im = [W, Hh, r.left | 0, r.top | 0, r.width | 0, r.height | 0].join(); if (im === imza) return true; imza = im;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MOB ? 2 : 1.75)); renderer.setSize(W, Hh, false);
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2, fw = 2 * Math.max(cx, W - cx), fh = 2 * Math.max(cy, Hh - cy), dik = r.height > r.width * .95, od = Math.max(r.width * 1.75, Math.min(r.height, r.width * 1.3) * 1.9);
  camera.fov = 2 * Math.atan(fh / 2 / od) * 180 / Math.PI; camera.aspect = fw / fh; camera.near = .5; camera.far = 260; camera.setViewOffset(fw, fh, fw / 2 - cx, fh / 2 - cy, W, Hh);
  const el = (dik ? 60 : 57) * Math.PI / 180, pw = r.width / 2 - (dik ? 5 : 12), ph = r.height / 2 - 8, P = []; for (const p of hullPts) for (const y of [0, 52]) P.push([p.x * U, y * U, p.z * U]);
  let tz = 0, d = 10; const koy = () => { camera.position.set(0, Math.sin(el) * d, tz + Math.cos(el) * d); camera.lookAt(0, 0, tz); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); }, olc = () => { let x = 0, a = 1e9, b = -1e9; for (const p of P) { VV.set(...p).applyMatrix4(camera.matrixWorldInverse); const k = od / -VV.z; x = Math.max(x, Math.abs(VV.x * k)); a = Math.min(a, VV.y * k); b = Math.max(b, VV.y * k); } return [x, a, b]; };
  for (let i = 0; i < 14; i++) { koy(); const [x, a, b] = olc(); tz -= (a + b) / 2 / od * d / Math.sin(el); d *= Math.max(x / pw, (b - a) / 2 / ph); } koy(); return true;
}
function resize() { if (!renderer) return; imza = ''; requestDraw(true); clearTimeout(kayTimer); kayTimer = setTimeout(() => requestDraw(true), 260); }
let golgeYenile = true;
function requestDraw(g) { if (g !== false) golgeYenile = golgeYenile || !!g; if (!ready() || raf) return; clearTimeout(ambTimer); ambTimer = 0; raf = requestAnimationFrame(draw); }
function draw() {
  raf = 0; if (!ready() || !geo) return; if (sonKare && document.getElementById('izkSplash')) { ambTimer = setTimeout(() => requestDraw(), 300); return; }   // açılış sürerken ikinci sahne çizilmez
  if (!cameraFit()) { ambTimer = setTimeout(() => requestDraw(), 200); return; }
  const now = performance.now(); let suren = false;
  if (activeMove) {
    const { start, prev, pawn: to, leap } = activeMove, t = now - start, p = Math.min(1, t / (leap ? 420 : 340)), e = p * p * (3 - 2 * p), k = state.board[prev] - 1, s = k >= 0 ? holeToSlot[k].get(prev) : undefined;   // iz: taş piyonun ayrıldığı noktaya düşer
    const y0 = TOP - 9.6, y1 = ust(to); pawn.position.set(geo.x[prev] + (geo.x[to] - geo.x[prev]) * e - boardCenter.x, y0 + (y1 - y0) * e + Math.sin(Math.PI * e) * (leap ? 120 : 46), geo.y[prev] + (geo.y[to] - geo.y[prev]) * e - boardCenter.z); pawn.rotation.z = -Math.sin(Math.PI * 2 * e) * .12 * Math.sign(geo.x[to] - geo.x[prev]);
    if (s !== undefined) { const q = Math.min(1, Math.max(0, (t - 90) / (leap ? 320 : 240))); TMP_OBJECT.position.set(geo.x[prev] - boardCenter.x, TOP + 2 + DISC_HEIGHT / 2 + (1 - q * q) * 130, geo.y[prev] - boardCenter.z); TMP_OBJECT.rotation.set(0, (prev * 2.4) % TAU, 0); TMP_OBJECT.scale.setScalar(q <= 0 ? .001 : 1); TMP_OBJECT.updateMatrix(); discs[k].setMatrixAt(s, TMP_OBJECT.matrix); discs[k].instanceMatrix.needsUpdate = true; }
    trail.visible = p > .5; golgeYenile = true; if (p >= 1) { activeMove = null; pawn.rotation.z = 0; drawDiscInstances(); drawHighlights(); } else suren = true;
  }
  if (now < pulseEnds) { const u = 1 - (pulseEnds - now) / 900; if (H.ipucu.visible) H.ipucu.scale.setScalar(1 + .12 * Math.sin(u * Math.PI * 5)); if (state && state.ended) placeInstanced(H.say, state.scoring, TOP + DISC_HEIGHT * .5, 1 + .12 * Math.sin(u * Math.PI * 4)); suren = true; } else if (H.ipucu) H.ipucu.scale.setScalar(1);
  const T = now / 1000; H.isik.material.opacity = reduced ? .8 : .66 + .3 * Math.sin(T * 3.2); if (!reduced || !sonKare) fxTick(reduced ? 0 : T);
  renderer.shadowMap.needsUpdate = golgeYenile; golgeYenile = false; renderer.render(scene, camera); sonKare = now;
  if (suren) requestDraw(); else if (!reduced && !document.hidden && !ambTimer) ambTimer = setTimeout(() => { ambTimer = 0; requestDraw(); }, 80);
}
function update(s) {
  if (!geo || !root || !s) return; if (!s.board || s.board.length !== geo.count) throw Error('State.board her yuva için bir değer taşımalı');
  const once = state; state = { board: Array.from(s.board), pawn: s.pawn ?? -1, prev: s.prev ?? -1, legal: [...(s.legal || [])], jump: [...(s.jump || [])], scoring: [...(s.scoring || [])], iyi: [...(s.iyi || [])], kotu: [...(s.kotu || [])], kapan: s.kapan || [], kazanan: s.kazanan || 0, hint: s.hint ?? -1, ended: !!s.ended, moved: !!s.moved, leap: !!s.leap, tappable: !!s.tappable };
  tapAllowed = state.tappable; drawDiscInstances(); drawHighlights();
  const k = state.prev + ':' + state.pawn; if (!reduced && state.moved && state.prev >= 0 && state.pawn >= 0 && state.prev !== state.pawn && k !== lastMotionKey) { activeMove = { start: performance.now(), prev: state.prev, pawn: state.pawn, leap: state.leap }; lastMotionKey = k; } else if (!state.moved) lastMotionKey = '';
  if (!reduced && (state.hint >= 0 || (state.ended && !(once && once.ended)))) pulseEnds = performance.now() + 900; requestDraw(true);
}
// ---------- Dokunma ----------
function delik(x, y) {
  const p = new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), ray = new THREE.Raycaster(); ray.setFromCamera(p, camera); let best = -1, bd = 1e9; const pt = new THREE.Vector3();
  for (const h of [TOP + DISC_HEIGHT, TOP]) { if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -h * U), pt)) continue; for (let i = 0; i < geo.count; i++) { if (h > TOP && !(state && state.board[i])) continue; const d = Math.hypot(geo.x[i] - boardCenter.x - pt.x / U, geo.y[i] - boardCenter.z - pt.z / U); if (d < bd) { bd = d; best = i; } } }
  return bd <= HIT_RADIUS ? best : -1;
}
const bas = e => { if (ready() && tapAllowed && e.isPrimary) press = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
const birak = e => { const q = press; press = null; if (!ready() || !tapAllowed || !q || q.id !== e.pointerId || Math.hypot(e.clientX - q.x, e.clientY - q.y) > TAP) return; const i = delik(e.clientX, e.clientY); if (i >= 0) { try { opts.onTap(i); } catch (er) { console.error('[Board3D] onTap:', er); } } };
const iptal = () => { press = null; };
const dustu = e => { e.preventDefault(); webglLost = true; cancelAnimationFrame(raf); raf = 0; fail('webglcontextlost'); };
function mount(el, options) {
  destroy(); opts = options || {}; reduced = !!opts.calm; if (!el || !supported()) { fail('WebGL yok'); return; }
  WHITE = new THREE.Color(1, 1, 1); DIM = new THREE.Color(.34, .34, .38); TMP_OBJECT = new THREE.Object3D(); container = el; MOB = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    cv = renderer.domElement; cv.id = 'sahne3'; cv.setAttribute('aria-hidden', 'true'); const m3 = document.getElementById('masa3'); if (m3 && m3.parentNode === document.body) m3.after(cv); else document.body.insertBefore(cv, document.body.firstChild);
    scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(32, 1, .5, 260); BP = pisirici(renderer, MOB ? 1024 : 2048); cv.addEventListener('webglcontextlost', dustu);
    el.addEventListener('pointerdown', bas, { passive: true }); el.addEventListener('pointerup', birak, { passive: true }); el.addEventListener('pointercancel', iptal, { passive: true });
    if (typeof ResizeObserver !== 'undefined') { resizeObserver = new ResizeObserver(resize); resizeObserver.observe(el); } window.addEventListener('resize', resize, { passive: true });
  } catch (e) { fail(e && e.message || 'çizici açılamadı'); }
}
function setCalm(c) { reduced = !!c; if (reduced) { activeMove = null; pulseEnds = 0; if (geo && state) { drawDiscInstances(); drawHighlights(); } } requestDraw(true); }
function snapshot() { return new Promise((ok, no) => { if (!ready()) return no(Error('Board3D hazır değil')); renderer.render(scene, camera); cv.toBlob(b => (b ? ok(b) : no(Error('PNG olmadı'))), 'image/png'); }); }
function destroy() {
  cancelAnimationFrame(raf); raf = 0; clearTimeout(ambTimer); ambTimer = 0; clearTimeout(kayTimer); if (resizeObserver) { resizeObserver.disconnect(); resizeObserver = null; } window.removeEventListener('resize', resize);
  if (container) { container.removeEventListener('pointerdown', bas); container.removeEventListener('pointerup', birak); container.removeEventListener('pointercancel', iptal); }
  if (renderer) { cv.removeEventListener('webglcontextlost', dustu); temizle(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} cv.remove(); }
  for (const k of [glbCache, pawnCache]) for (const u in k) delete k[u];   // modellerin GPU kopyaları eski çiziciye bağlıydı
  renderer = cv = container = scene = camera = opts = geo = look = state = BP = null; press = null; tapAllowed = false; lastMotionKey = ''; imza = ''; sonKare = 0; webglLost = failed = false; fxObjs = []; tikler = [];
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) requestDraw(); });
function holeScreen(i) { if (!ready() || !geo || i < 0 || i >= geo.count) return null; const v = new THREE.Vector3((geo.x[i] - boardCenter.x) * U, TOP * U, (geo.y[i] - boardCenter.z) * U).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }   // sınama ve hizalama için
window.Board3D = { aspect: () => 0, holeScreen, supported, mount, build, update, resize, setCalm, snapshot, destroy };
