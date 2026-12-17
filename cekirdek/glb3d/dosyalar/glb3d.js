// İsteğe bağlı çevrimdışı yükleyici. Bir sahne için tek katalog açılır.
import {Box3, Group, Vector3} from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/addons/meshopt_decoder.module.js';

function dikey(model,pul){
 const size=new Box3().setFromObject(model).getSize(new Vector3());
 const axis=pul ? Math.min(size.x,size.y,size.z) : Math.max(size.x,size.y,size.z);
 if(axis!==size.y){
  if(axis===size.z)model.rotation.x=-Math.PI/2;
  else model.rotation.z=Math.PI/2;
 }
 const box=new Box3().setFromObject(model),center=box.getCenter(new Vector3());
 const span=box.getSize(size);
 const unit=pul ? Math.max(span.x,span.z) : span.y;
 if(!Number.isFinite(unit)||unit<=0)throw Error('Geçersiz model boyutu');
 model.position.set(-center.x,-box.min.y,-center.z);
 model.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});
 const base=new Group();
 base.add(model);
 base.scale.setScalar(1/unit);
 return base;
}

export async function katalogAc(oyunYolu=new URL('../game/',import.meta.url)){
 const root=new URL(oyunYolu,document.baseURI);
 const response=await fetch(new URL('esya/katalog.json',root));
 if(!response.ok)throw Error('Katalog açılamadı '+response.status);
 const liste=(await response.json()).filter(i=>/^glb\.(pul|piyon)\./.test(i.id));
 const kayit=new Map(liste.map(i=>[i.id,i]));
 const cache=new Map(), loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 let closed=false;
 async function yukle(id,boyut=1){
  if(closed)throw Error('Katalog kapalı');
  const item=kayit.get(id);
  if(!item)throw Error('Kurulu olmayan model '+id);
  if(!Number.isFinite(boyut)||boyut<=0)throw Error('Geçersiz boyut');
  if(!cache.has(id)){
   const task=loader.loadAsync(new URL(item.url,root).href)
    .then(g=>dikey(g.scene,id.startsWith('glb.pul.')))
    .catch(e=>{cache.delete(id);throw e});
   cache.set(id,task);
  }
  const base=await cache.get(id);
  if(closed)throw Error('Katalog kapalı');
  const piece=base.clone();
  piece.name=id;
  piece.scale.multiplyScalar(boyut);
  return piece;
 }
 async function kapat(){
  closed=true;
  const resources=new Set();
  const tasks=[...cache.values()];
  cache.clear();
  for(const {value} of await Promise.allSettled(tasks))value?.traverse(m=>{
   if(!m.isMesh)return;
   resources.add(m.geometry);
   for(const mat of [m.material].flat()){
    resources.add(mat);
    for(const tex of Object.values(mat))if(tex?.isTexture)resources.add(tex);
   }
  });
  for(const resource of resources)resource.dispose();
 }
 return {liste,yukle,kapat};
}
