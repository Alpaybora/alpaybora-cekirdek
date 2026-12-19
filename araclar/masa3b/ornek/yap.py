#!/usr/bin/env python3
"""Sınama örnekleri: kalan oyunların tahta biçimlerine benzeyen beş tanım (haç, halka, elmas + kapı, üçgen inli, 6×5 kare).
Çıktı bu klasördeki *.json; masa3b-test.js bunları küçük dokuyla üretip okur."""
import json, math
from pathlib import Path
K = Path(__file__).parent

def kaydet(ad, T): (K / (ad + '.json')).write_text(json.dumps(T, ensure_ascii=False) + '\n', encoding='utf-8')
def yuv(v): return round(v, 6)

# Haç (Tilki ile Kazlar, 33 nokta)
n, m = 6, 0.6; s = 1 / (n + 2 * m); o = -n * s / 2
ok = lambda c, r: 0 <= c < 7 and 0 <= r < 7 and (2 <= c <= 4 or 2 <= r <= 4)
P = {(c, r): [yuv(o + c * s), yuv(o + r * s)] for c in range(7) for r in range(7) if ok(c, r)}
L = []
for (c, r), p in P.items():
    for dc, dr in ((1, 0), (0, 1)) + (((1, 1), (-1, 1)) if (c + r) % 2 == 0 else ()):
        if (c + dc, r + dr) in P: L.append([p, P[(c + dc, r + dr)]])
a, b, e = o - m * s, o + 2 * s - m * s, o + 4 * s + m * s; f = -a
dis = [[b, a], [e, a], [e, b], [f, b], [f, e], [e, e], [e, f], [b, f], [b, e], [a, e], [a, b], [b, b]]
kaydet('hac', {'oyun': 'ornek-hac', 'tur': 'kesisim', 'dis': [[yuv(x), yuv(y)] for x, y in dis], 'kose': 0.02, 'cerceve': 0.035,
               'noktalar': [{'id': i, 'p': p} for i, p in enumerate(P.values())], 'cizgiler': L})

# Halka (Surakarta: 6×6 nokta, köşelerde 8 yay)
s = 1 / (5 + 4 + 1.2); o = -2.5 * s
P = [[yuv(o + c * s), yuv(o + r * s)] for r in range(6) for c in range(6)]
L = [[P[r * 6], P[r * 6 + 5]] for r in range(6)] + [[P[c], P[30 + c]] for c in range(6)]
Y = []
for (cx, cy, a0) in ((o, o, 90), (-o, o, 180), (-o, -o, 270), (o, -o, 0)):
    for k in (1, 2): Y.append({'m': [yuv(cx), yuv(cy)], 'r': yuv(k * s), 'a0': a0, 'a1': (a0 + 270) % 360})
kaydet('halka', {'oyun': 'ornek-halka', 'tur': 'kesisim', 'boyut': [1, 1], 'kose': 0.05, 'cerceve': 0.03,
                 'noktalar': [{'id': i, 'p': p} for i, p in enumerate(P)], 'cizgiler': L, 'yaylar': Y})

# Elmas kırpık kare (Fener Ağı 7×7) ve kapılar (Gelgit)
s = 1 / 8.2; o = -3.5 * s; H = []
for r in range(7):
    for c in range(7):
        if abs(c - 3) + abs(r - 3) <= 4:
            x, y = o + c * s, o + r * s; H.append({'id': r * 7 + c, 'p': [[yuv(x), yuv(y)], [yuv(x + s), yuv(y)], [yuv(x + s), yuv(y + s)], [yuv(x), yuv(y + s)]], 'r': (r + c) % 2})
q, w = 0.5, 0.2
dis = [[-w, -q], [w, -q], [q, -w], [q, w], [w, q], [-w, q], [-q, w], [-q, -w]]
kaydet('elmas', {'oyun': 'ornek-elmas', 'tur': 'kare', 'izgara': 'dolgulu', 'dis': dis, 'kose': 0.02, 'cerceve': 0.045, 'hucreler': H,
                 'ozel': [{'tip': 'kapi', 'p': [0, -0.47], 'yon': 0}, {'tip': 'kapi', 'p': [0.47, 0], 'yon': 90}, {'tip': 'isaret', 'p': [0, 0]}]})

# Üçgen inli (Adugo / Komikan: 5×5 + in)
s = 1 / 5.4; o = -2 * s; y0 = -0.5 + 0.7 * s
pt = lambda c, r: [yuv(o + c * s), yuv(y0 + r * s)]
P = {(c, r): pt(c, r) for c in range(5) for r in range(5)}
P.update({(1, 5): pt(1, 5), (2, 5): pt(2, 5), (3, 5): pt(3, 5), (0, 6): pt(0, 6), (2, 6): pt(2, 6), (4, 6): pt(4, 6)})
L = []
for (c, r), p in P.items():
    if r >= 5: continue
    for dc, dr in ((1, 0), (0, 1)) + (((1, 1), (-1, 1)) if (c + r) % 2 == 0 else ()):
        if (c + dc, r + dr) in P and r + dr <= 4: L.append([p, P[(c + dc, r + dr)]])
L += [[P[(2, 4)], P[(0, 6)]], [P[(2, 4)], P[(4, 6)]], [P[(2, 4)], P[(2, 6)]], [P[(1, 5)], P[(3, 5)]], [P[(0, 6)], P[(4, 6)]]]
m = 0.7 * s; t = y0 + 4 * s + m; k = m * (1 + math.sqrt(2)); alt = y0 + 6 * s + m
dis = [[o - m, y0 - m], [-o + m, y0 - m], [-o + m, t], [k, t], [2 * s + k, alt], [-2 * s - k, alt], [-k, t], [o - m, t]]
kaydet('in', {'oyun': 'ornek-in', 'tur': 'kesisim', 'dis': [[yuv(x), yuv(y)] for x, y in dis], 'kose': 0.02, 'cerceve': 0.03,
              'noktalar': [{'id': i, 'p': p} for i, p in enumerate(P.values())], 'cizgiler': L})

# 6×5 kare (Yoté), çizgili ızgara ve oluk
s = 1 / 7; o = -3 * s
H = [{'id': r * 6 + c, 'p': [[yuv(o + c * s), yuv(-2.5 * s + r * s)], [yuv(o + (c + 1) * s), yuv(-2.5 * s + r * s)], [yuv(o + (c + 1) * s), yuv(-2.5 * s + (r + 1) * s)], [yuv(o + c * s), yuv(-2.5 * s + (r + 1) * s)]]} for r in range(5) for c in range(6)]
kaydet('kare65', {'oyun': 'ornek-kare65', 'tur': 'kare', 'izgara': 'cizgili', 'boyut': [1, 1.15], 'kose': 0.03, 'cerceve': 0.04, 'hucreler': H,
                  'ozel': [{'tip': 'oluk', 'kutu': [-0.42, -0.53, 0.84, 0.06]}, {'tip': 'oluk', 'kutu': [-0.42, 0.47, 0.84, 0.06]}]})
print('örnekler yazıldı')
