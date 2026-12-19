#!/usr/bin/env python3
"""Masa oyunu 3B tahta üreteci (Alpaybora çekirdeği).

Tanım JSON + stil → tahta GLB (glTF 2.0 ikili, gömülü WebP doku, metal-pürüzlülük PBR, taban Y=0, merkezli),
önizleme PNG ve yerler.json. Yalnız Python + numpy + PIL; paket kurulmaz.

Kullanım:
  python3 araclar/masa3b/uret.py <tanım.json> [--stil a|b|c|d|e|hepsi] [--cikti KLASÖR] [--doku 1024] [--onizleme]
  Çekirdeğe kayıt (GLB'ler varliklar/secim/glb/tahta/, önizlemeler onizleme/, tanımın kopyası, glb.json satırları):
  python3 araclar/masa3b/uret.py ../<oyun>/tahta3b.json --katalog

Tanım (birim: tahta eni = 1; x sağa, y aşağı (SVG gibi), merkez 0,0):
  oyun        oyun kimliği (dosya adı ve imza stili için)
  tur         'kare' | 'kesisim'
  boyut       [en, boy] dış ölçü (en 1)            dis   isteğe bağlı dış çokgen [[x,y],..] (haç, elmas, üçgen inli biçimler)
  kose        dış köşe yuvarlatma yarıçapı          cerceve  çerçeve bandının genişliği (oyun yüzü bu kadar içeride)
  ic          isteğe bağlı oyun yüzü çokgeni        kalinlik  gövde kalınlığı (varsayılan 0.05)
  hucreler    [{id, p:[[x,y]x4], r:0|1}]           izgara  'cizgili' (hücre kenarları çizgi) | 'dolgulu'
  noktalar    [{id, p:[x,y]}]                       cizgiler [[[x1,y1],[x2,y2]], ..]
  yaylar      [{m:[x,y], r, a0, a1}] (derece)       ozel  [{tip:'isaret', p}, {tip:'oluk', kutu:[x,y,w,h]}, {tip:'kapi', p, yon, olcu:[u,k]}]
3B eksenler: X = x, Z = y, Y yukarı. Üstten bakan kamera (yukarı yönü -Z) tahtayı SVG ile aynı yönde görür.
"""
import json, math, struct, sys, io, argparse, hashlib
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

KOK = Path(__file__).resolve().parent
SURUM = 1
GOVDE, PAH, CUKUR = 0.05, 0.008, 0.005       # kalınlık, dış pah, oyun yüzünün çerçeveden derinliği
KARO_K, KARO_P, DERZ = 0.0035, 0.0015, 0.006  # karo kalınlığı, karo pahı, derz genişliği
KOSE_SEG = 6

# ------------------------------------------------------------------ renk

def hex3(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])

def lin(c):
    c = np.asarray(c, float); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

# ------------------------------------------------------------------ çokgen

def alan(P):
    x, y = P[:, 0], P[:, 1]; return 0.5 * float(np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y))

def temizle(P):
    P = np.asarray(P, float); keep = [p for i, p in enumerate(P) if np.linalg.norm(p - P[i - 1]) > 1e-9]
    return np.array(keep)

def ice(P, d):
    """Çokgeni d kadar içeri kaydırır (köşe sayısı korunur, sivri birleşim)."""
    P = temizle(P); s = 1 if alan(P) > 0 else -1; n = len(P); out = []
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]
        e1, e2 = b - a, c - b
        n1 = s * np.array([-e1[1], e1[0]]) / np.linalg.norm(e1)
        n2 = s * np.array([-e2[1], e2[0]]) / np.linalg.norm(e2)
        p1, p2 = a + n1 * d, b + n2 * d
        den = e1[0] * e2[1] - e1[1] * e2[0]
        if abs(den) < 1e-12: out.append(b + n1 * d); continue
        t = ((p2[0] - p1[0]) * e2[1] - (p2[1] - p1[1]) * e2[0]) / den
        out.append(p1 + e1 * t)
    return np.array(out)

def yuvarla(P, r, seg=KOSE_SEG):
    """Her köşeyi r yarıçaplı yayla yuvarlar; her köşe seg+1 nokta verir (sayı sabit, halkalar eşleşir)."""
    P = temizle(P); n = len(P); out = []
    r = max(r, 1e-4)
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]
        u1, u2 = a - b, c - b; l1, l2 = np.linalg.norm(u1), np.linalg.norm(u2); u1, u2 = u1 / l1, u2 / l2
        ang = math.acos(max(-1, min(1, float(u1 @ u2))))
        if ang > math.pi - 1e-6: out += [b] * (seg + 1); continue
        t = min(r / math.tan(ang / 2), 0.45 * l1, 0.45 * l2); re = t * math.tan(ang / 2)
        p1, p2 = b + u1 * t, b + u2 * t
        bis = (u1 + u2) / np.linalg.norm(u1 + u2); m = b + bis * re / math.sin(ang / 2)
        t1, t2 = math.atan2(*(p1 - m)[::-1]), math.atan2(*(p2 - m)[::-1])
        dt = (t2 - t1 + math.pi) % (2 * math.pi) - math.pi
        out += [m + re * np.array([math.cos(t1 + dt * k / seg), math.sin(t1 + dt * k / seg)]) for k in range(seg + 1)]
    return np.array(out)

def ucgenle(P):
    """Kulak kesme: basit (içbükey olabilir) çokgen → üçgen indisleri."""
    P = np.asarray(P, float); n = len(P); idx = list(range(n))
    if alan(P) < 0: idx.reverse()
    def cr(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    tris, guard = [], 0
    while len(idx) > 3 and guard < 10000:
        guard += 1; m = len(idx); kesildi = False
        for k in range(m):
            i0, i1, i2 = idx[k - 1], idx[k], idx[(k + 1) % m]
            a, b, c = P[i0], P[i1], P[i2]
            if cr(a, b, c) <= 1e-14: continue
            if any(j not in (i0, i1, i2) and cr(a, b, P[j]) >= -1e-14 and cr(b, c, P[j]) >= -1e-14 and cr(c, a, P[j]) >= -1e-14 for j in idx):
                continue
            tris.append((i0, i1, i2)); idx.pop(k); kesildi = True; break
        if not kesildi:   # sayısal kenar durumu (çakışık noktalar): en küçük açıyı at
            tris.append((idx[-1], idx[0], idx[1])); idx.pop(0)
    if len(idx) == 3: tris.append(tuple(idx))
    return tris

def dikdortgen(w, h):
    return np.array([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]])

