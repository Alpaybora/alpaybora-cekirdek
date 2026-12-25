'use strict';
// Oyun Çekirdeği · temel araçlar: kayıt deposu, ses, titreşim, seslendirme, küçük yardımcılar.
// Ses ve titreşim Çintemani'den, seslendirme ve zafer/yenilgi ezgileri Oyun2'den alındı.
const Kit = { cfg: window.GAMECFG || { id: 'oyun', DEV_TOOLS: true, SAVE_VERSION: 1 } };
initLang(); fixSignedNumbers();

Kit.NS = 'http://www.w3.org/2000/svg';
Kit.$ = s => document.querySelector(s);
Kit.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
Kit.fmt = n => Number(n).toLocaleString(I18N.locale);
// Hafif görünümde açılış kararı verilirken de true döner: oyun 3B sahneyi hiç yüklemez, yerine hafifAcilis (aşağıda) sabit görüntüyü koyar.
Kit.calm = () => (!!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || !!(Kit.goruntu && Kit.goruntu.acilisBekler);
Kit.native = name => { const C = window.Capacitor; return C && C.Plugins && C.Plugins[name] ? C.Plugins[name] : null; };
Kit.svgEl = (name, attrs, parent) => { const e = document.createElementNS(Kit.NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
// Gün hesabı: günlük hediye ve seriler için. Cihaz saati geri alınırsa (clockBack) seri işlemez.
Kit.dayStr = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
// Tek yönlü saat (açık kapatma, 21 Kasım 2026): cihaz saati geri alınsa da oyunun saati geri gitmez. Günlük hediye, abonelik süresi,
// süreli hediye, sezon ve günlük sınırlar bu saati kullanır; saati geri alıp hediyeyi yeniden almak ya da süreyi uzatmak işe yaramaz.
Kit.clock = { max: 0 };
Kit.now = () => { const t = Date.now(); if (t > Kit.clock.max) Kit.clock.max = t; return Kit.clock.max; };
Kit.today = () => Kit.dayStr(new Date(Kit.now()));
Kit.yesterday = () => { const d = new Date(Kit.now()); d.setDate(d.getDate() - 1); return Kit.dayStr(d); };
// Bağlantı: çevrimdışıyken yalnız alıştırma oynanır (kullanıcı, 21 Kasım 2026). Uygulamada Capacitor Network eklentisi varsa o kullanılır.
Kit.net0 = { on: navigator.onLine !== false };
Kit.online = () => Kit.net0.on;
(function () {
  const set = on => { if (on === Kit.net0.on) return; Kit.net0.on = on; document.dispatchEvent(new CustomEvent('kit-baglanti', { detail: on })); };
  window.addEventListener('online', () => set(true)); window.addEventListener('offline', () => set(false));
  const N = Kit.native('Network');
  if (N && N.getStatus) { N.getStatus().then(s => set(!!s.connected), () => {}); if (N.addListener) N.addListener('networkStatusChange', s => set(!!s.connected)); }
})();
// Kayıt imzası: kayıt dosyası elle değiştirilirse fark edilir (kesin koruma değildir; kesin denetim sunucuda olur).
Kit.sign = function (s) {
  const salt = 'gb\u00b7' + Kit.cfg.id + '\u00b77', t = salt + s + salt; let a = 0x811c9dc5, b = 0x6b43a9b5 ^ t.length;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ (c + i), 2246822519); b ^= b >>> 13; }
  return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36);
};
// Mağaza bağlantısı yokken deneme alımı ve sahte reklam yalnız prototipte (DENEME_ALIM ya da DEV_TOOLS) çalışır; yayında hiçbir şey bedava verilmez.
// 3B çizici düştü (telefon arka plana atılınca WebGL bağlamı kopar): oyun yedek görünüme döner, burası 3B'yi yeniden açar. ad: sahnenin adı; ac: 3B'yi
// yeniden kuran işlev. Sayfa görünürken artan aralıkla en çok beş kez denenir; bir dakika sorunsuz çalışınca sayaç sıfırlanır. false: artık denenmez.
Kit.dus3B = (ad, ac) => {
  const d = (Kit.dus3B.d = Kit.dus3B.d || {})[ad] = Kit.dus3B.d[ad] || { say: 0, tekrar: 0, iyi: 0 };
  clearTimeout(d.tekrar); clearTimeout(d.iyi); if (d.say >= 5) return false; d.say++;
  d.tekrar = setTimeout(function dene() {
    if (document.hidden) { document.addEventListener('visibilitychange', dene, { once: true }); return; }
    d.iyi = setTimeout(() => { d.say = 0; }, 60000); ac();
  }, 400 * d.say);
  return true;
};
Kit.trialOK = () => !!(Kit.cfg.DENEME_ALIM || Kit.cfg.DEV_TOOLS);
// Reklam var mı (Ters Tavla v51'den): prototipte deneme reklamı; mağaza sürümünde yalnız STORE.ads içinde gerçek AdMob kimliği varsa. Yoksa kuşak, "Reklamsız" ürünü ve reklam izle düğmeleri gizlenir.
Kit.reklamVar = () => { if (Kit.cfg.NO_ADS) return false; if (Kit.trialOK()) return true; const a = Kit.cfg.STORE && Kit.cfg.STORE.ads, ok = x => !!(x && (x.banner || x.rewarded)); return !!(a && (ok(a.ios) || ok(a.android))); };
// Oyun değişince (yeni oyun, yeni el) bekleyen zamanlayıcılar geçersiz kalır: later() yalnızca aynı kuşakta çalışır.
Kit.gen = 0;
Kit.later = (fn, ms) => { const g = Kit.gen; setTimeout(() => { if (g === Kit.gen) fn(); }, ms); };

