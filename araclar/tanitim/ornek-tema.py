# ÖRNEK TEMA · yeni oyunda bu dosyayı kopyala, oyunun kimliğine göre baştan çiz. Gerçek örnekler oyun depolarındaki
# tools/tanitim-gorsel.py dosyalarının tema bölümündedir: Hapis "Kuşatma", Ters Tavla "Ayna", Viking "Saga", Trictrac "Salon", Jacquet "Kafile".
# KARELER: 'ham' = magaza-gorselleri/<dil>_<ham>.jpg|png; her dilde (başlık, alt yazı). ciz(W, H, kare, dil) bir RGBA ya da RGB Image döndürür.
KARELER = [
    {'ham': '1_acilis', 'tr': ('Başlık', 'Alt yazı'), 'en': ('Headline', 'Subline')},
]

def ciz(W, H, kare, dil):
    s = W / 1290
    im = dikey(W, H, [(0, '#1b2a3a'), (1, '#070b10')]).convert('RGBA')
    d = ImageDraw.Draw(im)
    fb = yt('xbold', 110 * s); y = H * 0.06
    for st in sar(d, buyuk(kare['baslik'], dil), fb, W * 0.84):
        d.text((W / 2, y), st, font=fb, fill=hex2('#f4ead6'), anchor='ma'); y += fb.size * 1.05
    d.text((W / 2, y + 16 * s), kare['alt'], font=yt('med', 46 * s), fill=hex2('#c9d3e0'), anchor='ma')
    ust = int(y + 120 * s); yuk = int(H - ust - H * 0.05)
    kaynak = Image.open(kare['kaynak']); gen = int(min(W * 0.7, yuk * kaynak.width / kaynak.height))
    def cerceve(c, r):
        ImageDraw.Draw(c).rounded_rectangle((0, 0, c.size[0] - 1, c.size[1] - 1), r, fill=hex2('#0a0a0a'))
    e = ekran(kare['kaynak'], gen, int(40 * s), cerceve, int(12 * s))
    im.alpha_composite(e, ((W - e.width) // 2, ust))
    return im