# ------------------------------------------------------------------ ağ

class Ag:
    def __init__(self):
        self.p, self.n, self.i = [], [], []
    def _v(self, p, n):
        self.p.append(p); self.n.append(n); return len(self.p) - 1
    def ucgen(self, a, b, c, na, nb, nc, yon):
        ia, ib, ic = self._v(a, na), self._v(b, nb), self._v(c, nc)
        g = np.cross(np.subtract(b, a), np.subtract(c, a))
        self.i += [ia, ib, ic] if g @ yon >= 0 else [ia, ic, ib]
    def duz(self, P2, y, yukari=True):
        """Yatay çokgen yüz (y yüksekliğinde)."""
        nv = np.array([0, 1 if yukari else -1, 0.0])
        V = [np.array([p[0], y, p[1]]) for p in P2]
        for a, b, c in ucgenle(P2): self.ucgen(V[a], V[b], V[c], nv, nv, nv, nv)
    def halka(self, A, ya, B, yb, disa):
        """İki eş sayılı çokgen arasında şerit (duvar ya da pah). disa: normaller çokgenin dışına mı."""
        A, B = np.asarray(A), np.asarray(B); n = len(A); s = 1 if alan(A) > 0 else -1
        def dn(P, i):   # köşede yumuşak dış normal (yatay)
            e1 = P[i] - P[i - 1]; e2 = P[(i + 1) % n] - P[i]
            m = s * (np.array([e1[1], -e1[0]]) / (np.linalg.norm(e1) + 1e-12) + np.array([e2[1], -e2[0]]) / (np.linalg.norm(e2) + 1e-12))
            return m / (np.linalg.norm(m) + 1e-12)
        for i in range(n):
            j = (i + 1) % n
            pa, pb = np.array([A[i][0], ya, A[i][1]]), np.array([A[j][0], ya, A[j][1]])
            qa, qb = np.array([B[i][0], yb, B[i][1]]), np.array([B[j][0], yb, B[j][1]])
            if np.linalg.norm(pa - pb) < 1e-9 and np.linalg.norm(qa - qb) < 1e-9: continue
            def vn(k, P, Q):
                h = dn(P, k) * (1 if disa else -1); dy = abs(ya - yb); dxz = np.linalg.norm(P[k] - Q[k])
                v = np.array([h[0] * dy, dxz, h[1] * dy]) if dxz > 1e-9 else np.array([h[0], 0, h[1]])
                return v / np.linalg.norm(v)
            ni, nj = vn(i, A, B), vn(j, A, B)
            yon = (ni + nj) / 2
            self.ucgen(pa, pb, qb, ni, nj, nj, yon); self.ucgen(pa, qb, qa, ni, nj, ni, yon)
    def diziler(self):
        P = np.array(self.p, np.float64); N = np.array(self.n, np.float64)
        N /= np.linalg.norm(N, axis=1, keepdims=True)
        anahtar = np.round(np.hstack([P * 1e6, N * 1e4])).astype(np.int64)   # aynı konum ve normal → tek tepe
        _, ilk, ters = np.unique(anahtar, axis=0, return_index=True, return_inverse=True)
        I = ters.reshape(-1)[np.array(self.i)]
        return P[ilk].astype(np.float32), N[ilk].astype(np.float32), I.astype(np.uint32)

# ------------------------------------------------------------------ tanım

def kaydir(T):
    """Tanımı dış sınırın ortası 0,0 olacak biçimde kaydırır (GLB merkezli olsun). Döner: (yeni tanım, [dx, dy])."""
    W, Hb = T.get('boyut', [1, 1])
    dis = np.array(T['dis'], float) if T.get('dis') else dikdortgen(W, Hb)
    dx, dy = -(dis[:, 0].min() + dis[:, 0].max()) / 2, -(dis[:, 1].min() + dis[:, 1].max()) / 2
    if abs(dx) < 1e-9 and abs(dy) < 1e-9: return json.loads(json.dumps(T)), [0.0, 0.0]
    k = lambda p: [p[0] + dx, p[1] + dy]
    U = json.loads(json.dumps(T))
    if U.get('dis'): U['dis'] = [k(p) for p in U['dis']]
    if U.get('ic'): U['ic'] = [k(p) for p in U['ic']]
    for n in U.get('noktalar', []): n['p'] = k(n['p'])
    for h in U.get('hucreler', []): h['p'] = [k(p) for p in h['p']]
    U['cizgiler'] = [[k(a), k(b)] for a, b in U.get('cizgiler', [])]
    for y in U.get('yaylar', []): y['m'] = k(y['m'])
    for o in U.get('ozel', []):
        if 'p' in o: o['p'] = k(o['p'])
        if 'kutu' in o: o['kutu'] = [o['kutu'][0] + dx, o['kutu'][1] + dy] + o['kutu'][2:]
    return U, [float(dx), float(dy)]

def tanim_oku(T):
    T, kay = kaydir(T)
    W, Hb = T.get('boyut', [1, 1])
    dis = np.array(T['dis'], float) if T.get('dis') else dikdortgen(W, Hb)
    xs, ys = dis[:, 0], dis[:, 1]; W, Hb = float(xs.max() - xs.min()), float(ys.max() - ys.min())
    kose, cer = float(T.get('kose', 0.03)), float(T.get('cerceve', 0.05))
    ic0 = np.array(T['ic'], float) if T.get('ic') else ice(dis, cer)
    T2 = dict(T); T2.update(_kayma=kay, _dis=dis, _ic=ic0, _W=W, _H=Hb, _x0=float(xs.min()), _y0=float(ys.min()), _kose=kose,
                            _kal=float(T.get('kalinlik', GOVDE)))
    return T2

