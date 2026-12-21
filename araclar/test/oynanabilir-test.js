'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const path=require('node:path'),cp=require('node:child_process'),os=require('node:os');
const {build,catalog,network,registry,ad,validate,address}=require('../oynanabilir');
const dir=path.join(__dirname,'../../cekirdek/ag/dosyalar');
const source=f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8');
const {check,session}=require(path.join(dir,'oynanabilir'));
const code=['oynanabilir','oynanabilir-katalog','alpaybora-network'].map(source);
const ctx={sonuc:true};
function events(obj){
  const all={};
  obj.addEventListener=(k,f)=>(all[k]||(all[k]=new Set())).add(f);
  obj.removeEventListener=(k,f)=>all[k].delete(f);
  obj.fire=(k,e)=>{for(const f of all[k]||[])f(e);};
  return obj;
}
class Element{
  constructor(tag){this.tag=tag;this.nodes=[];this.style={};this.dataset={};this.isConnected=true;}
  set textContent(t){this.text=String(t);this.nodes=[];}
  get lastChild(){return this.nodes.at(-1);}
  appendChild(n){this.nodes.push(n);n.parent=this;}
  attachShadow(){assert(!this.shadowRoot);return this.shadowRoot=new Element('shadow');}
  remove(){this.isConnected=false;this.parent.nodes=this.parent.nodes.filter(n=>n!==this);}
  closest(){return this;}
  focus(){this.focused=true;}
  setAttribute(k,v){this[k]=v;}
  all(){return [this,...this.nodes.flatMap(n=>n.all())];}
  querySelectorAll(){return this.all().filter(n=>n.tag==='button'&&!n.disabled);}
  find(cls){return this.all().filter(n=>n.className===cls);}
  press(trusted=true){this.onclick({currentTarget:this,isTrusted:trusted});}
}
function device(platform='ios',lang='tr'){
  const log=[],urls=[],mem={},ad=new Element('div');
  const document=events({head:new Element('head'),body:new Element('body'),documentElement:{lang},
    createElement:t=>new Element(t),getElementById:()=>ad,currentScript:{src:'capacitor://localhost/kit/alpaybora-network.js?v=3',dataset:{oyun:'alpgammon'}}});
  const w=events({document,URL,innerWidth:390,innerHeight:844,location:new URL('capacitor://localhost/'),
    localStorage:{getItem:k=>mem[k],setItem:(k,v)=>{mem[k]=v;}},setTimeout(){},clearTimeout(){},
    GAMECFG:{},Capacitor:{isNativePlatform:()=>platform!=='web',getPlatform:()=>platform,
      Plugins:{Browser:{open:({url})=>urls.push(url)}}}});
  w.window=w;
  const env=vm.createContext(w);
  const run=s=>vm.runInContext(s,env);
  function init(id='alpgammon',consent=false,eligible=true,preload=true){
    if(preload){run(code[0]);run(code[1]);}
    run(code[2]);
    return w.AlpayboraNetwork.init({oyun:id,olc:(k,v)=>log.push([k,v]),
      oynanabilir:{uygun:()=>eligible,olcum:()=>consent}});
  }
  return {w,document,mem,urls,log,ad,run,init};
}
function offer(a,c=ctx){a.maSonrasi(c);assert.equal(a.deneHtml(),'');a.maSonrasi(c);return a.deneHtml();}
function finish(layer,steps){
  for(let i=0;i<steps.length;i++){
    const x=steps[i], wrong=(x.answer+1)%x.choices.length;
    assert.equal(layer.find('move cta').length,0);
    layer.find('move').concat(layer.find('move pair'))[wrong].press();
    assert.equal(layer.find('feedback').length,1);
    layer.find('move')[0].press();
    const cells=layer.find('cell target');
    const checker=layer.find('cell target checker R');
    const pawn=layer.find('cell P').find(e=>e.onpointerdown);
    if(pawn){
      const drag={pointerId:7,button:0,clientX:45,clientY:55};
      pawn.setPointerCapture=()=>{};
      layer.find('board')[0].getBoundingClientRect=()=>({left:0,top:0,width:300,height:200});
      for(const el of cells){
        const left=el.text===x.choices[x.answer]?35:100;
        el.getBoundingClientRect=()=>({left,top:50,right:left+25,bottom:75});
      }
      pawn.onpointerdown(drag);pawn.onpointermove(drag);pawn.onpointercancel(drag);
      assert.equal(layer.find('feedback').length,0);
      pawn.onpointerdown(drag);pawn.onpointermove(drag);pawn.onpointerup(drag);
    }else if(checker.length)checker.find(c=>c['aria-label']===x.choices[x.answer]).press();
    else if(cells.length)cells.find(c=>c.text===x.choices[x.answer]).press();
    else layer.find('move').concat(layer.find('move pair'))[x.answer].press();
    if(i<steps.length-1)layer.find('move')[0].press();
  }
}
function preview(html,row,lang,variant,kind,url){
  const d=device('web',lang),w=d.w,events={},un=kind==='unity';
  let visible=false;
  w.mraid={getState:()=>'loading',isViewable:()=>visible,addEventListener:(k,f)=>events[k]=f,open:v=>d.urls.push(v)};
  w.ExitApi={exit:()=>d.urls.push('google')};
  d.run(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
  if(un){
    assert(!d.ad.shadowRoot); events.ready();assert(!d.ad.shadowRoot);
    visible=true;events.viewableChange(true);
  }
  const layer=d.ad.shadowRoot;
  assert.equal(layer.find('box').length,1);
  w.innerWidth=844;w.innerHeight=390;w.fire('resize');
  assert.equal(layer.find('box land').length,1);
  if(un){visible=false;events.viewableChange(false);}
  else {d.document.hidden=true;d.document.fire('visibilitychange');}
  layer.find('move').concat(layer.find('move pair'))[0].press();assert.equal(layer.find('feedback').length,0);
  if(un){visible=true;events.viewableChange(true);}
  else {d.document.hidden=false;d.document.fire('visibilitychange');}
  assert(layer.all().some(e=>e.text===row[variant][0].text[lang==='tr'?0:1]));
  finish(layer,row[variant]);
  assert.equal(layer.find('success')[0].text,row.end[lang==='tr'?0:1]);
  assert.deepEqual(d.urls,[]);
  const cta=layer.find('move cta')[0];
  if(kind==='preview'){assert(!cta);return;}
  cta.press(false);assert.deepEqual(d.urls,[]);
  cta.press();cta.press();assert.deepEqual(d.urls,[un?url:'google']);
  layer.find('move').concat(layer.find('move pair'))[0].press();assert.equal(layer.find('feedback').length,0);
}
async function test(){
  validate();
  assert.equal(new Set(catalog.map(x=>x.end[0])).size,catalog.length);
  assert.equal(new Set(catalog.map(x=>JSON.stringify(x.A))).size,catalog.length,'Yinelenen görev');
  assert.throws(()=>ad(catalog.find(x=>x.id==='gulbaha'),'tr','A','google-draft'));
  assert.throws(()=>ad(catalog.find(x=>x.id==='hex'),'tr','A','google','android'));
  assert.deepEqual(new Set(registry.map(g=>g.id)),new Set(catalog.map(x=>x.id)));
  assert.throws(()=>validate([catalog[0],catalog[0]]));
  assert.throws(()=>check({...catalog[0],A:[]}));
  assert.throws(()=>check({...catalog[0],B:[{...catalog[0].A[0],answer:-1}]}));
  assert.throws(()=>ad(catalog.find(x=>x.id==='hex'),'tr','A','unity','ios'));
  assert.equal(address({yayin:{ios:true},ios:'wrong'},'ios'),null);
  for(const row of catalog)for(const v of ['A','B']){
    const m=session(row,v,()=>{throw Error('Ölçüm hatası');});
    assert(!m.act('cta'));assert(!m.act('pick',-1));m.act('pause');assert(!m.act('pick',0));
    m.act('resume');assert(m.act('close'));assert(!m.act('again'));assert(!m.act('pick',0));
    for(const x of row[v])if(['grid','hex','triangle','ring'].includes(x.kind))
      for(const value of x.choices)assert.equal(x.cells.filter(c=>c===value).length,1);
  }
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'alpaybora-playable-'));
  try {
    const m=build(path.join(out,'out'),catalog,{drafts:true});
    assert.equal(m.length,4*catalog.length);
    assert.throws(()=>build(path.join(out,'out')));
    const read=f=>fs.readFileSync(path.join(out,'out',f),'utf8');
    const gallery=read('index.html'), test=device('web'), ids={};
    assert(!/https?:|localStorage|fetch\(/.test(gallery));
    test.document.getElementById=id=>ids[id]||(ids[id]=new Element('div'));
    test.run(gallery.match(/<script>([\s\S]*?)<\/script>/)[1]);
    assert.equal(ids.game.nodes.length,catalog.length);
    ids.en.press();ids.B.press();ids.prev.press();ids.reset.press();
    assert.equal(ids.game.selectedIndex,catalog.length-1);
    assert.equal(ids.stage.nodes.length,1);
    assert.equal(test.document.documentElement.lang,'en');
    for(let j=0;j<catalog.length;j++){
      ids.next.press();assert.equal(ids.game.selectedIndex,j);
      const row=catalog.find(x=>x.id===ids.game.nodes[j].value);
      finish(ids.stage.lastChild.shadowRoot,row.B);
    }
    assert.deepEqual(test.urls,[]);
    for(const e of m){
      const row=catalog.find(x=>x.id===e.id);
      const html=read(e.preview);
      assert(!/https?:|localStorage|fetch\(/.test(html));
      preview(html,row,e.lang,e.variant,'preview');
      assert.equal(!!e.draft,e.stores.length===0);
      if(e.draft){
        const draft=ad(row,e.lang,e.variant,'google-draft');
        assert(fs.existsSync(path.join(out,'out',e.draft)));
        assert(!/apps\.apple\.com|play\.google\.com/.test(draft));
        preview(draft,row,e.lang,e.variant,'google');
      }
      for(const t of e.stores){
        const h=read(t.unity);
        assert(!/<script src|localStorage|ExitApi|fetch\(/.test(h));
        preview(h,row,e.lang,e.variant,'unity',t.url);
        const g=ad(row,e.lang,e.variant,'google',t.os);
        assert(!g.includes('mraid'));assert(g.includes('exitapi.js'));assert(!g.includes(t.url));
        preview(g,row,e.lang,e.variant,'google');
      }
    }
    for(const g of registry){
      const p=path.join(out,g.klasor);fs.mkdirSync(p);
      const r={oyun:g.id,aile:g.aile,yollar:{kit:'kit',araclar:'tools'},moduller:{ag:true}};
      fs.writeFileSync(path.join(p,'oyun.json'),JSON.stringify(r));
    }
    for(const flag of ['--komutsuz','--denetle']){
      const result=cp.execFileSync(process.execPath,[path.join(__dirname,'../kur.js'),'--hepsi',out,flag],{encoding:'utf8'});
      assert(result.includes(registry.length+' oyun işlendi'));
    }
    for(const g of registry) assert.equal(fs.readFileSync(path.join(out,g.klasor,'kit/oynanabilir.js'),'utf8'),code[0]);
    const bank=path.join(out,'models');
    fs.mkdirSync(bank);
    for(const game of registry){
      fs.writeFileSync(path.join(bank,game.id+'.json'),JSON.stringify({id:game.id,board:{parts:[{}]},piece:{parts:[{}]}}));
      fs.writeFileSync(path.join(out,game.klasor,'index.html'),'<script src="kit/alpaybora-network.js?v=1" data-oyun="'+game.id+'"></script>');
    }
    const cmd=[path.join(__dirname,'../kur.js'),'--hepsi',out,'--premium',bank];
    cp.execFileSync(process.execPath,cmd);
    cp.execFileSync(process.execPath,cmd.concat('--denetle'));
    for(const game of registry){
      const home=path.join(out,game.klasor);
      assert(fs.readFileSync(path.join(home,'index.html'),'utf8').includes('data-premium='));
      assert(!fs.existsSync(path.join(home,'kit/premium-'+game.id+'.js')));
    }
    console.log('Oynanabilir · '+registry.length+' kurulum örneği, '+m.length+' önizleme, '+m.reduce((a,x)=>a+2*x.stores.length,0)+' ağ çıktısı, '+m.filter(e=>e.draft).length+' taslak');
  }finally{fs.rmSync(out,{recursive:true,force:true});}
  for(const host of registry){
    const d=device(),a=d.init(host.id);
    const html=offer(a);
    assert(html.includes(host.id==='gulbaha'?'Ters Tavla':'Gulbaha'),host.id);
    assert.equal(d.log.length,0);
  }
  for(const [os,id,ok,c,config] of [['web'],['android','tintema'],['ios','gulbaha',false],
    ...['egitim','cevrimici','odullu'].map(k=>['ios',undefined,true,{...ctx,[k]:true}]),
    ['ios',undefined,true,{}],...['NO_AG','NO_ADS','CHILD_DIRECTED','OYNANABILIR'].map(k=>['ios',undefined,true,ctx,{[k]:k!=='OYNANABILIR'}])]){
    const d=device(os),a=d.init(id,false,ok);Object.assign(d.w.GAMECFG,config);
    assert.equal(offer(a,c),'');
    assert(!d.log.some(x=>x[0].startsWith('ag_dene_')));
  }
  const no=device(),old=no.init();old.init('hapis');assert.equal(offer(old),'');
  const and=device('android','en');assert(offer(and.init()).includes('Try Tintema'));
  const installed=device();
  installed.w.Capacitor.Plugins.AppLauncher={canOpenUrl:async()=>({value:true})};
  const a=installed.init();await a.tara();assert.equal(offer(a),'');
  const modern=device('ios');
  modern.document.currentScript.dataset.premium='tintema,gulbaha,terstavla,../../bad';
  modern.init('gulbaha',false,true,false);
  assert.deepEqual(modern.document.head.nodes.map(n=>new URL(n.src).pathname.split('/').pop()),
    ['oynanabilir.js','oynanabilir-katalog.js','premium-webgl.js','premium-terstavla.js']);
  const late=device(),lateAG=late.init('gulbaha',false,true,false);
  assert.equal(late.document.head.nodes.length,2);
  assert(late.document.head.nodes.every(n=>n.src.startsWith('capacitor://localhost/kit/oynanabilir')&&n.src.endsWith('?v=3')));
  assert.equal(offer(lateAG),'');
  const d=device(),ag=d.init('alpgammon',true),html=offer(ag);
  const btn=new Element('button');btn.dataset={ag:'dene',sira:html.match(/data-sira="(\d+)"/)[1]};
  const tap=(isTrusted)=>d.document.fire('click',{target:btn,isTrusted});
  tap(false);assert(!d.document.body.lastChild);tap(true);tap(true);
  assert.equal(d.document.body.nodes.length,1);
  const layer=d.document.body.lastChild.shadowRoot;
  const info=d.log.find(e=>e[0]==='ag_dene_teklif')[1];
  finish(layer,catalog.find(x=>x.id===info.hedef)[info.varyant]);
  assert.equal(d.urls.length,0);
  layer.find('move cta')[0].press();assert.equal(d.urls[0],'https://apps.apple.com/app/id6838369920');
  d.document.fire('keydown',{key:'Escape',stopImmediatePropagation(){},preventDefault(){}});
  assert.equal(d.document.body.nodes.length,0);assert(btn.focused);assert(!ag.deneKapat());
  assert(d.log.some(e=>e[0]==='ag_dene_kapat'));
  ag.maSonrasi(ctx);ag.maSonrasi(ctx);assert.equal(ag.deneHtml(),'');
  tap(true);assert(!d.document.body.lastChild);
  console.log('Oynanabilir · izin, eski kurulum, kapanış, günlük sınır, depolama ve mağaza akışları geçti.');
}
if(require.main===module)test().catch(e=>{console.error(e.stack.split('\n').map(l=>l.slice(0,250)).join('\n'));process.exitCode=1;});
module.exports={preview,device,finish};
