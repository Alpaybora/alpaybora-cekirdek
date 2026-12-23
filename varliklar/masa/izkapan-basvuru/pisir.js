// İZKAPAN · malzeme pişiricisi: ahşap, deri, metal, çuha, süet dokuları GPU'da üretilir (renk, pürüz, normal). Limuzin Tavla'daki pisir.js ile aynı kaynak.
import * as THREE from '../kit/vendor/three.module.min.js';
export const PI = Math.PI;
const FRAG = `
precision highp float;varying vec2 vUv;
uniform int kind,mode;uniform vec3 cA,cB,cC;uniform vec2 dims;uniform float angle,mirror,fiddle,pore,seed,freq,texel,nstr,rbase,gscale;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
 vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod289(i);
 vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;
 vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
 vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*snoise(p);p=p*2.03+17.1;a*=.5;}return s;}
vec2 hash2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
vec2 cell(vec2 x){vec2 n=floor(x),f=fract(x);float F1=8.,F2=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+hash2(n+g)-f;float d=dot(r,r);if(d<F1){F2=F1;F1=d;}else if(d<F2)F2=d;}return vec2(sqrt(F1),sqrt(F2));}
void S(vec2 uv,out vec3 col,out float h,out float r){
 if(kind==0){ // ahşap kaplama
  vec2 q=uv;if(mirror>.5)q.y=abs(q.y-.5)+.5;
  vec2 w=(q-.5)*dims;float ca=cos(angle),sa=sin(angle);w=vec2(ca*w.x-sa*w.y,sa*w.x+ca*w.y);w+=seed;
  float warp=fbm(vec2(w.x*.1,w.y*.7))*.45+fbm(vec2(w.x*.03,w.y*.25))*1.1;
  float g=w.y*freq+warp;
  float band=.5+.5*sin(g*6.2831);band=smoothstep(.05,.95,band);band=pow(band,1.3);
  float late=smoothstep(.75,.98,.5+.5*sin(g*6.2831+.9));
  float fine=.5+.5*snoise(vec2(w.x*1.2,w.y*70.));
  float fine2=.5+.5*snoise(vec2(w.x*3.,w.y*190.));
  float fid=fiddle*(.5+.5*sin(w.x*22.+fbm(w*.4)*2.5));
  float pr=smoothstep(.62,.92,snoise(vec2(w.x*5.,w.y*150.)+seed*3.))*pore;
  float ray=smoothstep(.86,.98,snoise(vec2(w.x*28.,w.y*2.)+seed))*.5;
  col=mix(cA,cB,band);col=mix(col,cC,(1.-fine)*.45+late*.35);col*=.92+fine2*.16;col*=1.+(fid-.5*fiddle)*.4;col*=1.-pr*.6;col*=1.+ray*.12;
  h=band*.25+fine*.15+fine2*.05-pr*.9;r=rbase+pr*.35+(1.-fine)*.05;
 }else if(kind==1){ // deri
  vec2 p=uv*dims*gscale+seed;vec2 c=cell(p);float cr=smoothstep(0.,.18,c.y-c.x);vec2 c2=cell(p*2.7+5.);float cr2=smoothstep(0.,.2,c2.y-c2.x);
  float n=fbm(p*.15);col=cA*(.8+.16*cr+.06*cr2)*(.94+.12*n);h=cr*.6+cr2*.25+n*.1;r=rbase-.12*cr+.05*n;
 }else if(kind==2){ // fırçalanmış metal
  vec2 p=uv*dims;float s=snoise(vec2(p.x*2.,p.y*700.))*.5+snoise(vec2(p.x*.4,p.y*260.))*.35+snoise(vec2(p.x*8.,p.y*1600.))*.15;
  col=cA*(.95+.05*s);h=s;r=rbase+.06*s;
 }else if(kind==3){ // halı / çuha
  vec2 p=uv*dims;float a=fbm(p*6.),b=snoise(p*90.),c=snoise(p*40.+3.);
  col=cA*(.82+.12*a+.06*b+.05*c);h=b*.5+c*.5;r=.95;
 }else if(kind==4){ // süet / sıva
  vec2 p=uv*dims;float a=snoise(p*60.),b=fbm(p*2.);col=cA*(.9+.06*a+.08*b);h=a;r=.95;
 }else if(kind==5){ // kapitone deri (fiddle>0: Chesterfield düğmeleri)
  vec2 p=uv*dims;vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071;vec2 f=fract(q)-.5;float e=max(abs(f.x),abs(f.y))*2.;
  float puff=1.-pow(e,2.6);float seam=smoothstep(.9,1.,e)*(1.-fiddle*.7);
  float along=abs(f.x)>abs(f.y)?f.y:f.x;float dash=smoothstep(.35,.45,fract(along*9.))*smoothstep(.95,.85,fract(along*9.));
  float st=(1.-smoothstep(.0,.025,abs(e-.86)))*dash*(1.-fiddle);
  float btn=fiddle*(1.-smoothstep(.0,.09,length(abs(f)-.5)));
  vec2 gp=uv*dims*gscale+seed;vec2 c=cell(gp);float cr=smoothstep(0.,.18,c.y-c.x);
  col=cA*(.62+.38*puff)*(1.-seam*.55)*(.9+.1*cr)*(1.-btn*.45);col=mix(col,cB,st*.85);
  h=puff*1.4-seam*.8+cr*.12+st*.25-btn*1.2;r=rbase-.1*puff+.25*seam-.08*cr;
 }else if(kind==6){ // karbon örgü
  vec2 p=uv*dims;vec2 c=floor(p);vec2 f=fract(p);float t=mod(c.x+c.y,2.);
  float across=t>.5?f.y:f.x;float along=t>.5?f.x:f.y;float tow=sin(across*3.1416);
  float fib=.5+.5*snoise(vec2(across*40.,along*2.)+c);
  col=mix(cA,cB,tow*(.55+.45*fib)*(t>.5?1.:.65));h=tow;r=rbase+.1*(1.-tow);
 }else if(kind==7){ // çini / kilim deseni
  vec2 p=uv*dims;vec2 f=fract(p)-.5;float rr=length(f);float a=atan(f.y,f.x);
  float fl=1.-smoothstep(-.012,.012,rr-(.25+.07*cos(a*8.)));
  float inner=1.-smoothstep(-.012,.012,rr-.09);
  float corner=1.-smoothstep(-.012,.012,length(abs(f)-.5)-.19);
  float ring=1.-smoothstep(.0,.018,abs(rr-.36));
  float grout=smoothstep(.482,.5,max(abs(f.x),abs(f.y)));
  col=cA;col=mix(col,cB,max(fl,corner));col=mix(col,cC,inner);col=mix(col,cB*.75,ring*(1.-corner));col=mix(col,cA*.45,grout*fiddle);
  col*=.94+.08*snoise(p*3.)+.04*snoise(p*60.);
  h=fl*.15+corner*.15-grout*fiddle;r=rbase+grout*.4;
 }else if(kind==8){ // sedef
  vec2 p=uv*dims+seed;vec2 c=cell(p*6.);float edge=smoothstep(.0,.07,c.y-c.x);
  float hue=fbm(p*1.5)+snoise(p*22.)*.25;vec3 ir=.5+.5*cos(6.2831*(hue+vec3(0.,.33,.67)));
  vec3 pearl=mix(vec3(.88,.87,.84),ir,.33)*(.86+.14*snoise(p*45.));
  col=mix(cA,pearl,edge);h=edge*.4;r=rbase+(1.-edge)*.5;
 }else{ // döşeme tahtaları (cB: derz rengi)
  vec2 p=uv*dims;float x=p.x*freq;float id=floor(x);float f=fract(x);float off=fract(sin(id*91.7)*473.)*7.;float y=p.y+off;float ff=fract(y/4.);
  float grain=.5+.5*snoise(vec2(f*2.+id*3.,y*22.));float g2=snoise(vec2(f*.5+id,y*.7));
  col=cA*(.85+.25*grain+.12*g2)*(.88+.24*fract(sin(id*12.3)*43.1));
  float caulk=clamp(smoothstep(.93,.96,f)+1.-smoothstep(.0,.008,ff),0.,1.);
  col=mix(col,cB,caulk);h=grain*.2-caulk;r=rbase+caulk*.3;
 }
}
void main(){vec3 c;float h,r;S(vUv,c,h,r);
 if(mode==0)gl_FragColor=vec4(c,1.);
 else if(mode==2)gl_FragColor=vec4(r,r,r,1.);
 else{vec3 c1,c2;float hx,hy,r1;S(vUv+vec2(texel,0.),c1,hx,r1);S(vUv+vec2(0.,texel),c2,hy,r1);
  vec3 n=normalize(vec3((h-hx)*nstr,(h-hy)*nstr,1.));gl_FragColor=vec4(n*.5+.5,1.);}
}`;
const DEF = { kind: 0, cA: '#000', cB: '#000', cC: '#000', dims: [1, 1], angle: 0, mirror: 0, fiddle: 0, pore: 0, seed: 0, freq: 1, nstr: 1, rbase: .5, gscale: 1 };
const KEYS = ['ior', 'specularIntensity', 'metalness', 'roughness', 'clearcoat', 'clearcoatRoughness', 'sheen', 'sheenRoughness', 'iridescence', 'iridescenceIOR', 'envMapIntensity', 'opacity'];
// kısa tarifler
export const wood = (cA, cB, cC, o = {}) => ({ kind: 0, cA, cB, cC, dims: [4, 4], freq: 1.8, fiddle: .1, pore: .5, rbase: .35, nstr: 3, seed: 7.3, ...o });
export const hide = (c, o = {}) => ({ kind: 1, cA: c, dims: [4, 4], gscale: 34, rbase: .62, nstr: 1.6, seed: 1, ...o });
export const LAC = (c, r = .18) => ({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: .03 });
export const MET = (c, r) => ({ color: c, metalness: 1, roughness: r });
export const LEA = (c, o = {}) => ({ tex: hide(c, o), sheen: .4, sheenRoughness: .6, sheenColor: '#fff1dc', ns: .7 });
export const QUI = (c, st, dims, o = {}) => ({ tex: { kind: 5, cA: c, cB: st, dims, gscale: 9, rbase: .6, nstr: 2.2, seed: 2, ...o }, buyuk: 1, sheen: .35, sheenRoughness: .55, sheenColor: '#fff1dc' });
export const FIELD = t => ({ dims: [2.64, 3.84], angle: 55 * PI / 180, mirror: 1, seed: 3.1, ...t });