// ---------- Kayıt deposu ----------
// Bütün anahtarlar oyunun kimliğiyle başlar (ornek-ilerleme, ornek-oyun...), böylece oyunlar birbirinin kaydına karışmaz.
Kit.store = {
  key: k => Kit.cfg.id + '-' + k,
  get(k, dflt) { try { const v = JSON.parse(localStorage.getItem(this.key(k)) || 'null'); return v == null ? dflt : v; } catch (err) { return dflt; } },
  set(k, v) { try { localStorage.setItem(this.key(k), JSON.stringify(v)); } catch (err) {} },
  del(k) { try { localStorage.removeItem(this.key(k)); } catch (err) {} }
};
Kit.settings = Object.assign({ sound: true, haptic: true, voice: false, lang: null }, Kit.store.get('ayar', {}));
Kit.saveSettings = () => Kit.store.set('ayar', Kit.settings);

// ---------- Hafif görünüm (26 Aralık 2026; kullanıcı: "eski telefonlarda oynamak zor") ----------
// Ayar: Kit.settings.goruntu = 'oto' | 'yuksek' | 'hafif' (Yeni oyun > Diğer ayarlar ve Profil). 'oto'da ağır kalan cihaz kendiliğinden hafife geçer:
//  - belleği 2 GB ya da altı olan, Android 8 / iOS 14 ve öncesi telefon ilk açılıştan başlayarak;
//  - ötekilerde ölçülerek: açılış 4,5 sn'den uzun donarsa ya da oyunda 4 saniyelik iki pencere üst üste saniyede 24 karenin altında kalırsa.
// Hafifken: 3B açılış yerine game/acilis-kare.webp (aynı sahnenin son karesi) ve müziği; bulanıklık, gölge süzgeci ve canlı zemin katmanları kapalı;
// zarı klasik animasyon atar. Kural, rakip ve kayıt değişmez. Oyunlar Kit.goruntu.hafif() ile sorar, 'kithafif' olayıyla geçişi öğrenir.
Kit.goruntu = (function () {
  const oto = { agir: !!Kit.store.get('agir', 0) };
  const sec = () => { const v = Kit.settings.goruntu; return v === 'yuksek' || v === 'hafif' ? v : 'oto'; };
  const eski = () => {
    const u = navigator.userAgent || '', a = /Android (\d+)/.exec(u), i = /(?:iPhone|iPad|iPod).*? OS (\d+)_/.exec(u);
    return (navigator.deviceMemory > 0 && navigator.deviceMemory <= 2) || (!!a && +a[1] <= 8) || (!!i && +i[1] <= 14);
  };
  const eskiCihaz = eski();
  const hafif = () => { const v = sec(); return v === 'hafif' || (v === 'oto' && (oto.agir || eskiCihaz)); };
  const G = { hafif: hafif, secim: sec, acilisBekler: hafif() };
  setTimeout(() => { G.acilisBekler = false; }, 30000);
  // Süzgeçler: stil sayfalarındaki bulanıklık ve gölge süzgeçleri kaldırılır (renk süzgeçleri, ör. soluk düğme, kalır). Geri dönüş sayfa yenilenerek olur.
  const sade = f => f.replace(/(?:drop-shadow|blur)\((?:[^()]|\([^()]*\))*\)/g, '').trim();
  function kurallar(L) {
    for (let i = 0; i < L.length; i++) {
      const r = L[i], st = r.style;
      if (st) {
        if (st.filter && /drop-shadow|blur/.test(st.filter)) st.setProperty('filter', sade(st.filter) || 'none', st.getPropertyPriority('filter'));
        for (const k of ['backdrop-filter', '-webkit-backdrop-filter']) if (st.getPropertyValue(k)) st.removeProperty(k);
      }
      if (r.cssRules && !/^@(-webkit-)?keyframes/.test(r.cssText.slice(0, 20))) { try { kurallar(r.cssRules); } catch (err) {} }
    }
  }
  const bakilan = [];
  function suz() { for (const s of Array.from(document.styleSheets)) { if (bakilan.indexOf(s) >= 0) continue; try { kurallar(s.cssRules); bakilan.push(s); } catch (err) {} } }
  function uygula() {
    document.documentElement.classList.add('hafif');
    if (!document.getElementById('hafifStil')) {
      const st = document.createElement('style'); st.id = 'hafifStil';
      st.textContent = 'html.hafif #zemFx,html.hafif .zfx,html.hafif .mfx,html.hafif #gbAmb>i{display:none!important}html.hafif .hk .hkr{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover}'
        + 'html.hafif .hk:not(.out){opacity:1!important;visibility:visible!important}';
      document.head.appendChild(st);
    }
    suz(); if (document.readyState !== 'complete') window.addEventListener('load', () => { suz(); setTimeout(suz, 1500); }); else setTimeout(suz, 1500);
  }
  if (hafif()) uygula();
  function agirla(neden) {
    if (sec() !== 'oto' || oto.agir) return; oto.agir = true; Kit.store.set('agir', 1);
    if (eskiCihaz) return;
    uygula(); window.dispatchEvent(new Event('kithafif')); if (Kit.olc) Kit.olc('hafif_' + neden);
    const soyle = n => { if (!n) return; if (!Kit.toast || (Kit.dlg && Kit.dlg.kind) || document.querySelector('[id$="Splash"],#ybKutla')) { setTimeout(() => soyle(n - 1), 1500); return; }
      Kit.toast(tx('Oyun bu telefonda daha akıcı olsun diye hafif görünüme geçti. Profil > Görüntü ayarından değiştirebilirsin.'), 5200); };
    soyle(400);
  }
  G.sec = v => {
    const once = hafif(); Kit.settings.goruntu = v; if (v === 'oto') { oto.agir = false; Kit.store.del('agir'); }   // Otomatik seçilince cihaz yeniden ölçülür
    Kit.saveSettings(); return once !== hafif();
  };
  G.html = () => Kit.seg('goruntu', tx('Görüntü'), [['oto', tx('Otomatik')], ['yuksek', tx('Yüksek')], ['hafif', tx('Hafif')]], sec())
    + '<p class="note">' + (sec() === 'oto' ? (hafif() ? tx('Otomatik: bu telefonda hafif görünüm açık.') : tx('Otomatik: oyun yavaşlarsa hafif görünüme geçer.')) : sec() === 'hafif' ? tx('Hafif: 3B açılış ve süsler kapalı, oyun daha akıcı.') : tx('Yüksek: bütün 3B sahneler ve süsler açık.')) + '</p>';
  // Ölçüm. kareler: [geçen süre] listesi; donma: 0,1 saniyeyi aşan karelerin toplamı.
  G.yavasAcilis = L => L.length > 0 && L.reduce((t, d) => t + (d > 100 ? d : 0), 0) > 4500;
  let olcer = 0, acKare = null, once = 0, pen = { n: 0, t: 0 }, kotu = 0, iyi = 0;
  function say(n) {
    const d = n - once; once = n; olcer = requestAnimationFrame(say);
    if (document.hidden || d > 20000 || d < 0) { pen = { n: 0, t: 0 }; return; }
    if (acKare) { acKare.push(d); return; }
    if (document.querySelector('#ybKutla')) return;
    pen.n++; pen.t += d; if (pen.t < 4000) return;
    if (pen.n * 1000 / pen.t < 24) kotu++; else { kotu = 0; iyi++; }
    pen = { n: 0, t: 0 };
    if (kotu >= 2) { cancelAnimationFrame(olcer); agirla('oyun'); } else if (iyi >= 15) cancelAnimationFrame(olcer);   // bir dakika akıcı: ölçüm biter
  }
  const olcum = () => sec() === 'oto' && !hafif() && !(Kit.cfg && Kit.cfg.NO_HAFIF) && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (olcum()) setTimeout(() => { once = performance.now(); olcer = requestAnimationFrame(say); }, 0);
  document.addEventListener('visibilitychange', () => { once = performance.now(); pen = { n: 0, t: 0 }; });
  // Açılış öğesi sayfaya eklenince çağrılır (acilisMuzigi). Hafifken oyunun öğesi yerine aynı yazıları taşıyan sabit sahne konur; değilse donma ölçülür.
  G.acilis = el => {
    if (!hafif() || el.classList.contains('hk')) {
      if (olcum() && !acKare) {
        acKare = []; const bak = setInterval(() => { if (el.isConnected && !el.classList.contains('out') && !el.classList.contains('sabit')) return; clearInterval(bak); const L = acKare; acKare = null; if (G.yavasAcilis(L)) { cancelAnimationFrame(olcer); agirla('acilis'); } }, 250);
      }
      G.acilisBekler = false; return el;
    }
    G.acilisBekler = false;
    const y = el.cloneNode(true), sk = y.querySelector('.sk'), im = document.createElement('img');
    y.classList.add('sabit', 'hk'); if (sk) sk.innerHTML = '';
    im.className = 'hkr'; im.alt = ''; im.onerror = () => { im.remove(); if (sk) sk.innerHTML = '<img src="icon.svg" alt="">'; };
    im.src = 'game/acilis-kare.webp'; y.insertBefore(im, y.firstChild);
    let gitti = false; const git = () => { if (gitti) return; gitti = true; y.classList.add('out'); setTimeout(() => y.remove(), 600); };
    y.addEventListener('pointerdown', git); setTimeout(git, 4200);
    if (el.parentNode) el.parentNode.replaceChild(y, el);
    return y;
  };
  return G;
})();

