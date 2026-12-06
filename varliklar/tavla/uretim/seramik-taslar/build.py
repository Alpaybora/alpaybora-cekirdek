"""Procedural luxury game stones -> glTF 2.0 binary (.glb)."""
import io, json, math, os, struct
import numpy as np
from PIL import Image
from shapely.geometry import Point, Polygon, MultiPoint
from shapely import affinity
import pygltflib as G

# SERAMIK_VC=0: köşe rengi (COLOR_0) olmadan, doku açılmadan üretir (modeli birleştirip COLOR_0'ı silen 3B tahtalar için, ör. İzkapan board3d.js).
NOVC = os.environ.get("SERAMIK_VC", "1") == "0"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out_novc" if NOVC else "out")
os.makedirs(os.path.join(OUT, "models"), exist_ok=True)

SEG = 64          # lathe segments
GN = 72           # gem outline points
R_OUT = 50.0      # disc radius
BODY_H = 17.0     # body height at centre (dome top)
EDGE_TOP = 15.5   # body height at the edge of the dome (17 - 1.5 dome)
BEV = 3.0
GEM_R = 19.0      # gem max radius (diameter 38)
TOTAL_H = 25.0

# ------------------------------------------------------------------ colours
def hex2srgb(h):
    h = h.lstrip("#"); return np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)])
def s2l(c):
    c = np.asarray(c, float); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def l2s(c):
    c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)

METALS = {  # linear base colours (PBR reference values)
    "warm gold":   [1.000, 0.700, 0.300],
    "gold":        [1.000, 0.766, 0.336],
    "pale gold":   [0.960, 0.830, 0.520],
    "silver":      [0.972, 0.960, 0.915],
    "copper":      [0.955, 0.637, 0.538],
    "dark bronze": [0.420, 0.270, 0.140],
}
CLAY = "#B59A7C"

STONES = [
    (1, "A", "iznik_fildisi",      "Iznik Fildisi",      "#F4ECD8", "#2053B1", "dome",           "warm gold"),
    (1, "B", "safir_lacivert",     "Safir Lacivert",     "#2053B1", "#F2EDE5", "hexagon",        "silver"),
    (2, "A", "buz_porselen",       "Buz Porselen",       "#BFD3D6", "#7A5C9E", "triangle",       "silver"),
    (2, "B", "obsidyen_bakir",     "Obsidyen Bakir",     "#1B1B1D", "#D9A3B0", "drop",           "copper"),
    (3, "A", "opal_bahce",         "Opal Bahce",         "#E9E4DC", "#2E9B78", "dome",           "pale gold"),
    (3, "B", "deniz_camgobegi",    "Deniz Camgobegi",    "#0F5A63", "#CFC6B4", "pentagon",       "silver"),
    (4, "A", "gunbatimi_kehribar", "Gunbatimi Kehribar", "#D9923A", "#EDE9E2", "dome",           "gold"),
    (4, "B", "erguvan_sedef",      "Erguvan Sedef",      "#6A3A8C", "#A9D6C9", "diamond",        "silver"),
    (5, "A", "mercan_seramik",     "Mercan Seramik",     "#C84A38", "#EFEFEF", "cushion-square", "gold"),
    (5, "B", "yesim_sir",          "Yesim Sir",          "#0C4430", "#5E5A50", "octagon",        "gold"),
    (6, "A", "toprak_karisimi",    "Toprak Karisimi",    "#B9532F", "#E8E0D2", "cushion-square", "copper"),
    (6, "B", "gece_mercani",       "Gece Mercani",       "#2C3558", "#D4B06A", "leaf",           "dark bronze"),
]

# ------------------------------------------------------------------ gem outlines (XZ plane)
def reg_poly(n, rot=0.0):
    a = rot + np.arange(n) * 2 * np.pi / n
    return Polygon(np.c_[np.sin(a), -np.cos(a)] * 20)   # first vertex towards -Z (top of top view)

