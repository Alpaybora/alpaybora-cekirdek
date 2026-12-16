'use strict';
// İmza anını ilgili deponun motorunda bul. Sahte durum veya zorlanmış zar yok.
const assert = require('node:assert/strict');
const oyunlar = {
  hapis: ['hapis', 'kurtar'],
  brade: ['coklu', 'hit'],
  trictrac: ['trou', 'kalk'],
  jacquet: ['ulak', 'cikis'],
  tabula: ['ucZar', 'hit'],
  hypergammon: ['ucPul', 'hit'],
  nackgammon: ['dortGeri', 'hit'],
  'uzun-nardi': ['bas', 'tekKapi'],
  ikibir: ['ikiBir', 'secim'],
  'hollanda-tavlasi': ['ev', 'hit'],
  'rus-tavlasi': ['cift', 'karsit'],
  hornaskella: ['hit', 'cifte']
};
function sec(id, R, seed=3) {
  const [ilk,sonra]=oyunlar[id];
  let n=seed;
  const rnd=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
  const G=R.create({mode:'ai',k:1,stage:R.STAGES[1],rnd:()=>seed/4294967296});
  const log=[];
  let cift=0,ikibir=false;
  while(!R.over(G) && G.ply<4000) {
    const ply=G.ply, p=G.turn;
    const m=R.aiMove(G,rnd);
    assert(m && (!R.legal || R.legal(G,m)), 'Yasal olmayan hamle '+ply);
    const info=R.play(G,m);
    assert(info && G.ply===ply+1, 'Hamle ilerlemedi');
    const d=G.dice;
    const zar=info.roll && d ? (Array.isArray(d.v) ? [...d.v] : [d.start||d.a,d.start||d.b]) : undefined;
    if (zar) {
      cift=zar[0]===zar[1]?zar[0]:0;
      ikibir=zar.length===2 && zar[0]+zar[1]===3;
    }
    const pts=G.pts?.[p];
    const olay={
      hapis:info.hapis, kurtar:info.kurtar, hit:info.hit, cifte:info.cifte,
      coklu:info.hit>=2 || info.hits?.length>=2 || info.hits>=2,
      trou:info.trou && info.roll, kalk:info.kalk,
      ulak:ply===1 && m.f===0 && m.t>0, cikis:m.f===0 && ply>6 && (pts?.[0]??15)<14,
      ucZar:zar?.length===3, ucPul:!ply && R.ALL===3,
      dortGeri:!ply && pts?.[0]===2 && pts[1]===2,
      bas:ply===1 && m.f===0, tekKapi:m.t>0 && pts?.[m.t]===1 && ply>15,
      ikiBir:zar && ikibir, secim:ikibir && (info.sec || info.choice || info.pick || (m.f < -3 && m.t>=1 && m.t<=6)),
      ev:info.ev && info.ilk, cift:zar && cift,
      karsit:cift && (info.opp || info.karsit || info.ters || d?.v===7-cift || d?.rem?.includes(7-cift))
    };
    log.push({ply,zar,olay,info,m});
  }
  assert(R.over(G), 'Maç tamamlanmadı');
  const a=log.findIndex(r=>r.olay[ilk]);
  const b=log.findIndex(r=>r.ply>a && r.olay[sonra]);
  assert(a>=0 && b>a, id+' için '+ilk+' / '+sonra+' bulunamadı');
  const akis=[];
  function bolum(ms,from,to,adim) {
    assert(to>from);
    for(let i=from;i<to;i++){
      const {zar,m}=log[i];
      akis.push({ms:ms+(i-from)*adim,ply:i===from?i:undefined,adet:1,zar,hamle:[m.f,m.t]});
    }
  }
  const ilkBas=Math.max(0,a-2);
  const ortaBas=Math.max(a+1,b-2);
  const bitis=log.length-10;
  bolum(220,ilkBas,Math.min(ilkBas+10,ortaBas),670);
  bolum(7700,ortaBas,Math.min(ortaBas+10,bitis),670);
  bolum(15100,bitis,log.length,710);
  akis.push({ms:22800,pencere:'sonuc'});
  return {oyun:id,seed,ms:26500,k:1,imza:[ilk,a+1,sonra,b+1],akis};
}
module.exports={sec,oyunlar};
