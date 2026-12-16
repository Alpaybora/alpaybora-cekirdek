'use strict';
// Oyun kökünde "node araclar/onizleme/sina.cjs gulbaha".
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
function sina(id,R) {
  const file=path.join(__dirname,'senaryolar',id+'.json');
  const plan=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):require('./sec.cjs').sec(id,R);
  assert(plan.oyun===id && plan.ms>=25000 && plan.ms<=28000 && plan.akis[0].ms<3000);
  const run=()=>{
    let n=plan.seed;
    const rnd=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
    const G=R.create({mode:'ai',k:plan.k,stage:R.STAGES[plan.k],rnd:()=>plan.seed/4294967296});
    let prev=-1;
    const trace=[];
    const go=()=>{
      const m=R.aiMove(G,rnd),ply=G.ply;
      assert(m && (!R.legal || R.legal(G,m)), 'Geçersiz hamle '+ply);
      assert(R.play(G,m) && G.ply===ply+1);
      trace.push([m.f,m.t,G.turn,G.ply]);
      return m;
    };
    for (const s of plan.akis) {
      assert(s.ms>prev && s.ms<plan.ms);
      prev=s.ms;
      if(s.pencere){assert(R.over(G));continue;}
      if(s.ply!=null){
        assert(G.ply<=s.ply);
        while(G.ply<s.ply) go();
        assert(R.valid(G),'Geçersiz kesit '+G.ply);
      }
      for(let i=0;i<s.adet;i++){
        if(i){assert(s.adim>0);prev+=s.adim;}
        const m=go();
        if(s.hamle)assert.deepEqual([m.f,m.t],s.hamle);
        if(!i && s.zar){
          const d=G.dice;
          assert.deepEqual(Array.isArray(d.v)?d.v:[d.start||d.a,d.start||d.b],s.zar);
        }
      }
      if(s.devir)assert(G.turn!==G.roller && G.dice);
      if(s.puan)assert(R.over(G) && G.players[0].score===s.puan);
    }
    assert(R.over(G));
    return trace;
  };
  const t=run();
  assert.deepEqual(t,run());
  console.log(id,plan.ms,'ms',t.length,'hamle',plan.imza||'');
}
if(require.main===module)sina(process.argv[2],require(path.resolve('oyun/game/logic.js')));
module.exports=sina;
