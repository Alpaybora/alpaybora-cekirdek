'use strict';
// araclar/kur.js sınaması (6 Aralık 2026): masa ve tavla ayarlarıyla kurulum, kilit, denetim, elle değişiklik, bekletme, --al, katalog eşliği.
// Kullanım: node araclar/test/kur-test.js   (geçici klasörde çalışır, depoya dokunmaz)
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const KOK = path.join(__dirname, '..', '..'), KUR = path.join(KOK, 'araclar', 'kur.js'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'cekirdek-'));
let kotu = 0;
const bak = (ok, ad, ayr) => { console.log((ok ? 'tamam  ' : 'HATA   ') + ad + (ok || !ayr ? '' : '\n       ' + ayr)); if (!ok) kotu++; };
const calis = a => { try { return { kod: 0, cikti: cp.execSync('node "' + KUR + '" ' + a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) }; } catch (e) { return { kod: e.status, cikti: (e.stdout || '') + (e.stderr || '') }; } };
const yaz = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

// 1) Masa oyunu (masalar.json, www/ düzeni)
const masa = path.join(T, 'masa');
yaz(path.join(masa, 'masalar.json'), JSON.stringify({ oyun: 'bizingo', yollar: { kit: 'www/kit', oyun: 'www/game', araclar: 'tools' }, moduller: { ag: true, cekirdek: true, duzen: true } }));
let r = calis('"' + masa + '" --komutsuz');
bak(r.kod === 0 && fs.existsSync(path.join(masa, 'www/kit/shell.js')) && fs.existsSync(path.join(masa, 'www/game/ortak-duzen.css')), 'masa oyununa kurulur (yer tutucular: kit, oyun, araclar)', r.cikti);
bak(fs.existsSync(path.join(masa, 'cekirdek.kilit.json')) && !fs.existsSync(path.join(masa, 'www/kit/lang/de.js')), 'kilit yazılır; masa oyununa yalnız tr ve en (diller modülü yok)');
r = calis('"' + masa + '" --denetle'); bak(r.kod === 0 && /temiz/.test(r.cikti), 'kurulumdan hemen sonra denetim temiz', r.cikti);
fs.appendFileSync(path.join(masa, 'www/kit/shell.js'), '\n// elle\n');
r = calis('"' + masa + '" --denetle'); bak(r.kod === 1 && /ELLE/.test(r.cikti), 'oyunda elle değişen ortak dosya yakalanır');
r = calis('"' + masa + '" --komutsuz'); bak(r.kod === 1 && /KURULMADI/.test(r.cikti), 'elle değişmiş dosya sormadan ezilmez');
r = calis('"' + masa + '" --komutsuz --zorla'); bak(r.kod === 0 && !/\/\/ elle/.test(fs.readFileSync(path.join(masa, 'www/kit/shell.js'), 'utf8')), '--zorla ile ortak sürüm yazılır');

// 2) Eski kilit adı yeni ada taşınır
const eski = path.join(T, 'eski');
yaz(path.join(eski, 'masalar.json'), JSON.stringify({ oyun: 'tintema', yollar: { kit: 'www/js', araclar: 'tools' }, moduller: { ag: true } }));
yaz(path.join(eski, 'masalar.kilit.json'), JSON.stringify({ dosyalar: {} }));
r = calis('"' + eski + '" --komutsuz');
bak(r.kod === 0 && fs.existsSync(path.join(eski, 'cekirdek.kilit.json')) && !fs.existsSync(path.join(eski, 'masalar.kilit.json')), 'masalar.kilit.json → cekirdek.kilit.json', r.cikti);

// 2b) Oyuna özel görseller yalnız kendi oyununa kurulur
yaz(path.join(eski, 'masalar.json'), JSON.stringify({ oyun: 'tintema', yollar: { kit: 'www/js', araclar: 'tools' }, moduller: { ag: true, 'tintema-gorsel': true } }));
r = calis('"' + eski + '" --komutsuz'); bak(r.kod === 0 && fs.existsSync(path.join(eski, 'www/img/tas/yb_rect.webp')) && !fs.existsSync(path.join(eski, 'www/img/kaynak')), 'oyuna özel görsel kendi oyununa kurulur', r.cikti);
const baska = path.join(T, 'baska'); yaz(path.join(baska, 'masalar.json'), JSON.stringify({ oyun: 'bizingo', yollar: {}, moduller: { 'tintema-gorsel': true } }));
r = calis('"' + baska + '" --komutsuz'); bak(r.kod !== 0 && !fs.existsSync(path.join(baska, 'www/img/tas')), 'oyuna özel görsel başka oyuna kurulmaz', r.cikti);

