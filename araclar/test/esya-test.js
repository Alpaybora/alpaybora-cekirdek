'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=fs.mkdtempSync(path.join(require('os').tmpdir(),'esya-'));
const {kur,denetle}=require('../kur');
const file=f=>path.join(root,f),put=(f,v)=>fs.writeFileSync(file(f),v);
const avatar='game/esya/avatar.camci.webp',piyon='game/esya/piyon.fildisi.svg';
function install(esyalar){
 put('oyun.json',JSON.stringify({oyun:'demo',yollar:{kit:'kit',oyun:'game'},moduller:{otomatik:true},esyalar}));
 assert.equal(kur(root,{komutsuz:true}),0);
 assert.equal(denetle(root),0)
}
try{
 fs.mkdirSync(file('game/ozel'),{recursive:true});
 put('game/ozel/yerel.glb','hatalı');
 put('game/ozel/esya.json',JSON.stringify([{id:'iz',tr:'İz',en:'Trace',url:'ozel/yerel.glb'}]));
 assert.throws(()=>install([]),/Geçersiz GLB/);
 put('game/ozel/yerel.svg','<svg/>');
 put('game/ozel/esya.json',JSON.stringify([{id:'iz',tr:'İz',en:'Trace',url:'ozel/yerel.svg'}]));
 install(['avatar.camci']);
 assert(fs.existsSync(file(avatar))&&!fs.existsSync(file(piyon)));
 assert(fs.existsSync(file('.github/workflows/ortak-guncelle.yml')));
 assert.equal(JSON.parse(fs.readFileSync(file('game/esya/katalog.json')))[1].id,'demo.iz');
 install(['piyon.fildisi']);
 assert(!fs.existsSync(file(avatar))&&fs.existsSync(file(piyon)));
 assert.throws(()=>install(['tas.safir']),/seramik/);
 assert.throws(()=>install(['avatar.yok']),/Bilinmeyen/);
 put(piyon,'yerel');
 assert.throws(()=>install([]),/değişmiş/);
 assert.equal(fs.readFileSync(file(piyon),'utf8'),'yerel');
 assert.equal(fs.readFileSync(file('game/ozel/yerel.svg'),'utf8'),'<svg/>');
 console.log('Eşya seçim ve koruma sınamaları geçti')
}finally{fs.rmSync(root,{recursive:true,force:true})}