def outline_geom(shape):
    if shape == "dome":
        g = Point(0, 0).buffer(20, 64)
    elif shape in ("hexagon", "triangle", "pentagon", "octagon"):
        n = {"triangle": 3, "pentagon": 5, "hexagon": 6, "octagon": 8}[shape]
        rot = np.pi / n if shape in ("hexagon", "octagon") else 0.0
        rc = {3: 4.5, 5: 3.5, 6: 3.0, 8: 2.5}[n]
        g = reg_poly(n, rot).buffer(-rc, 32).buffer(rc, 32)
    elif shape == "diamond":
        g = Polygon([(0, -20), (15, 0), (0, 20), (-15, 0)]).buffer(-3, 32).buffer(3, 32)
    elif shape == "cushion-square":
        t = np.linspace(0, 2 * np.pi, 400, endpoint=False); p = 4.0
        g = Polygon(np.c_[np.sign(np.cos(t)) * np.abs(np.cos(t)) ** (2 / p),
                          np.sign(np.sin(t)) * np.abs(np.sin(t)) ** (2 / p)] * 20)
    elif shape == "drop":
        g = MultiPoint(list(Point(0, 4).buffer(14, 64).exterior.coords) +
                       list(Point(0, -16).buffer(3, 32).exterior.coords)).convex_hull
    elif shape == "leaf":
        g = Point(-11, 0).buffer(22, 96).intersection(Point(11, 0).buffer(22, 96))
        g = g.buffer(-2.5, 32).buffer(2.5, 32)
        g = affinity.rotate(g, 30, origin=(0, 0))
    else:
        raise ValueError(shape)
    return g

def gem_outline(shape, n=GN):
    g = outline_geom(shape)
    c = g.centroid; g = affinity.translate(g, -c.x, -c.y)
    ring = g.exterior
    if not ring.is_ccw:  # make orientation consistent
        ring = type(ring)(list(ring.coords)[::-1])
    L = ring.length
    # start the resampling at the point most towards -Z for stable seams
    coords = np.array(ring.coords)[:-1]
    start = ring.project(Point(coords[np.argmin(coords[:, 1])]))
    pts = np.array([ring.interpolate((start + L * i / n) % L).coords[0] for i in range(n)])
    pts *= GEM_R / np.max(np.linalg.norm(pts, axis=1))
    # outward 2D normals
    t = np.roll(pts, -1, 0) - np.roll(pts, 1, 0)
    nrm = np.c_[t[:, 1], -t[:, 0]]
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True)
    if np.sum(nrm * pts) < 0: nrm = -nrm
    return pts, nrm

# ------------------------------------------------------------------ mesh helpers
def fix_winding(pos, nor, idx):
    a, b, c = pos[idx[:, 0]], pos[idx[:, 1]], pos[idx[:, 2]]
    fn = np.cross(b - a, c - a)
    vn = nor[idx[:, 0]] + nor[idx[:, 1]] + nor[idx[:, 2]]
    flip = np.sum(fn * vn, 1) < 0
    idx[flip] = idx[flip][:, [0, 2, 1]]
    return idx

def grid_faces(rings, cols):
    f = []
    for i in range(rings - 1):
        for j in range(cols - 1):
            a = i * cols + j; b = a + 1; c = a + cols; d = c + 1
            f += [(a, c, b), (b, c, d)]
    return np.array(f, np.int64)

def profile_normals(prof):
    """prof Mx2 (rho, y). Outward normal = tangent rotated clockwise."""
    t = np.gradient(prof, axis=0)
    n = np.c_[t[:, 1], -t[:, 0]]
    return n / np.linalg.norm(n, axis=1, keepdims=True)