// ---------- Ses ----------
// Sesler dosya değil, anında üretilen kısa tonlardır; uygulama boyutunu büyütmez, internetsiz çalışır.
let actx = null;
Kit.audio = function () {
  if (!Kit.settings.sound) return null;
  try {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; actx = new AC(); }
    if (actx.state === 'suspended' || actx.state === 'interrupted') { const p = actx.resume(); if (p && p.catch) p.catch(() => {}); }
  } catch (err) { return null; }
  return actx;
};
// f0: başlangıç frekansı, f1: bitiş (0 ise sabit), dur: saniye
Kit.tone = function (f0, f1, dur, type, vol, delay) {
  const a = Kit.audio(); if (!a) return;
  try {
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
  } catch (err) {}
};
// Hazır sesler. Oyun kendi seslerini Kit.SFX'e ekler ya da var olanı değiştirir: Kit.SFX.place = () => Kit.tone(...).
const tone = Kit.tone;
Kit.SFX = {
  place: () => tone(620, 360, 0.09, 'triangle', 0.25),
  opp: () => tone(420, 260, 0.09, 'triangle', 0.15),
  good: () => { tone(523, 0, 0.1, 'triangle', 0.12); tone(784, 0, 0.16, 'triangle', 0.12, 0.09); },
  bonus: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0, 0.24, 'sine', 0.22, i * 0.08)),
  bad: () => tone(170, 110, 0.18, 'sawtooth', 0.1),
  take: () => tone(480, 660, 0.07, 'sine', 0.18),
  pass: () => tone(300, 220, 0.12, 'sine', 0.12),
  tick: () => tone(980, 0, 0.04, 'square', 0.05),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0, 0.3, 'triangle', 0.2, i * 0.11)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0, 0.32, 'triangle', 0.17, i * 0.16)),
  round: () => { tone(523, 0, 0.18, 'triangle', 0.16); tone(784, 0, 0.24, 'triangle', 0.16, 0.14); },
  star: () => { tone(1047, 0, 0.12, 'sine', 0.1, 0.1); tone(1319, 0, 0.2, 'sine', 0.1, 0.2); },
  intro: () => { tone(150, 620, 0.6, 'sine', 0.13); [392, 440, 494, 523, 587, 659].forEach((f, i) => tone(f, 0, 0.14, 'triangle', 0.11, 0.12 + i * 0.09)); [523, 659, 784, 1047].forEach(f => tone(f, 0, 0.7, 'triangle', 0.1, 1.15)); },
  coins: () => { for (let i = 0; i < 9; i++) tone(1568 + (i % 4) * 262, 0, 0.09, 'sine', 0.1, 0.45 + i * 0.07); },
  ad: () => { tone(660, 880, 0.12, 'sine', 0.14); tone(880, 1320, 0.16, 'sine', 0.14, 0.13); },
  // Zafer: üç kısa vuruş, uzun majör akor ve üstünde parıltı. Yenilgi: alçak davul, inen minör ezgi.
  fanfare: () => { [0, 0.13, 0.26].forEach(d => tone(523, 0, 0.1, 'square', 0.05, 0.1 + d)); [523, 659, 784, 1047].forEach(f => tone(f, 0, 0.9, 'triangle', 0.1, 0.52)); [1319, 1568, 2093].forEach((f, i) => tone(f, 0, 0.22, 'sine', 0.08, 0.7 + i * 0.11)); },
  doom: () => { tone(110, 38, 0.5, 'sine', 0.3, 0.1); [[392, 0, 0.4], [370, 0.42, 0.4], [311, 0.84, 0.44], [262, 1.3, 1.1]].forEach(n => tone(n[0], 0, n[2], 'sawtooth', 0.05, 0.35 + n[1])); }
};
// ---------- Standart ses seti (8 Aralık 2026) ----------
// Her oyuncuya bedava verilen kayıtlı sesler: kit/ses/*.mp3 (sentezle üretildi, telifsiz; kaynak: araclar/ses-uret.py).
// Kit.sfx(ad) önce standart dosyayı çalar; dosya henüz yüklenmediyse ya da açılamadıysa oyunun kendi tonuna (Kit.SFX) düşer.
// Oyuncu çarşıdan başka bir ses (ör. taş sesi paketi) seçtiyse oyun Kit.sesOzel = ad => true döndürür; o ad için oyunun sesi çalar.
// Yeni oyunlar doğrudan Türkçe adları da kullanabilir: Kit.sfx('zarAt'), Kit.sfx('pulKoy') ... Döngü: const dur = Kit.sesDongu('zarDon'); dur();
const KIT_YOL = (function () { try { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, '') : 'kit/'; } catch (err) { return 'kit/'; } })();
// Yeni yıl kutlaması (yilbasi.js): yalnız dönem yakınken yüklenir; dosya gelmezse oyun etkilenmez.
try { const ay = new Date().getMonth(); if (ay === 11 || ay === 0) { const s = document.createElement('script'); s.src = KIT_YOL + 'yilbasi.js'; document.head.appendChild(s); } } catch (err) {}
const KIT_SES = { yuklu: {}, istendi: false };
// ad: [dosya, ses düzeyi, hız]
Kit.SES_STD = {
  zarSalla: ['zar_sallama', 0.9], zarAt: ['zar_atma', 1], zarDon: ['zar_donme_dongu', 0.5], zarDur: ['zar_durma_1', 0.9], zarDur2: ['zar_durma_2', 0.9],
  cift: ['cift_zar', 0.9], dugme: ['dugme', 0.6], pulKoy: ['pul_koyma', 1], pulKay: ['pul_kayma', 0.9], pulTopla: ['pul_toplama', 0.9],
  pulKir: ['pul_kirma', 0.8], kapi: ['kapi_alma', 0.8], kazan: ['oyun_kazanma', 0.85], mars: ['mars', 0.85], kilPayi: ['kil_payi', 0.7],
  kirilma: ['kirilma', 0.8], sira: ['sira_degisimi', 0.6], skor: ['skor_sayaci', 0.7],
  // çekirdeğin ve oyunların eski adları
  place: ['pul_koyma', 1], opp: ['pul_koyma', 0.7, 0.94], tak: ['pul_koyma', 1], tik: ['pul_koyma', 0.9, 1.3],
  dice: ['zar_atma', 1], take: ['dugme', 0.6], tap: ['dugme', 0.5], good: ['pul_kirma', 0.7], bonus: ['pul_kirma', 0.8],
  bad: ['kirilma', 0.6], pass: ['kil_payi', 0.6], round: ['sira_degisimi', 0.6], chime: ['sira_degisimi', 0.6],
  coins: ['skor_sayaci', 0.6], win: ['oyun_kazanma', 0.85], fanfare: ['oyun_kazanma', 0.85], lose: ['kirilma', 0.8]
};
Kit.sesOzel = Kit.sesOzel || (() => false);
function kitSesYukle(a) {
  if (KIT_SES.istendi || !window.fetch) return; KIT_SES.istendi = true;
  const adlar = {}; Object.keys(Kit.SES_STD).forEach(k => { adlar[Kit.SES_STD[k][0]] = 1; });
  Object.keys(adlar).forEach(d => {
    fetch(KIT_YOL + 'ses/' + d + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => { const p = a.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); }))
      .then(buf => { KIT_SES.yuklu[d] = buf; }).catch(() => {});
  });
}
function kitSesCal(ad, dongu) {
  const s = Kit.SES_STD[ad]; if (!s) return null;
  const a = Kit.audio(); if (!a) return dongu ? null : true;   // ses kapalıysa sessiz kal, tona da düşme
  kitSesYukle(a); const buf = KIT_SES.yuklu[s[0]]; if (!buf) return null;
  try {
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = buf; src.loop = !!dongu; src.playbackRate.value = s[2] || 1; g.gain.value = s[1] == null ? 1 : s[1];
    src.connect(g); g.connect(a.destination); src.start(); return src;
  } catch (err) { return null; }
}
Kit.sfx = name => {
  try { if (!Kit.sesOzel(name) && kitSesCal(name)) return; } catch (err) {}
  try { Kit.SFX[name](); } catch (err) {}
};
Kit.sesDongu = name => { const src = kitSesCal(name, true); return () => { try { if (src && src.stop) src.stop(); } catch (err) {} }; };

