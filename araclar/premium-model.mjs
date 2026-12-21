// Oyun ve çekirdek GLB'lerini yerel, bağımsız WebGL paketlerine dönüştürür.
import fs from 'node:fs';
import path from 'node:path';
import cp from 'node:child_process';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const require=createRequire(import.meta.url);
const {registry,network,catalog}=require('./oynanabilir.js');
const [extra,out]=process.argv.slice(2);
if(!extra||!out)throw Error('node araclar/premium-model.mjs <özel-grafik-dizini> <çıktı>');
fs.mkdirSync(out,{recursive:true});
globalThis.self=globalThis;
globalThis.Image=class{set src(v){setTimeout(()=>{this.width=this.height=1;this.onload?.();},0);}};
globalThis.createImageBitmap=async blob=>({raw:Buffer.from(await blob.arrayBuffer()),width:1,height:1,close(){}});
const base='../cekirdek/glb3d/dosyalar/vendor/';
const THREE=await import(base+'three.module.min.js');
const {GLTFLoader}=await import(base+'addons/GLTFLoader.js');
const {MeshoptDecoder}=await import(base+'addons/meshopt_decoder.module.js');
const gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const webp=(raw,n)=>cp.execFileSync('magick',['-','-thumbnail',n+'x'+n+'>','-quality','89','-strip','webp:-'],{input:raw,maxBuffer:10000000}).toString('base64');
const rel=f=>f.startsWith(root+path.sep)?path.relative(root,f):path.basename(f);
const glb=path.join(root,'varliklar/secim/glb');
const classic=path.join(root,'varliklar/tavla');
const plans=require('./premium-sahneler.json');
const rounded=x=>+x.toFixed(6);
function texturedBoard(raw){
  const group=new THREE.Group();
  const edge=new THREE.MeshStandardMaterial({color:0xc99753,metalness:.62});
  const body=new THREE.MeshStandardMaterial({color:0x351a12});
  const tex=new THREE.Texture({raw});
  const surface=new THREE.MeshStandardMaterial({map:tex});
  const slab=new THREE.Mesh(new THREE.BoxGeometry(2,.11,1.481),[body,body,surface,body,body,body]);group.add(slab);
  const ring=new THREE.Mesh(new THREE.BoxGeometry(2.011,.022,1.49),edge);ring.position.y=.027;group.add(ring);
  return group;
}
function table(plan,color){
  const g=new THREE.Group(),radial=plan.layout==='ring',hex=plan.layout==='hex';
  const brass=new THREE.MeshStandardMaterial({color:0xe8b766,metalness:.82,roughness:.23});
  const enamel=new THREE.MeshStandardMaterial({color:new THREE.Color(color).lerp(new THREE.Color(0x305158),.4),roughness:.55});
  const trim=new THREE.MeshStandardMaterial({color:0x512b20,metalness:.27});
  function add(geo,mat,y){const obj=new THREE.Mesh(geo,mat);obj.position.y=y;g.add(obj);return obj;}
  function slab(w,y,h,mat){
    if(radial||hex)return add(new THREE.CylinderGeometry(w,w,h,hex?6:64),mat,y);
    const shape=new THREE.Shape(),z=.702*w,r=.09;
    shape.moveTo(-w+r,-z);shape.lineTo(w-r,-z);shape.quadraticCurveTo(w,-z,w,-z+r);shape.lineTo(w,z-r);
    shape.quadraticCurveTo(w,z,w-r,z);shape.lineTo(-w+r,z);shape.quadraticCurveTo(-w,z,-w,z-r);
    shape.lineTo(-w,-z+r);shape.quadraticCurveTo(-w,-z,-w+r,-z);
    const obj=add(new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:true,bevelSize:.009,bevelThickness:.006,bevelSegments:3}),mat,y-h/2);
    obj.rotateX(-Math.PI/2);return obj;
  }
  slab(1,0,.118,trim);slab(1.002,.028,.016,brass);slab(.973,.069,.016,brass);slab(.946,.085,.018,enamel);
  if(radial){
    for(const z of [.805,.73,.34]){
      const ring=add(new THREE.TorusGeometry(z,.008,6,64),brass,.098);ring.rotateX(-Math.PI/2);
    }
  }else if(!hex){
    for(const a of [-1,1])for(const b of [-1,1]){
      const gem=add(new THREE.OctahedronGeometry(.035),brass,.103);gem.position.x=a*.88;gem.position.z=b*.596;
    }
  }
  return g;
}
async function model(file,role,generated){
  const raw=generated?Buffer.from(file):fs.readFileSync(file),source=generated?file:rel(file);
  const scene=generated?generated:file.endsWith('.webp')?texturedBoard(raw):(await gltf.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')).scene;
  scene.updateMatrixWorld(true);
  const bounds=()=>new THREE.Box3().setFromObject(scene,true);
  const dims=b=>b.getSize(new THREE.Vector3()).toArray();
  const initial=dims(bounds());
  if(initial[2]<initial[1]&&initial[2]<initial[0])scene.rotateX(-Math.PI/2);
  if(role==='board'&&dims(bounds())[2]>dims(bounds())[0]*1.15&&source!=='izkapan.glb')scene.rotateY(Math.PI/2);
  scene.updateMatrixWorld(true);
  const box=bounds(),size=dims(box),center=box.getCenter(new THREE.Vector3());
  const unit=Math.max(size[0],size[2])/2;
  const textures=[],parts=[],keys=new Map();
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    if(!g.attributes.normal)g.computeVertexNormals();
    const {position:p,normal:n,uv}=g.attributes;
    const groups=Array.isArray(mesh.material)?g.groups:[{start:0,count:g.index?g.index.count:p.count}];
    for(const group of groups){
      const m=Array.isArray(mesh.material)?mesh.material[group.materialIndex]:mesh.material;
      let img=m.map?.image?.raw,tex=-1;
      if(img){
        const key=sha(img);
        if(!keys.has(key)){
          keys.set(key,textures.length);textures.push(webp(img,role==='piece'?128:role==='board'?832:384));
        }
        tex=keys.get(key);
      }
      let ix=[];
      const buf=[],used=new Map(),bins=new Map();
      for(let j=group.start;j<group.start+group.count;j++){
        const i=g.index?g.index.getX(j):j;
        if(!used.has(i)){

          const vals=[(p.getX(i)-center.x)/unit,(p.getY(i)-center.y)/unit,(p.getZ(i)-center.z)/unit,n.getX(i),n.getY(i),n.getZ(i),(uv?.getX(i)||0)/8,(uv?.getY(i)||0)/8];
          // Küçük ekranda pulun siluetini ve UV dikişlerini koruyarak yoğun ağları seyrelt.
          if(role==='piece'){
            const bin=vals.map((v,k)=>Math.round(v*[8,13,8,1.4,1.4,1.4,48,48][k])).join('/');
            if(bins.has(bin)){ used.set(i,bins.get(bin));ix.push(used.get(i));continue; }
            bins.set(bin,buf.length/8);
          }
          used.set(i,buf.length/8);
          for(const v of vals){
            if(!Number.isFinite(v))throw Error(source+' geometri');
            buf.push(Math.round(32767*Math.max(-1,Math.min(1,v))));
          }
        }
        ix.push(used.get(i));
      }
      if(role==='piece'){
        const keep=[];
        for(let j=0;j<ix.length;j+=3)if(ix[j]!==ix[j+1]&&ix[j]!==ix[j+2]&&ix[j+1]!==ix[j+2])keep.push(ix[j],ix[j+1],ix[j+2]);
        ix=keep;
      }
      if(!ix.length)continue;
      if(used.size>65535||ix.length%3)throw Error('İndis '+source);
      parts.push({v:Buffer.from(Int16Array.from(buf).buffer).toString('base64'),i:Buffer.from(Uint16Array.from(ix).buffer).toString('base64'),
        c:m.color.toArray().map(rounded),t:tex,m:rounded(m.metalness??0),r:rounded(m.roughness??.5)});
    }
  });
  if(!parts.length)throw Error('Boş model '+file);
  return {size:size.map(x=>rounded(x/unit)),parts,textures,source,sha256:sha(generated?Buffer.from(JSON.stringify(parts)):raw)};
}
const audit=[];
for(const game of registry){
  const id=game.id,plan=plans[id],{piece,board,prop}=plan;
  const source=board?.startsWith('!')?path.join(extra,board.slice(1)):board?path.join(root,board):null;
  const item={id,layout:plan.layout,finish:plan.finish,ink:network.find(o=>o.id===id).renk};
  item.board=source?await model(source,'board'):await model('studio/'+id,'board',table(plan,item.ink));
  item.piece=await model(path.join(glb,piece+'.glb'),'piece');
  if(prop)item.prop=await model(path.join(extra,prop),'prop');
  for(const key of ['spacing','pockets'])if(plan[key])item[key]=plan[key];
  if(plan.inlay)item.board.parts[0].pattern=2;
  if(plan.pattern)item.board.parts[3].pattern=plan.pattern+2;
  const files=[item.board,item.prop,item.piece].filter(Boolean).map(m=>({path:m.source,sha256:m.sha256,triangles:m.parts.reduce((n,p)=>n+Buffer.from(p.i,'base64').length/6,0)}));
  const data=JSON.stringify(item);if(data.length>3900000)throw Error('Model boyutu: '+id);
  fs.writeFileSync(path.join(out,id+'.json'),data);
  audit.push({id,layout:plan.layout,type:plan.type,bytes:data.length,files});
  console.log(id,data.length,files.map(m=>m.triangles).join('/'),item.board?.size||item.prop?.size||item.piece.size);
}
fs.writeFileSync(path.join(out,'kaynak.json'),JSON.stringify(audit,null,2));
