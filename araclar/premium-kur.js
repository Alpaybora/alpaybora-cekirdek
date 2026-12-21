// kur.js planından yalnız tanıtımla ilgili dosyaları ve satışta olan kardeş oyunların modellerini kur.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {network,address}=require('./oynanabilir');
const digest=content=>crypto.createHash('sha256').update(content).digest('hex');
const read=f=>fs.existsSync(f)?fs.readFileSync(f):null;
function install(root,P,bank,check){
  const id=P.A.oyun,kit=P.A.yollar.kit;
  const index=path.join(root,path.dirname(kit),'index.html');
  const original=fs.readFileSync(index,'utf8');
  const tag=/<script\b[^>]*\bsrc=["'][^"']*\/alpaybora-network\.js(?:\?[^"']*)?["'][^>]*>/i;
  if(!tag.test(original)||!P.A.moduller.ag)throw Error('Ağ betiği eksik '+id);
  const pending=new Map(),changed=new Set(),hashes={};
  function put(file,bytes){
    const old=read(file),buf=Buffer.from(bytes);
    if(!old||!old.equals(buf)){pending.set(file,buf);changed.add(path.basename(file));}
  }
  const selected=P.is.filter(i=>i.modul==='ag'||i.hedef===kit+'/shell.js'||i.hedef===kit+'/ui.js');
  for(const i of selected){
    if(!['ayni','yeni','guncelle'].includes(i.durum)||i.sil)throw Error('Yerel değişiklik korunuyor '+i.hedef);
    put(i.tam,i.yeni);
    P.K.dosyalar[i.hedef]={modul:i.modul,ozet:i.oy};
  }
  const targets=network.filter(o=>o.id!==id&&(address(o,'ios')||address(o,'android'))).map(o=>o.id);
  for(const target of targets){
    const model=JSON.parse(fs.readFileSync(path.join(bank,target+'.json'),'utf8'));
    if(model.id!==target||!model.board.parts.length||!model.piece.parts.length)throw Error('Model eksik '+target);
    const dest=kit+'/premium-'+target+'.js',file=path.join(root,dest);
    const body='window.AlpayboraModels=Object.assign(window.AlpayboraModels||{},'+JSON.stringify({[target]:model})+');\n';
    const old=read(file);
    hashes[dest]=digest(body);
    if(old&&digest(old)!==hashes[dest]&&digest(old)!==P.K.premium?.dosyalar?.[dest])throw Error('Model yerelde değişmiş '+dest);
    put(file,body);
  }
  let html=original.replace(tag,t=>t.replace(/\sdata-premium=["'][^"']*["']/g,'').replace(/>$/,' data-premium="'+targets.join(',')+'">'));
  if(html!==original||Object.keys(hashes).some(f=>changed.has(path.basename(f)))||changed.has('premium-webgl.js')||changed.has('oynanabilir.js')||changed.has('oynanabilir-katalog.js'))changed.add('alpaybora-network.js');
  html=html.replace(/((alpaybora-network|shell|ui)\.js\?v=)(\d+)/g,(s,base,key,n)=>changed.has(key+'.js')?base+(Number(n)+1):s);
  put(index,html);
  P.K.premium={surum:fs.readFileSync(path.join(__dirname,'../SURUM'),'utf8').trim(),dosyalar:hashes};
  put(P.KY.y,JSON.stringify(P.K,null,1)+'\n');
  console.log(id+' · '+targets.join(', ')+' · '+pending.size+' dosya '+(check?'farklı':'güncellenecek'));
  if(check)return pending.size?1:0;
  for(const [file,bytes] of pending){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes);}
  return 0;
}
module.exports=install;