def sweep(outline, out_n, prof, mode, prof_n=None, u_rep=1.0):
    """mode 'lathe': p = unit_circle * rho;  mode 'offset': p = outline + n2d * rho."""
    M = len(prof); N = len(outline)
    pn = profile_normals(prof) if prof_n is None else prof_n
    cols = N + 1
    ol = np.vstack([outline, outline[:1]]); on = np.vstack([out_n, out_n[:1]])
    seg = np.linalg.norm(np.diff(prof, axis=0), axis=1)
    v = np.r_[0, np.cumsum(seg)]; v /= v[-1]
    P, Nn, UV = [], [], []
    for i in range(M):
        rho, y = prof[i]
        xz = ol * rho if mode == "lathe" else ol + on * rho
        nxz = on * pn[i, 0]
        P.append(np.c_[xz[:, 0], np.full(cols, y), xz[:, 1]])
        Nn.append(np.c_[nxz[:, 0], np.full(cols, pn[i, 1]), nxz[:, 1]])
        UV.append(np.c_[np.linspace(0, u_rep, cols), np.full(cols, v[i])])
    P = np.vstack(P); Nn = np.vstack(Nn); UV = np.vstack(UV)
    Nn /= np.linalg.norm(Nn, axis=1, keepdims=True)
    idx = fix_winding(P, Nn, grid_faces(M, cols))
    return P, Nn, UV, idx

def arc(cx, cy, r, a0, a1, n):
    a = np.radians(np.linspace(a0, a1, n))
    return np.c_[cx + r * np.cos(a), cy + r * np.sin(a)]

def dome_y(r):
    return EDGE_TOP + (BODY_H - EDGE_TOP) * (1 - (r / (R_OUT - BEV)) ** 2)

CIRC = np.c_[np.cos(np.linspace(0, 2 * np.pi, SEG, endpoint=False)),
             np.sin(np.linspace(0, 2 * np.pi, SEG, endpoint=False))]

RIM_C, RIM_W = 43.5, 3.0
MOUNT_OFF = 5.0

def welded_normals(P, idx):
    key = np.round(P, 4); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
    a, b, c = P[idx[:, 0]], P[idx[:, 1]], P[idx[:, 2]]
    fn = np.cross(b - a, c - a)
    acc = np.zeros((inv.max() + 1, 3))
    for k in range(3): np.add.at(acc, inv[idx[:, k]], fn)
    N = acc[inv]; return N / np.linalg.norm(N, axis=1, keepdims=True)

