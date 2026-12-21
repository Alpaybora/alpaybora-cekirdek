'use strict';
const assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path');
const {plan, kur, denetle} = require('../kur');
const oyunlar = require('../../oyunlar.json').oyunlar.filter(o => o.aile === 'tavla');
const katalog = require('../../varliklar/tavla/katalog.json').logolar;
const adlar = {
 gulbaha:'Gulbaha', hapis:'Hapis', terstavla:'Ters_Tavla', limuzin:'Limuzin_Tavla',
 brade:'Viking_Tavlasi', trictrac:'Marki', jacquet:'Peyk', tabula:'Taht',
 kovalama:'Hornaskella', ikibir:'Iki_Bir', rustavlasi:'Rus_Tavlasi', hypergammon:'Simsek',
 nackgammon:'Siper', hollanda:'Hollanda_Tavlasi', uzunnardi:'Kaf_Yolu', alpgammon:'Alpgammon', zarve2121:'ZARVE_2121'
};
const T = fs.mkdtempSync(path.join(os.tmpdir(),'tavla-logo-'));
try {
 const ayrik = new Set();
 for (const o of oyunlar) {
   if (!adlar[o.id]) continue;
   const kok = path.join(T,o.klasor);
   fs.mkdirSync(kok);
   if(o.id==='zarve2121'){fs.mkdirSync(path.join(kok,'oyun'));fs.writeFileSync(path.join(kok,'oyun/index.html'),'<title>ZARVE 2121</title>');}
   const eski = o.ayar === 'tavla-ortak.json';
   const ayar = {oyun:o.id,aile:'tavla',yollar:{kit:'oyun/kit',oyun:'oyun/game',web:'oyun',araclar:'tools'},moduller:{tavla:true,'tavla-varlik':true}};
   fs.writeFileSync(path.join(kok,eski?'tavla-ortak.json':'oyun.json'),JSON.stringify(ayar));
   const dosya = plan(kok).is.filter(i=>i.hedef.includes('tavla-logo.'));
   assert.equal(dosya.length,2);
   const [png,glb] = ['png','glb'].map(ext=>{
     const i = dosya.find(d=>d.hedef==='oyun/kit/tavla-logo.'+ext);
     assert.equal(path.basename(i.kay),o.id+'.'+ext);
     assert.ok(katalog[o.id][ext].endsWith('/'+o.id+'.'+ext));
     assert.ok(!ayrik.has(i.oy)); ayrik.add(i.oy);
     return i.yeni;
   });
   assert.equal(png[25],6);
   assert.equal(glb.toString('ascii',0,4),'glTF');
   assert.equal(glb.readUInt32LE(8),glb.length);
   const j=20+glb.readUInt32LE(12), doc=JSON.parse(glb.toString('utf8',20,j));
   assert.equal(doc.nodes[0].name.slice(3),adlar[o.id]);
   const v=doc.bufferViews[doc.images[0].bufferView], start=j+8+(v.byteOffset||0);
   assert.ok(png.equals(glb.subarray(start,start+v.byteLength)));
   if(['gulbaha','jacquet','zarve2121'].includes(o.id)){
     assert.equal(kur(kok,{komutsuz:o.id!=='zarve2121'}),0);
     assert.equal(denetle(kok),0);
     assert.ok(plan(kok).is.every(i=>i.durum==='ayni'));
   }
   console.log('✓',o.id,o.ad);
 }
 assert.ok(oyunlar.some(o=>o.id==='zarve2121' && o.ad==='ZARVE 2121'));
 assert.equal(ayrik.size,2*Object.keys(adlar).length);
} finally {fs.rmSync(T,{recursive:true,force:true});}
