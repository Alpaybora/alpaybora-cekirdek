"""Seramik taşları tavla ortak deposuna hazırlar:
   - game/img/pul/seramik/<id>.webp : 256 px saydam üstten görünüş (pul görseli)
   - game/glb/c1.json               : 12 modelin JSON paketi (glTF-Transform meshopt + WebP; kit/3b/goster.js okur)
Paket modelleri mevcut taşlarla aynı ölçü ve yöndedir: yüz +Z'ye bakar, çap 0.034, kalınlığın ortası z=0.
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image
import pygltflib as G

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, os.environ.get("SERAMIK_KAYNAK", "out"))
DST = sys.argv[1]                      # tavlalar deposu
TMP = os.path.join(HERE, "tmp"); os.makedirs(TMP, exist_ok=True)
man = json.load(open(os.path.join(SRC, "manifest.json")))

img_dir = os.path.join(DST, "game/img/pul/seramik"); os.makedirs(img_dir, exist_ok=True)
os.makedirs(os.path.join(DST, "game/glb"), exist_ok=True)
pack = {}
import base64, struct
def glb_to_json(b):
    # GLB: başlık + JSON parçası + BIN parçası. BIN, uri'si olmayan ve yedek olmayan tampona veri adresi olarak gömülür.
    assert b[:4] == b"glTF"
    off = 12; js = None; binc = None
    while off < len(b):
        ln, typ = struct.unpack_from("<II", b, off); data = b[off + 8: off + 8 + ln]; off += 8 + ln
        if typ == 0x4E4F534A: js = json.loads(data.decode("utf8"))
        elif typ == 0x004E4942: binc = data
    for buf in js["buffers"]:
        if "uri" not in buf and not buf.get("extensions", {}).get("EXT_meshopt_compression", {}).get("fallback"):
            buf["uri"] = "data:application/octet-stream;base64," + base64.b64encode(binc[:buf["byteLength"]]).decode()
    return js
S = 0.034 / 100.0
q = [math.sin(math.pi / 4), 0.0, 0.0, math.cos(math.pi / 4)]   # +90° X: +Y (üst yüz) → +Z
for st in man:
    sid = st["id"]
    # --- pul görseli: 256 px, saydam, daire maskesi
    im = Image.open(os.path.join(SRC, "previews", sid + "_top.png")).convert("RGBA").resize((256, 256), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    yy, xx = np.mgrid[0:256, 0:256]; r = np.hypot(xx - 127.5, yy - 127.5)
    a[..., 3] *= np.clip((0.46 * 256 + 0.8 - r) / 1.6, 0, 1)
    Image.fromarray(a.astype(np.uint8), "RGBA").save(os.path.join(img_dir, sid + ".webp"), "WEBP", quality=90, method=6)
    # --- 3B: kök düğümle oyundaki ölçüye ve yöne getir
    g = G.GLTF2().load_binary(os.path.join(SRC, st["file"]))
    kids = list(range(len(g.nodes)))
    g.nodes.append(G.Node(name=sid, children=kids, rotation=q, scale=[S, S, S], translation=[0, 0, -12.5 * S]))
    g.scenes[0].nodes = [len(g.nodes) - 1]
    raw = os.path.join(TMP, sid + "_raw.glb"); opt = os.path.join(TMP, sid + "_opt.glb"); opt2 = os.path.join(TMP, sid + ".glb")
    g.save_binary(raw)
    subprocess.run(["npx", "gltf-transform", "webp", raw, opt, "--quality", "86"], check=True, capture_output=True, cwd=HERE)
    subprocess.run(["npx", "gltf-transform", "meshopt", opt, opt2, "--level", "medium"], check=True, capture_output=True, cwd=HERE)
    pack[sid] = glb_to_json(open(opt2, "rb").read())
    print(sid, os.path.getsize(raw), "->", os.path.getsize(opt2))

out = os.path.join(DST, "game/glb/c1.json")
json.dump(pack, open(out, "w"), separators=(",", ":"))
print("c1.json", os.path.getsize(out))