def make_body(ol, body_hex, seed):
    """Body with hand-made glaze waviness + baked vertex colour (AO, pooling, edge breaking)."""
    r0 = R_OUT - BEV
    prof = np.vstack([
        arc(r0, BEV, BEV, -90, 0, 6),
        [[R_OUT, 7.75]],
        arc(r0, EDGE_TOP - BEV, BEV, 0, 90, 7),
    ])
    ks = len(prof) - 1                      # junction: bevel -> dome (r = 47)
    # dense rings where glaze pools (next to rim and around the mount), sparse under the gem
    rs = np.r_[46.2, 45.4, 44.6, 42.4, 41.6, 40.8, 39.6, 38.0, 36.0, 33.6, 31.0, 28.6,
               26.6, 25.0, 23.6, 22.2, 20.6, 18.6, 15.0, 8.0, 1e-4]
    prof = np.vstack([prof, np.c_[rs, dome_y(rs)]])
    pn = profile_normals(prof); pn[-1] = [0, 1]
    TILE = 62.8
    P1, N1, U1, I1 = sweep(CIRC, CIRC, prof[:ks + 1], "lathe", pn[:ks + 1], u_rep=5.0)
    seg = np.linalg.norm(np.diff(prof[:ks + 1], axis=0), axis=1)
    U1[:, 1] = np.repeat(np.r_[0, np.cumsum(seg)] / TILE, SEG + 1)
    P2, N2, U2, I2 = sweep(CIRC, CIRC, prof[ks:], "lathe", pn[ks:])
    U2 = 0.5 + P2[:, [0, 2]] / TILE
    P = np.vstack([P1, P2]); I = np.vstack([I1, I2 + len(P1)])
    top = np.r_[np.zeros(len(P1), bool), np.ones(len(P2), bool)]

    # --- hand-glazed waviness on the dome (orange-peel / brush undulation), 0 at the bevel
    rng = np.random.default_rng(seed)
    r = np.hypot(P[:, 0], P[:, 2])
    h = np.zeros(len(P))
    for _ in range(7):
        k = rng.uniform(0.12, 0.32); th = rng.uniform(0, np.pi); ph = rng.uniform(0, 2 * np.pi)
        h += np.sin(k * (P[:, 0] * np.cos(th) + P[:, 2] * np.sin(th)) + ph)
    h *= 0.055 / 7 ** 0.5 * np.clip((r0 - r) / 3.0, 0, 1)
    P[top, 1] += h[top]
    N = welded_normals(P, I)

    # --- baked vertex colour
    body = s2l(hex2srgb(body_hex)); clay = s2l(hex2srgb(CLAY))
    target = 0.55 * body + 0.45 * clay                    # thin glaze on sharp edges shows the clay
    ratio = target / np.maximum(body, 1e-4)
    # headroom so edges may also get lighter, but never push the texture past 1.0 (keeps hue exact)
    K = float(np.clip(ratio.max(), 1.0, min(3.0, 0.97 / body.max())))
    ratio = np.clip(ratio, 0, K)
    # distances to recesses
    from shapely.geometry import Polygon as _Poly, Point as _Pt
    mfoot = _Poly(ol).buffer(MOUNT_OFF, 16)
    d_mount = np.array([mfoot.exterior.distance(_Pt(x, z)) if not mfoot.contains(_Pt(x, z)) else 0.0
                        for x, z in P[:, [0, 2]]])
    d_rim = np.clip(np.minimum(np.abs(r - (RIM_C + RIM_W / 2)), np.abs(r - (RIM_C - RIM_W / 2))), 0, None)
    d_rim[(r > RIM_C - RIM_W / 2) & (r < RIM_C + RIM_W / 2)] = 0
    d = np.where(top, np.minimum(d_mount, d_rim), 99.0)
    pool = np.exp(-d / 2.2)                               # thicker glaze in the recess
    ao = 1 - 0.30 * np.exp(-d / 1.3)
    ao *= np.where(P[:, 1] < 3, 1 - 0.18 * (1 - P[:, 1] / 3), 1)   # bottom bevel turns away from light
    # edge breaking on the two convex bevels: curvature peak at the bevel middles
    edge = np.zeros(len(P))
    for cy in (BEV, EDGE_TOP - BEV):
        edge += np.exp(-((P[:, 1] - (cy + (BEV * 0.72 if cy > 5 else -BEV * 0.72))) / 1.1) ** 2) * (r > r0 - 0.5)
    edge = np.clip(edge, 0, 1) * (0.75 + 0.25 * rng.random(len(P)))
    C = np.ones((len(P), 3))
    C *= (1 + (ratio[None] - 1) * 0.55 * edge[:, None])
    sat = body / max(body.max(), 1e-4)
    C *= (1 - 0.22 * pool[:, None] * (1 - sat[None] ** 0.6))   # pooling: deeper, more saturated
    C *= (1 - 0.10 * pool)[:, None]
    C *= ao[:, None]
    C /= K
    return (P, N, np.vstack([U1, U2]), I, np.clip(C, 0, 1)), K

def make_bottom():
    r0 = R_OUT - BEV
    P = np.vstack([[0, 0, 0], np.c_[CIRC[:, 0] * r0, np.zeros(SEG), CIRC[:, 1] * r0]])
    Nn = np.tile([0, -1, 0], (SEG + 1, 1)).astype(float)
    UV = np.vstack([[0.5, 0.5], 0.5 + 0.5 * CIRC])
    idx = np.array([(0, 1 + i, 1 + (i + 1) % SEG) for i in range(SEG)])
    return P, Nn, UV, fix_winding(P, Nn, idx)

