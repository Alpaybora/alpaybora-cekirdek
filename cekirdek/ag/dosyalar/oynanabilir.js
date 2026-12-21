/* Alpaybora · Oynanabilir 2. Görünüm ve durum makinesi. Maça, depoya ve ağa erişmez. */
(function(root) {
  'use strict';
  const strings = {
    tr:['Tekrar dene','Doğru hamle!','Tekrar oyna','Oyunu indir','Kapat','Yeni konum','Kırmızı','Mavi','Sarı piyon','Boş','Tanıtım'],
    en:['Try again','Good move!','Play again','Get the game','Close','Next puzzle','Red','Blue','Gold pawn','Empty','Preview']
  };
  function check(item) {
    if (!item || !/^[a-z][a-z0-9_-]{0,39}$/.test(item.id)) throw Error('Geçersiz kimlik');
    if(item.end!=null&&(!Array.isArray(item.end)||item.end.length!==2||!item.end.every(t=>typeof t==='string'&&t.length>0&&t.length<=80)))throw Error('Geçersiz sonuç');
    for (const variant of ['A','B']) {
      const steps = item[variant];
      if (!Array.isArray(steps) || !steps.length || steps.length>12) throw Error('Eksik senaryo');
      for (const x of steps) {
        const sizes = {line:6, tile:2, triangle:10, hex:9, grid:15, row:5, ring:9};
        const texts = t => Array.isArray(t) && t.length===2 && t.every(s=>typeof s==='string' && s.length>0 && s.length<=84);
        const number = n => Number.isInteger(n) && n>=0 && n<=9;
        const symbol=c=>typeof c==='string' && /^(R|B|P|H|[0-9★◆→?·╭─╮│●]|)$/.test(c);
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
.box{display:flex;flex-direction:column;align-items:center;justify-content:center;position:absolute;width:350px;height:530px;gap:12px}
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
.stage{background:radial-gradient(ellipse at 50% 25%,#ffffff12,transparent 60%),linear-gradient(160deg,transparent,#030912a8 85%),var(--ink,#073630)}
.stage:before,.stage:after{content:'';position:absolute;pointer-events:none;width:90vmax;height:90vmax;border:1px solid #ebcc921b;transform:rotate(33deg);border-radius:17%;box-shadow:0 0 0 12px #e5c47305,0 0 0 26px #fdd69005}
.stage:before{left:84%;bottom:12%}.stage:after{right:84%;top:12%}
header{width:334px;display:flex;flex-direction:column;align-items:center;gap:11px}
.identity{display:flex;align-items:center;justify-content:center;gap:11px;text-align:left;max-width:100%}
.identity img{width:73px;height:73px;object-fit:contain;filter:drop-shadow(0 5px 6px #0006)}
.name{max-width:247px}
h2{font:normal 29px/1.08 Georgia,serif;color:#fff0c8;margin:5px 0 0;letter-spacing:-.55px}
.emblem{width:55px;height:55px;display:grid;place-items:center;color:#ffdf97;font:29px Georgia,serif;border-radius:50%;background:linear-gradient(145deg,#fff1,transparent 45%,#0003);outline:1px solid #eec784;outline-offset:3px;box-shadow:inset 0 0 0 1px #ffda8777,0 7px 20px #0003}
.caption{font-size:10px;letter-spacing:1.55px;color:#f6ce89}
p{font-size:17px;line-height:1.32}
.board{flex-shrink:0;background:linear-gradient(165deg,#0001,#0007),radial-gradient(ellipse at 50% 100%,#ffffff15,transparent 68%),var(--ink,#073630);border-color:#e3bd78;box-shadow:inset 0 0 0 4px #0004,inset 0 0 32px #0005,0 5px 0 #8c6537,0 14px 22px #0005}
.rail{position:absolute;top:12%;left:16%;width:68%;height:76%;border:1px solid #d8b67677;border-radius:100%}
.gridlines{position:absolute;inset:22% 16%;background:linear-gradient(#e5c57848 1px,transparent 1px) 0 0 / 25% 50%,linear-gradient(90deg,#e5c57848 1px,transparent 1px) 0 0 / 25% 50%;border:1px solid #e5c57844}
.board .cell{font-weight:600}
.cell:not(.R):not(.B):not(.P):not(.target):not(.H){background:#0209185e;border-color:#ebcb9166;color:#ffe3a0}
.cell.target:not(.checker){background:#18313f;color:#ffe1a4;border:2px solid #ffe4ae;box-shadow:0 0 0 4px #f7ba4c28}
.cell.H{background:radial-gradient(circle at 30% 25%,#ff8770,#c6312b 45%,#680b16);border:2px solid #f7dfae;box-shadow:0 -12px 0 -2px #3289c5,0 -13px 0 -1px #fff3bb}
.cell.target:active,.move:active{filter:brightness(1.5)}
.move:not(.cta){background:linear-gradient(#ffffff15,#0003),var(--ink,#073630)}
.board[data-3b]{width:344px;height:232px;background:radial-gradient(ellipse,#58605955,#080d18cc);isolation:isolate;border:1px solid #f1c17b99}
[data-3b] canvas{position:absolute;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 6px 6px #0009)}
[data-3b] .rail,[data-3b] .gridlines,[data-3b] .point{display:none}
[data-3b] .cell.R,[data-3b] .cell.B,[data-3b] .cell.P,[data-3b] .cell.H{background:none;border:none;box-shadow:none}
[data-3b] .cell.P[style*="grabbing"]{background:radial-gradient(#fff2ad,#cc7926);box-shadow:0 4px 8px #0007}
[data-3b] .cell.target{z-index:2}
[data-3b] .num,[data-3b] .tile.big b{color:#ffe5a0;transform:translate(-50%,-50%);background:#071724ef;right:auto;padding:3px 7px;border:1px solid #fbd38b88;border-radius:10px}
[data-3b] .tile.big{display:contents}
[data-3b] .tile.big b{font-size:23px}
[data-wide="1"] .num{display:none}
.angle{display:none}
[data-3b] .angle{display:block;position:absolute;right:4px;top:4px;border-radius:16px;border:1px solid #f2c98288;background:#071724e8;color:#ffe0a3;padding:7px 10px;font:bold 13px Arial;z-index:5}
.panel{min-height:99px;gap:10px}
.progress{display:flex;align-items:center;justify-content:center;gap:6px}
.progress i{width:26px;height:4px;border-radius:5px;background:#fffc}
.progress .pending{background:#ffffff30}
.progress .earned{background:#f9c167}
.land header{gap:5px}.land .identity img{height:60px;width:60px}
.land h2{font-size:27px}.land p{font-size:16px}
@media(prefers-reduced-motion:no-preference){
  .cell.target{animation:attention 1.3s ease-in-out 3}
  .cell.win{animation:land .32s ease-out}
  .success{animation:appear .3s ease-out}
  @keyframes attention{50%{filter:brightness(1.4)}}
  @keyframes land{0%{transform:translate(-50%,-78%) scale(.75)}70%{transform:translate(-50%,-48%) scale(1.1)}}
}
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
    const brand=opts.brand||{};
    const model=brand.model3d||(root.AlpayboraModels||{})[item.id];
    let gpu=null;
    if(model&&model.id===item.id&&root.AlpayboraWebGL){
      try{gpu=root.AlpayboraWebGL.create(model);}catch(_){}
    }
    if(/^#[0-9a-f]{6}$/i.test(brand.color))stage.style.cssText='--ink:'+brand.color;
    function identity(head,s){
      const band=node(head,'div','identity');
      if(brand.logo && /^data:image\/(webp|png);base64,/.test(brand.logo)){
        const img=node(band,'img','logo');img.alt='';img.src=brand.logo;
      }else node(band,'span','emblem',brand.icon||'✦');
      const group=node(band,'div','name');
      node(group,'div','caption','ALPAYBORA  ·  '+tr[10]+'  '+(s.step+1)+' / '+s.total);
      const title=node(group,'h2','',opts.name);
      if(opts.name.length>13)title.style.fontSize='24px';
    }
    const close=opts.close?button(stage,'close',tr[4]+' ×',opts.close):null;
    function resize(){
      const w=host.clientWidth||root.innerWidth,h=host.clientHeight||root.innerHeight;
      const space=close?Math.max(80,h-120):h*.76;
      const a=Math.min(w/360,space/530), b=Math.min(w/732,space/267);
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
    let cancelDrag=null;
    function draggable(pawn,board,targets) {
      let pointer=null;
      const left=pawn.style.left,top=pawn.style.top;
      pawn.style.touchAction='none';pawn.style.cursor='grab';
      function cancel(){
        const id=pointer;pointer=null;cancelDrag=null;
        pawn.style.left=left;pawn.style.top=top;pawn.style.zIndex='';pawn.style.cursor='grab';
        if(id!=null && pawn.hasPointerCapture && pawn.hasPointerCapture(id))pawn.releasePointerCapture(id);
      }
      pawn.onpointerdown=e=>{
        if(pointer!==null||e.button!==0||!pawn.setPointerCapture||machine.state().paused)return;
        pawn.setPointerCapture(e.pointerId);pointer=e.pointerId;cancelDrag=cancel;
        pawn.style.zIndex='4';pawn.style.cursor='grabbing';
      };
      pawn.onpointermove=e=>{
        if(pointer!==e.pointerId)return;
        const rect=board.getBoundingClientRect();
        pawn.style.left=(100*(e.clientX-rect.left)/rect.width)+'%';
        pawn.style.top=(100*(e.clientY-rect.top)/rect.height)+'%';
      };
      pawn.onlostpointercapture=pawn.onpointercancel=e=>{if(pointer===e.pointerId)cancel();};
      pawn.onpointerup=e=>{
        if(pointer!==e.pointerId)return;
        const target=targets.find(t=>{
          const r=t.dot.getBoundingClientRect();
          return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
        });
        cancel();
        if(target&&machine.act('pick',target.pick))render(true);
      };
    }
    function draw(board,x,s) {
      const won=s.phase==='next'||s.phase==='done';
      const labels=[],nums=[];
      function bind3(){
        if(gpu)try{gpu.bind(board,x,won,labels,nums,lang);}catch(_){gpu.dispose();gpu=null;board.removeAttribute('data-3b');}
      }
      if(x.kind==='tile'){tile(board,won?x.choices[x.answer]:x.cells.concat('?'),true);bind3();return;}
      const view=won&&x.result?x.result:x.cells;
      if(x.kind==='ring')node(board,'span','rail');
      if(x.kind==='grid')node(board,'span','gridlines');
      const targets=[];let pawn;
      view.forEach((c,i)=>{
        let xx,yy;
        if(x.kind==='line'){
          xx=(i+.5)*100/6;yy=82;
          node(board,'span','point'+(i%2?' alt':'')).style.left=(xx-8)+'%';
          nums[i]=node(board,'span','num',''+(6-i));nums[i].style.left=xx+'%';
          if(!c)return;
        }else if(x.kind==='grid'||x.kind==='row'){
          xx=50+(i%5-2)*17; yy=x.kind==='row'?50:50+(Math.floor(i/5)-1)*28;
        }else if(x.kind==='ring'){
          const angle=i*Math.PI/4;
          xx=i===8?50:50+34*Math.sin(angle);yy=i===8?50:50-37*Math.cos(angle);
        }else if(x.kind==='triangle'){
          const r=Math.floor((Math.sqrt(8*i+1)-1)/2);
          xx=50+16*(i-r*(r+1)/2-r/2);yy=14+24*r;
        }else{
          const row=Math.floor(i/3);
          xx=50+(i%3-1)*17+(row-1)*8.5;yy=23+27*row;
        }
        const mark=['R','B','P'].indexOf(c);
        let pick=-1;
        if(s.phase==='play' && ['triangle','grid','hex','ring','row'].includes(x.kind))pick=x.choices.indexOf(c);
        if(s.phase==='play' && x.kind==='line' && c==='R' && x.choices.filter(v=>v.startsWith((6-i)+' → ')).length===1)pick=x.choices.findIndex(v=>v.startsWith((6-i)+' → '));
        const dot=pick<0?node(board,'span','cell '+(mark<0?'':c),mark<0&&c!=='H'?c:''):
          button(board,'cell target'+(mark<0?'':' checker '+c),mark<0?c:'',()=>{if(machine.act('pick',pick))render(true);});
        if(pick>=0){dot.tabIndex=-1;targets.push({dot,pick});}
        labels[i]=dot;
        if(c==='P')pawn=dot;
        if(c==='H')dot.className='cell H';
        if(won&&((c!==x.cells[i]&&['P','R','H','★'].includes(c))||i===x.glow)){
          dot.className+=' win'; dot.style.outline='2px solid #ffe7a7';dot.style.outlineOffset='3px';
        }
        dot.style.left=xx+'%'; dot.style.top=yy+'%';
        dot.setAttribute('aria-label',c==='H'?(lang?'Pinned':'Hapis'):pick>=0?x.choices[pick]:mark<0?c||tr[9]:tr[6+mark]);
        if(x.kind==='hex'){dot.style.width='56px';dot.style.height='63px';dot.style.borderRadius='0';dot.style.clipPath='polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)';}
      });
      if(pawn&&targets.length===x.choices.length)draggable(pawn,board,targets);
      bind3();
    }
    function render(focus) {
      if(cancelDrag)cancelDrag();
      const s=machine.state(),x=s.task;
      box.textContent='';
      const head=node(box,'header');
      identity(head,s);
      node(head,'p',s.phase==='done'?'success':'',s.phase==='done'&&item.end?item.end[lang]:x.text[lang]);
      const board=node(box,'div','board');draw(board,x,s);
      const panel=node(box,'div','panel');
      panel.setAttribute('aria-live','polite');
      if(s.phase!=='play'){
        const feedback=s.phase==='miss'?x.tip[lang]:s.phase==='done'?(lang?'Challenge complete!':'Görev tamamlandı!'):tr[1];
        node(panel,'p','feedback',feedback);
      }else{
        const progress=node(panel,'div','progress');
        for(let i=0;i<s.total;i++)node(progress,'i',i<s.step?'earned':i===s.step?'current':'pending');
      }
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
    return {pause(on){if(gpu)gpu.pause(on);if(on&&cancelDrag)cancelDrag();machine.act(on?'pause':'resume');stage.style.pointerEvents=on?'none':'';},
      destroy(){if(gpu)gpu.dispose();if(cancelDrag)cancelDrag();machine.act('close');root.removeEventListener('resize',resize);host.remove();}};
  }
  const api={check,session,mount};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AlpayboraPlayable=api;
})(typeof window==='undefined'?{}:window);
