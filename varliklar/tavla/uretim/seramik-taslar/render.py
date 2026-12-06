"""Software rasteriser for previews + validation + catalogue + zip."""
import io, json, os, zipfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import pygltflib as G
import trimesh

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
os.makedirs(os.path.join(OUT, "previews"), exist_ok=True)

def l2s(c):
    c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def s2l(c):
    c = np.asarray(c, float); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

# ---------------------------------------------------------------- read glb back
def load_glb(path):
    g = G.GLTF2().load_binary(path); blob = g.binary_blob()
    def acc(i):
        a = g.accessors[i]; bv = g.bufferViews[a.bufferView]
        dt = {G.FLOAT: np.float32, G.UNSIGNED_BYTE: np.uint8, G.UNSIGNED_SHORT: np.uint16, G.UNSIGNED_INT: np.uint32}[a.componentType]
        nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a.type]
        arr = np.frombuffer(blob, dt, a.count * nc, bv.byteOffset + (a.byteOffset or 0))
        return arr.reshape(-1, nc) if nc > 1 else arr
    tex = None
    if g.images:
        bv = g.bufferViews[g.images[0].bufferView]
        tex = np.asarray(Image.open(io.BytesIO(blob[bv.byteOffset:bv.byteOffset + bv.byteLength])).convert("RGB"))
    parts = []
    for node in g.nodes:
        prim = g.meshes[node.mesh].primitives[0]; m = g.materials[prim.material]
        pm = m.pbrMetallicRoughness
        parts.append(dict(name=node.name, P=acc(prim.attributes.POSITION).astype(float),
                          N=acc(prim.attributes.NORMAL).astype(float),
                          UV=acc(prim.attributes.TEXCOORD_0).astype(float),
                          I=acc(prim.indices).reshape(-1, 3).astype(int),
                          C=(acc(prim.attributes.COLOR_0)[:, :3].astype(float) / 255.0
                             if prim.attributes.COLOR_0 is not None else None),
                          color=np.array(pm.baseColorFactor[:3]), metal=pm.metallicFactor,
                          rough=pm.roughnessFactor, tex=pm.baseColorTexture is not None, material=m.name))
    return g, parts, tex

# ---------------------------------------------------------------- rasteriser
def studio_env(R, rough, right, up, D):
    """Procedural photo-studio environment (linear radiance), blurred by roughness."""
    def box(dirv, size, inten):
        w = size + rough * 0.9
        c = np.clip(R @ dirv, -1, 1)
        return inten * np.clip((c - np.cos(w)) / (1 - np.cos(w) + 1e-6) * 1.6, 0, 1) ** 0.75 / (1 + 3 * rough)
    key = -0.55 * right + 0.75 * up + 0.45 * D; key /= np.linalg.norm(key)
    fill = 0.8 * right + 0.15 * up + 0.6 * D; fill /= np.linalg.norm(fill)
    top = up * 0.3 + D * 0.2 + np.array([0, 1.0, 0]); top /= np.linalg.norm(top)
    ry = R[..., 1]
    base = 0.10 + 0.32 * np.clip(ry * 0.5 + 0.5, 0, 1) ** 1.5          # grey cyclorama, dark floor
    return base + box(key, 0.42, 5.0) + box(fill, 0.30, 1.3) + box(top, 0.55, 1.6)