def make_rim():
    rc, w, h = RIM_C, RIM_W, 1.5
    base = dome_y(rc)
    phi = np.radians(np.linspace(0, 180, 7))
    c, s_ = np.cos(phi), np.sin(phi)
    p = 3.2   # superellipse: flat crown with rounded shoulders
    x = rc + w / 2 * np.sign(c) * np.abs(c) ** (2 / p)
    y = base + h * np.abs(s_) ** (2 / p)
    prof = np.vstack([[rc + w / 2, base - 0.4], np.c_[x, y], [rc - w / 2, base - 0.4]])
    return sweep(CIRC, CIRC, prof, "lathe")

def make_mount(ol, on):
    yb = dome_y(GEM_R + 4) - 0.6
    prof = np.array([[5.0, yb], [4.7, yb + 1.0], [4.0, 18.05], [3.3, 18.35],   # stepped bezel
                     [2.6, 19.45], [1.7, 20.15], [0.7, 20.25], [-0.1, 19.9], [-0.6, 19.2]])
    return sweep(ol, on, prof, "offset")

def make_gem(ol):
    y0, y1, ytop = 18.3, 19.6, TOTAL_H
    K = 9
    rings = [(1.0, y0), (1.0, y1)]
    for k in range(1, K):
        phi = k / K * np.pi / 2
        rings.append((math.cos(phi) ** 0.85, y1 + (ytop - y1) * math.sin(phi)))
    cols = len(ol) + 1
    olc = np.vstack([ol, ol[:1]])
    P = [np.c_[olc[:, 0] * s, np.full(cols, y), olc[:, 1] * s] for s, y in rings]
    P = np.vstack(P + [np.array([[0, ytop, 0]])])
    M = len(rings)
    idx = list(grid_faces(M, cols))
    apex = len(P) - 1; last = (M - 1) * cols
    idx += [(last + j, apex, last + j + 1) for j in range(cols - 1)]
    idx = np.array(idx)
    # welded smooth normals (seam duplicates merged by position)
    key = np.round(P, 4); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
    a, b, c = P[idx[:, 0]], P[idx[:, 1]], P[idx[:, 2]]
    fn = np.cross(b - a, c - a)
    ctr = (a + b + c) / 3 - [0, y0, 0]
    flip = np.sum(fn * ctr, 1) < 0
    idx[flip] = idx[flip][:, [0, 2, 1]]; fn[flip] *= -1
    acc = np.zeros((inv.max() + 1, 3))
    for k in range(3): np.add.at(acc, inv[idx[:, k]], fn)
    Nn = acc[inv]; Nn /= np.linalg.norm(Nn, axis=1, keepdims=True)
    UV = 0.5 + P[:, [0, 2]] / (2 * GEM_R) * 0.5
    return P, Nn, UV, idx

# ------------------------------------------------------------------ glaze texture
def periodic_noise(n, seed, scales):
    rng = np.random.default_rng(seed)
    out = np.zeros((n, n))
    f = np.fft.fftfreq(n)[:, None]; g = np.fft.fftfreq(n)[None, :]
    k = np.sqrt(f ** 2 + g ** 2)
    for sc, amp in scales:
        spec = np.fft.fft2(rng.standard_normal((n, n))) * np.exp(-(k * sc) ** 2)
        layer = np.real(np.fft.ifft2(spec)); layer /= layer.std()
        out += amp * layer
    return out