def cizgiler(T):
    """Tanımın çizgileri; kare + çizgili ızgarada hücre kenarları. Aynı doğru üzerindeki bitişik parçalar birleştirilir."""
    seg = [tuple(map(tuple, s)) for s in T.get('cizgiler', [])]
    if T.get('tur') == 'kare' and T.get('_kenar', True):
        for h in T.get('hucreler', []):
            p = h['p']
            for k in range(len(p)): seg.append((tuple(p[k]), tuple(p[(k + 1) % len(p)])))
    gr = {}
    for a, b in seg:
        a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d)
        if L < 1e-9: continue
        d = d / L
        if d[0] < -1e-9 or (abs(d[0]) < 1e-9 and d[1] < 0): d = -d
        nrm = np.array([-d[1], d[0]]); c = round(float(nrm @ a), 6); k = (round(d[0], 5), round(d[1], 5), c)
        t1, t2 = sorted([float(d @ a), float(d @ b)]); gr.setdefault(k, (d, nrm * c, []))[2].append([t1, t2])
    out = []
    for d, o, ar in gr.values():
        ar.sort(); cur = list(ar[0])
        for s in ar[1:]:
            if s[0] <= cur[1] + 1e-6: cur[1] = max(cur[1], s[1])
            else: out.append((o + d * cur[0], o + d * cur[1])); cur = list(s)
        out.append((o + d * cur[0], o + d * cur[1]))
    return out

# ------------------------------------------------------------------ stil

def stil_kur(K, harf, oyun):
    S = json.loads(json.dumps(K['stiller'][harf])); imza = K.get('imza', {}).get(oyun)
    S['_imza'] = bool(imza and imza['stil'] == harf)
    if S['_imza']:
        for k, v in imza.get('degis', {}).items():
            if isinstance(v, dict) and isinstance(S.get(k), dict): S[k] = {**S[k], **v}
            else: S[k] = v
        S['tr'], S['en'] = imza['tr'], imza['en']; S['aciklama'] = imza.get('aciklama', S['aciklama'])
    return S

# ------------------------------------------------------------------ desenler (dikişsiz)

_DESEN = {}

def gurultu(n, beta, seed, ax=1.0, ay=1.0):
    rng = np.random.default_rng(seed); F = np.fft.fft2(rng.standard_normal((n, n)))
    kx = np.fft.fftfreq(n)[None, :] * n * ax; ky = np.fft.fftfreq(n)[:, None] * n * ay
    k = np.sqrt(kx ** 2 + ky ** 2); k[0, 0] = 1; F = F / k ** beta; F[0, 0] = 0
    r = np.real(np.fft.ifft2(F)); r = (r - r.mean()) / (r.std() + 1e-12)
    return r

def desen(ad, tur, seed, n=512):
    """(değer 0..1, kabartma -1..1) döşenebilir n×n."""
    key = (ad, tur, n)
    if key in _DESEN: return _DESEN[key]
    v = np.arange(n) / n; X, Y = np.meshgrid(v, v)
    if tur == 'ahsap':
        akim = gurultu(n, 2.2, seed, 10, 1); bulut = gurultu(n, 3.0, seed + 1)
        halka = 0.5 + 0.5 * np.sin(2 * np.pi * (11 * Y + 0.22 * bulut + 0.06 * akim))
        lif = gurultu(n, 1.1, seed + 2, 24, 1)
        val = 0.26 * halka ** 1.6 + 0.42 * (0.5 + 0.2 * akim) + 0.32 * (0.5 + 0.22 * lif)
        kab = 0.6 * lif / 3 + 0.4 * (halka - 0.5)
    elif tur == 'mermer':
        t = gurultu(n, 2.4, seed); t2 = gurultu(n, 1.6, seed + 1)
        damar = np.exp(-np.abs(np.sin(2 * np.pi * (2 * X + 3 * Y) + 1.9 * t)) * 9)
        ince = np.exp(-np.abs(np.sin(2 * np.pi * (5 * X - 2 * Y) + 2.5 * t2)) * 16)
        val = 0.88 + 0.06 * gurultu(n, 2.8, seed + 2) / 2 - 0.55 * damar - 0.25 * ince
        kab = -0.3 * damar
    elif tur == 'firca':
        f = gurultu(n, 0.9, seed, 60, 1); g = gurultu(n, 2.6, seed + 1)
        val = 0.5 + 0.11 * f + 0.12 * g; kab = 0.5 * f / 3
    elif tur == 'sir':
        g = gurultu(n, 3.0, seed); s = gurultu(n, 0.6, seed + 1)
        val = 0.5 + 0.22 * g / 2 + 0.03 * s; kab = 0.15 * g / 3
    elif tur == 'cam':
        g = gurultu(n, 1.0, seed); h = gurultu(n, 2.8, seed + 1)
        val = 0.55 + 0.06 * g + 0.12 * h / 2; kab = 0.5 * g / 3
    elif tur == 'tas':
        g = gurultu(n, 1.7, seed); f = gurultu(n, 0.8, seed + 1); oyuk = np.clip((f - 2.2) * 2, 0, 1)
        val = 0.5 + 0.17 * g + 0.05 * f - 0.25 * oyuk; kab = 0.35 * g / 2 - 0.6 * oyuk
    else:
        g = gurultu(n, 2.0, seed); val = 0.5 + 0.03 * g; kab = 0.05 * g
    r = (np.clip(val, 0, 1), np.clip(kab, -1, 1)); _DESEN[key] = r; return r

def ornekle(tex, u, v):
    """Döşenebilir dokudan çift doğrusal örnekleme (u, v: doku birimi, sarmalı)."""
    n, m = tex.shape[:2]; x = (u % 1) * m - 0.5; y = (v % 1) * n - 0.5
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = x - x0; fy = y - y0
    x0 %= m; y0 %= n; x1 = (x0 + 1) % m; y1 = (y0 + 1) % n
    if tex.ndim == 3: fx, fy = fx[..., None], fy[..., None]
    return (tex[y0, x0] * (1 - fx) * (1 - fy) + tex[y0, x1] * fx * (1 - fy) + tex[y1, x0] * (1 - fx) * fy + tex[y1, x1] * fx * fy)