def render(parts, tex, view, W=512, SS=3, fill=0.92):
    S = W * SS
    if view == "top":
        D = np.array([0, 1.0, 0]); right = np.array([1.0, 0, 0]); up = np.array([0, 0, -1.0])
    else:
        az, el = np.radians(35), np.radians(32)
        D = np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)])
        right = np.cross(-D, [0, 1, 0]); right /= np.linalg.norm(right)
        up = np.cross(right, -D)
    L = -0.55 * right + 0.75 * up + 0.45 * D; L /= np.linalg.norm(L)
    scale = fill * S / 100.0
    allP = np.vstack([p["P"] for p in parts])
    ys = allP @ up; yc = (ys.max() + ys.min()) / 2
    zbuf = np.full((S, S), -1e9)
    gN = np.zeros((S, S, 3)); gC = np.zeros((S, S, 3)); gM = np.zeros((S, S)); gR = np.ones((S, S))
    for p in parts:
        P = p["P"]
        sx = (P @ right) * scale + S / 2
        sy = S / 2 - (P @ up - yc) * scale
        sz = P @ D
        VC = p["C"] if p["C"] is not None else np.ones((len(P), 3))
        for tri in p["I"]:
            x = sx[tri]; y = sy[tri]
            x0, x1 = int(max(np.floor(x.min()), 0)), int(min(np.ceil(x.max()), S - 1))
            y0, y1 = int(max(np.floor(y.min()), 0)), int(min(np.ceil(y.max()), S - 1))
            if x1 < x0 or y1 < y0: continue
            den = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
            if abs(den) < 1e-12: continue
            X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
            w0 = ((y[1] - y[2]) * (X - x[2]) + (x[2] - x[1]) * (Y - y[2])) / den
            w1 = ((y[2] - y[0]) * (X - x[2]) + (x[0] - x[2]) * (Y - y[2])) / den
            w2 = 1 - w0 - w1
            m = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
            if not m.any(): continue
            z = w0 * sz[tri[0]] + w1 * sz[tri[1]] + w2 * sz[tri[2]]
            sub = zbuf[y0:y1 + 1, x0:x1 + 1]
            m &= z > sub
            if not m.any(): continue
            sub[m] = z[m]
            W3 = np.stack([w0, w1, w2], -1)[m]
            gN[y0:y1 + 1, x0:x1 + 1][m] = W3 @ p["N"][tri]
            vc = W3 @ VC[tri]
            if p["tex"]:
                uv = W3 @ p["UV"][tri]
                tu = ((uv[:, 0] % 1.0) * (tex.shape[1] - 1)).astype(int)
                tv = ((uv[:, 1] % 1.0) * (tex.shape[0] - 1)).astype(int)
                col = s2l(tex[tv, tu] / 255.0) * p["color"] * vc
            else:
                col = p["color"] * vc
            gC[y0:y1 + 1, x0:x1 + 1][m] = col
            gM[y0:y1 + 1, x0:x1 + 1][m] = p["metal"]
            gR[y0:y1 + 1, x0:x1 + 1][m] = p["rough"]
    cov = zbuf > -1e8
    Nn = gN / np.maximum(np.linalg.norm(gN, axis=-1, keepdims=True), 1e-9)
    ndv = np.clip(Nn @ D, 1e-3, 1)
    R = 2 * (Nn @ D)[..., None] * Nn - D
    a = np.maximum(gR, 0.04) ** 2
    # direct key light: GGX
    H = (L + D) / np.linalg.norm(L + D)
    ndl = np.clip(Nn @ L, 0, 1); ndh = np.clip(Nn @ H, 0, 1)
    Dg = a ** 2 / (np.pi * (ndh ** 2 * (a ** 2 - 1) + 1) ** 2)
    k = a / 2; Vis = 1 / ((ndl * (1 - k) + k) * (ndv * (1 - k) + k) + 1e-6) / 4
    F0 = np.where(gM[..., None] > 0.5, gC, 0.04)
    Fv = F0 + (np.maximum((1 - gR)[..., None], F0) - F0) * ((1 - ndv) ** 5)[..., None]   # roughness-aware Schlick
    env = studio_env(R, gR, right, up, D)
    spec = Fv * (env[..., None] * 0.55 + (Dg * Vis * ndl)[..., None] * 1.6)
    irr = 0.34 + 0.18 * np.clip(Nn @ up * 0.5 + Nn[..., 1] * 0.5, -1, 1) + 0.78 * ndl
    diff = gC * irr[..., None] * (1 - Fv) * (gM[..., None] < 0.5)
    col = diff + spec
    # screen-space ambient occlusion (crevices between rim / mount / gem / glaze)
    ao = np.zeros((S, S)); cnt = 0
    zz = np.where(cov, zbuf, -1e9)
    for rad in (4, 9, 16):
        for ang in np.linspace(0, 2 * np.pi, 8, endpoint=False):
            dx, dy = int(round(rad * SS / 2 * np.cos(ang))), int(round(rad * SS / 2 * np.sin(ang)))
            nb = np.roll(np.roll(zz, dy, 0), dx, 1)
            dz = nb - zz
            ao += np.clip(dz / (rad * 0.18), 0, 1) * (dz < rad * 0.9)
            cnt += 1
    ao = 1 - 0.55 * ao / cnt
    col *= ao[..., None]
    col = col * 0.92
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14)   # ACES filmic
    rgb = l2s(col) * cov[..., None]
    al = cov.astype(float)
    rgb = rgb.reshape(W, SS, W, SS, 3).mean((1, 3)); al = al.reshape(W, SS, W, SS).mean((1, 3))
    out = np.where(al[..., None] > 0, rgb / np.maximum(al[..., None], 1e-6), 0)
    return Image.fromarray(np.dstack([(np.clip(out, 0, 1) * 255 + .5).astype(np.uint8),
                                      (al * 255 + .5).astype(np.uint8)]), "RGBA")

