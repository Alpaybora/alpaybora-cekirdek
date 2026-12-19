#!/usr/bin/env python3
"""Tavla oyununda kurulum sonrası adımlar (araclar/kur.js çağırır; eski tavlalar/kur.py'den).
  python3 araclar/tavla_sonra.py <oyun deposu kökü>
1) Dil paketi: kit/lang ve game/lang kaynaklarından kit/diller.js ve game/diller.js üretilir, index.html'in LANG-SCRIPTS bölümü yazılır;
   dönem vitrini satırları (game/donem.js, kit/donem.js) yoksa eklenir.
2) Önbellek sürümü: bu kurulumda dosya yazıldıysa (KUR_YAZILAN > 0) ya da dil paketi değiştiyse index.html'deki ?v=N bir artar.
3) Yayın sınırı: bir yayın sürümü en çok 512 dosya taşır; aşılırsa bilgi verir (yalnız web önizlemesinin sınırıdır; kurulumu durdurmaz).
"""
import os, re, sys
SINIR = 512
YAYIN_DISI = ('tools/', 'tests/', 'kit/lang/', 'game/lang/')
DIL_BASI = '// OTOMATİK: tavlalar/kur.py üretir, elle düzenleme. Kaynak: {kay}/<kod>.js (çeviri orada yapılır).\n'

def dil_paketi(oyun):
    """kit/diller.js ve game/diller.js'in olması gereken içeriği ile index.html'in yeni halini döndürür."""
    out = {}
    for kay in ('kit/lang', 'game/lang'):
        d = os.path.join(oyun, kay)
        if not os.path.isdir(d): continue
        parca = [DIL_BASI.format(kay=kay)]
        for f in sorted(x for x in os.listdir(d) if x.endswith('.js')):
            parca.append('\n// ---- ' + f + '\n' + open(os.path.join(d, f), encoding='utf-8').read().rstrip() + ';\n')
        out[kay.split('/')[0] + '/diller.js'] = ''.join(parca)
    ip = os.path.join(oyun, 'index.html'); h = open(ip, encoding='utf-8').read()
    m = re.search(r'(<!-- LANG-SCRIPTS -->\n)(.*?)(<!-- /LANG-SCRIPTS -->)', h, re.S)
    if m and out:
        v = re.search(r'\?v=(\d+)', h); v = v.group(1) if v else '1'
        yeni = ''.join('<script src="%s?v=%s"></script>\n' % (k, v) for k in ('kit/diller.js', 'game/diller.js') if k in out)
        h = h[:m.start(2)] + yeni + h[m.end(2):]
        h = h.replace('Yeni dil = iki satır + kit/i18n.js içindeki LANG_LIST.', 'Hepsi iki dosyada: kit/diller.js ve game/diller.js (kur.py üretir). Yeni dil = kit/lang ve game/lang içinde birer dosya + kit/i18n.js içindeki LANG_LIST, sonra kur.py.')
    # Dönem vitrini (29 Kasım 2026): veri ve motor vitrin.js'ten hemen sonra, game.js'ten önce yüklenir.
    if 'game/donem.js' not in h and 'game/vitrin.js' in h and os.path.isfile(os.path.join(oyun, 'kit', 'donem.js')):
        m2 = re.search(r'<script src="game/vitrin\.js(\?v=\d+)?"></script>\n', h)
        if m2:
            v = re.search(r'\?v=(\d+)', h); v = v.group(1) if v else '1'
            h = h[:m2.end()] + '<script src="game/donem.js?v=%s"></script>\n<script src="kit/donem.js?v=%s"></script>\n' % (v, v) + h[m2.end():]
    out['index.html'] = h
    return out

def dil_farki(oyun):
    return [k for k, v in dil_paketi(oyun).items() if not os.path.isfile(os.path.join(oyun, k)) or
            re.sub(r'\?v=\d+', '', open(os.path.join(oyun, k), encoding='utf-8').read()) != re.sub(r'\?v=\d+', '', v)]

def dil_yaz(oyun):
    for k, v in dil_paketi(oyun).items():
        p = os.path.join(oyun, k)
        if os.path.isfile(p) and open(p, encoding='utf-8').read() == v: continue
        open(p, 'w', encoding='utf-8').write(v)

def yayin_dosyalari(oyun):
    for d, _, fs in os.walk(oyun):
        for f in fs:
            r = os.path.relpath(os.path.join(d, f), oyun)
            if '/.' in '/' + r or 'node_modules' in r or r.startswith(YAYIN_DISI) or f.startswith('.'): continue
            yield r

def surum_artir(oyun):
    """index.html ve kit/foto.js içindeki ?v=N'yi bir artırır; yeni N'yi döndürür."""
    yeni = None
    for f in ['index.html', 'kit/foto.js']:
        p = os.path.join(oyun, f)
        if not os.path.isfile(p): continue
        s = open(p, encoding='utf-8').read()
        ns = [int(x) for x in re.findall(r'\?v=(\d+)', s)]
        if not ns: continue
        n = max(ns) + 1 if yeni is None else yeni
        yeni = n
        s = re.sub(r'\?v=\d+', '?v=%d' % n, s)
        open(p, 'w', encoding='utf-8').write(s)
    return yeni


def main():
    kok = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
    oyun = os.path.join(kok, 'oyun') if os.path.isfile(os.path.join(kok, 'oyun', 'index.html')) else kok
    dfark = dil_farki(oyun)
    if dfark: dil_yaz(oyun); print('  dil paketi yenilendi:', ', '.join(dfark))
    if int(os.environ.get('KUR_YAZILAN', '1') or 0) > 0 or dfark:
        n = surum_artir(oyun); print('  önbellek sürümü: ?v=%s' % n)
    yayin = sum(1 for _ in yayin_dosyalari(oyun))
    print('  yayın: %d dosya (sınır %d; tools, tests ve dil kaynakları sayılmaz)' % (yayin, SINIR))
    if yayin > SINIR: print('  bilgi: %d dosya sınırı aşıldı; web önizlemesi yapılamaz, mağaza derlemesi etkilenmez.' % SINIR)

main()
