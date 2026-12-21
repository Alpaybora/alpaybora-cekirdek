'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {catalog}=require('../oynanabilir');
const plan=require('../premium-sahneler.json');
const src=fs.readFileSync(path.join(__dirname,'../../cekirdek/ag/dosyalar/premium-webgl.js'),'utf8');
const dir=process.argv[2];
assert.deepEqual(Object.keys(plan).sort(),catalog.map(x=>x.id).sort());
const sample={parts:[{v:Buffer.alloc(48).toString('base64'),i:'AAABAAIA',c:[1,1,1],m:0,r:1}],size:[2,.1,1.5],textures:[]};
let draws=0;
for(const item of catalog){
  const conf=plan[item.id],m=dir?JSON.parse(fs.readFileSync(path.join(dir,item.id+'.json'),'utf8')):
    {id:item.id,...conf,board:sample,piece:sample,prop:conf.prop?sample:null};
  assert.equal(m.id,item.id);
  for(const part of [m.board,m.piece,m.prop].filter(Boolean).flatMap(x=>x.parts)){
    const n=Buffer.from(part.v,'base64').length/16,indices=Buffer.from(part.i,'base64');
    assert(Number.isInteger(n)&&n>0&&indices.length>0&&indices.length%6===0);
    for(let k=0;k<indices.length;k+=2)assert(indices.readUInt16LE(k)<n);
  }
  let frame,button,lost,closed=false;
  const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,
    uniform4f:(l,...v)=>assert(v.every(Number.isFinite)),drawElements:()=>draws++,
    deleteProgram:()=>{closed=true;}},{get:(o,key)=>o[key]||(()=>{})});
  const node=()=>({style:{},setAttribute(){},addEventListener(k,f){lost=f;},getContext(){return gl;},
    appendChild(el){button=el;},querySelectorAll:()=>[],removeAttribute(){}});
  const world={atob,document:{createElement:node},Image:class {},performance:{now:()=>0},
    requestAnimationFrame:f=>{frame=f;return 1;},cancelAnimationFrame(){}};
  vm.runInNewContext(src,world);
  const r=world.AlpayboraWebGL.create(m);
  for(const x of item.A)for(const won of [false,true]){
    const labels=x.cells.map(node),before=draws;
    r.bind(node(),x,won,labels,[],0);frame(610);
    assert(!closed&&draws>before,item.id);
    for(const el of labels)for(const p of ['left','top'])if(el.style[p]){
      const v=parseFloat(el.style[p]);assert(v>0&&v<100,item.id+' '+p+' '+v);
    }
    button.onclick();frame(620);assert(!closed);
  }
  r.pause(true);const paused=draws;frame(720);assert.equal(draws,paused);
  r.pause(false);frame(730);assert(draws>paused);
  lost();assert(closed);r.dispose();
  world.document.createElement=()=>({getContext:()=>null});
  assert.equal(world.AlpayboraWebGL.create(m),null);
}
console.log('3B · '+catalog.length+' sahne, '+draws+' çizim çağrısı, kamera, görünürlük ve bağlam kaybı geçti.');
