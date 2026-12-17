// Tavla motoru glTF nesnelerini tek istekle okur. Görsel sınırını korumak
// için seçilen GLB'leri mevcut paketlerde, aynı model anahtarlarıyla sun.
'use strict';
const fs=require('fs'),path=require('path');
const catalog=require('../varliklar/secim/glb.json');
function gltf(src){
 const data=fs.readFileSync(path.join(__dirname,'../varliklar',src));
 const end=20+data.readUInt32LE(12);
 const doc=JSON.parse(data.toString('utf8',20,end));
 const buffer=doc.buffers[0];
 if(data.readUInt32LE(0)!==0x46546c67||data.readUInt32LE(4)!==2||
    data.readUInt32LE(8)!==data.length||data.readUInt32LE(end+4)!==0x004e4942||
    end+8+buffer.byteLength>data.length)throw Error('Geçersiz pul '+src);
 buffer.uri='data:application/octet-stream;base64,'+data.toString('base64',end+8,end+8+buffer.byteLength);
 return doc;
}
module.exports=function paket(original){
 const pack=JSON.parse(original);
 for(const side of ['a','b'])pack['mughal_'+side]=gltf(catalog['glb.pul.mughal.'+side][2]);
 return Buffer.from(JSON.stringify(pack));
};