// TEX: büyük dokunun kenarı; öteki dokular yarısı. Pişirilen hedefler `cop`ta toplanır, ortam değişince bırakılır.
export function pisirici(renderer, TEX) {
  const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy()); let cop = [];
  const bakeMat = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG,
    uniforms: { kind: { value: 0 }, mode: { value: 0 }, cA: { value: new THREE.Color() }, cB: { value: new THREE.Color() }, cC: { value: new THREE.Color() }, dims: { value: new THREE.Vector2(1, 1) },
      angle: { value: 0 }, mirror: { value: 0 }, fiddle: { value: 0 }, pore: { value: 0 }, seed: { value: 0 }, freq: { value: 1 }, texel: { value: .001 }, nstr: { value: 1 }, rbase: { value: .5 }, gscale: { value: 1 } } });
  const sahne = new THREE.Scene(), kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sahne.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bakeMat));
  function bake(p0, size, mode) {
    const p = { ...DEF, ...p0 }, u = bakeMat.uniforms;
    const rt = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: ANISO, depthBuffer: false });
    for (const k in p) { if (!u[k]) continue; if (u[k].value.isColor) u[k].value.set(p[k]); else if (u[k].value.isVector2) u[k].value.set(p[k][0], p[k][1]); else u[k].value = p[k]; }
    u.mode.value = mode; u.texel.value = 1 / size;
    renderer.setRenderTarget(rt); renderer.render(sahne, kam); renderer.setRenderTarget(null);
    cop.push(rt); const t = rt.texture; if (mode === 0) t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const maps = (p, size, puruz = true) => ({ map: bake(p, size, 0), normalMap: bake(p, size, 1), roughnessMap: puruz ? bake(p, size, 2) : null });
  function mat(s) {
    const o = {};
    if (s.tex) { const m = maps(s.tex, s.buyuk ? TEX : TEX / 2, !s.noRough); o.map = m.map; o.normalMap = m.normalMap; if (m.roughnessMap) { o.roughnessMap = m.roughnessMap; o.roughness = 1; } }
    if (s.color) o.color = new THREE.Color(s.color); for (const k of KEYS) if (s[k] != null) o[k] = s[k];
    if (s.sheenColor) o.sheenColor = new THREE.Color(s.sheenColor); if (s.ns) o.normalScale = new THREE.Vector2(s.ns, s.ns);
    if (s.emissive) { o.emissive = new THREE.Color(s.emissive); o.emissiveIntensity = s.ei || 1; }
    return new THREE.MeshPhysicalMaterial(o);
  }
  // Ortam ışığı: odanın parlak yüzeylerinden kaba bir küp; masanın üstünden bakılır.
  function envFrom(room, panels) {
    const s = new THREE.Scene(), g = new THREE.Group(); g.position.set(0, -6.9, 3.3); s.add(g);
    const r = new THREE.Mesh(new THREE.BoxGeometry(26, 16, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(...room), side: THREE.BackSide })); r.position.y = 7; g.add(r);
    for (const [w, h, x, y, z, rx, ry, c] of panels) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); }
    const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, .02); pm.dispose(); s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); cop.push(rt); return rt.texture;
  }
  return { bake, maps, mat, envFrom, birak() { cop.forEach(r => r.dispose()); cop = []; } };
}
export const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: false });
export const at = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const plane = (w, h, m, x, y, z, rx = 0, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; return o; };
export const cyl = (rt, rbm, h, m, seg = 28, open = false) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rbm, h, seg, 1, open), m); o.castShadow = o.receiveShadow = true; return o; };
export function canvasTex(w, h, draw, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = THREE.RepeatWrapping; return t; }
export const blob = (g, x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export function sil(obj) { obj.traverse(o => { if (o.geometry) o.geometry.dispose(); (o.material ? [].concat(o.material) : []).forEach(m => { for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k] && m[k].isCanvasTexture) m[k].dispose(); m.dispose(); }); }); }
