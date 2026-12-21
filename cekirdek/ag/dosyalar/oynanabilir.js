/* Alpaybora · Oynanabilir 1. Görünüm ve durum makinesi. Maça, depoya ve ağa erişmez. */
(function(root) {
  'use strict';
  const strings = {
    tr:['Tekrar dene','Doğru hamle!','Tekrar oyna','Oyunu indir','Kapat','Yeni konum','Kırmızı','Mavi','Sarı piyon','Boş','Tanıtım'],
    en:['Try again','Good move!','Play again','Get the game','Close','Next puzzle','Red','Blue','Gold pawn','Empty','Preview']
  };
  function check(item) {
    if (!item || !/^[a-z][a-z0-9_-]{0,39}$/.test(item.id)) throw Error('Geçersiz kimlik');
    for (const variant of ['A','B']) {
      const steps = item[variant];
      if (!Array.isArray(steps) || !steps.length || steps.length>12) throw Error('Eksik senaryo');
      for (const x of steps) {
        const sizes = {line:6, tile:2, triangle:10, hex:9, grid:15, row:5};
        const texts = t => Array.isArray(t) && t.length===2 && t.every(s=>typeof s==='string' && s.length>0 && s.length<=84);
        const number = n => Number.isInteger(n) && n>=0 && n<=9;
        const symbol=c=>typeof c==='string' && /^(R|B|P|[0-9★◆→?·╭─╮│●]|)$/.test(c);
        if (!x || !Object.prototype.hasOwnProperty.call(sizes,x.kind) || !texts(x.text) || !texts(x.tip) ||
          !Array.isArray(x.cells) || x.cells.length!==sizes[x.kind] ||
          !x.cells.every(c=>x.kind==='tile'?number(c):symbol(c)) ||
          (x.result!=null && (!Array.isArray(x.result)||x.result.length!==x.cells.length||!x.result.every(symbol))) ||
          !Array.isArray(x.choices) || x.choices.length<2 || x.choices.length>3 ||
          !x.choices.every(c=>x.kind==='tile'?Array.isArray(c)&&c.length===3&&c.every(number):typeof c==='string'&&c.length>0&&c.length<=12) ||
          new Set(x.choices.map(c=>JSON.stringify(c))).size!==x.choices.length ||
          !Number.isInteger(x.answer) || x.answer<0 || x.answer>=x.choices.length) throw Error('Geçersiz adım');
      }
    }
    return item;
  }
  function session(item,variant,emit) {
    const steps = check(item)[variant];
    if (variant!=='A' && variant!=='B') throw Error('Geçersiz varyant');
    let step=0, phase='play', touched=false, sent=false, last=-1, paused=false;
    function log(event) { if(emit) try { emit(event,{hedef:item.id,varyant:variant,adim:step+1}); } catch (_) {} }
    function state(){return {step,phase,paused,last,task:steps[step],total:steps.length};}
    function act(action,i) {
      if (phase==='closed') return false;
      if (action==='close') { phase='closed'; log('kapat'); return true; }
      if (action==='pause'||action==='resume') { paused=action==='pause'; return true; }
      if (paused) return false;
      if (action==='pick' && phase==='play' && Number.isInteger(i) && i>=0 && i<steps[step].choices.length) {
        if (!touched) {touched=true;log('ilk_hamle');}
        last=i;
        phase=i!==steps[step].answer?'miss':step===steps.length-1?'done':'next';
        log(phase==='miss'?'yanlis':phase==='next'?'dogru':'bitir'); return true;
      }
      if (action==='again' && ['miss','next','done'].includes(phase)) {
        if(phase==='next') step++;
        if(phase==='done') step=0;
        phase='play'; last=-1; log('yenile'); return true;
      }
      if (action==='cta' && touched && !sent && phase==='done') { sent=true; log('magaza_tik'); return true; }
      return false;
    }
    log('baslat');
    return {state,act};
  }
  const css = `
*{box-sizing:border-box}button{font:inherit;cursor:pointer;color:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:3px solid #fff;outline-offset:3px}
.stage{position:relative;display:flex;width:100%;height:100%;overflow:hidden;background:radial-gradient(ellipse at 45% 38%,#16564a,#062522 67%,#021715);color:#fff6dd;font:17px Arial,sans-serif;align-items:center;justify-content:center;text-align:center;isolation:isolate}
.box{display:flex;flex-direction:column;align-items:center;justify-content:center;position:absolute;width:350px;height:480px;gap:18px}
.caption{font-size:11px;color:#e0c58a;letter-spacing:2.1px;text-transform:uppercase;font-weight:bold}
h2{margin:7px 0;font:normal 32px/1.05 Georgia,serif;color:#ffe9ae;letter-spacing:-1px}
p{font-size:18px;line-height:1.25;margin:0;max-width:326px;text-wrap:balance}
.board{position:relative;width:326px;height:186px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(#124c40,#08302d);border:2px solid #cfac66;border-radius:16px;box-shadow:0 6px #70522a,0 15px 25px #0005,inset 0 0 25px #0009}
.panel{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:11px;width:334px;min-height:94px}
.moves{display:flex;gap:9px;width:100%;justify-content:center;align-items:center}
.move{background:linear-gradient(#296656,#0d4038);border:1px solid #ddb774;min-width:90px;min-height:55px;border-radius:13px;font:bold 19px Arial,sans-serif;box-shadow:0 3px #805f2d;padding:8px 10px}
.pair{min-width:0;display:flex;gap:5px;padding:8px}
.die{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);width:34px;height:34px;padding:4px;gap:2px;border-radius:7px;background:linear-gradient(155deg,#fffef4,#edce98);box-shadow:0 2px 0 #be863e}
.die i{border-radius:50%;background:#322417}
.move:active{transform:translateY(2px)}.cta{background:linear-gradient(#ffe7ad,#e4ae55);color:#1e291b}
.close{position:absolute;z-index:3;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));border:1px solid #ffffff55;border-radius:24px;background:#00201b;padding:0 14px;height:42px;font-size:15px}
.cell{position:absolute;display:flex;align-items:center;justify-content:center;transform:translate(-50%,-50%);height:37px;width:37px;color:#fbf5df;font-size:20px;border-radius:50%;background:#052621;border:1px solid #af9e6f}
.R,.B,.P{border:2px solid #eec991;box-shadow:0 3px 5px #000a,inset 0 0 0 3px #0003}
.R{background:radial-gradient(circle at 30% 25%,#ff8770,#c6312b 45%,#680b16)}
.B{background:radial-gradient(circle at 30% 25%,#95dafa,#2474b1 45%,#0e3359)}
.P{background:radial-gradient(circle at 30% 25%,#fffab4,#eab23e 45%,#ad6914)}
.cell.target{border:2px solid #f3d491;color:#ffdd91;cursor:pointer;background:#1d6157;padding:0}.cell.checker{background:radial-gradient(circle at 30% 25%,#ff8770,#c6312b 45%,#680b16);outline:2px solid #ffdf8f;outline-offset:2px}.point{position:absolute;bottom:4px;width:16%;height:75%;clip-path:polygon(50% 0,100% 100%,0 100%);background:linear-gradient(90deg,#d3ab71,#fff1c0,#bc9550)}
.point.alt{background:linear-gradient(90deg,#29586f,#5a96a5,#1b485d)}
.num{position:absolute;top:9px;transform:translateX(-50%);font:bold 19px Georgia}
.tile{position:relative;width:73px;height:63px;clip-path:polygon(0 0,100% 0,50% 100%);background:#ffe1a2;color:#2d2719;display:block}
.tile b{position:absolute;font:bold 17px Arial;top:3px}.tile b:first-child{left:13px}.tile b:nth-child(2){right:13px}.tile b:last-child{left:50%;transform:translateX(-50%);top:32px}
.tile.big{transform:scale(1.93)}.feedback{font-weight:bold;color:#ffdd96;font-size:16px}
.land{width:712px;height:267px;display:grid;grid-template-columns:340px 346px;grid-template-rows:124px 124px;gap:10px;justify-items:center}
.land .board{grid-row:1/3;grid-column:1}.land header,.land .panel{grid-column:2}
@media(prefers-reduced-motion:no-preference){.cell.R,.cell.P,.feedback{animation:appear .24s ease-out}@keyframes appear{from{opacity:.3}to{opacity:1}}}
`;
  function mount(host,item,opts) {
    const lang=opts.lang==='tr'?0:1, tr=lang===0?strings.tr:strings.en;
    const layer=host.attachShadow({mode:'open'});
    function node(parent,tag,cls,txt){
      const e=document.createElement(tag);e.className=cls||'';
      if(txt!=null)e.textContent=txt;
      parent.appendChild(e);return e;
    }
    function button(parent,cls,title,fn){
      const b=node(parent,'button',cls,title);b.type='button';b.onclick=fn;return b;
    }
    node(layer,'style','',css);
    const stage=node(layer,'div','stage'),box=node(stage,'div','box');
    const machine=session(item,opts.variant,opts.event);
    const close=opts.close?button(stage,'close',tr[4]+' ×',opts.close):null;
    function resize(){
      const w=host.clientWidth||root.innerWidth,h=host.clientHeight||root.innerHeight;
      const space=close?Math.max(80,h-120):h*.76;
      const a=Math.min(w/360,space/480), b=Math.min(w/732,space/267);
      box.className=b>a?'box land':'box';
      box.style.transform='scale('+Math.min(1.95,Math.max(a,b))+')';
    }
    function tile(parent,values,big){
      const e=node(parent,'span','tile'+(big?' big':''));
      values.forEach(n=>node(e,'b','',n));
    }
    function dice(b,label){
      b.className+=' pair';
      b.setAttribute('aria-label',label);
      const dots=['','5','19','159','1379','13579','134679'];
      for(const n of label.split(' • ')){
        const e=node(b,'span','die');
        for(const k of dots[n]){
          const pip=node(e,'i');
          pip.style.gridArea=(Math.floor((k-1)/3)+1)+' / '+((k-1)%3+1);
        }
      }
    }
    function draw(board,x,s) {
      const won=s.phase==='next'||s.phase==='done';
      if(x.kind==='tile'){tile(board,won?x.choices[x.answer]:x.cells.concat('?'),true);return;}
      const view=won&&x.result?x.result:x.cells;
      view.forEach((c,i)=>{
        let xx,yy;
        if(x.kind==='line'){
          xx=(i+.5)*100/6;yy=82;
          node(board,'span','point'+(i%2?' alt':'')).style.left=(xx-8)+'%';
          node(board,'span','num',''+(6-i)).style.left=xx+'%';
          if(!c)return;
        }else if(x.kind==='grid'||x.kind==='row'){
          xx=50+(i%5-2)*17; yy=x.kind==='row'?50:50+(Math.floor(i/5)-1)*28;
        }else if(x.kind==='triangle'){
          const r=Math.floor((Math.sqrt(8*i+1)-1)/2);
          xx=50+16*(i-r*(r+1)/2-r/2);yy=14+24*r;
        }else{
          const row=Math.floor(i/3);
          xx=50+(i%3-1)*17+(row-1)*8.5;yy=23+27*row;
        }
        const mark=['R','B','P'].indexOf(c);
        let pick=-1;
        if(s.phase==='play' && ['triangle','grid','hex'].includes(x.kind))pick=x.choices.indexOf(c);
        if(s.phase==='play' && x.kind==='line' && c==='R' && x.choices.filter(v=>v.startsWith((6-i)+' → ')).length===1)pick=x.choices.findIndex(v=>v.startsWith((6-i)+' → '));
        const dot=pick<0?node(board,'span','cell '+(mark<0?'':c),mark<0?c:''):
          button(board,'cell target'+(mark<0?'':' checker '+c),mark<0?c:'',()=>{if(machine.act('pick',pick))render(true);});
        if(pick>=0)dot.tabIndex=-1;
        dot.style.left=xx+'%'; dot.style.top=yy+'%';
        dot.setAttribute('aria-label',pick>=0?x.choices[pick]:mark<0?c||tr[9]:tr[6+mark]);
        if(x.kind==='hex'){dot.style.width='56px';dot.style.height='63px';dot.style.borderRadius='0';dot.style.clipPath='polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)';}
      });
    }
    function render(focus) {
      const s=machine.state(),x=s.task;
      box.textContent='';
      const head=node(box,'header');
      node(head,'div','caption','Alpaybora  ·  '+tr[10]+'  '+(s.step+1)+' / '+s.total);
      node(head,'h2','',opts.name);
      node(head,'p','',x.text[lang]);
      const board=node(box,'div','board');draw(board,x,s);
      const panel=node(box,'div','panel');
      panel.setAttribute('aria-live','polite');
      if(s.phase!=='play')node(panel,'p','feedback',s.phase==='miss'?x.tip[lang]:tr[1]);
      const moves=node(panel,'div','moves');
      if(s.phase==='play')x.choices.forEach((v,i)=>{
        const pair=typeof v==='string' && /^[1-6] • [1-6]$/.test(v);
        const b=button(moves,'move',Array.isArray(v)||pair?'':v,()=>{if(machine.act('pick',i))render(true);});
        if(pair)dice(b,v);
        if(Array.isArray(v)){tile(b,v,false);b.setAttribute('aria-label',v.join(' '));}
      });
      else {
        if(s.phase==='done'&&opts.exit)button(moves,'move cta',tr[3],e=>{
          if(e.isTrusted && machine.act('cta')){e.currentTarget.disabled=true;opts.exit();}
        });
        button(moves,'move',s.phase==='miss'?tr[0]:s.phase==='next'?tr[5]:tr[2],()=>{if(machine.act('again'))render(true);});
      }
      if(focus) moves.lastChild.focus({preventScroll:true});
    }
    render(false);resize();
    root.addEventListener('resize',resize);
    if(close)close.focus({preventScroll:true});
    return {pause(on){machine.act(on?'pause':'resume');stage.style.pointerEvents=on?'none':'';},
      destroy(){machine.act('close');root.removeEventListener('resize',resize);host.remove();}};
  }
  const api={check,session,mount};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AlpayboraPlayable=api;
})(typeof window==='undefined'?{}:window);