def malzeme_ornek(K, ad, X, Y, seed):
    """Malzemeyi tahta noktalarında örnekler → renk (sRGB), pürüz, metal, kabartma, ışık."""
    M = K['malzemeler'][ad]; ol = M.get('olcek', 2); ofs = (int(hashlib.md5(ad.encode()).hexdigest()[:6], 16) % 997) / 997
    tur = M.get('desen', 'duz'); cs = [hex3(c) for c in M['renk']]
    dosya = next((p for p in (KOK / 'doku' / (ad + '.webp'), KOK / 'doku' / (ad + '.png')) if p.exists()), None)
    if tur == 'zellige':
        C, kab = zellige(cs, X * ol, Y * ol)
    elif dosya:   # ChatGPT ya da elle verilmiş dikişsiz doku: olduğu gibi
        img = np.asarray(Image.open(dosya).convert('RGB'), float) / 255
        C = ornekle(img, X * ol + ofs, Y * ol + ofs); g = C.mean(-1); kab = (g - g.mean()) * 1.5
    else:
        val, kb = desen(ad, tur, seed)
        a = ornekle(val, X * ol + ofs, Y * ol + ofs)[..., None]; kab = ornekle(kb, X * ol + ofs, Y * ol + ofs)
        C = cs[0] * (1 - a) + cs[1] * a
    pr = np.full(X.shape, float(M.get('puruz', 0.5))); mt = np.full(X.shape, float(M.get('metal', 0)))
    isik = hex3(M['isik']) if M.get('isik') else None
    return C, pr, mt, kab * float(M.get('kabartma', 0.12)), isik

def zellige(cs, u, v):
    """Kesme çini kenar: iki renkli karolar, köşelerde krem baklava, beyaz derz."""
    i, j = np.floor(u), np.floor(v); fx, fy = u - i, v - j
    h = ((i * 73856093).astype(np.int64) ^ (j * 19349663).astype(np.int64)) % 7
    a = cs[0]; b = cs[2] if len(cs) > 2 else cs[0] * 0.7
    C = np.where((h < 3)[..., None], b, a).astype(float)
    C = C * (0.9 + 0.1 * ((h % 3) / 2))[..., None]
    dx, dy = np.minimum(fx, 1 - fx), np.minimum(fy, 1 - fy)
    bak = (dx + dy) < 0.28; C = np.where(bak[..., None], cs[1], C)
    derz = np.minimum(dx, dy) < 0.045; C = np.where(derz[..., None], cs[1] * 0.92, C)
    kab = np.where(derz, -1.0, 0.0) * 0.6
    return C, kab

# ------------------------------------------------------------------ doku atlası

class Atlas:
    """Tahtanın üstten görünüşü: renk, normal, ORM (AO, pürüz, metal) ve ışık. Piksel (i, j) ↔ tahta (x, y)."""
    def __init__(self, T, N):
        self.T = T; self.NW = N; self.NH = max(4, int(round(N * T['_H'] / T['_W'] / 4)) * 4)
        self.px = T['_W'] / self.NW
        xs = T['_x0'] + (np.arange(self.NW) + 0.5) * T['_W'] / self.NW
        ys = T['_y0'] + (np.arange(self.NH) + 0.5) * T['_H'] / self.NH
        self.X, self.Y = np.meshgrid(xs, ys)
        sh = self.X.shape
        self.C = np.zeros(sh + (3,)); self.R = np.ones(sh) * 0.6; self.M = np.zeros(sh); self.A = np.ones(sh)
        self.h = np.zeros(sh); self.E = np.zeros(sh + (3,))
    def maske(self, P, ss=3):
        """Çokgen maskesi (kenar yumuşatmalı)."""
        im = Image.new('L', (self.NW * ss, self.NH * ss), 0)
        pts = [((p[0] - self.T['_x0']) / self.T['_W'] * self.NW * ss, (p[1] - self.T['_y0']) / self.T['_H'] * self.NH * ss) for p in P]
        ImageDraw.Draw(im).polygon(pts, fill=255)
        return np.asarray(im.resize((self.NW, self.NH), Image.BOX), float) / 255
    def boya(self, m, C, R=None, M=None):
        m3 = m[..., None]; self.C = self.C * (1 - m3) + C * m3
        if R is not None: self.R = self.R * (1 - m) + R * m
        if M is not None: self.M = self.M * (1 - m) + M * m
    def kutu(self, x0, y0, x1, y1):
        T = self.T
        i0 = max(0, int((x0 - T['_x0']) / T['_W'] * self.NW) - 1); i1 = min(self.NW, int((x1 - T['_x0']) / T['_W'] * self.NW) + 2)
        j0 = max(0, int((y0 - T['_y0']) / T['_H'] * self.NH) - 1); j1 = min(self.NH, int((y1 - T['_y0']) / T['_H'] * self.NH) + 2)
        return slice(j0, j1), slice(i0, i1)
    def uzaklik_cizgi(self, segs, yaylar, pay):
        d = np.full(self.X.shape, np.inf)
        for a, b in segs:
            sl = self.kutu(min(a[0], b[0]) - pay, min(a[1], b[1]) - pay, max(a[0], b[0]) + pay, max(a[1], b[1]) + pay)
            X, Y = self.X[sl], self.Y[sl]; ab = np.subtract(b, a); L2 = ab @ ab
            t = np.clip(((X - a[0]) * ab[0] + (Y - a[1]) * ab[1]) / L2, 0, 1)
            dd = np.hypot(X - a[0] - t * ab[0], Y - a[1] - t * ab[1]); d[sl] = np.minimum(d[sl], dd)
        for y in yaylar:
            m, r = y['m'], y['r']; sl = self.kutu(m[0] - r - pay, m[1] - r - pay, m[0] + r + pay, m[1] + r + pay)
            X, Y = self.X[sl] - m[0], self.Y[sl] - m[1]; a0, a1 = math.radians(y['a0']), math.radians(y['a1'])
            ang = np.arctan2(Y, X); span = (a1 - a0) % (2 * math.pi) or 2 * math.pi
            icinde = ((ang - a0) % (2 * math.pi)) <= span
            dd = np.abs(np.hypot(X, Y) - r)
            e0 = np.hypot(X - r * math.cos(a0), Y - r * math.sin(a0)); e1 = np.hypot(X - r * math.cos(a1), Y - r * math.sin(a1))
            dd = np.where(icinde, dd, np.minimum(e0, e1)); d[sl] = np.minimum(d[sl], dd)
        return d
    def uzaklik_nokta(self, pts, pay):
        d = np.full(self.X.shape, np.inf)
        for p in pts:
            sl = self.kutu(p[0] - pay, p[1] - pay, p[0] + pay, p[1] + pay)
            d[sl] = np.minimum(d[sl], np.hypot(self.X[sl] - p[0], self.Y[sl] - p[1]))
        return d
    def kap(self, d, r):
        return np.clip((r - d) / self.px + 0.5, 0, 1)

