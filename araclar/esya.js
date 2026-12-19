'use strict';
const fs=require('fs'),path=require('path');
const library=path.resolve(__dirname,'../varliklar');
const models=require('../varliklar/secim/glb.json');
const catalog={...require('../varliklar/secim/katalog.json'),...models};
function expand(id){
 if(id==='glb.pul.*'||id==='glb.piyon.*')
  return Object.keys(models).filter(key=>key.startsWith(id.slice(0,-1)));
 if(typeof id==='string' && id.startsWith('glb.pul.') && Object.hasOwn(models,id+'.a'))
  return [id+'.a',id+'.b'];
 // glb.tahta.<oyun>: oyunun beş 3B tahta stili (aileler/masa/masa3b)
 if(typeof id==='string' && /^glb\.tahta\.[a-z0-9_-]+$/.test(id)){
  const all=Object.keys(models).filter(key=>key.startsWith(id+'.'));
  if(all.length)return all;
 }
 return [id];
}
function validateGLB(data,url,packed=false){
 if(data.length<20||data.toString('ascii',0,4)!=='glTF'||data.readUInt32LE(4)!==2||
    data.readUInt32LE(8)!==data.length||data.toString('ascii',16,20)!=='JSON')throw Error('Geçersiz GLB: '+url);
 const end=20+data.readUInt32LE(12);
 if(packed && (end+8>data.length||data.toString('ascii',end+4,end+8)!=='BIN\0'||end+8+data.readUInt32LE(end)!==data.length))
  throw Error('Geçersiz GLB: '+url);
 const doc=JSON.parse(data.toString('utf8',20,end));
 if(doc.asset?.version!=='2.0'||!doc.meshes?.length||[...doc.buffers||[],...doc.images||[]].some(a=>a.uri&&!a.uri.startsWith('data:')))
  throw Error('Bağımsız GLB gerekli: '+url);
}
module.exports=function(root,A,K,jobs,hash){
 const old=Object.entries(K.dosyalar).filter(([,v])=>v.modul==='esya');
 if(!Object.hasOwn(A,'esyalar')&&!old.length)return;
 const selected=A.esyalar??[];
 if(!Array.isArray(selected)||new Set(selected).size!==selected.length)throw Error('Eşya seçimleri tekil olmalı');
 const game=path.posix.normalize(A.yollar.oyun);
 if(!/^[a-zA-Z0-9_-]+(\/[a-zA-Z0-9_-]+)*$/.test(game))throw Error('Oyun yolu geçersiz');
 const dir=game+'/esya/', items=[];
 function file(rel){
  let f=root;
  for(const part of rel.split('/')){
   if(!/^[\w.-]+$/.test(part)||part==='..')throw Error('Geçersiz eşya yolu');
   f=path.join(f,part);
   if(fs.lstatSync(f,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Eşya yolunda simgesel bağ');
  }
  return f
 }
 function add(hedef,yeni){
  if(jobs.some(j=>j.hedef===hedef))throw Error('Çakışan eşya: '+hedef);
  const tam=file(hedef),oy=yeni&&hash(yeni),kilit=K.dosyalar[hedef]?.ozet;
  const simdi=fs.existsSync(tam)?hash(fs.readFileSync(tam)):null;
  if(!yeni&&!simdi)return;
  if(simdi&&simdi!==oy&&simdi!==kilit)throw Error('Yerel eşya değişmiş: '+hedef);
  jobs.push({modul:'esya',hedef,tam,yeni,oy,sil:!yeni,durum:!yeni?'kaldir':oy===simdi?'ayni':simdi?'guncelle':'yeni'})
 }
 for(const id of new Set(selected.flatMap(expand))){
  if(typeof id!=='string'||!Object.hasOwn(catalog,id))throw Error('Bilinmeyen eşya: '+id);
  const [tr,en,src]=catalog[id];
  let url;
  if(src.startsWith('@')){
   const [mod,...parts]=src.slice(1).split('/');
   url=parts.join('/');
   if(!jobs.some(j=>j.modul===mod&&j.hedef===game+'/'+url&&j.durum!=='bekliyor'))throw Error(id+' için '+mod+' gerekli');
  }else{
   url='esya/'+id+path.extname(src);
   const bytes=fs.readFileSync(path.join(library,src));
   if(url.endsWith('.glb'))validateGLB(bytes,url,true);
   add(game+'/'+url,bytes)
  }
  items.push({id,tr,en,url})
 }
 const local=file(game+'/ozel/esya.json');
 if(Object.hasOwn(A,'esyalar')&&fs.existsSync(local)){
  for(const {id,tr,en,url} of JSON.parse(fs.readFileSync(local,'utf8'))){
   if(!/^[a-z0-9_-]+$/.test(id)||!tr||!en||!/^ozel\/[\w-]+\.(svg|webp|png|glb)$/.test(url)||!fs.statSync(file(game+'/'+url)).isFile())throw Error('Geçersiz özel eşya');
   if(url.endsWith('.glb'))validateGLB(fs.readFileSync(file(game+'/'+url)),url);
   const key=A.oyun+'.'+id;
   if(items.some(i=>i.id===key))throw Error('Tekrarlanan kimlik: '+key);
   items.push({id:key,tr,en,url})
  }
 }
 if(Object.hasOwn(A,'esyalar'))add(dir+'katalog.json',Buffer.from(JSON.stringify(items,null,2)+'\n'));
 // Seçimden çıkan yalnızca kilitli, değişmemiş ortak kopyalar kaldırılır.
 for(const [key] of old){
  if(!key.startsWith(dir)||!/^([a-z0-9_-]+\.)+[a-z]+$/.test(key.slice(dir.length)))throw Error('Eski eşya yolu incelenmeli');
  if(!jobs.some(j=>j.hedef===key))add(key,null)
 }
};
