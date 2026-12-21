#!/usr/bin/env node
'use strict';
// Her üretim yeni bir dizine gider. Ağ bilgileri ve diğer oyunların kodu reklama girmez.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),cp=require('node:child_process');
const base=path.join(__dirname,'../cekirdek/ag/dosyalar');
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
const engine=read('oynanabilir.js');
const {check}=require(path.join(base,'oynanabilir.js'));
const catalog=require(path.join(base,'oynanabilir-katalog.js'));
const registry=require('../oyunlar.json').oyunlar;
const sandbox={window:{}};
vm.runInNewContext(read('alpaybora-network.js'),sandbox,{timeout:1000});
const network=sandbox.window.AlpayboraNetwork.OYUNLAR;
// Amblemler yalnız üretilen dosyalara gömülür. Oyuna başka oyunların büyük PNG'leri taşınmaz.
let assets=null,graphics='';
const badges=new Map();
const art=require('../varliklar/tavla/katalog.json').logolar;
function brand(o){
  if(badges.has(o.id))return badges.get(o.id);
  const b={color:o.renk,icon:o.ikon};
  if(assets){
    b.model3d=JSON.parse(fs.readFileSync(path.join(assets,o.id+'.json'),'utf8'));
    if(b.model3d.id!==o.id||!b.model3d.board.parts.length||!b.model3d.piece.parts.length)throw Error('Model eksik '+o.id);
  }
  if(art[o.id]){
    const file=path.resolve(__dirname,'../varliklar/tavla',art[o.id].png);
    if(!fs.existsSync(file))throw Error('Eksik amblem: '+o.id);
    try{
      const buf=cp.execFileSync('magick',[file,'-thumbnail','180x180','-strip','-quality','90','webp:-'],{timeout:15000});
      if(buf.toString('ascii',8,12)!=='WEBP')throw Error('WebP');
      b.logo='data:image/webp;base64,'+buf.toString('base64');
    }catch(_){
      console.warn(o.id+' · ImageMagick WebP kullanılamadı. Oyun simgesi seçildi.');
    }
  }
  badges.set(o.id,b);
  return b;
}
function validate(items=catalog) {
  const ids=new Set();
  for(const row of items){
    check(row);
    if(ids.has(row.id)||!registry.some(x=>x.id===row.id)||!network.some(x=>x.id===row.id))throw Error('Kayıt uyuşmuyor: '+row.id);
    ids.add(row.id);
  }
}
function address(o,os){
  if(!o || o.gizli || !o.yayin || !o.yayin[os])return null;
  if(os==='ios' && /^\d+$/.test(o.ios))return 'https://apps.apple.com/app/id'+o.ios;
  if(os==='android' && /^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)+$/.test(o.paket))return 'https://play.google.com/store/apps/details?id='+o.paket;
  return null;
}
function bootstrap(c,connect){
  const w=window;
  let player,visible=false;
  function draw(){
    const ok=visible&&!document.hidden;
    if(!player&&ok)player=w.AlpayboraPlayable.mount(document.getElementById('ad'),c.data,{
      name:c.name,brand:c.brand,lang:c.lang,variant:c.variant,exit:api.exit?()=>{
        if(visible&&!document.hidden)api.exit();
      }:null
    });
    if(player)player.pause(!ok);
  }
  const api=connect(w,c);
  document.addEventListener('visibilitychange',draw);
  api.start(show=>{visible=!!show;draw();});
}
const adapters={
  preview:()=>({start:show=>show(true)}),
  google:w=>({start:show=>show(true),exit:()=>{if(w.ExitApi)w.ExitApi.exit();}}),
  unity:(w,c)=>{
    const api=w.mraid;
    return {
      start(show){
        if(!api)return;
        function ready(){
          api.addEventListener('viewableChange',show);
          show(api.isViewable());
        }
        if(api.getState()==='loading')api.addEventListener('ready',ready);else ready();
      },
      exit(){if(api&&api.isViewable()&&c.url)w.mraid.open(c.url);}
    };
  }
};
// Taslak kampanyaya yüklenmez. Mağaza adresi içermez, yalnız ağın ExitApi arayüzünü kullanır.
function ad(row,lang,variant,kind,os) {
  const draft=kind==='google-draft';
  if(draft)kind='google';
  check(row);
  if(!['tr','en'].includes(lang)||!['A','B'].includes(variant)||!['google','unity','preview'].includes(kind))throw Error('Geçersiz seçenek');
  const o=network.find(x=>x.id===row.id);
  if(!o)throw Error('Oyun kayıtsız');
  const url=address(o,os);
  if(draft&&(os||address(o,'ios')||address(o,'android')))throw Error('Taslak yalnız hedefsiz oyun içindir');
  if(!draft&&kind!=='preview'&&!url)throw Error('Yayın adresi yok: '+row.id+' '+os);
  const conf={name:o.ad,brand:brand(o),lang,variant,network:kind,url:kind==='unity'?url:null,data:row};
  const input=JSON.stringify(conf).replace(/</g,'\\u003c');
  const code=engine+'\n;('+bootstrap.toString()+')';
  // Yalnız kendi kaynaklarımız, harici JavaScript veya uzaktan HTML alınmaz.
  const compact=code.split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('//')&&!s.startsWith('/*')).join(' ');
  // Sabit yerel değişkenler. Metinleri, nesne anahtarlarını ve reklam verisini değiştirme.
  const short=['machine','touched','resize','render','layer','root','parent','host','bootstrap','strings','visible','stage','number','symbol','texts','sizes','panel','board','moves','steps','head','player','focus','draw','mark','action'];
  const keys=new Map(short.map((word,i)=>[word,'_'+i.toString(36)]));
  const packed=graphics+compact.replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`|[a-zA-Z_$][\w$]*/g,(v,pos,src)=>
    src[pos-1]!=='.'&&keys.has(v)?keys.get(v):v)+'('+input+','+adapters[kind].toString().replace(/\n\s*/g,' ')+');';
  new vm.Script(packed);
  const script=kind==='google'?'<script src="https://tpc.googlesyndication.com/pagead/gadgets/html5/api/exitapi.js"></script>':'';
  const html='<!DOCTYPE html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="ad.orientation" content="portrait,landscape"><title>Alpaybora</title>'+script+'<style>html,body,#ad{background:#062522;width:100%;height:100%;margin:0;overflow:hidden}</style></head><body><div id="ad"></div><script>'+packed+'</script></body></html>';
  if(Buffer.byteLength(html)>=5000000)throw Error('Boyut sınırı');
  return html;
}
function gallery(items){
  const rows=items.map(data=>{
    const game=network.find(o=>o.id===data.id);
    return {data,name:game.ad,brand:brand(game)};
  });
  rows.sort((a,b)=>a.name.localeCompare(b.name,'tr'));
  const template=fs.readFileSync(path.join(__dirname,'oynanabilir-galeri.html.in'),'utf8');
  return template.replace('/*ENGINE*/',()=>graphics+engine).replace('/*ITEMS*/',()=>JSON.stringify(rows).replace(/</g,'\\u003c'));
}
function build(out,items=catalog,options={}) {
  validate(items);
  const manifest=[];
  fs.mkdirSync(out,{recursive:true});
  if(fs.readdirSync(out).length)throw Error('Boş bir çıktı dizini verin');
  const put=(rel,body)=>{
    const dest=path.join(out,rel);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,body,{flag:'wx'});
  };
  put('index.html',gallery(items));
  const zip=[];
  for(const row of items)for(const lang of ['tr','en'])for(const variant of ['A','B']){
    const o=network.find(x=>x.id===row.id);
    const key=[row.id,lang,variant].join('_');
    const preview='preview/'+key+'.html';
    put(preview,ad(row,lang,variant,'preview'));
    const entry={id:row.id,name:o.ad,lang,variant,preview,stores:[]};
    for(const os of ['ios','android']){
      if(!address(o,os))continue;
      const file=key+'_'+os;
      const unity='unity/'+file+'/index.html',google='google/'+file+'.zip';
      put(unity,ad(row,lang,variant,'unity',os));
      zip.push([google,ad(row,lang,variant,'google',os)]);
      entry.stores.push({os,url:address(o,os),unity,google});
    }
    if(options.drafts && !entry.stores.length){
      entry.draft='google-draft/'+key+'.zip';
      zip.push([entry.draft,ad(row,lang,variant,'google-draft')]);
    }
    manifest.push(entry);
  }
  if(zip.length){
    const py='import sys,json,zipfile,pathlib\nfor f,html in json.load(sys.stdin):\n p=pathlib.Path(f);p.parent.mkdir(exist_ok=True,parents=True)\n with zipfile.ZipFile(p,"x") as z:z.writestr(zipfile.ZipInfo("index.html"),html.encode("utf-8"),zipfile.ZIP_DEFLATED)\n with zipfile.ZipFile(p) as z:assert z.namelist()==["index.html"] and z.testzip()==None and z.read("index.html")==html.encode("utf-8") and p.stat().st_size<=5000000';
    cp.execFileSync(process.env.PYTHON||'python3',['-c',py],{cwd:out,input:JSON.stringify(zip),env:{...process.env,PYTHONUTF8:'1'}});
  }
  put('manifest.json',JSON.stringify(manifest,null,2)+'\n');
  return manifest;
}
if(require.main===module) {
  const args=process.argv.slice(2),option=args.indexOf('--premium');
  if(option!==-1){
    if(!args[option+1])throw Error('Model dizini gerekli');
    assets=path.resolve(args[option+1]);args.splice(option,2);
    graphics=read('premium-webgl.js').split('\n').map(s=>s.trim()).join(' ')+';';
  }
  const [out,id]=args.filter(x=>x!=='--taslak');
  if(!out||out==='--liste'){
    console.table(registry.map(g=>({id:g.id,aile:g.aile,senaryo:catalog.some(c=>c.id===g.id)?'TR/EN · A/B':'—'})));
  }else{
    const items=catalog.filter(c=>!id||c.id===id);
    if(!items.length)throw Error('Bu oyun için senaryo yok');
    const m=build(path.resolve(out),items,{drafts:args.includes('--taslak')});
    console.log(m.length+' önizleme, '+m.reduce((n,e)=>n+e.stores.length,0)+' Google ve aynı sayıda Unity paketi, '+m.filter(e=>e.draft).length+' Google taslağı');
  }
}
module.exports={ad,build,address,catalog,network,validate,registry};