// ---------- Açılış müziği (17 Aralık 2026) ----------
// Her oyunun kendi müziği game/ses/acilis.mp3'tedir (araclar/acilis-muzik-uret.py, telifsiz sentez).
// 3B açılış sahnesi (id'si "...Splash" ile biten öğe) sayfaya girince kendiliğinden çalar; oyunun game.js'ine dokunulmaz.
// Ses kapalıysa (Kit.settings.sound), "hareketi azalt" açıksa ya da sahne durağansa (.sabit) çalmaz.
// Sahne kapanırken (.out), sayfadan çıkınca ya da uygulama arka plana geçince yumuşakça kısılır.
// Tarayıcı dokunulmadan ses çalmaya izin vermezse (çekirdek 102) sahnenin altında "Ses için dokun" yazar: ilk dokunuş sahneyi kapatmaz, sesi açar ve
// müzik sahnenin o anından başlar; ikinci dokunuş sahneyi geçer. Uygulamada ses baştan açık olduğu için bu yazı görünmez.
// Elle: Kit.acilisMuzigi.cal(oge) / .sus(saniye). Oyunun girisSesi() efektleri bunun üstünde kalır (müzik 0,5 düzeyinde).
Kit.acilisMuzigi = (function () {
  const YOL = KIT_YOL.replace(/kit\/$/, 'game/') + 'ses/acilis.mp3', DUZEY = 0.5;
  let istek = null, calan = null, izle = null, kilit = null;
  const yukle = a => {
    if (!istek) istek = fetch(YOL).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(b => new Promise((ok, no) => { const p = a.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); }))
      .catch(() => null);
    return istek;
  };
  const sus = (sn) => {
    const c = calan; calan = null; if (izle) { izle.disconnect(); izle = null; }
    if (kilit) kilit();
    if (!c || !c.src) return;
    try {
      const t = c.a.currentTime, d = sn == null ? 0.5 : sn;
      c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0, t + d);
      setTimeout(() => { try { c.src.stop(); c.g.disconnect(); } catch (err) {} }, d * 1000 + 80);
    } catch (err) {}
  };
  const bitti = el => !el.isConnected || el.classList.contains('out') || (el.classList.contains('sabit') && !el.classList.contains('hk'));
  // Ses kilitliyse ilk dokunuşu yakala. Dokunmatik ekranda izin parmak kalkınca verilir; o yüzden basış yutulur, ses kalkışta açılır.
  const kilitKur = (el, kayit, basla) => {
    const a = kayit.a, acik = () => a.state === 'running';
    const yazi = document.createElement('div'); yazi.textContent = tx('Ses için dokun');
    yazi.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(74px + env(safe-area-inset-bottom, 0px));z-index:9;text-align:center;pointer-events:none;font:600 15px/1.3 Figtree,system-ui,sans-serif;color:#fff;text-shadow:0 1px 6px #000,0 0 2px #000';
    if (el.classList.contains('hk')) { yazi.style.bottom = 'auto'; yazi.style.top = 'calc(28px + env(safe-area-inset-top, 0px))'; }   // sabit karede yazılar daha aşağıda durabilir
    el.appendChild(yazi);
    let basildi = false;
    const T = ['pointerdown', 'mousedown', 'touchstart'], K = ['pointerup', 'touchend', 'click', 'keydown'];
    let ilk = 0;   // yalnız ilk dokunuş yutulur: ses yine açılmazsa ikinci dokunuş sahneyi geçer
    const yut = e => { if (acik() || (ilk && Date.now() - ilk > 600)) return; if (!ilk) ilk = Date.now(); basildi = true; e.stopPropagation(); };
    const ac = e => { if (e.type !== 'keydown' && basildi) e.stopPropagation(); try { const p = a.resume(); if (p && p.catch) p.catch(() => {}); } catch (err) {} };
    const degisti = () => { if (acik()) { coz(); if (calan === kayit && !bitti(el)) basla(); } };
    const coz = () => { kilit = null; T.forEach(t => window.removeEventListener(t, yut, true)); K.forEach(t => window.removeEventListener(t, ac, true)); a.removeEventListener('statechange', degisti); yazi.remove(); };
    T.forEach(t => window.addEventListener(t, yut, true)); K.forEach(t => window.addEventListener(t, ac, true)); a.addEventListener('statechange', degisti);
    kilit = coz; degisti();
  };
  const cal = el => {
    if (calan || !el || !Kit.settings.sound || Kit.calm()) return;
    const a = Kit.audio(); if (!a) return;
    // Sahne saati: 3B sahne kurulurken ekran donar; o süre müzikten düşülmez (donma en çok 0,1 sn sayılır), yoksa yavaş cihazda müzik hiç çalmıyordu.
    let saat = 0, once = performance.now();
    const kayit = { a: a, src: null, g: null };
    calan = kayit;
    const say = n => { saat += Math.min(0.1, Math.max(0, (n - once) / 1000)); once = n; if (calan === kayit && !kayit.src) requestAnimationFrame(say); };
    requestAnimationFrame(say);
    izle = new MutationObserver(() => { if (bitti(el)) sus(0.5); });
    izle.observe(el, { attributes: true, attributeFilter: ['class'] });
    if (el.parentNode) izle.observe(el.parentNode, { childList: true });
    const basla = () => yukle(a).then(b => {
      if (calan !== kayit || kayit.src) return;
      if (!b || bitti(el) || !Kit.settings.sound) { calan = kayit; sus(0); return; }
      const bas = saat;                 // sahneyle eş gitsin: geç yüklendiyse aradan başla
      if (bas >= b.duration - 0.3) { sus(0); return; }
      const src = a.createBufferSource(), g = a.createGain(), t = a.currentTime;
      src.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(DUZEY, t + (bas > 0.2 ? 0.25 : 0.05));
      src.connect(g); g.connect(a.destination); src.start(t, bas);
      src.onended = () => { if (calan === kayit) { calan = null; if (izle) { izle.disconnect(); izle = null; } } };
      kayit.src = src; kayit.g = g;
    });
    if (a.state === 'running') { basla(); return; }
    yukle(a);
    setTimeout(() => {   // uygulamada ses birkaç yüz milisaniyede kendiliğinden açılır; açılmadıysa tarayıcı kilidi vardır
      if (calan !== kayit || bitti(el)) return;
      if (a.state === 'running') basla(); else kilitKur(el, kayit, basla);
    }, 350);
  };
  try {
    document.addEventListener('visibilitychange', () => { if (document.hidden) sus(0.2); });
    const bul = n => n && n.nodeType === 1 && /Splash$/.test(n.id || '') ? n : null;
    const gozcu = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) { const el = bul(n); if (el) { if (!el.classList.contains('hk')) cal(Kit.goruntu ? Kit.goruntu.acilis(el) : el); return; } } });
    gozcu.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => gozcu.disconnect(), 30000);           // açılış yalnız ilk saniyelerde gelir
  } catch (err) {}
  return { cal: cal, sus: sus };
})();

