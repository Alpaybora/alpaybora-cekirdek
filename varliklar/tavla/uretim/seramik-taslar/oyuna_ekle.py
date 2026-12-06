"""Seramik taşları bir tavla oyununun game.js / config.js / lang/en.js dosyalarına ekler (tekrar çalıştırılırsa bir şey yapmaz)."""
import json, re, sys
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from seramik import *

root = sys.argv[1].rstrip('/') + '/oyun/'
gj = open(root + 'game/game.js', encoding='utf8').read()
if "tier: 'seramik'" in gj:
    print('zaten var'); sys.exit(0)

# 1) pul takımları: renkli taşlardan (r15) hemen sonra
lines = ['  // 6 seramik taş takımı (tavlalar c1 paketi): el sırlı seramik gövde, metal halka, ortada seramik taş. Üstten görünüş 256 px, 3B model pakette.',
         "  const S3 = (id, name, a, b, c) => { PUL[id] = { name: name, price: %d, tier: 'seramik', img: [IMG + 'pul/seramik/' + a + '.webp', IMG + 'pul/seramik/' + b + '.webp'], c: c, glb: [GLB + 'c1.json#' + a, GLB + 'c1.json#' + b] }; RC[a] = c[0]; RC[b] = c[1]; };" % PRICE_INCI]
for sid, tr, en, A, B in SETS:
    lines.append("  S3('%s', tx('%s'), '%s', '%s', %s);" % (sid, tr, A[0], B[0], json.dumps([colours(A), colours(B)])))   # tek tırnak: tools/i18n.js tx('…') arar
m = re.search(r'^  R3\("r15".*\n', gj, re.M); assert m
gj = gj[:m.end()] + '\n'.join(lines) + '\n' + gj[m.end():]

# 2) ücretli raf ürünü: değerli taş pullardan önce
p = PRODUCT
prod = "    { id: '%s', kind: 'pul', top: 1, name: tx('%s'), desc: tx('%s'), price: '%s', give: { pul: ofTier(PUL, 'seramik') } },\n" % (p['id'], p['name'], p['desc'], p['price'])
m = re.search(r"^    \{ id: 'tas_renkli'", gj, re.M); assert m
gj = gj[:m.start()] + prod + gj[m.start():]

# 3) rafta 3B taşlarla birlikte başta; 4) hediye denemesinde değerli sayılır
n0 = gj.count("({ vip: -1, foto: 0, luks: 1 })")
gj = gj.replace("({ vip: -1, foto: 0, luks: 1 })", "({ vip: -1, seramik: 0, foto: 0, luks: 1 })")
m = re.search(r"const premium = t => [^\n]*?t === 'renk'", gj); assert m
gj = gj[:m.end()] + " || t === 'seramik'" + gj[m.end():]
assert n0 == 1
open(root + 'game/game.js', 'w', encoding='utf8').write(gj)

# config.js: gerçek para ürün kimliği (oyunun kendi öneki)
cf = open(root + 'config.js', encoding='utf8').read()
m = re.search(r"tas_renkli: '([^']*)\.tas_renkli',", cf); assert m
if 'tas_seramik:' not in cf:
    cf = cf[:m.start()] + "tas_seramik: '%s.tas_seramik', " % m.group(1) + cf[m.start():]
open(root + 'config.js', 'w', encoding='utf8').write(cf)

# lang/en.js
en = open(root + 'game/lang/en.js', encoding='utf8').read()
pairs = [(p['name'], p['name_en']), (p['desc'], p['desc_en'])] + [(s[1], s[2]) for s in SETS]
i = en.rstrip().rfind('});'); head = en[:i].rstrip()
if not head.endswith(',') and not head.endswith('{'): head += ','
add = ''.join('\n %s: %s,' % (json.dumps(a, ensure_ascii=False), json.dumps(b, ensure_ascii=False)) for a, b in pairs if json.dumps(a, ensure_ascii=False) not in en)
en = head + add.rstrip(',') + '\n});\n'
open(root + 'game/lang/en.js', 'w', encoding='utf8').write(en)
print('tamam', root, 'ürün kimliği:', m.group(1) + '.tas_seramik')