def periodic_cells(n, seed, npts):
    """Tileable Voronoi edge distance (for fine glaze crazing)."""
    rng = np.random.default_rng(seed)
    pts = rng.random((npts, 2)) * n
    pts = np.vstack([pts + [dx * n, dy * n] for dx in (-1, 0, 1) for dy in (-1, 0, 1)])
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    d1 = np.full((n, n), 1e9, np.float32); d2 = d1.copy()
    for px, py in pts:
        d = np.hypot(xx - px, yy - py)
        m = d < d1
        d2 = np.where(m, d1, np.minimum(d2, d)); d1 = np.where(m, d, d1)
    return d2 - d1

def glaze_texture(hexcol, seed, K=1.0):
    n = 512
    base = s2l(hex2srgb(hexcol)) * K
    lum_l = float(0.2126 * base[0] + 0.7152 * base[1] + 0.0722 * base[2]) / K
    big = periodic_noise(n, seed, [(60, 1.0), (22, 0.55)])           # cloudy variegation
    mid = periodic_noise(n, seed + 3, [(9, 1.0), (4, 0.35)])          # brush/mottle
    hue = periodic_noise(n, seed + 7, [(30, 1.0)])
    speck = periodic_noise(n, seed + 13, [(0.9, 1.0)])
    flow = periodic_noise(n, seed + 21, [(3, 1.0)])
    # anisotropic run-streaks (glaze flowing down the sides: v axis)
    flow = np.real(np.fft.ifft2(np.fft.fft2(flow) * np.exp(-(np.fft.fftfreq(n)[:, None] * 40) ** 2)))
    flow /= flow.std()
    lum = 1 + 0.050 * big + 0.022 * mid + 0.018 * flow
    dark_speck = np.clip(speck - 2.6, 0, None)                         # iron specks / pinholes
    lum *= 1 - 0.35 * np.clip(dark_speck, 0, 1)
    if lum_l > 0.35:                                                   # light glazes: fine crazing
        cr = periodic_cells(n, seed + 31, 70)
        lum *= 1 - 0.055 * np.exp(-(cr / 0.9) ** 2)
    else:                                                              # dark glazes: pale crystal flecks
        lum += 0.25 * np.clip(speck - 2.9, 0, 1)
    tint = np.stack([1 + 0.020 * hue, 1 - 0.006 * hue, 1 - 0.022 * hue], -1)
    img = base[None, None, :] * lum[..., None] * tint
    srgb = (l2s(img) * 255 + 0.5).astype(np.uint8)
    buf = io.BytesIO(); Image.fromarray(srgb, "RGB").save(buf, "JPEG", quality=84, optimize=True)
    return buf.getvalue(), srgb

