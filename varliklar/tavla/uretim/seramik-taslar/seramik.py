"""Seramik taşların tek tanımı: katalog satırları ve oyunlardaki game.js satırları buradan üretilir."""
SETS = [
    # id, TR ad, EN ad, (A id, gövde, metal), (B id, gövde, metal)
    ("sr01", "Seramik · İznik fildişi ve safir", "Ceramic · Iznik ivory and sapphire",
     ("iznik_fildisi", "#F4ECD8", "#d9a441"), ("safir_lacivert", "#2053B1", "#c9ccd4")),
    ("sr02", "Seramik · Buz porseleni ve obsidyen", "Ceramic · Ice porcelain and obsidian",
     ("buz_porselen", "#BFD3D6", "#c9ccd4"), ("obsidyen_bakir", "#1B1B1D", "#c8845e")),
    ("sr03", "Seramik · Opal bahçe ve deniz camgöbeği", "Ceramic · Opal garden and sea teal",
     ("opal_bahce", "#E9E4DC", "#e3cb8a"), ("deniz_camgobegi", "#0F5A63", "#c9ccd4")),
    ("sr04", "Seramik · Gün batımı kehribarı ve erguvan", "Ceramic · Sunset amber and purple",
     ("gunbatimi_kehribar", "#D9923A", "#d9b55a"), ("erguvan_sedef", "#6A3A8C", "#c9ccd4")),
    ("sr05", "Seramik · Mercan ve yeşim", "Ceramic · Coral and jade",
     ("mercan_seramik", "#C84A38", "#d9b55a"), ("yesim_sir", "#0C4430", "#d9b55a")),
    ("sr06", "Seramik · Toprak ve gece mavisi", "Ceramic · Terracotta and night blue",
     ("toprak_karisimi", "#B9532F", "#c8845e"), ("gece_mercani", "#2C3558", "#8a6238")),
]
PRICE_INCI = 250
PRODUCT = dict(id="tas_seramik", price="₺49,99",
               name="✦ Seramik taşlar", name_en="✦ Ceramic stones",
               desc="6 takım el sırlı seramik pul: altın, gümüş ve bakır halkalı, ortasında seramik taş. 3B olarak döndürüp incelersin.",
               desc_en="6 sets of hand-glazed ceramic checkers: gold, silver and copper rims with a ceramic gem in the centre. Turn and inspect them in 3D.")

def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def lo(h):
    return "#" + "".join("%02x" % round(int(h[i:i + 2], 16) * 0.55) for i in (1, 3, 5))

def colours(side):
    _, body, metal = side
    return [body.lower(), metal, lo(body), "#1a1a1a" if lum(body) > 0.3 else "#f4ecd8", None]
