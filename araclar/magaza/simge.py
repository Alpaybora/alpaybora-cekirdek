#!/usr/bin/env python3
# Tek 1024 simgeden oyunun bütün simgelerini kurar. Kullanım: simge.py <oyun klasörü> <simge.png> [yakınlaştırma oranı]
import sys, os, io, json, base64, subprocess
from PIL import Image, ImageDraw, ImageFilter
K, src, z = os.path.abspath(sys.argv[1]), sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1
p = lambda *a: os.path.join(K, *a)
im = Image.open(src).convert('RGB'); N = im.width
if z > 1: d = N * (1 - 1 / z) / 2; im = im.crop((int(d), int(d), int(N - d), int(N - d)))
im = im.resize((1024, 1024), Image.LANCZOS)
for n in (1024, 512, 180): im.resize((n, n), Image.LANCZOS).save(p('icon-%d.png' % n))
b = io.BytesIO(); im.resize((384, 384), Image.LANCZOS).save(b, 'JPEG', quality=88)
open(p('icon.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><clipPath id="k"><rect width="512" height="512" rx="112"/></clipPath><image width="512" height="512" clip-path="url(#k)" href="data:image/jpeg;base64,%s"/></svg>\n' % base64.b64encode(b.getvalue()).decode())
bg = json.load(open(p('capacitor.config.json')))['backgroundColor']; arka = tuple(int(bg[i:i+2], 16) for i in (1, 3, 5))
# uyarlanabilir simge: 108 dp tuval, görünen 72 dp; görsel 76 dp, dışı görselin yansımasıyla yumuşak sürer
T = 1296; g = int(T * 76 / 108); o = (T - g) // 2; k = im.resize((g, g), Image.LANCZOS)
from PIL import ImageOps
z2 = Image.new('RGB', (T, T))
for ix in (-1, 0, 1):
    for iy in (-1, 0, 1):
        q = ImageOps.mirror(k) if ix else k; q = ImageOps.flip(q) if iy else q; z2.paste(q, (o + ix * g, o + iy * g))
yum = z2.filter(ImageFilter.GaussianBlur(46)); mk = Image.new('L', (T, T), 0); f = 26
ImageDraw.Draw(mk).rectangle((o + f, o + f, o + g - f, o + g - f), fill=255); mk = mk.filter(ImageFilter.GaussianBlur(f / 2.2))
fg = z2.convert('RGBA'); fg.putalpha(mk)
os.makedirs(p('assets'), exist_ok=True); im.save(p('assets/icon-only.png')); fg.resize((1024, 1024), Image.LANCZOS).save(p('assets/icon-foreground.png')); yum.resize((1024, 1024), Image.LANCZOS).save(p('assets/icon-background.png'))
m = Image.new('L', (720, 720), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 719, 719), 160, fill=255)
sp = Image.new('RGB', (2732, 2732), arka); sp.paste(im.resize((720, 720), Image.LANCZOS), (1006, 1006), m); sp.save(p('assets/splash.png')); sp.save(p('assets/splash-dark.png'))
r = subprocess.run([os.path.dirname(os.path.abspath(__file__)) + '/node_modules/.bin/capacitor-assets', 'generate', '--assetPath', 'assets', '--android', '--ios'], cwd=K, capture_output=True, text=True)
assert not r.returncode, (r.stdout + r.stderr)[-500:]
R = p('android/app/src/main/res')
for a, s in (('ldpi', .75), ('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)):
    d = R + '/mipmap-' + a; os.makedirs(d, exist_ok=True); n = int(108 * s); e = int(48 * s)
    fg.resize((n, n), Image.LANCZOS).save(d + '/ic_launcher_foreground.png'); yum.resize((n, n), Image.LANCZOS).save(d + '/ic_launcher_background.png')
    for ad, rr in (('ic_launcher', .22), ('ic_launcher_round', .5)):
        c = im.resize((e * 4, e * 4), Image.LANCZOS).convert('RGBA'); mm = Image.new('L', c.size, 0); ImageDraw.Draw(mm).rounded_rectangle((0, 0, e * 4 - 1, e * 4 - 1), int(e * 4 * rr), fill=255); c.putalpha(mm); c.resize((e, e), Image.LANCZOS).save(d + '/' + ad + '.png')
x = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@mipmap/ic_launcher_background" />\n    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n</adaptive-icon>\n'
for ad in ('ic_launcher', 'ic_launcher_round'): open(R + '/mipmap-anydpi-v26/' + ad + '.xml', 'w').write(x)
print(os.path.basename(K), 'kuruldu')