def ozellik(A, K, kip, d, r, malz, rengi, derin=0.0025, halka=False):
    """Çizgi, yuva ya da işaret: d uzaklık, r yarı genişlik/yarıçap. kip: kakma, oyuk, tel, boya, isik."""
    if malz: C, R, M, kab, isik = rengi(malz)
    else: C, R, M, kab, isik = None, None, None, 0, None
    t = np.clip(d / max(r, 1e-6), 0, 4)
    if halka:   # yuva: dış halka + iç dolgu ayrımı
        ic = 0.62 if kip != 'tel' else 0.8
        band = A.kap(d, r) * (1 - A.kap(d, r * ic))
    else:
        band = A.kap(d, r)
    if kip == 'oyuk':
        prof = np.clip(1 - t ** 2, 0, 1)
        A.h -= derin * prof; A.C *= (1 - 0.32 * prof)[..., None]; A.A *= 1 - 0.45 * prof; A.R = np.clip(A.R + 0.12 * prof, 0, 1)
    elif kip == 'kakma':
        A.boya(band, C, R, M); A.h += band * 0.0002 * kab
        dikis = np.exp(-((d - r) / (A.px * 0.9)) ** 2)
        if halka: dikis = dikis + np.exp(-((d - r * 0.62) / (A.px * 0.9)) ** 2)
        A.C *= (1 - 0.35 * np.clip(dikis, 0, 1))[..., None]; A.h -= 0.00012 * np.clip(dikis, 0, 1)
    elif kip == 'tel':
        A.boya(band, C, R, M)
        if halka: tt = np.clip(np.abs(d - r * 0.9) / (r * 0.12), 0, 1)
        else: tt = np.clip(t, 0, 1)
        A.h += 0.0016 * np.sqrt(np.clip(1 - tt ** 2, 0, 1)) * (band > 0)
        yan = np.exp(-((d - r) / (A.px * 1.6)) ** 2); A.C *= (1 - 0.22 * yan)[..., None]
    elif kip == 'boya':
        A.boya(band * 0.95, C, R, None)
        if halka: A.boya(A.kap(d, r * 0.22) * 0.95, C, R, None)
    elif kip == 'isik':
        A.boya(band, C, R, np.zeros_like(d)); A.h -= 0.0004 * band
        e = lin(isik if isik is not None else C)
        hale = np.exp(-np.clip(d - r, 0, None) / (r * 1.2 + A.px)) * 0.22 * (1 - band)
        A.E += (band + hale)[..., None] * e
    return band

