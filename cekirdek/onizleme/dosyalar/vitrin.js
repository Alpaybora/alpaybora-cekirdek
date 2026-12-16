'use strict';
// Bu dosya yalnız kayıt aracının hazırladığı kopyada yüklenir.
(() => {
  const script = document.currentScript, q = new URLSearchParams(location.search);
  const id = q.get('vitrin'), dil = q.get('dil');
  if (!id || id !== script.dataset.oyun || !['tr', 'en'].includes(dil)) return;
  const plan = JSON.parse(script.dataset.plan);
  if (plan.oyun !== id || plan.ms < 25000 || plan.ms > 28000) throw Error('Vitrin planı geçersiz');
  const cfg = window.GAMECFG;
  if (cfg.DEV_TOOLS || cfg.DENEME_ALIM || cfg.TUM_ESYA) throw Error('Deneme ayarları açık');
  cfg.NO_ADS = true;
  const C = window.Capacitor;
  const native = C && C.isNativePlatform();
  const fs = (method, file, data) => C.nativePromise('Filesystem', method,
    { directory: 'CACHE', path: 'vitrin-' + file, encoding: 'utf8', data });
  async function bildir(file, value) {
    const data = JSON.stringify(value);
    if (native) await fs('writeFile', file, data);
    document.documentElement.dataset[file] = data;
  }
  const hata = e => bildir('hata', String(e.stack || e.message || e));
  addEventListener('error', e => { if (e.message) hata(e); });
  addEventListener('unhandledrejection', e => hata(e.reason));
  // Kayıt her zaman boş bir simülatör uygulama alanında başlar.
  localStorage.setItem(cfg.id + '-ayar', JSON.stringify({ lang: dil, sound: false, haptic: false, voice: false, notKapali: true }));
  const timer=window.setTimeout.bind(window);
  const wait = ms => new Promise(resolve => timer(resolve, ms));
  const oran = native ? Number(script.dataset.oran || 1) : 1;
  function random(n) { return () => ((n = Math.imul(1664525, n) + 1013904223 >>> 0) / 4294967296); }
  function check(ok, msg) { if (!ok) throw Error(msg); }
  async function run({ S, GAME, sonuc, carsi }) {
    const R = window.Rules;
    check(R && R.aiMove && R.play, 'Kural bağdaştırıcısı eksik');
    let G, rnd, start, maxLag = 0;
    const iz = [];
    function next(visible) {
      const m = R.aiMove(G, rnd);
      check(m && (!R.legal || R.legal(G, m)), 'Geçersiz hamle ' + G.ply);
      const before = G.ply;
      if (!visible) R.play(G, m);
      else if (GAME.vitrinAdim) GAME.vitrinAdim(G, m);
      else { GAME.netMove(G, m, G.turn === 0); S.render(); }
      check(G.ply === before + 1, 'Oyun ilerlemedi ' + before);
      return m;
    }
    // Kayıt sırasında maçın başından tekrar hesaplamak WebView'i duraklatabilir.
    // Her kesitin kendi gerçek oyun nesnesini ve ilerlemiş RNG'sini önceden hazırla.
    const kesitler = new Map();
    for (const {ply} of plan.akis) {
      if (ply == null) continue;
      rnd = random(plan.seed);
      G = GAME.create({mode:'ai', k:plan.k, stage:GAME.stages[plan.k], rnd:() => plan.seed / 4294967296});
      G.mode = 'ai'; G.agSay = 1; G.k = plan.k; G.fee = G.prize = 0;
      G.players.forEach(p => { p.name = tx(p.name); });
      while (G.ply < ply) next(false);
      check(GAME.valid(G) && G.ply === ply, 'Geçersiz kesit');
      kesitler.set(ply, {G, rnd});
    }
    function at(ply) {
      Kit.gen++;
      Kit.closeDlg();
      S.say('');
      ({G, rnd} = kesitler.get(ply));
      S.G = G;
      GAME.reset(G, S);
      S.render();
      // İki ayrı oyun anı arasında pullar hayalî yollar izlemesin.
      document.getAnimations().forEach(a => {
        if (a.transitionProperty && a.effect.target?.closest('.ck')) a.finish();
      });
    }
    Kit.settings.notKapali = true;
    Kit.toast = () => {};
    at(plan.akis[0].ply);
    await document.fonts.ready;
    await wait(600);
    const splash = document.querySelector('#gbSplash');
    if (splash) splash.dispatchEvent(new Event('pointerdown'));
    await wait(1250);
    check(!document.querySelector('#gbSplash'), 'Açılış kapanmadı');
    check(document.documentElement.lang === dil, 'Dil uyuşmuyor');
    if (native) await C.nativePromise('StatusBar','hide',{animation:'NONE'}).catch(()=>{});
    await bildir('hazir', {id, dil});
    if (native) {
      const end = Date.now() + 60000;
      while (true) {
        try { if ((await fs('readFile','basla')).data.trim() === id) break; } catch (_) {}
        check(Date.now() < end, 'Kayıt başlatılmadı');
        await wait(100);
      }
    }
    // Simülatörde gerçek uygulamaya daha fazla çizim süresi tanı.
    // FFmpeg aynı katsayıyla kaydı normal oyun hızına döndürür.
    const normalTimer=window.setTimeout;
    if (oran>1) {
      window.setTimeout=(fn,ms,...args)=>timer(fn,ms*oran,...args);
      const yavaslat=e=>{
        for(const a of e.target.getAnimations()) {
          if(a.playbackRate===1) a.playbackRate=1/oran;
        }
      };
      document.addEventListener('transitionrun',yavaslat,true);
      document.addEventListener('animationstart',yavaslat,true);
    }
    start = performance.now();
    const elapsed=()=>(performance.now()-start)/oran;
    const until = async ms => {
      await wait(Math.max(0, start + ms*oran - performance.now()));
      maxLag = Math.max(maxLag, elapsed() - ms);
      check(maxLag < 320, 'Senaryo gecikti ' + maxLag);
      check(!document.querySelector('#adband:not([hidden]),[role=alert],#gbNot.on'), 'Kayıtta engel var');
    };
    for (const shot of plan.akis) {
      await until(shot.ms);
      if (shot.pencere) {
        if (shot.pencere === 'sonuc') { check(GAME.over(G), 'Maç bitmedi'); sonuc(); }
        else if (shot.pencere === 'carsi') carsi(shot.kat);
        else throw Error('Bilinmeyen pencere');
        check(Kit.dlg.kind === shot.pencere, 'Pencere açılamadı');
        if (shot.kart) {
          const card = document.querySelector(shot.kart);
          check(card, 'Tahta bulunamadı');
          card.scrollIntoView({block:'center', inline:'center', behavior:'instant'});
          await wait(350);
          const r = card.getBoundingClientRect();
          check(r.left >= -1 && r.right <= innerWidth+1 && r.top >= 0 && r.bottom <= innerHeight, 'Tahta ekran dışında');
        }
        iz.push([shot.ms, shot.pencere]);
        continue;
      }
      if (shot.ply != null && G.ply !== shot.ply) {
        at(shot.ply);
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      }
      for (let i = 0; i < shot.adet; i++) {
        if (i) await until(shot.ms + i * shot.adim);
        check(!Kit.dlg.kind, 'Beklenmeyen pencere ' + Kit.dlg.kind);
        const m = next(true);
        if (shot.hamle) check(m.f===shot.hamle[0] && m.t===shot.hamle[1], 'Hamle uyuşmuyor');
        if (!i && shot.zar) {
          const d=G.dice;
          const zar=d && (Array.isArray(d.v) ? d.v : [d.start||d.a,d.start||d.b]);
          check(zar && zar.length===shot.zar.length && zar.every((v,i)=>v===shot.zar[i]), 'Zar uyuşmuyor');
        }
        iz.push([Math.round(elapsed()), G.ply, G.turn, m.f, m.t]);
      }
      if (shot.devir) check(G.turn !== G.roller && G.dice, 'Devir yok');
      if (shot.puan) check(G.players[0].score === shot.puan && GAME.over(G), 'Sonuç uyuşmuyor');
    }
    await until(plan.ms);
    window.setTimeout=normalTimer;
    await bildir('bitti', { id, dil, maxLag, iz });
  }
  window.KitVitrin = { baslat: ctx => run(ctx).catch(hata) };
})();
