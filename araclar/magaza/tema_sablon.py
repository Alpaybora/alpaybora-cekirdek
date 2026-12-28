# Kimlik: {KIMLIK}. Renk, yazı, yerleşim ve süs bu oyuna özeldir (T). Kareler oyunun gerçek ekranıdır (magaza-gorselleri/<dil>_<ham>.jpg).
KARELER = {KARELER}
T = {TEMA}

def yazi(ad, px):
    if ad in FONT: return yt(ad, px)
    for kok in ('/usr/share/fonts/truetype/google-fonts', '/usr/share/fonts'):
        for d, _, fs in os.walk(kok):
            for f in sorted(fs):
                if f.startswith(ad) and 'Italic' not in f and f.endswith('.ttf'):
                    ft = ImageFont.truetype(os.path.join(d, f), int(px))
                    try: ft.set_variation_by_axes([T.get('kalin', 700) if b'eight' in a['name'] or a['name'] == 'Weight' else a['default'] for a in ft.get_variation_axes()])
                    except Exception: pass
                    return ft
    return yt('serif-b', px)

def sus(W, H, s, sira):
    """Oyunun tahtasından gelen çizgi deseni; kare kare kayar."""
    k = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(k); r = hex2(T['sus_renk'], T.get('sus_guc', 46)); w = max(2, int(3 * s)); m = T['sus']
    kay = (sira - 1) * W * 0.22; b = int(T.get('sus_boy', 190) * s)
    if m == 'alquerque':
        for i in range(-1, H // b + 2):
            for j in range(-3, W // b + 3):
                x, y = j * b - kay % (2 * b), i * b
                d.line((x, y, x + b, y), r, w); d.line((x, y, x, y + b), r, w)
                if (i + j) % 2 == 0: d.line((x, y, x + b, y + b), r, w)
                else: d.line((x + b, y, x, y + b), r, w)
    elif m == 'ucgen':
        h = b * 0.866
        for i in range(-1, int(H / h) + 2):
            for j in range(-3, W // b + 4):
                x = j * b + (i % 2) * b / 2 - kay % b; y = i * h
                if (i * 7 + j * 3) % 5 == 0: d.polygon((x, y + h, x + b, y + h, x + b / 2, y), fill=r)
                else: d.line((x, y + h, x + b, y + h, x + b / 2, y, x, y + h), r, w)
    elif m == 'halka':
        cx, cy = W * (1.15 - 0.3 * sira), H * T.get('sus_y', 0.8)
        for i in range(1, 16): d.ellipse((cx - i * b, cy - i * b, cx + i * b, cy + i * b), outline=r, width=w)
        for a in range(6): d.line((cx, cy, cx + math.cos(a * math.pi / 3) * 16 * b, cy + math.sin(a * math.pi / 3) * 16 * b), r, w)
    elif m == 'izgara':
        for i in range(-1, H // b + 2):
            for j in range(-2, W // b + 3):
                x, y = j * b - kay % b, i * b; d.rectangle((x, y, x + b, y + b), outline=r, width=w)
                if (i * 5 + j * 3 + sira) % 11 == 0: d.ellipse((x + b * .16, y + b * .16, x + b * .84, y + b * .84), fill=r)
    elif m == 'kose':
        for i in range(-1, H // b + 2):
            for j in range(-2, W // b + 3):
                x, y = j * b - kay % (2 * b), i * b
                for q in (.95, .62, .3): d.arc((x - b * q, y - b * q, x + b * q, y + b * q), 0 if (i + j) % 2 else 180, 270 if (i + j) % 2 else 450, fill=r, width=w)
    elif m == 'cukur':
        for i in range(-1, H // b + 2):
            for j in range(-2, W // b + 3):
                x, y = j * b - kay % b + (i % 2) * b / 2, i * b
                d.ellipse((x - b * .3, y - b * .3, x + b * .3, y + b * .3), fill=r); d.arc((x - b * .38, y - b * .38, x + b * .38, y + b * .38), 30, 160, fill=r, width=w * 2)
    elif m == 'altigen':
        q = b * 0.58
        for i in range(-1, int(H / (q * 1.5)) + 2):
            for j in range(-2, W // b + 3):
                x, y = j * b + (i % 2) * b / 2 - kay % b, i * q * 1.5
                p6 = [(x + q * math.sin(a * math.pi / 3), y + q * math.cos(a * math.pi / 3)) for a in range(6)]
                if (i * 3 + j * 5 + sira) % 9 == 0: d.polygon(p6, fill=r)
                d.line(p6 + p6[:1], r, w)
    elif m == 'dalga':
        for i in range(0, H // b + 3):
            p2 = [(x, i * b + math.sin((x + kay) / (b * 1.3) + i * .6) * b * .32) for x in range(0, W + 20, 16)]; d.line(p2, r, w)
    elif m == 'isin':
        cx, cy = W / 2 - kay * .3 + W * .2, H * T.get('sus_y', 0.62)
        for a in range(48):
            t = a * math.pi / 24; d.polygon((cx, cy, cx + math.cos(t) * H, cy + math.sin(t) * H, cx + math.cos(t + .065) * H, cy + math.sin(t + .065) * H), fill=r)
    elif m == 'yildiz':
        rr = random.Random(7)
        n = [(rr.random() * W * 5 - kay * 2.4, rr.random() * H) for _ in range(260)]
        for i, (x, y) in enumerate(n):
            z = rr.choice((3, 4, 6, 9)) * s; d.ellipse((x - z, y - z, x + z, y + z), fill=r)
            if i % 3 == 0:
                x2, y2 = min(n[:i] + n[i + 1:], key=lambda q: (q[0] - x) ** 2 + (q[1] - y) ** 2); d.line((x, y, x2, y2), r, w)
    elif m == 'karo':
        for i in range(-1, H // b + 2):
            for j in range(-2, W // b + 3):
                if (i + j) % 2 == 0: x, y = j * b - kay % (2 * b), i * b; d.rectangle((x, y, x + b, y + b), fill=r)
    return k

def ciz(W, H, kare, dil):
    s = min(W / 1290, H / 2600); sira = kare['sira']; pad = W > H * 0.6
    im = dikey(W, H, T['zemin']).convert('RGBA')
    im.alpha_composite(sus(W, H, s, sira))
    im = Image.alpha_composite(im, isik(W, H, W * T['isik'][0], H * T['isik'][1], int(W * 0.8), T['isik_renk'], T.get('isik_guc', .32)))
    d = ImageDraw.Draw(im); yer = T['yer']; sol = T.get('hiza') == 'sol'; x = W * 0.075 if sol else W / 2; an = 'la' if sol else 'ma'
    bas = buyuk(kare['baslik'], dil) if T.get('buyuk') else kare['baslik']
    px = T.get('px', 108) * s
    while True:
        fb = yazi(T['font'], px); st = sar(d, bas, fb, W * 0.86)
        if len(st) <= 2 or px < 60 * s: break
        px *= 0.94
    fa = yt('med', 44 * s); sa = sar(d, kare['alt'], fa, W * 0.84); sh = fb.size * T.get('aralik', 1.1)
    yb = len(st) * sh + (74 if T.get('cizgi') else 26) * s + len(sa) * fa.size * 1.32
    kaynak = Image.open(kare['kaynak']); payH = H * (0.045 if yer == 'ust' else 0.035)
    y = payH + H * 0.015 if yer == 'ust' else H - yb - H * 0.045
    yuk = H - yb - H * 0.135; gen = int(min(W * T.get('gen', 0.76), yuk * kaynak.width / kaynak.height))
    r = int(T.get('kose', 58) * s); cg = int(T.get('cer', 14) * s)
    def cerceve(c, rr):
        dd = ImageDraw.Draw(c); dd.rounded_rectangle((0, 0, c.size[0] - 1, c.size[1] - 1), rr, fill=hex2(T['cerceve'])); dd.rounded_rectangle((0, 0, c.size[0] - 1, c.size[1] - 1), rr, outline=hex2(T['cerceve2']), width=max(2, int(4 * s)))
    e = ekran(kare['kaynak'], gen, r, cerceve, cg); aci = T.get('egim', 0) * (1 if sira % 2 else -1)
    if aci: e = e.rotate(aci, Image.BICUBIC, expand=True)
    ex = (W - e.width) // 2; ey = int(y + yb + H * 0.04) if yer == 'ust' else int(H * 0.045)
    ey = max(0, ey + int((yuk - (e.height)) / 2) if e.height < yuk else ey)
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); g.paste((0, 0, 0, 150), (ex, min(H - 1, ey + int(26 * s))), e.getchannel('A')); im.alpha_composite(g.filter(ImageFilter.GaussianBlur(34 * s)))
    im.alpha_composite(e, (max(0, ex), ey)); d = ImageDraw.Draw(im)
    for q in st: d.text((x, y), q, font=fb, fill=hex2(T['yazi']), anchor=an); y += sh
    y += 22 * s
    if T.get('cizgi'): y += 22 * s; d.rectangle((x if sol else x - 60 * s, y, x + (120 * s if sol else 60 * s), y + 5 * s), fill=hex2(T['vurgu'])); y += 26 * s
    for q in sa: d.text((x, y), q, font=fa, fill=hex2(T['alt']), anchor=an); y += fa.size * 1.32
    return im
