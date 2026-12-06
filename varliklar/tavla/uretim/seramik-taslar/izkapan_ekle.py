"""Seramik taşları İzkapan'ın (masa oyunu) çarşısına ekler: TAS satırları (g: 'sera'), ızgara rafı, ücretli paket tas_seramik,
config.js ürün listesi, lang/en.js. Görseller ve 3B paket masalar deposunun seramik modülünden kurulur: game/img/seramik/<ad>.webp, game/glb/seramik.json
(SERAMIK_VC=0 sürümü: İzkapan'ın board3d.js'i modeli birleştirirken COLOR_0'ı siler). Oyunun masalar.json'u modülü istemelidir. Tekrar çalıştırılırsa bir şey yapmaz."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from seramik import *

root = sys.argv[1].rstrip('/') + '/'
gj = open(root + 'game/game.js', encoding='utf8').read()
if "g: 'sera'" in gj:
    print('zaten var'); sys.exit(0)

def hi(h):
    return '#' + ''.join('%02x' % round(int(h[i:i + 2], 16) + (255 - int(h[i:i + 2], 16)) * 0.45) for i in (1, 3, 5))

PRICE = 150   # İzkapan ölçeği: 3B taşlar 120, küresel lüks 100
rows = ['    // 6 seramik taş takımı (tavlalar uretim/seramik-taslar): el sırlı seramik gövde, metal halka, ortada seramik süs taşı. 2B tahtada üstten görsel, 3B tahtada gerçek model.']
for sid, tr, en, A, B in SETS:
    c = lambda s: "C3('%s', '%s', '%s')" % (s[1].lower(), hi(s[1].lower()), lo(s[1].lower()))
    rows.append("    %s: { name: tx('%s'), price: %d, g: 'sera', img: ['seramik/%s', 'seramik/%s'], glb: ['game/glb/seramik.json#%s', 'game/glb/seramik.json#%s'], c: [%s, %s] }," %
                (sid, tr, PRICE, A[0], B[0], A[0], B[0], c(A), c(B)))
m = re.search(r"^    t3_r15: .*\n", gj, re.M); assert m
gj = gj[:m.end()] + '\n'.join(rows) + '\n' + gj[m.end():]

# düz rafta görünmez; kendi ızgarasında, 3B taşların önünde
a = "L[id].g === 'glob' || L[id].g === 'tas3' ||"
assert gj.count(a) == 1; gj = gj.replace(a, "L[id].g === 'glob' || L[id].g === 'tas3' || L[id].g === 'sera' ||")
a = "const tasShelfAll = o => shelf('tas', o) + tasGlob(o, 'tas3',"
assert gj.count(a) == 1; gj = gj.replace(a, "const tasShelfAll = o => shelf('tas', o) + tasGlob(o, 'sera', tx('✦ Seramik taşlar')) + tasGlob(o, 'tas3',")

DESC = 'Altı takım el sırlı seramik taş: altın, gümüş ve bakır halkalı, ortasında seramik süs taşı. 3B tahtada gerçek model.'
DESC_EN = 'Six sets of hand-glazed ceramic stones: gold, silver and copper rims with a ceramic gem in the centre. Real 3D models on the 3D board.'
m = re.search(r"^  const TASP = \[\n", gj, re.M); assert m
gj = gj[:m.end()] + "    { id: 'tas_seramik', name: tx('✦ Seramik taşlar'), desc: tx('%s'), price: '%s', give: { tas: tasOf('sera') } },\n" % (DESC, PRODUCT['price']) + gj[m.end():]
open(root + 'game/game.js', 'w', encoding='utf8').write(gj)

cf = open(root + 'config.js', encoding='utf8').read()
a = "'tas_dogal', 'tas_degerli', 'tas_luks', 'tas_hepsi',"
assert cf.count(a) == 1 and 'tas_seramik' not in cf
cf = cf.replace(a, "'tas_seramik', " + a)
open(root + 'config.js', 'w', encoding='utf8').write(cf)

en = open(root + 'game/lang/en.js', encoding='utf8').read()
pairs = [('✦ Seramik taşlar', '✦ Ceramic stones'), (DESC, DESC_EN)] + [(s[1], s[2]) for s in SETS]
i = en.rstrip().rfind('});'); head = en[:i].rstrip()
if not head.endswith(',') and not head.endswith('{'): head += ','
add = ''.join('\n  %s: %s,' % (json.dumps(a, ensure_ascii=False), json.dumps(b, ensure_ascii=False)) for a, b in pairs if json.dumps(a, ensure_ascii=False) not in en)
open(root + 'game/lang/en.js', 'w', encoding='utf8').write(head + add.rstrip(',') + '\n});\n')
print('tamam', root)