// ---------- Titreşim ----------
// Uygulamada Capacitor Haptics eklentisi, tarayıcıda (destekliyorsa) navigator.vibrate. kind: 'tap' | 'big' | 'bad'
Kit.buzz = function (kind) {
  if (!Kit.settings.haptic) return;
  try {
    const H = Kit.native('Haptics');
    if (H) {
      const pr = kind === 'big' ? H.notification({ type: 'SUCCESS' }) : kind === 'bad' ? H.notification({ type: 'ERROR' }) : H.impact({ style: 'LIGHT' });
      if (pr && pr.catch) pr.catch(() => {});
    } else if (navigator.vibrate) navigator.vibrate(kind === 'big' ? [18, 40, 28] : kind === 'bad' ? 45 : 12);
  } catch (err) {}
};

// ---------- Seslendirme ----------
// Cihazın kendi konuşma motoruyla. Uygulama paketi kendi motorunu bağlamak isterse window.KIT_SPEAK(metin, dil, 'win' | 'lose') tanımlar.
let voicePrimed = false;
// Kit.voiceOpt = { rate, pitch, vi, g, files }: oyunun seçtiği anlatıcı sesi. mood: 'win' | 'lose' | 'now' (beklemeden). force: ayardan bağımsız (dinleme).
//   files: { 'söz': 'dosya.mp3' } — sözün kaydı varsa cihazın konuşma motoru yerine kayıt çalınır (her telefonda aynı ses).
//   g: 'm' | 'f' istenen ses cinsi; vi: o cinsin sesleri arasında kaçıncısı. Cihazda birden çok ses varsa her anlatıcı ayrı sesle konuşur.
//   Cihaz motorunda pitch ve rate her seste işlemeyebilir (ör. çevrimiçi Google sesleri); bu yüzden önce cihazın kendi (yerel) sesleri seçilir.
const VOX = { list: [], at: 0, audio: null };
function voxLoad() { try { VOX.list = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; } catch (err) { VOX.list = []; } }
try { if (window.speechSynthesis) { voxLoad(); window.speechSynthesis.addEventListener('voiceschanged', voxLoad); } } catch (err) {}
const FEM = /female|kad[ıi]n|woman|yelda|seda|emel|filiz|zeynep|ay[sş]e|elif|melis|nil\b|x-cfs|x-ama|x-efu|samantha|karen|moira|tessa|serena|anna|amelie|monica|paulina|alice|kyoko|mei|sara|zira|hazel|susan|aria|jenny/i;
const MAL = /\bmale|erkek|\bman\b|tolga|ahmet|cem\b|kerem|emre|x-mfm|x-tmc|daniel|alex|fred|thomas|jorge|diego|luca|yuri|otoya|david|mark|george|guy|ryan/i;
const voxSex = v => (FEM.test(v.name) ? 'f' : MAL.test(v.name) ? 'm' : '');
Kit.voices = () => { if (!VOX.list.length) voxLoad(); return VOX.list.filter(x => x.lang && x.lang.replace('_', '-').toLowerCase().startsWith(I18N.lang)); };
function voxPick(o) {
  const all = Kit.voices(); if (!all.length) return null;
  const local = all.filter(v => v.localService), pool = local.length ? local : all;   // yerel seslerde ton ve hız işler
  const same = o.g ? pool.filter(v => voxSex(v) === o.g) : [], any = o.g ? pool.filter(v => !voxSex(v)) : [];
  const L = same.length ? same : any.length ? any : pool;
  return L[(o.vi || 0) % L.length];
}
Kit.speak = function (text, mood, force) {
  if (!force && (!Kit.settings.sound || !Kit.settings.voice)) return;
  try {
    const lang = I18N.locale.split('-u-')[0], o = Kit.voiceOpt || {};
    if (VOX.audio) { try { VOX.audio.pause(); } catch (err) {} VOX.audio = null; }
    const file = o.files && o.files[text];
    const tts = () => {
      if (typeof window.KIT_SPEAK === 'function') { window.KIT_SPEAK(text, lang, mood, o); return; }
      const S = window.speechSynthesis; if (!S || !window.SpeechSynthesisUtterance) return;
      S.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = lang;
      u.rate = Math.max(0.5, Math.min(2, (o.rate || 1.05) * (mood === 'lose' ? 0.92 : 1))); u.pitch = Math.max(0.1, Math.min(2, (o.pitch || 1.2) * (mood === 'lose' ? 0.85 : 1)));
      const v = voxPick(o); if (v) { u.voice = v; u.lang = v.lang; }
      S.speak(u);
    };
    setTimeout(() => {
      if (file) {   // kayıtlı söz: dosya çalınır, açılmazsa konuşma motoruna düşer
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (err) {}
        const a = VOX.audio = new Audio(file); a.volume = 1;
        a.play().catch(() => { if (VOX.audio === a) tts(); }); a.onerror = () => { if (VOX.audio === a) tts(); };
      } else { try { tts(); } catch (err) {} }
    }, mood === 'now' || force ? 0 : mood === 'lose' ? 900 : 700);
  } catch (err) {}
};
// Ses motorunu açma. Tarayıcılar kullanıcı dokunmadan ses başlatmaz; iPhone'da (Safari ve uygulama) bunun için dokunuşun
// BİTMESİ (touchend / click) gerekir, pointerdown yetmez. Ayrıca iPhone'un sessiz düğmesi Web Audio'yu susturur: bunu aşmak için
// sesi hiç duyulmayan bir <audio> parçası çalınır, böylece oturum "medya" sayılır (uygulamada ayrıca yerel kodla da ayarlanır).
// Uygulama arka plana alınıp dönünce motor "interrupted" olabilir; her dokunuşta yeniden denenir.
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let sessiz = null;
function sesAc() {
  try {
    Kit.audio(); if (actx) kitSesYukle(actx);   // standart sesler motor açılır açılmaz yüklenir
    if (actx && actx.state !== 'running') { const p = actx.resume(); if (p && p.catch) p.catch(() => {}); }
    if (actx && !sesAc.tamam) {   // sessiz bir tampon çalmak, iOS'ta motoru kesin açar
      const bf = actx.createBuffer(1, 1, 22050), src = actx.createBufferSource(); src.buffer = bf; src.connect(actx.destination); src.start(0); sesAc.tamam = true;
    }
    if (IOS && Kit.settings.sound) {
      if (!sessiz) { sessiz = new Audio('data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'); sessiz.loop = true; sessiz.setAttribute('playsinline', ''); sessiz.preload = 'auto'; }
      if (sessiz.paused) { const p = sessiz.play(); if (p && p.catch) p.catch(() => {}); }
    }
  } catch (err) {}
}
['touchend', 'click', 'keydown', 'pointerup'].forEach(ad => document.addEventListener(ad, sesAc, { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden) { sesAc.tamam = false; try { if (actx && actx.state !== 'running') actx.resume().catch(() => {}); } catch (err) {} } });
document.addEventListener('pointerdown', () => {
  Kit.audio();
  if (voicePrimed || !Kit.settings.voice) return; voicePrimed = true;
  try { const S = window.speechSynthesis; if (S && window.SpeechSynthesisUtterance) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; S.speak(u); } } catch (err) {}
}, { passive: true });
