#!/usr/bin/env python3
# Mağaza tanıtım görselleri: oyunun ham ekran görüntülerinden (magaza-gorselleri/<dil>_*.jpg|png) başlıklı tanıtım kareleri üretir.
# Her oyunun kendi tasarımı vardır (TEMA); kareler birbirine benzemesin diye arka plan, yazı, yerleşim ve çerçeve oyuna özeldir.
# Çıktı: magaza-gorselleri/tanitim/ios/<dil>_<n>.jpg (1290 x 2796, App Store 6,9") ve tanitim/play/<dil>_<n>.jpg (1080 x 1920, Google Play telefon, 9:16).
# Kullanım: python3 tools/tanitim-gorsel.py      (Pillow gerekir; yazı tipleri Inter, Caladea, Liberation Serif; yoksa DejaVu kullanılır)
import os, sys, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HAM = os.path.join(KOK, 'magaza-gorselleri')
FONT = {
    'black': ['/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'],
    'xbold': ['/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf'],
    'semi': ['/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf'],
    'med': ['/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf'],
    'light': ['/usr/share/fonts/opentype/inter/InterDisplay-Light.otf'],
    'xlight': ['/usr/share/fonts/opentype/inter/InterDisplay-ExtraLight.otf'],
    'serif-bi': ['/usr/share/fonts/truetype/crosextra/Caladea-BoldItalic.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'],
    'serif-i': ['/usr/share/fonts/truetype/crosextra/Caladea-Italic.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf'],
    'serif-b': ['/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'],
    'serif': ['/usr/share/fonts/truetype/crosextra/Caladea-Regular.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'],
}
YEDEK = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def yt(ad, px):
    for f in FONT[ad]:
        if os.path.exists(f): return ImageFont.truetype(f, int(px))
    return ImageFont.truetype(YEDEK, int(px))

def hex2(c, a=255):
    c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), a)

def dikey(W, H, renkler):
    """Dikey renk geçişi: renkler = [(konum 0..1, '#rrggbb'), ...]"""
    im = Image.new('RGB', (1, H)); px = im.load()
    for y in range(H):
        t = y / max(1, H - 1)
        for i in range(len(renkler) - 1):
            (a, ca), (b, cb) = renkler[i], renkler[i + 1]
            if a <= t <= b:
                k = (t - a) / max(1e-6, b - a); A, B = hex2(ca), hex2(cb)
                px[0, y] = tuple(int(A[j] + (B[j] - A[j]) * k) for j in range(3)); break
    return im.resize((W, H))

def isik(W, H, x, y, r, renk, guc):
    """Yumuşak ışık lekesi (RGBA katman)."""
    k = Image.new('L', (W, H), 0); d = ImageDraw.Draw(k)
    d.ellipse((x - r, y - r, x + r, y + r), fill=int(255 * guc))
    k = k.filter(ImageFilter.GaussianBlur(r * 0.55))
    kat = Image.new('RGBA', (W, H), hex2(renk)); kat.putalpha(k); return kat

def yaz_aralikli(d, xy, metin, font, renk, aralik=0, hiza='sol'):
    """Harf aralıklı yazı; hiza 'sol' | 'orta' | 'sag' (x o noktaya göre)."""
    gen = sum(d.textlength(ch, font=font) for ch in metin) + aralik * (len(metin) - 1)
    x, y = xy
    if hiza == 'orta': x -= gen / 2
    elif hiza == 'sag': x -= gen
    for ch in metin:
        d.text((x, y), ch, font=font, fill=renk); x += d.textlength(ch, font=font) + aralik
    return gen

def sar(d, metin, font, gen):
    """Metni verilen genişliğe sığacak satırlara böler."""
    satir, cik = '', []
    for s in metin.split():
        dene = (satir + ' ' + s).strip()
        if d.textlength(dene, font=font) <= gen or not satir: satir = dene
        else: cik.append(satir); satir = s
    if satir: cik.append(satir)
    return cik

def buyuk(metin, dil):
    """Türkçede i -> İ, ı -> I (Python'un upper() işlevi i'yi I yapar)."""
    return (metin.replace('i', 'İ').replace('ı', 'I') if dil == 'tr' else metin).upper()

def kose(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    o = im.convert('RGBA'); o.putalpha(m); return o

def golge(boy, kutu, r, bulan, renk=(0, 0, 0, 170), kay=(0, 0)):
    g = Image.new('RGBA', boy, (0, 0, 0, 0)); x0, y0, x1, y1 = kutu
    ImageDraw.Draw(g).rounded_rectangle((x0 + kay[0], y0 + kay[1], x1 + kay[0], y1 + kay[1]), r, fill=renk)
    return g.filter(ImageFilter.GaussianBlur(bulan))

def ekran(kaynak, gen, r, cerceve=None, cer_gen=0):
    """Ham ekran görüntüsünü yuvarlak köşeli ekran olarak ölçekler; isteğe bağlı çerçeveyle."""
    im = Image.open(kaynak).convert('RGB'); yuk = round(im.height * gen / im.width)
    im = kose(im.resize((gen, yuk), Image.LANCZOS), r)
    if not cerceve: return im
    c = Image.new('RGBA', (gen + 2 * cer_gen, yuk + 2 * cer_gen), (0, 0, 0, 0))
    cerceve(c, r + cer_gen); c.alpha_composite(im, (cer_gen, cer_gen)); return c

def ham(dil, ad):
    for uz in ('.jpg', '.png'):
        p = os.path.join(HAM, dil + '_' + ad + uz)
        if os.path.exists(p): return p
    raise FileNotFoundError(dil + '_' + ad)

def kaydet(im, yol):
    os.makedirs(os.path.dirname(yol), exist_ok=True); im.convert('RGB').save(yol, quality=92, optimize=True)

# ------------------------------------------------------------------------------------------------------------------
# TEMA: oyuna özel tasarım. ciz(W, H, kare, dil) -> Image. kare = {'kaynak', 'baslik', 'alt'}.
TEMA = None
# ------------------------------------------------------------------------------------------------------------------
