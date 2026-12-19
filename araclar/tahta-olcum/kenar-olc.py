# Görselli tahtalarda hanelerin üst ve alt kenarını (çerçevenin iç kenarı) görselden ölçer.
# Yöntem: hane tabanında yan yana haneler iki renk arasında dönüşür; çerçevede bu dönüşüm yoktur. Satır satır "çift haneler - tek haneler" renk farkına
# bakılır; farkın hane içindeki değerinin yarısına düştüğü satır kenardır. Kullanım: python3 kenar-olc.py <oyun klasörü> <setler.json> <çıktı önek>
import json, sys, os
import numpy as np
from PIL import Image, ImageDraw
OYUN, SETLER, ONEK = sys.argv[1], sys.argv[2], sys.argv[3]
S = json.load(open(SETLER)); sonuc = {}; kareler = []
def olc(a, g, ust):
    H, W = a.shape[:2]; sx, sy = W / g['w'], H / g['h']; pw = g['pw']; ph = g['ph']
    def skor(y):
        yy = int(round(y * sy));
        if yy < 0 or yy >= H: return 0.0
        t = 0.0
        for yari in (range(0, 6), range(6, 12)):
            m = [a[yy, int((g['cx'][c] - .28 * pw) * sx):int((g['cx'][c] + .28 * pw) * sx) + 1].mean(axis=0) for c in yari]
            t += np.linalg.norm(np.mean(m[0::2], axis=0) - np.mean(m[1::2], axis=0))
        return t
    kenar = g['top'] if ust else g['bot']; ic = 1 if ust else -1
    ref = np.median([skor(kenar + ic * d) for d in np.arange(.10 * ph, .30 * ph, 1.0)])
    if ref < 12: return None, ref      # haneler aynı renkte: bu yöntem ölçemez
    # dışarıdan (çerçeveden) içeri doğru: dönüşümün başladığı ve içeride de sürdüğü ilk satır
    y = kenar - ic * 60; son = None
    while (y - (kenar + ic * .2 * ph)) * ic < 0:
        if skor(y) >= .5 * ref and np.median([skor(y + ic * d) for d in range(1, 9)]) >= .45 * ref: son = y; break
        y += ic * 0.5
    return (None if son is None else round(son)), ref
for s in S:
    yol = os.path.join(OYUN, 'oyun', s['img'])
    if not os.path.exists(yol): print('görsel yok', s['id']); continue
    im = Image.open(yol).convert('RGB'); a = np.asarray(im).astype(np.float32); g = s['geo']
    ust, r1 = olc(a, g, True); alt, r2 = olc(a, g, False)
    sonuc[s['id']] = {'top': g['top'], 'bot': g['bot'], 'ust': ust, 'alt': alt}
    # denetim karesi: sol üst ve sol alt köşe; kırmızı = şimdiki, yeşil = ölçülen
    sx, sy = im.size[0] / g['w'], im.size[1] / g['h']; d = ImageDraw.Draw(im)
    for y, renk in ((g['top'], (255, 40, 40)), (g['bot'], (255, 40, 40)), (ust, (40, 255, 40)), (alt, (40, 255, 40))):
        if y is not None: d.line([(0, y * sy), (im.size[0], y * sy)], fill=renk, width=1)
    x1 = int((g['cx'][2] + g['pw'] / 2) * sx); yk = int(.16 * im.size[1])
    k = Image.new('RGB', (x1, 2 * yk + 4), 'white'); k.paste(im.crop((0, 0, x1, yk)), (0, 0)); k.paste(im.crop((0, im.size[1] - yk, x1, im.size[1])), (0, yk + 4))
    k = k.resize((300, int(300 * k.size[1] / k.size[0]))); ImageDraw.Draw(k).text((4, k.size[1] // 2 - 6), s['id'] + ' %s/%s' % (ust, alt), fill=(255, 255, 0)); kareler.append(k)
json.dump(sonuc, open(ONEK + '.json', 'w'), indent=0)
fu = [v['ust'] - v['top'] for v in sonuc.values() if v['ust'] is not None]; fa = [v['alt'] - v['bot'] for v in sonuc.values() if v['alt'] is not None]
print(len(sonuc), 'tahta | ölçülemeyen üst:', sum(v['ust'] is None for v in sonuc.values()), 'alt:', sum(v['alt'] is None for v in sonuc.values()))
print('üst fark (ölçülen - şimdiki) ortanca %.0f, en az %d, en çok %d | alt fark ortanca %.0f, en az %d, en çok %d' % (np.median(fu), min(fu), max(fu), np.median(fa), min(fa), max(fa)))
for i in range(0, len(kareler), 20):
    grup = kareler[i:i + 20]; h = max(k.size[1] for k in grup); sayfa = Image.new('RGB', (5 * 304, ((len(grup) + 4) // 5) * (h + 4)), 'black')
    for j, k in enumerate(grup): sayfa.paste(k, ((j % 5) * 304, (j // 5) * (h + 4)))
    sayfa.save('%s-%d.png' % (ONEK, i // 20))