def atlas_kur(T, S, K, N, seed=7):
    A = Atlas(T, N); X, Y = A.X, A.Y
    cache = {}
    def rengi(ad):
        if ad not in cache: cache[ad] = malzeme_ornek(K, ad, X, Y, seed + len(cache) * 11)
        return cache[ad]
    dis = yuvarla(T['_dis'], T['_kose']); ic = yuvarla(T['_ic'], max(T['_kose'] - T.get('cerceve', 0.05), 0.006))
    yuz = yuvarla(ice(T['_ic'], CUKUR), max(T['_kose'] - T.get('cerceve', 0.05) - CUKUR, 0.004))
    m_dis, m_yuz = A.maske(dis), A.maske(yuz)
    # çerçeve ve oyun yüzü
    C, R, M, kab, _ = rengi(S['cerceve']); A.boya(m_dis, C, R, M); A.h += kab * 0.0004 * m_dis
    C, R, M, kab, _ = rengi(S['yuz']); A.boya(m_yuz, C, R, M); A.h += kab * 0.0004 * m_yuz
    # köşe süsü (pirinç köşebent)
    if S.get('kose'):
        C, R, M, kab, _ = rengi(S['kose']); cer = T.get('cerceve', 0.05); L = cer * 2.2
        cerb = m_dis * (1 - A.maske(yuvarla(ice(T['_ic'], -cer * 0.2), 0.004)))
        for v in temizle(T['_dis']):
            band = cerb * (np.maximum(np.abs(X - v[0]), np.abs(Y - v[1])) < L)
            A.boya(band, C, R, M); kn = np.exp(-((np.maximum(np.abs(X - v[0]), np.abs(Y - v[1])) - L) / (A.px * 0.9)) ** 2) * cerb
            A.C *= (1 - 0.35 * kn)[..., None]
    # hücreler
    H = T.get('hucreler', []); kip = S.get('hucre', {}).get('kip', 'cizgili')
    if H:
        alan_m = np.zeros_like(m_dis)
        for h in H: alan_m = np.maximum(alan_m, A.maske(h['p'], 2))
        C, R, M, kab, _ = rengi(S.get('alan', S['yuz'])); A.boya(alan_m, C, R, M)
        if kip == 'cizgili' and S.get('hucre2'):   # dolgulu tanımda r=1 hücreler ikinci malzeme (dama düzeni gibi)
            for h in H:
                if h.get('r'): C, R, M, kab, _ = rengi(S['hucre2']); A.boya(A.maske(h['p'], 2), C, R, M)
        if kip in ('karo', 'mine'):
            dz = S.get('derz', S['yuz']); C, R, M, kab, _ = rengi(dz); A.boya(alan_m, C, R, M); A.h -= 0.0003 * alan_m
            rng = np.random.default_rng(seed + 5)
            for h in H:
                mat = S.get('hucre2') if (h.get('r') and S.get('hucre2')) else S.get('alan', S['yuz'])
                C, R, M, kab, _ = rengi(mat); m = A.maske(ice(np.array(h['p'], float), DERZ / 2), 2)
                oyn = (1 + rng.normal(0, 0.03)) * (1 + rng.normal(0, 0.006, 3)) if kip == 'karo' else 1 + rng.normal(0, 0.02, 3)
                A.boya(m, np.clip(C * oyn, 0, 1), R, M); A.h += m * 0.0003
            if kip == 'mine':   # altın tel hücre kenarlarında
                cz = S.get('cizgi', {}); segs = []
                for h in H:
                    p = h['p']; segs += [(p[k], p[(k + 1) % len(p)]) for k in range(len(p))]
                d = A.uzaklik_cizgi(segs, [], 0.02); ozellik(A, K, 'tel', d, cz.get('en', 0.006) / 2, cz.get('malzeme', 'altin'), rengi)
    # oluklar ve kapılar
    for o in T.get('ozel', []):
        if o.get('tip') == 'oluk':
            x, y, w, h = o['kutu']; r = min(w, h) / 2
            q = np.maximum(np.abs(X - (x + w / 2)) - (w / 2 - r), 0); qy = np.maximum(np.abs(Y - (y + h / 2)) - (h / 2 - r), 0)
            sd = np.hypot(q, qy) - r; prof = np.clip(-sd / (r * 0.75), 0, 1); prof = prof * prof * (3 - 2 * prof)
            A.h -= 0.006 * prof; A.A *= 1 - 0.3 * prof; A.C *= (1 - 0.18 * prof)[..., None]
            kenar = np.exp(-(sd / (A.px * 1.2)) ** 2); A.C *= (1 - 0.3 * kenar)[..., None]
        elif o.get('tip') == 'kapi':
            u, k = o.get('olcu', [0.075, 0.024]); a = math.radians(o.get('yon', 0)); cx, cy = o['p']
            lx = (X - cx) * math.cos(a) + (Y - cy) * math.sin(a); ly = -(X - cx) * math.sin(a) + (Y - cy) * math.cos(a)
            r = k / 2; q = np.maximum(np.abs(lx) - (u / 2 - r), 0); sd = np.hypot(q, np.abs(ly)) - r
            prof = np.clip(-sd / (r * 0.8), 0, 1); A.h -= 0.004 * prof; A.A *= 1 - 0.4 * prof; A.C *= (1 - 0.4 * prof)[..., None]
            im = S.get('isaret', {})
            if im.get('malzeme'):
                C, R, M, kab, _ = rengi(im['malzeme']); kn = A.kap(np.abs(sd), A.px * 1.6) * 0.9; A.boya(kn, C, R, M)
    # çizgiler ve yaylar
    cz = S.get('cizgi', {}); segs = T['_cizgiler']; yaylar = T.get('yaylar', [])
    if (segs or yaylar) and not (H and kip == 'mine' and not T.get('cizgiler')):
        w = cz.get('en', 0.008) / 2; d = A.uzaklik_cizgi(segs, yaylar, w * 6 + 0.01)
        ozellik(A, K, cz.get('kip', 'kakma'), d, w, cz.get('malzeme'), rengi, cz.get('derin', 0.0025))
    # yuvalar (kesişim noktaları)
    yv = S.get('yuva', {}); P = [n['p'] for n in T.get('noktalar', [])]
    if P and T.get('tur') == 'kesisim':
        r = yv.get('r', 0.018); d = A.uzaklik_nokta(P, r * 4 + 0.01)
        ozellik(A, K, yv.get('kip', 'oyuk'), d, r, yv.get('malzeme'), rengi, yv.get('derin', 0.004), halka=yv.get('kip') != 'oyuk')
    # işaretler (yıldız noktası vb.)
    im = S.get('isaret', {}); Q = [o['p'] for o in T.get('ozel', []) if o.get('tip') == 'isaret']
    if Q:
        r = im.get('r', 0.008); d = A.uzaklik_nokta(Q, r * 4 + 0.01)
        ozellik(A, K, im.get('kip', 'kakma'), d, r, im.get('malzeme'), rengi, im.get('derin', 0.002))
    # cam stilinde yüzün kenarında ışık şeridi
    if S.get('kenar_isik'):
        e = rengi(S['kenar_isik']); ip = yuvarla(T['_ic'], 0.006); segs2 = [(ip[k - 1], ip[k]) for k in range(len(ip))]
        d = A.uzaklik_cizgi(segs2, [], 0.02); ozellik(A, K, 'isik', d, 0.0022, S['kenar_isik'], rengi)
    # dış: saydam değil (çokgen dışı GLB'de yok), kenar pürüzü
    A.R = np.clip(A.R, 0.04, 1); A.M = np.clip(A.M, 0, 1)
    A.dis, A.m_dis = dis, m_dis
    return A

