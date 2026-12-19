'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {kur,denetle}=require('../kur');
const models=Object.fromEntries(Object.entries(require('../../varliklar/secim/glb.json')).filter(([k])=>!k.startsWith('glb.tahta.')));   // tahtalar: masa3b-test.js
const root=fs.mkdtempSync(path.join(require('os').tmpdir(),'glb-'));
const file=f=>path.join(root,'web/game/esya',f);
function install(esyalar,glb3d=false){
 fs.writeFileSync(path.join(root,'oyun.json'),JSON.stringify({
  oyun:'demo',yollar:{kit:'web/kit',oyun:'web/game'},moduller:{glb3d},esyalar
 }));
 assert.equal(kur(root,{komutsuz:true}),0);
 assert.equal(denetle(root),0);
 return JSON.parse(fs.readFileSync(file('katalog.json'))).map(i=>i.id);
}
try{
 const pul='glb.pul.mughal',piyon='glb.piyon.mughal';
 assert.deepEqual(install([pul,pul+'.a']),[pul+'.a',pul+'.b']);
 assert(!fs.existsSync(path.join(root,'web/kit')));
 assert.deepEqual(install([piyon],true),[piyon]);
 assert(!fs.existsSync(file(pul+'.a.glb')));
 assert(fs.existsSync(path.join(root,'web/kit/vendor/addons/meshopt_decoder.module.js')));
 assert(fs.existsSync(path.join(root,'web/kit/glb3d.js')));
 assert.deepEqual(install([pul+'.b'],true),[pul+'.b']);
 assert(!fs.existsSync(file(piyon+'.glb')));
 assert.throws(()=>install(['glb.piyon.yok']),/Bilinmeyen/);
 const all=install(['glb.pul.*','glb.piyon.*'],true);
 assert.equal(all.length,156);
 assert.deepEqual(new Set(all),new Set(Object.keys(models)));
 for(const id of all){
  const [tr,en,src]=models[id];
  assert(tr&&en);
  assert.deepEqual(fs.readFileSync(file(id+'.glb')),fs.readFileSync(path.join(__dirname,'../../varliklar',src)));
 }
 fs.writeFileSync(file(piyon+'.glb'),'local');
 assert.throws(()=>install([],true),/değişmiş/);
 assert(fs.existsSync(file(pul+'.b.glb')));
 console.log('GLB seçimi, takım, kaldırma ve kilit koruması geçti');
}finally{fs.rmSync(root,{recursive:true,force:true})}

const pack=JSON.parse(require('../pul-paket')(Buffer.from('{"onceki":1}')));
assert.equal(pack.onceki,1);
for(const side of ['a','b']){
 const bytes=fs.readFileSync(path.join(__dirname,'../../varliklar',models['glb.pul.mughal.'+side][2]));
 const buf=pack['mughal_'+side].buffers[0],offset=28+bytes.readUInt32LE(12);
 assert.deepEqual(Buffer.from(buf.uri.split(',')[1],'base64'),bytes.subarray(offset,offset+buf.byteLength));
}