// 3) Tavla oyunu (tavla-ortak.json): bütün tavla modülleri, haric → bekliyor, vitrin.js 2. satırı korunur
const tav = path.join(T, 'tavla');
yaz(path.join(tav, 'tavla-ortak.json'), JSON.stringify({ oyun: 'hapis', ek: ['tintema-avatarlari'], haric: ['kit/ui.js'], not: 'sınama' }));
yaz(path.join(tav, 'oyun/game/vitrin.js'), '// ilk\n// HAPIS · vitrin\nx\n');
r = calis('"' + tav + '" --komutsuz --zorla');
const vit = fs.readFileSync(path.join(tav, 'oyun/game/vitrin.js'), 'utf8').split('\n');
bak(r.kod === 0 && fs.existsSync(path.join(tav, 'oyun/kit/gorunum.js')) && fs.existsSync(path.join(tav, 'oyun/kit/lang/de.js')) && fs.existsSync(path.join(tav, 'oyun/kit/3b/goster.js')), 'tavla oyununa çekirdek, diller, tavla görünümü ve varlıklar kurulur', r.cikti.slice(-400));
bak(fs.existsSync(path.join(tav, 'oyun/kit/zar-eli.webp')) && !fs.existsSync(path.join(masa, 'www/kit/zar-eli.webp')), 'zar eli yalnız tavla ailesine kurulur');
bak(!fs.existsSync(path.join(tav, 'oyun/kit/ui.js')) && /BEKLİYOR/.test(r.cikti), 'tavla-ortak.json "haric" dosyası bekletilir');
bak(vit[1] === '// HAPIS · vitrin', 'game/vitrin.js 2. satırı (oyunun adı) korunur', vit[1]);
r = calis('"' + tav + '" --denetle'); bak(r.kod === 0, 'tavla kurulumu sonrası denetim temiz', r.cikti.slice(-300));

// 4) --al: oyundaki düzeltme ortak depoya geri alınır (geçici depo kopyasında)
const depo = path.join(T, 'depo'); fs.cpSync(KOK, depo, { recursive: true, filter: s => !/\/\.git(\/|$)/.test(s) });
const kur2 = path.join(depo, 'araclar', 'kur.js'), oy = path.join(T, 'al');
yaz(path.join(oy, 'masalar.json'), JSON.stringify({ oyun: 'izkapan', yollar: { kit: 'kit', oyun: 'game', araclar: 'tools' }, moduller: { cekirdek: true } }));
cp.execSync('node "' + kur2 + '" "' + oy + '" --komutsuz', { stdio: 'ignore' });
fs.appendFileSync(path.join(oy, 'kit/net.js'), '\n// düzeltme\n');
cp.execSync('node "' + kur2 + '" "' + oy + '" --al kit/net.js', { stdio: 'ignore' });
bak(/\/\/ düzeltme/.test(fs.readFileSync(path.join(depo, 'cekirdek/kit/dosyalar/net.js'), 'utf8')), '--al oyundaki düzeltmeyi ortak depoya alır');

// 5) Oyun Ağı kataloğu iki dosyada aynı (JS ve yerel ayar betiği)
const js = fs.readFileSync(path.join(KOK, 'cekirdek/ag/dosyalar/alpaybora-network.js'), 'utf8'), py = fs.readFileSync(path.join(KOK, 'cekirdek/ag/dosyalar/ag_yerel.py'), 'utf8');
const jsK = [...js.matchAll(/^\s*\{ id: '([a-z]+)', ad: '[^']+', paket: '([^']+)'.*$/gm)].map(m => m[1] + '=' + m[2] + (/gizli: true/.test(m[0]) ? '!' : '')).sort();
const gz = new Set([...(/GIZLI = \{([^}]*)\}/.exec(py) || ['', ''])[1].matchAll(/'([a-z]+)'/g)].map(m => m[1]));
const pyK = [...(/OYUNLAR = \{([^}]*)\}/.exec(py) || ['', ''])[1].matchAll(/'([a-z]+)': '([^']+)'/g)].map(m => m[1] + '=' + m[2] + (gz.has(m[1]) ? '!' : '')).sort();
bak(jsK.length >= 5 && jsK.join() === pyK.join(), 'Oyun Ağı kataloğu iki dosyada aynı', jsK.join(', ') + ' | ' + pyK.join(', '));
bak(/const CAPRAZ_ODUL = false;/.test(js), 'çapraz ödül kapalı (Apple 3.2.2(vi))');

// 6) Kayıtlı bütün oyunların modülleri var
const R = JSON.parse(fs.readFileSync(path.join(KOK, 'oyunlar.json'), 'utf8'));
bak(R.oyunlar.length >= 7 && new Set(R.oyunlar.map(o => o.klasor)).size === R.oyunlar.length, 'oyunlar.json: ' + R.oyunlar.length + ' oyun, klasörler tekil');

fs.rmSync(T, { recursive: true, force: true });
console.log(kotu ? 'SORUNLU ' + kotu : 'kur.js: bütün adımlar tamam'); process.exit(kotu ? 1 : 0);