def normal_haritasi(h, px, guc=1.0):
    gy, gx = np.gradient(h, px)
    n = np.dstack([-gx * guc, gy * guc, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n

def webp(arr, q=88, lossless=False):
    b = io.BytesIO(); Image.fromarray(arr).save(b, 'WEBP', quality=q, method=6, lossless=lossless); return b.getvalue()

def u8(x):
    return np.clip(np.round(x * 255), 0, 255).astype(np.uint8)

# ------------------------------------------------------------------ geometri

def geometri(T, S):
    g = Ag(); kal = T['_kal']; kose = T['_kose']; cer = T.get('cerceve', 0.05)
    D0 = T['_dis']; I0 = T['_ic']
    r_ic = max(kose - cer, 0.006)
    dis = yuvarla(D0, kose); dis_p = yuvarla(ice(D0, PAH), max(kose - PAH, 0.004))
    ic = yuvarla(I0, r_ic); yuz = yuvarla(ice(I0, CUKUR), max(r_ic - CUKUR, 0.004))
    # dış duvar, pah, çerçeve üstü, iç pah, yüz, taban
    g.halka(dis, 0.0, dis, kal - PAH, True)
    g.halka(dis, kal - PAH, dis_p, kal, True)
    cer_ust(g, dis_p, ic, kal)   # çerçeve üstü: dis_p ile ic arasındaki düz halka
    g.halka(ic, kal, yuz, kal - CUKUR, False)
    g.duz(yuz, kal - CUKUR, True)
    g.duz(dis, 0.0, False)
    ust_y = kal - CUKUR
    # karolar
    if T.get('hucreler') and S.get('hucre', {}).get('kip') == 'karo':
        for h in T['hucreler']:
            p = np.array(h['p'], float); a = yuvarla(ice(p, DERZ / 2), 0.0015, 2); b = yuvarla(ice(p, DERZ / 2 + KARO_P), 0.001, 2)
            g.halka(a, ust_y, a, ust_y + KARO_K - KARO_P, True); g.halka(a, ust_y + KARO_K - KARO_P, b, ust_y + KARO_K, True)
            g.duz(b, ust_y + KARO_K, True)
        ust_y += KARO_K
    return g, ust_y

def cer_ust(g, dis_p, ic, y):
    """İki iç içe çokgen arasındaki halka yüz (köşe sayıları farklı olabilir): en yakın nokta eşlemesiyle şerit."""
    A, B = np.asarray(dis_p), np.asarray(ic)
    if len(A) == len(B):
        nv = np.array([0, 1.0, 0])
        for i in range(len(A)):
            j = (i + 1) % len(A)
            pa, pb = np.array([A[i][0], y, A[i][1]]), np.array([A[j][0], y, A[j][1]])
            qa, qb = np.array([B[i][0], y, B[i][1]]), np.array([B[j][0], y, B[j][1]])
            g.ucgen(pa, pb, qb, nv, nv, nv, nv); g.ucgen(pa, qb, qa, nv, nv, nv, nv)
        return
    raise ValueError('Çerçeve halkası: köşe sayıları eşleşmiyor (ic çokgeni dis ile aynı köşe sayısında olmalı)')

# ------------------------------------------------------------------ GLB

def pad4(b, fill=b'\x00'):
    return b + fill * ((4 - len(b) % 4) % 4)

def glb_yaz(yol, P, N, UV, I, imgs, mat, extras):
    binb = bytearray(); bvs, accs = [], []
    def view(data, target=None):
        while len(binb) % 4: binb.append(0)
        v = {'buffer': 0, 'byteOffset': len(binb), 'byteLength': len(data)}
        if target: v['target'] = target
        bvs.append(v); binb.extend(data); return len(bvs) - 1
    def acc(arr, typ, ct, target, mm=False):
        a = {'bufferView': view(arr.tobytes(), target), 'componentType': ct, 'count': int(len(arr)), 'type': typ}
        if mm: a['min'] = [float(x) for x in arr.min(0)]; a['max'] = [float(x) for x in arr.max(0)]
        accs.append(a); return len(accs) - 1
    ip = acc(P.astype(np.float32), 'VEC3', 5126, 34962, True)
    inn = acc(N.astype(np.float32), 'VEC3', 5126, 34962)
    iuv = acc(UV.astype(np.float32), 'VEC2', 5126, 34962)
    it = np.uint16 if len(P) < 65535 else np.uint32
    ii = {'bufferView': view(I.astype(it).tobytes(), 34963), 'componentType': 5123 if it == np.uint16 else 5125,
          'count': int(len(I)), 'type': 'SCALAR', 'min': [int(I.min())], 'max': [int(I.max())]}
    accs.append(ii); ii = len(accs) - 1
    images = [{'bufferView': view(b), 'mimeType': 'image/webp', 'name': ad} for ad, b in imgs]
    textures = [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': k}}} for k in range(len(images))]
    doc = {
        'asset': {'version': '2.0', 'generator': 'masa3b/uret.py (Alpaybora) %d' % SURUM, 'copyright': 'Alpaybora'},
        'extensionsUsed': ['EXT_texture_webp'], 'extensionsRequired': ['EXT_texture_webp'],
        'scene': 0, 'scenes': [{'name': 'tahta', 'nodes': [0], 'extras': extras}],
        'nodes': [{'name': 'tahta', 'mesh': 0}],
        'meshes': [{'name': 'tahta', 'primitives': [{'attributes': {'POSITION': ip, 'NORMAL': inn, 'TEXCOORD_0': iuv}, 'indices': ii, 'material': 0, 'mode': 4}]}],
        'materials': [mat], 'textures': textures, 'images': images,
        'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
        'accessors': accs, 'bufferViews': bvs, 'buffers': [{'byteLength': len(pad4(bytes(binb)))}],
    }
    jb = pad4(json.dumps(doc, separators=(',', ':'), ensure_ascii=False).encode('utf-8'), b' '); bb = pad4(bytes(binb))
    with open(yol, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(jb) + 8 + len(bb)))
        f.write(struct.pack('<II', len(jb), 0x4E4F534A)); f.write(jb)
        f.write(struct.pack('<II', len(bb), 0x004E4942)); f.write(bb)
    return doc

# ------------------------------------------------------------------ önizleme

def onizleme(A, n, yol=None, boyut=640):
    """Üstten, sol üstten ışıkla gölgelenmiş önizleme (oyundaki görünüşün yaklaşığı). Döner: ortalama doğrusal parlaklık
    (çalışma zamanı ilk çizimden sonra ışığı bu değere göre ayarlar; böylece oyundaki resim önizlemeyle aynı aydınlıkta olur)."""
    C = lin(A.C); L = np.array([-0.45, 0.55, 0.7]); L /= np.linalg.norm(L)
    dif = np.clip((n * L).sum(-1), 0, 1)
    Hh = np.array([0, 0, 1.0]) + L; Hh /= np.linalg.norm(Hh)
    sp = np.clip((n * Hh).sum(-1), 0, 1) ** (2 / np.maximum(A.R, 0.05) ** 2 * 2)
    f0 = 0.04 * (1 - A.M)[..., None] + C * A.M[..., None]
    renk = C * (1 - A.M)[..., None] * (0.28 + 0.95 * dif)[..., None] * A.A[..., None] + f0 * (0.35 + sp * 1.4)[..., None] + A.E
    m = (A.m_dis > 0.99) & (A.E.max(-1) < 0.02)
    par = float((np.clip(renk, 0, 1) @ np.array([0.2126, 0.7152, 0.0722]))[m].mean()) if m.any() else 0.0
    if yol:
        s = np.clip(renk, 0, 1) ** (1 / 2.2)
        rgba = np.dstack([u8(s), u8(A.m_dis)])
        im = Image.fromarray(rgba, 'RGBA'); w = boyut; h = int(round(boyut * A.NH / A.NW)); im.resize((w, h), Image.LANCZOS).save(yol)
    return par

# ------------------------------------------------------------------ yerler

def yerler(T, ust):
    out = {'surum': SURUM, 'oyun': T.get('oyun'), 'tur': T.get('tur'), 'boyut': [T['_W'], T['_H']],
           'kalinlik': T['_kal'], 'ust': round(T['_kal'], 5), 'kayma': [round(v, 6) for v in T['_kayma']], 'yuz': round(ust, 5), 'noktalar': {}, 'hucreler': {}}
    for p in T.get('noktalar', []): out['noktalar'][str(p['id'])] = [round(p['p'][0], 5), round(ust, 5), round(p['p'][1], 5)]
    for h in T.get('hucreler', []):
        c = np.mean(np.array(h['p'], float), 0); out['hucreler'][str(h['id'])] = [round(float(c[0]), 5), round(ust, 5), round(float(c[1]), 5)]
    return out

# ------------------------------------------------------------------ ana

def uret(T0, K, harf, cikti, N=1024, onz=True):
    T = tanim_oku(T0); S = stil_kur(K, harf, T.get('oyun', 'tahta'))
    T['_kenar'] = S.get('hucre', {}).get('kip', 'cizgili') == 'cizgili'; T['_cizgiler'] = cizgiler(T)
    A = atlas_kur(T, S, K, N)
    n = normal_haritasi(A.h, A.px)
    g, ust = geometri(T, S)
    P, Nr, I = g.diziler()
    UV = np.stack([(P[:, 0] - T['_x0']) / T['_W'], (P[:, 2] - T['_y0']) / T['_H']], 1)
    imgs = [('renk', webp(u8(A.C), 88)), ('normal', webp(u8(n * 0.5 + 0.5), 92)), ('orm', webp(np.dstack([u8(A.A), u8(A.R), u8(A.M)]), 90))]
    mat = {'name': 'tahta.' + harf, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicRoughnessTexture': {'index': 2},
           'metallicFactor': 1.0, 'roughnessFactor': 1.0}, 'normalTexture': {'index': 1, 'scale': 1.0}, 'occlusionTexture': {'index': 2, 'strength': 1.0}}
    if A.E.max() > 0.01:
        imgs.append(('isik', webp(u8(np.clip(A.E, 0, 1) ** (1 / 2.2)), 88))); mat['emissiveTexture'] = {'index': 3}; mat['emissiveFactor'] = [1.0, 1.0, 1.0]
    Y = yerler(T, ust); oyun = T.get('oyun', 'tahta')
    par = onizleme(A, n, Path(cikti) / ('%s.%s.png' % (oyun, harf)) if onz else None)
    ex = {'masa3b': {'surum': SURUM, 'oyun': T.get('oyun'), 'stil': harf, 'imza': S['_imza'], 'ad': {'tr': S['tr'], 'en': S['en']},
                     'parlaklik': round(par, 4), 'yerler': Y}}
    yol = Path(cikti) / ('%s.%s.glb' % (oyun, harf))
    glb_yaz(yol, P, Nr, UV, I, imgs, mat, ex)
    return {'dosya': str(yol), 'bayt': yol.stat().st_size, 'ucgen': int(len(I) // 3), 'tepe': int(len(P)), 'imza': S['_imza'], 'yerler': Y,
            'ad': [S['tr'], S['en']], 'aciklama': S.get('aciklama')}

def katalog_yaz(T0, rap, cikti):
    """varliklar/secim/glb.json: glb.tahta.<oyun>.<harf> = [tr, en, yol]; tanımın kopyası <oyun>.tanim.json."""
    oyun = T0['oyun']; gj = cikti.parent.parent / 'glb.json'
    d = json.loads(gj.read_text(encoding='utf-8'))
    for k in [k for k in d if k.startswith('glb.tahta.%s.' % oyun)]: del d[k]
    for r in rap:
        h = Path(r['dosya']).stem.split('.')[-1]
        d['glb.tahta.%s.%s' % (oyun, h)] = [r['ad'][0], r['ad'][1], 'secim/glb/tahta/' + Path(r['dosya']).name]
    gj.write_text('{\n' + ',\n'.join('  %s: [%s]' % (json.dumps(k, ensure_ascii=False), ', '.join(json.dumps(x, ensure_ascii=False) for x in v)) for k, v in sorted(d.items())) + '\n}\n', encoding='utf-8')
    (cikti / ('%s.tanim.json' % oyun)).write_text(json.dumps(T0, ensure_ascii=False) + '\n', encoding='utf-8')

def main(argv=None):
    ap = argparse.ArgumentParser(description='Masa oyunu 3B tahta üreteci')
    ap.add_argument('tanim'); ap.add_argument('--stil', default='hepsi'); ap.add_argument('--cikti', default='.')
    ap.add_argument('--doku', type=int, default=1024); ap.add_argument('--onizleme', action='store_true', help='önizleme PNG yaz')
    ap.add_argument('--malzeme', default=str(KOK / 'malzeme.json'))
    ap.add_argument('--katalog', action='store_true', help='çekirdeğe kaydet: varliklar/secim/glb/tahta + glb.json')
    a = ap.parse_args(argv)
    if a.katalog:
        a.cikti = str(KOK.parent.parent / 'varliklar' / 'secim' / 'glb' / 'tahta'); a.stil = 'hepsi'; a.onizleme = True
    T0 = json.loads(Path(a.tanim).read_text(encoding='utf-8')); K = json.loads(Path(a.malzeme).read_text(encoding='utf-8'))
    Path(a.cikti).mkdir(parents=True, exist_ok=True)
    harfler = list('abcde') if a.stil == 'hepsi' else a.stil.split(',')
    rap = []
    for h in harfler:
        r = uret(T0, K, h, a.cikti, a.doku, a.onizleme); rap.append(r)
        print('%-28s %7.1f KB  %5d üçgen%s' % (Path(r['dosya']).name, r['bayt'] / 1024, r['ucgen'], '  (imza)' if r['imza'] else ''))
    oyun = T0.get('oyun', 'tahta')
    if a.onizleme:   # önizlemeler ayrı klasörde
        ok = Path(a.cikti) / 'onizleme'; ok.mkdir(exist_ok=True)
        for r in rap:
            p = Path(r['dosya']).with_suffix('.png'); Image.open(p).resize((384, round(384 * Image.open(p).height / Image.open(p).width)), Image.LANCZOS).save(ok / p.name, optimize=True); p.unlink()
    if a.katalog: katalog_yaz(T0, rap, Path(a.cikti))
    (Path(a.cikti) / ('%s.yerler.json' % oyun)).write_text(json.dumps(rap[0]['yerler'] | {'stiller': {h: {'yuz': r['yerler']['yuz'], 'imza': r['imza'], 'ad': r['ad']} for h, r in zip(harfler, rap)}}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return rap

if __name__ == '__main__':
    main()