# ---------------------------------------------------------------- lightness
def Lstar(hexcol):
    c = s2l(np.array([int(hexcol[i:i + 2], 16) / 255 for i in (1, 3, 5)]))
    Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    return float(116 * Y ** (1 / 3) - 16 if Y > 0.008856 else 903.3 * Y), float(Y)

def main():
    manifest = json.load(open(os.path.join(OUT, "manifest.json")))
    report = {"tolerance": 0.01, "required_bbox": [100, 25, 100], "stones": [], "set_lightness_check": []}
    for st in manifest:
        f = os.path.join(OUT, st["file"])
        g, parts, tex = load_glb(f)
        allP = np.vstack([p["P"] for p in parts])
        mn, mx = allP.min(0), allP.max(0); size = mx - mn
        tm = trimesh.load(f, force="scene")
        nv = int(sum(len(p["P"]) for p in parts))
        mats_ok = all(len(g.meshes[n.mesh].primitives) == 1 for n in g.nodes)
        entry = dict(
            id=st["id"], file=st["file"], file_size_bytes=os.path.getsize(f),
            bbox_min=[round(float(v), 4) for v in mn], bbox_max=[round(float(v), 4) for v in mx],
            bbox_size_xyz=[round(float(v), 4) for v in size],
            bbox_ok=bool(np.allclose(size, [100, 25, 100], atol=0.01)),
            bottom_at_y0=bool(abs(mn[1]) < 1e-4),
            centred_on_origin=bool(np.allclose((mn + mx)[[0, 2]] / 2, 0, atol=0.01)),
            trimesh_bounds=[[round(float(v), 4) for v in b] for b in tm.bounds],
            vertex_count=nv, vertex_limit_ok=nv <= 6000,
            size_limit_ok=os.path.getsize(f) <= 250 * 1024,
            node_names=[n.name for n in g.nodes],
            node_names_ok=[n.name for n in g.nodes] == ["body", "bottom", "rim", "mount", "gem"],
            materials={p["name"]: dict(name=p["material"], metallic=p["metal"], roughness=p["rough"],
                                       textured=p["tex"]) for p in parts},
            one_material_per_mesh=mats_ok,
            all_meshes_have_uv_and_normals=all(len(p["UV"]) == len(p["P"]) == len(p["N"]) for p in parts),
            texture=dict(count=len(g.images), mime=g.images[0].mimeType if g.images else None,
                         size=list(tex.shape[1::-1]) if tex is not None else None),
            extensions_used=g.extensionsUsed or [], extensions_required=g.extensionsRequired or [],
            animations=len(g.animations), cameras=len(g.cameras), skins=len(g.skins),
            external_uris=[b.uri for b in g.buffers if b.uri] + [i.uri for i in g.images if i.uri],
        )
        report["stones"].append(entry)
        for view in ("top", "side"):
            render(parts, tex, view).save(os.path.join(OUT, "previews", f"{st['id']}_{view}.png"))
        print(st["id"], entry["bbox_size_xyz"], nv, entry["file_size_bytes"])
    # lightness pairing
    for s in range(1, 7):
        a = next(m for m in manifest if m["set"] == s and m["side"] == "A")
        b = next(m for m in manifest if m["set"] == s and m["side"] == "B")
        (La, Ya), (Lb, Yb) = Lstar(a["body_colour"]), Lstar(b["body_colour"])
        report["set_lightness_check"].append(dict(
            set=s, A=a["id"], B=b["id"], A_Lstar=round(La, 1), B_Lstar=round(Lb, 1),
            delta_Lstar=round(La - Lb, 1), contrast_ratio=round((Ya + .05) / (Yb + .05), 2),
            ok_at_40px=bool(La - Lb >= 25)))
    # measured lightness of the rendered top views, downsampled to 40 px
    def rendered_L(sid):
        im = Image.open(os.path.join(OUT, "previews", f"{sid}_top.png")).resize((40, 40), Image.LANCZOS)
        a = np.asarray(im).astype(float) / 255
        yy, xx = np.mgrid[0:40, 0:40]; rr = np.hypot(xx - 19.5, yy - 19.5) / (40 * 0.46)
        m = (a[..., 3] > 0.99) & (rr > 0.55) & (rr < 0.8)
        c = s2l(a[..., :3][m]); Y = (c @ [0.2126, 0.7152, 0.0722]).mean()
        return float(116 * Y ** (1 / 3) - 16)
    for e in report["set_lightness_check"]:
        e["rendered_40px_A_Lstar"] = round(rendered_L(e["A"]), 1)
        e["rendered_40px_B_Lstar"] = round(rendered_L(e["B"]), 1)
        e["rendered_40px_delta"] = round(e["rendered_40px_A_Lstar"] - e["rendered_40px_B_Lstar"], 1)
    report["all_ok"] = all(e["bbox_ok"] and e["vertex_limit_ok"] and e["size_limit_ok"] and e["node_names_ok"]
                           and not e["extensions_used"] for e in report["stones"])
    json.dump(report, open(os.path.join(OUT, "validation_report.json"), "w"), indent=2)

    # catalogue
    cell, cols = 380, 4
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 21)
    small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
    head = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 34)
    sheet = Image.new("RGB", (cols * cell, 3 * (cell + 40) + 90), (236, 232, 225))
    d = ImageDraw.Draw(sheet)
    d.text((30, 26), "Oyun Taslari - 6 Set / 12 Tas", font=head, fill=(45, 40, 35))
    for k, st in enumerate(manifest):
        r, c = divmod(k, cols)
        x, y = c * cell, 90 + r * (cell + 40)
        im = Image.open(os.path.join(OUT, "previews", f"{st['id']}_side.png")).resize((cell - 40, cell - 40), Image.LANCZOS)
        bb = im.getchannel("A").getbbox()
        sh = Image.new("L", sheet.size, 0); sd = ImageDraw.Draw(sh)
        cx = x + 20 + (bb[0] + bb[2]) / 2; bw = (bb[2] - bb[0]) * 0.47; by = y + bb[3] - 10
        sd.ellipse([cx - bw, by - bw * 0.16, cx + bw, by + bw * 0.13], fill=120)
        sh = sh.filter(ImageFilter.GaussianBlur(14))
        sheet.paste(Image.new("RGB", sheet.size, (70, 58, 46)), (0, 0), sh)
        sheet.paste(im, (x + 20, y), im)
        d.text((x + 24, y + cell - 36), f"{st['set']}{st['side']}  {st['id']}", font=font, fill=(40, 36, 32))
        d.text((x + 24, y + cell - 8), f"{st['body_colour']} · {st['gem_shape']} · {st['metal']}", font=small, fill=(95, 88, 80))
    sheet.save(os.path.join(OUT, "catalogue.jpg"), quality=90)

    zp = os.path.join(HERE, "oyun_taslari.zip")
    with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as z:
        for root, _, files in os.walk(OUT):
            for fn in sorted(files):
                full = os.path.join(root, fn); z.write(full, os.path.relpath(full, OUT))
        for fn in ("build.py", "render.py"):
            z.write(os.path.join(HERE, fn), "src/" + fn)
    print("zip", os.path.getsize(zp), "all_ok", report["all_ok"])
    print(json.dumps(report["set_lightness_check"], indent=1))

if __name__ == "__main__":
    main()
