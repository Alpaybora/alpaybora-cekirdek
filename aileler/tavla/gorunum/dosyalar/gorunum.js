// Ortak görünüm katmanı (tavlalar, 29 Kasım 2026). Oyunun game.js'inden SONRA yüklenir; bütün tavlalarda aynıdır.
// Dik telefonda üst şerit (oyun adı, Kurallar, Profil, Yeni oyun, Hediye, Mağaza) iki puan kutusunun arasına taşınır; tahtaya yer açılır
// (kullanıcı, 28 Kasım 2026: "menü barları ve oyun ismini ortadaki boşluğa yerleştir"). Yan sütunlu yatay düzende eski yerine döner.
// Görünüm kuralları kit/gorunum.css'te (.scores.ust ...).
(function () {
  'use strict';
  const MQ = window.matchMedia ? matchMedia('not all and (min-aspect-ratio: 11/10) and (min-width: 540px)') : null;   // kit.css'teki yan sütun eşiği
  function ustKur() {
    const sc = document.querySelector('.scores'), top = document.querySelector('.top'), app = document.querySelector('.app');
    if (!sc || !top || !app) return;
    if (!top.querySelector('.kir')) { const k = document.createElement('i'); k.className = 'kir'; k.setAttribute('aria-hidden', 'true'); top.appendChild(k); }
    const c1 = document.getElementById('mid') || document.getElementById('chip1') || null;
    const dar = !!(MQ && MQ.matches);
    if (dar && top.parentNode !== sc) { sc.insertBefore(top, c1); sc.classList.add('ust'); }
    else if (!dar && top.parentNode === sc) { app.insertBefore(top, sc); sc.classList.remove('ust'); }
    if (window.Kit && Kit.fitTop) Kit.fitTop();
  }
  if (MQ) { if (MQ.addEventListener) MQ.addEventListener('change', ustKur); else if (MQ.addListener) MQ.addListener(ustKur); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ustKur); else ustKur();
  setTimeout(ustKur, 300);   // oyun üst şeridi kurduktan sonra bir kez daha
  // Durum satırı tek sütunlu düzende sabit boydadır (gorunum.css §10; kullanıcı, 8 Aralık 2026: tahta oynarken büyüyüp küçülmesin).
  // Satıra sığmayan cümle önce sıkı yazıyla (.sik) yerinde denenir; yine sığmazsa satıra .uzun konur, yazı satırın yerinden yukarıya, şeridin üstüne açılan
  // bilgi kutusuna geçer (tahtayı kapatmaz; 17 Aralık 2026'ya dek yukarı, tahtaya doğru açılıyordu). Satırın boyu değişmez.
  // Ölçüm değişikliğin hemen ardından, çizimden önce yapılır (gözle görülen sıçrama olmaz). Yan sütunlu düzende satır serbest boydadır, .uzun hiç konmaz.
  function durumKur() {
    const st = document.getElementById('status'), row = st && st.closest ? st.closest('.srow') : null;
    if (!row || !window.MutationObserver || row._durum) return; row._durum = 1;
    const olc = () => {   // üç kademe: olduğu gibi sığıyor → dokunma; sıkı yazıyla (.sik) sığıyor → yerinde küçülür; yine sığmıyor → bilgi kutusu (.uzun)
      row.classList.remove('uzun', 'sik'); const h = row.clientHeight + 1; if (st.scrollHeight <= h) return;
      row.classList.add('sik'); if (st.scrollHeight <= h) return;
      row.classList.remove('sik'); row.classList.add('uzun');
    };
    new MutationObserver(olc).observe(st, { childList: true, characterData: true, subtree: true });
    addEventListener('resize', olc); if (MQ) { if (MQ.addEventListener) MQ.addEventListener('change', olc); else if (MQ.addListener) MQ.addListener(olc); }
    olc();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', durumKur); else durumKur();
  // Tahtanın üstündeki geçici uyarı (#gbPass: "kalan zarı rakip oynayacak", "daha oynayabileceğin hamle var") tahtada gösterilmez;
  // aynı yazı ortak bildirimle tahtanın dışında çıkar, oyun uyarıyı kapatınca bildirim de kapanır (kullanıcı, 17 Aralık 2026:
  // "tüm oyunlarda uyarılar ve bildirimlerin yazıları oyun alanı dışında bir yerde yazsın. oynamayı engelliyor."). game.js'e dokunulmaz.
  function uyariKur() {
    const st = document.getElementById('stage'); if (!st || !window.MutationObserver || st._uyari) return; st._uyari = 1;
    let son = '';
    const bak = () => {
      const e = document.getElementById('gbPass'), x = e && !e.hidden ? (e.textContent || '').trim() : '';
      if (x && x !== son) { son = x; if (window.Kit && Kit.toast) Kit.toast(x, 7000); }
      else if (!x && son) { if (window.Kit && Kit.toastKapat) Kit.toastKapat(son); son = ''; }
    };
    new MutationObserver(bak).observe(st, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', uyariKur); else uyariKur();
  if (window.Kit) Kit.gorunum = { ustKur, durumKur, uyariKur };
})();

// El ve parmak örtüsü aynı sayfada. Her satırda altı poz, son iki sırada
// avucun önündeki parmaklar var. Tüm konumlar bileğe göre santimetre.
(function () {
  'use strict';
  const el = new Image(), hareket = matchMedia('(prefers-reduced-motion: reduce)');
  const adres = new URL('zar-eli.webp', document.currentScript.src);
  let bitir = null;
  // Varsayılan açık (24 Aralık 2026; kullanıcı: "tavlada el animasyonunu varsayılan açık yapıp güncelle"). Yalnız "Klasik"i kendi seçen oyuncuda kapalıdır (zarEli === false).
  const acik = () => Kit.settings.zarEli !== false && !(Kit.goruntu && Kit.goruntu.hafif());
  function guncelle() {
    if (acik() && !el.src && !hareket.matches) el.src = adres.href;
    if (bitir) bitir();
  }
  Kit.zarTercihi = {
    html: () => Kit.goruntu && Kit.goruntu.hafif() ? '' : Kit.seg('zar-atis', tx('Zar atışı'), [['klasik', tx('Klasik')], ['el', tx('3B el')]], acik() ? 'el' : 'klasik'),
    sec(deger) {
      Kit.settings.zarEli = deger === 'el';
      Kit.saveSettings();
      guncelle();
    }
  };
  window.addEventListener('kithafif', guncelle);   // hafif görünümde zarı klasik animasyon atar
  guncelle();
  if (hareket.addEventListener) hareket.addEventListener('change', guncelle);
  const sin = Math.sin, cos = Math.cos, pi = Math.PI;
  const sinir = t => Math.min(1, Math.max(0, t));
  function yumusak(t) { t = sinir(t); return t*t*(3-2*t); }
  const ara = (a,b,t) => a+(b-a)*t;

  // Yalnız görüntüdeki değeri oku. Zar üretimi, tohum ve tur zamanlaması oyunda kalır.
  function deger(d) {
    if (d.classList.contains('dimg')) return Number((d.style.backgroundImage.match(/([1-6])\.webp/) || [])[1]);
    if (d.classList.contains('d3')) {
      const x = parseInt(d.style.getPropertyValue('--fx')), y = parseInt(d.style.getPropertyValue('--fy'));
      return x ? (x < 0 ? 3 : 4) : ({0:1,180:6,'-90':2,90:5})[y];
    }
    return d.querySelectorAll('i.on').length;
  }

  // Küpün üç eksenini döndür, yalnız kameraya bakan yüzleri çiz.
  function kup(c, x, y, r, a, b, z, ust, renk) {
    const ca=cos(a), sa=sin(a), cb=cos(b), sb=sin(b);
    const eksen=[[cb,0,-sb],[sa*sb,ca,sa*cb],[ca*sb,-sa,ca*cb]];
    const sag=[0,2,3,1,1,3,2][ust], on=[0,3,1,2,5,6,4][ust];
    c.save(); c.translate(x,y); c.rotate(z); c.scale(r,r);
    for (let i=0; i<3; i++) {
      const n=eksen[i], u=eksen[(i+1)%3], v=eksen[(i+2)%3], s=Math.sign(n[2]);
      if (Math.abs(n[2]) < .005) continue;
      const k=[sag,on,ust][i], sayi=s>0 ? k : 7-k;
      c.save(); c.transform(u[0],u[1],v[0],v[1],n[0]*s,n[1]*s);
      c.lineJoin='round'; c.lineWidth=.26; c.fillStyle=c.strokeStyle=renk[1];
      c.fillRect(-.87,-.87,1.74,1.74); c.strokeRect(-.87,-.87,1.74,1.74);
      const g=c.createLinearGradient(-1,-1,.65,1);
      g.addColorStop(0,renk[0]); g.addColorStop(1,renk[1]);
      c.fillStyle=c.strokeStyle=g; c.lineWidth=.24;
      c.fillRect(-.85,-.85,1.7,1.7); c.strokeRect(-.85,-.85,1.7,1.7);
      const pts=sayi%2 ? [[0,0]] : [];
      if (sayi>1) pts.push([-.51,-.51],[.51,.51]);
      if (sayi>3) pts.push([-.51,.51],[.51,-.51]);
      if (sayi===6) pts.push([-.51,0],[.51,0]);
      for (const [px,py] of pts) {
        c.beginPath(); c.arc(px,py+.03,.17,0,2*pi); c.fillStyle='#fff6'; c.fill();
        c.beginPath(); c.arc(px,py,.16,0,2*pi); c.fillStyle=renk[2]; c.fill();
      }
      c.fillStyle='rgba(22,10,8,'+Math.max(0,.32*(1-Math.abs(n[2]))+.13*n[1]*s)+')';
      c.fillRect(-.96,-.96,1.92,1.92);
      c.restore();
    }
    c.restore();
  }
  function baslat(d, ters) {
    const gb=d.parentElement, sahne=gb.closest('#stage');
    const webgl=!!(sahne && sahne.querySelector('#gb3d'));
    const tahta=webgl ? sahne : gb, adet=d.querySelectorAll('.die').length;
    if (!adet || adet>3 || !tahta.clientWidth) return;
    if (bitir) bitir();
    const kat=document.createElement('canvas'), c=kat.getContext('2d');
    if (!c) return;
    const w=tahta.clientWidth, h=tahta.clientHeight, oran=Math.min(2,devicePixelRatio||1);
    kat.width=Math.round(w*oran); kat.height=Math.round(h*oran);
    kat.className='zarAtisKat'; kat.setAttribute('aria-hidden','true');
    const olcu=Math.min(w*.033,Math.max(w,h)*.0215), isaret=ters?-1:1;
    const alan=gb.getBoundingClientRect(), dis=tahta.getBoundingClientRect();
    const hedefX=Math.max(w*.25,Math.min(w*.75,webgl ? alan.left-dis.left+d.offsetLeft*alan.width/gb.clientWidth : d.offsetLeft));
    const bas=performance.now(), gen=Kit.gen, stil=getComputedStyle(tahta);
    const renk=['hi','face','pip'].map((k,i)=>stil.getPropertyValue('--die-'+k).trim() || ['#fffdf6','#eadbbe','#34232a'][i]);
    const kehribar=gb.classList.contains('g3z');
    const bordo=['#bd5266','#771932','#fff6e7'];
    // Three.js, DOM zarının satır içi görünürlüğünü okuyarak kendi küplerini çizer.
    // Oyun her dönüş adımında bu alanı yenileyebilir.
    let id, son=false, eski=d.style.visibility;
    const gozlem=webgl ? new MutationObserver(() => {
      if (!son && d.style.visibility!=='hidden') {
        eski=d.style.visibility;
        d.style.visibility='hidden';
      }
    }) : null;
    function temizle() {
      if (son) return;
      son=true;
      if (gozlem) {
        gozlem.disconnect();
        const oyun=Kit.shell && Kit.shell.G;
        if (gen===Kit.gen && !(oyun && (oyun.done || oyun.between))) d.style.visibility=eski;
      }
      cancelAnimationFrame(id); kat.remove(); d.classList.remove('zarEliGizle'); d.style.removeProperty('--zar-op');
      document.removeEventListener('pointerdown',temizle,true);
      bitir=null;
    }
    // El ile zar aynı parmak pozunu izler. Bırakma noktasını her zar için
    // ayrı hesapla, serbest uçuşu o konum ve yönelimden başlat.
    function bilek(t) {
      const f=Math.min(35,Math.round(t*45));
      const gir=yumusak(t/.235), cik=yumusak((t-.475)/.317);
      const salla=sin((t-.235)*31)*yumusak(t/.2)*(1-yumusak((t-.31)/.13));
      const ileri=yumusak((t-.327)/.171);
      const bx=1.45+1.1*salla-1.5*ileri+3*cik;
      const by=14+1.5*salla-4*ileri+(h/(2*olcu)+8)*(1-gir+cik);
      const ac=yumusak((f/45-.26)/.31);
      const don=-.35+.13*sin(16*f/45)+.91*ac, eg=.14-.32*ac, yon=.135-.30*ac+.075*sin(f/45*19);
      return {bx,by,don,eg,yon};
    }
    function kare(now) {
      const t=Math.max(0,(now-bas)/1000);
      if (t>=.84 || !d.isConnected || gen!==Kit.gen || w!==tahta.clientWidth || h!==tahta.clientHeight || document.hidden) return temizle();
      const zarlar=d.querySelectorAll('.die');
      if (zarlar.length!==adet) return temizle();
      const f=Math.min(35,Math.round(t*45)), u=f%6*288, v=Math.floor(f/6)*576;
      const {bx,by}=bilek(t);
      c.setTransform(oran,0,0,oran,0,0); c.clearRect(0,0,w,h);
      c.translate(hedefX,h/2); c.scale(isaret*olcu,isaret*olcu);
      if (t<.797) {
        c.save(); c.shadowColor='rgba(14,5,0,.46)'; c.shadowBlur=olcu*oran*1.2;
        c.shadowOffsetY=olcu*oran*.85; c.shadowOffsetX=olcu*oran*.42;
        c.drawImage(el,u,v,288,576,bx-12,by-20,24,48); c.restore();
      }
      const kutu=tahta.getBoundingClientRect();
      for(let j=0;j<adet;j++) {
        const die=zarlar[j], rect=die.getBoundingClientRect();
        const idx=ters ? adet-1-j : j;
        const yarim=adet===3 ? .91 : 1.07;
        const dx=(idx-(adet-1)/2)*(2*yarim+.12);
        const tx=((rect.left+rect.width/2-kutu.left)*w/kutu.width-hedefX)*isaret/olcu;
        const ty=((rect.top+rect.height/2-kutu.top)*h/kutu.height-h/2)*isaret/olcu;
        const birak=.459+.009*idx, sure=t-birak, p=sinir(sure/.304);
        const {bx:wx,by:wy,don,eg,yon}=bilek(Math.min(t,birak));
        const yer=1-(1-p)**1.65;
        const ayril=Math.sin(pi*p)**1.12*(idx-(adet-1)/2);
        const x0=dx*cos(don)+2.74*sin(don), y0=7.11*cos(eg)-(2.74*cos(don)-dx*sin(don))*sin(eg);
        const ax=wx+x0*cos(yon)-y0*sin(yon), ay=wy-x0*sin(yon)-y0*cos(yon);
        const x=ara(ax, tx, yer)+ayril*2.15;
        const y=ara(ay,ty,yer)-1.15*sin(pi*p)+ayril*1.35;
        let z=0;
        for(const [ilk,surec,yukseklik] of [[0,.16,1.55],[.16,.087,.57],[.247,.057,.17]]) {
          const k=sinir((sure-ilk)/surec); z+=4*k*(1-k)*yukseklik;
        }
        const val=deger(die);
        const top=5-j, sag=[0,2,3,1,1,3,2][top], on=[0,3,1,2,5,6,4][top];
        const hedefA=val===on ? pi/2 : val===7-on ? -pi/2 : val===7-top ? pi : 0;
        const hedefB=val===sag ? -pi/2 : val===7-sag ? pi/2 : 0;
        const r=ara(yarim,die.offsetWidth/(2*olcu),p)+.14*z;
        if (sure>0) {
          c.save(); c.translate(x+.23,y+.38+z*.63); c.scale(1.9*r,1.2*r);
          const sh=c.createRadialGradient(0,0,0,0,0,1);
          sh.addColorStop(0,'rgba(15,5,2,'+(.65-.21*z)+')'); sh.addColorStop(1,'rgba(15,5,2,0)');
          c.fillStyle=sh; c.fillRect(-1,-1,2,2); c.restore();
        }
        const q=1-(1-p)**(1.42+.13*idx);
        if (sure<0) {
          c.save(); c.shadowColor='rgba(67,23,12,.47)'; c.shadowBlur=olcu*oran*.5;
          c.shadowOffsetY=.18*olcu*oran; c.fillStyle='#44241866';
          c.fillRect(x-r*.83,y-r*.76,r*1.66,r*1.66); c.restore();
        }
        kup(c,x,y-z*.64,r,-eg*(1-q)+(2*pi+hedefA)*q,don*(1-q)+((j%2?-2:2)*pi+hedefB)*q,
          -yon*(1-q)+(j%2?-1:1)*pi*q,top,kehribar ? ['#e4a659','#944420','#fff6e7'] : die.classList.contains('p1')?bordo:renk);
      }
      if (f<22) c.drawImage(el,u,3457+Math.floor(f/6)*144,288,142,bx-12,by-13.375+1/12,24,142/12);
      const gecis=webgl ? 0 : yumusak((t-.772)/.063);
      kat.style.opacity=1-gecis; d.style.setProperty('--zar-op',gecis);
    }
    function ciz(now) {
      try { kare(now); if (!son) id=requestAnimationFrame(ciz); }
      catch (e) { temizle(); }
    }
    if (gozlem) {
      d.style.visibility='hidden';
      gozlem.observe(d,{attributes:true,attributeFilter:['style']});
    }
    bitir=temizle; tahta.appendChild(kat); d.classList.add('zarEliGizle');
    document.addEventListener('pointerdown',temizle,true); ciz(bas);
  }
  document.addEventListener('animationstart', e => {
    if (e.target.id!=='gbDice' || !/^dfrom[01]$/.test(e.animationName)) return;
    if (acik() && !hareket.matches && el.naturalWidth===1728) baslat(e.target,e.animationName==='dfrom1');
  });
})();

// Kurulum her oyunun kendi amblemini kit'e yazar. Kayıt anahtarı ile oyun kimliği farklı olabilir.
(function tavlaLogosu() {
  'use strict';
  const script = document.currentScript;
  if (!script || !script.src || !window.MutationObserver) return;
  const kaynak = new URL(script.src), yol = ad => new URL(ad, kaynak).href + kaynak.search;
  const resim = new Image();
  resim.alt = '';
  resim.onload = function () {
    const kok = document.documentElement;
    kok.style.setProperty('--tavla-logo', 'url("' + resim.src + '")');
    kok.classList.add('tavla-logolu');
    if (typeof Kit !== 'undefined' && Kit.fitTop) Kit.fitTop();
    const sheet = document.getElementById('sheet');
    if (!sheet) return;
    function yerlestir() {
      if (!Kit.dlg || Kit.dlg.kind !== 'yeni' || sheet.querySelector('.tavla-amblem')) return;
      const baslik = sheet.querySelector('#dlgT');
      if (!baslik) return;
      const dugme = document.createElement('button');
      dugme.type = 'button';
      dugme.className = 'tavla-amblem';
      dugme.setAttribute('aria-label', document.title + ' · 3D');
      dugme.setAttribute('aria-expanded', 'false');
      dugme.appendChild(resim.cloneNode());
      const isaret = document.createElement('span');
      isaret.textContent = '3D';
      dugme.appendChild(isaret);
      baslik.insertBefore(dugme, baslik.firstChild);
      let alan = null;
      dugme.onclick = async function () {
        if (alan) {
          alan.remove(); alan = null;
          dugme.setAttribute('aria-expanded', 'false');
          return;
        }
        const panel = document.createElement('div');
        alan = panel;
        panel.className = 'tavla-kabartma';
        baslik.after(panel);
        dugme.setAttribute('aria-expanded', 'true');
        try {
          const m = await import(yol('3b/goster.js'));
          if (!panel.isConnected) return;
          await m.ac(panel, yol('tavla-logo.glb'), Kit.calm(), true);
          if (!panel.classList.contains('hata') && panel.querySelector('canvas')) panel.classList.add('hazir');
        } catch (_) { panel.classList.add('hata'); } // WebGL yoksa PNG kalır.
      };
    }
    new MutationObserver(yerlestir).observe(sheet, {childList:true});
    yerlestir();
  };
  resim.src = yol('tavla-logo.png');
})();