# ------------------------------------------------------------------ glb writer
def write_glb(path, parts, tex_jpeg):
    blob = bytearray(); bviews = []; accs = []
    def add_view(data, target=None):
        while len(blob) % 4: blob.append(0)
        off = len(blob); blob.extend(data)
        bv = G.BufferView(buffer=0, byteOffset=off, byteLength=len(data))
        if target: bv.target = target
        bviews.append(bv); return len(bviews) - 1
    def add_acc(arr, ctype, typ, target, minmax=False):
        v = add_view(arr.tobytes(), target)
        a = G.Accessor(bufferView=v, componentType=ctype, count=len(arr), type=typ)
        if minmax: a.min = arr.min(0).tolist(); a.max = arr.max(0).tolist()
        accs.append(a); return len(accs) - 1

    img_view = add_view(tex_jpeg)
    meshes, nodes, mats = [], [], []
    for name, geo, mat in parts:
        P, Nn, UV, idx = geo[:4]
        pa = add_acc(P.astype(np.float32), G.FLOAT, G.VEC3, G.ARRAY_BUFFER, True)
        na = add_acc(Nn.astype(np.float32), G.FLOAT, G.VEC3, G.ARRAY_BUFFER)
        ua = add_acc(UV.astype(np.float32), G.FLOAT, G.VEC2, G.ARRAY_BUFFER)
        attrs = G.Attributes(POSITION=pa, NORMAL=na, TEXCOORD_0=ua)
        if len(geo) > 4:   # core glTF vertex colour: normalized uint8 RGBA (multiplies base colour)
            c8 = (np.c_[geo[4], np.ones(len(P))] * 255 + 0.5).astype(np.uint8)
            ca = add_acc(c8, G.UNSIGNED_BYTE, G.VEC4, G.ARRAY_BUFFER)
            accs[ca].normalized = True
            attrs.COLOR_0 = ca
        ia = add_acc(idx.astype(np.uint16).ravel(), G.UNSIGNED_SHORT, G.SCALAR, G.ELEMENT_ARRAY_BUFFER)
        mats.append(mat)
        meshes.append(G.Mesh(name=name, primitives=[G.Primitive(
            attributes=attrs, indices=ia, material=len(mats) - 1)]))
        nodes.append(G.Node(name=name, mesh=len(meshes) - 1))
    while len(blob) % 4: blob.append(0)
    gltf = G.GLTF2(
        asset=G.Asset(version="2.0", generator="procedural-stones (numpy/pygltflib)"),
        scene=0, scenes=[G.Scene(nodes=list(range(len(nodes))))],
        nodes=nodes, meshes=meshes, materials=mats, accessors=accs, bufferViews=bviews,
        buffers=[G.Buffer(byteLength=len(blob))],
        images=[G.Image(bufferView=img_view, mimeType="image/jpeg", name="glaze")],
        samplers=[G.Sampler(magFilter=9729, minFilter=9987, wrapS=10497, wrapT=10497)],
        textures=[G.Texture(source=0, sampler=0)])
    gltf.set_binary_blob(bytes(blob))
    gltf.save_binary(path)

def pbr(name, color_lin, metallic, rough, tex=False):
    pm = G.PbrMetallicRoughness(baseColorFactor=list(map(float, color_lin)) + [1.0],
                                metallicFactor=float(metallic), roughnessFactor=float(rough))
    if tex: pm.baseColorTexture = G.TextureInfo(index=0)
    return G.Material(name=name, pbrMetallicRoughness=pm, doubleSided=False)

# ------------------------------------------------------------------ build all
def build():
    manifest = []
    geo_cache = {}
    for i, (sset, side, sid, title, body, gem, shape, metal) in enumerate(STONES):
        ol, on = gem_outline(shape)
        body_geo, K = make_body(ol, body, seed=200 + i)
        if NOVC: body_geo, K = body_geo[:4], 1.0
        jpeg, _ = glaze_texture(body, seed=100 + i, K=K)
        parts = [
            ("body",   body_geo,          pbr("glazed_ceramic", [1, 1, 1], 0, 0.18, tex=True)),
            ("bottom", make_bottom(),     pbr("unglazed_clay", s2l(hex2srgb(CLAY)), 0, 0.90)),
            ("rim",    make_rim(),        pbr("metal_" + metal.replace(" ", "_"), METALS[metal], 1, 0.30)),
            ("mount",  make_mount(ol, on), pbr("metal_" + metal.replace(" ", "_"), METALS[metal], 1, 0.30)),
            ("gem",    make_gem(ol),      pbr("ceramic_gem", s2l(hex2srgb(gem)), 0, 0.08)),
        ]
        f = os.path.join(OUT, "models", sid + ".glb")
        write_glb(f, parts, jpeg)
        nv = sum(len(p[1][0]) for p in parts)
        manifest.append(dict(id=sid, title=title, set=sset, side=side, file="models/%s.glb" % sid,
                             body_colour=body, gem_colour=gem, gem_shape=shape, metal=metal,
                             vertex_count=nv, file_size_bytes=os.path.getsize(f)))
        geo_cache[sid] = parts
        print(sid, nv, os.path.getsize(f))
    return manifest, geo_cache

if __name__ == "__main__":
    m, _ = build()
    json.dump(m, open(os.path.join(OUT, "manifest.json"), "w"), indent=2, ensure_ascii=False)
