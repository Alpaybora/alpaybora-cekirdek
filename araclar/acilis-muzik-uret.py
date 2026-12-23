"""Oyun açılış müzikleri üretici (tamamen sentez, telifsiz, Alpaybora).

Her oyunun 3B açılış sahnesine kendine özgü, heyecanlı ve meydan okuyan kısa bir müzik.
Hazır kayıt, örnek (sample) ya da dış hizmet yok: her ses burada sayıyla üretilir.
Ezgiler bu dosyada yazılmıştır; bilinen hiçbir eserden alıntı ya da öykünme yoktur.

Kullanım (depo kökünden):
  python3 araclar/acilis-muzik-uret.py [cikti_klasoru] [oyun_id ...]
Çıktı: <cikti>/<id>.mp3 (44.1 kHz mono, ~64 kb/sn). Oyunda yeri: <web>/game/ses/acilis.mp3
Gerekenler: numpy, scipy, ffmpeg (libmp3lame).
"""
import os
import sys
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100


# ---------- temel ----------
def T(d):
    return np.arange(max(1, int(SR * d))) / SR


def env(n, a=0.005, d=0.3, s=0.0, r=None):
    t = np.arange(n) / SR
    e = np.clip(t / max(a, 1e-4), 0, 1) * (s + (1 - s) * np.exp(-np.maximum(t - a, 0) / max(d, 1e-4)))
    if r:
        k = min(n, int(r * SR))
        e[-k:] *= np.linspace(1, 0, k)
    return e


def filt(x, f, kind="low", o=2):
    f = np.atleast_1d(f) / (SR / 2)
    f = np.clip(f, 1e-4, 0.999)
    b, a = butter(o, f if len(f) > 1 else f[0], btype=kind)
    return lfilter(b, a, x)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def saw(f, t, det=0.0):
    ph = (f * (1 + det)) * t
    return 2 * (ph - np.floor(ph + 0.5))


def sqr(f, t, duty=0.5):
    return np.where((f * t) % 1 < duty, 1.0, -1.0)


def vib(f, t, rate=5.5, depth=0.006, gecik=0.15):
    d = depth * np.clip(t / max(gecik, 1e-3), 0, 1)
    return f * (1 + d * np.sin(2 * np.pi * rate * t))


def osc_f(fn, f_t, t):
    """Değişken frekanslı osilatör (faz birikimi)."""
    ph = np.cumsum(f_t) / SR
    return fn(ph)


rng = np.random.default_rng(2026)


def topla(a, b):
    """Farklı uzunluktaki iki sesi üst üste koyar."""
    if len(b) > len(a):
        a, b = b, a
    a = a.copy(); a[:len(b)] += b
    return a


def noise(n):
    return rng.standard_normal(n)


# ---------- çalgılar ----------
def ks(f, d=1.2, parlak=0.5, sonum=0.996, vurus=None):
    """Karplus-Strong telli (ud, saz, kora, koto, arp, klavsen...)."""
    n = int(SR * d)
    N = max(2, int(SR / f))
    x = np.zeros(n)
    ex = noise(N) if vurus is None else vurus(N)
    ex = filt(ex, 800 + 9000 * parlak)
    x[:N] = ex
    a = np.zeros(N + 2); a[0] = 1; a[N] = -sonum / 2; a[N + 1] = -sonum / 2
    y = lfilter([1.0], a, x)
    return y * env(n, 0.001, d * 0.6, r=0.05) / (np.max(np.abs(y[:N * 4])) + 1e-9)


def tremolo(f, d, hiz=14, **k):
    out = np.zeros(int(SR * d))
    step = 1 / hiz
    i = 0
    while i * step < d - 0.02:
        p = ks(f, min(0.35, d - i * step + 0.1), **k) * (0.75 + 0.25 * (i % 2 == 0))
        s = int(i * step * SR)
        e = min(len(out), s + len(p)); out[s:e] += p[:e - s]
        i += 1
    return out * env(len(out), 0.01, 10, 1, r=0.06)


def bakir(f, d, parlak=1.0):
    """Bakır nefesli (boru, kös borusu, korno)."""
    t = T(d)
    fv = vib(f, t, 5, 0.004, 0.3)
    x = sum(osc_f(lambda p: 2 * (p - np.floor(p + 0.5)), fv * (1 + dd), t) for dd in (-0.004, 0, 0.005))
    acik = filt(x, min(9000, f * 9 * parlak)); kapali = filt(x, f * 2.2)
    e = env(len(t), 0.04, 0.25, 0.75, r=min(0.15, d * 0.4))
    ac = env(len(t), 0.06, 0.18, 0.35)
    return (acik * ac + kapali * (1 - ac)) * e / 3


def yaylilar(f, d, atak=0.08):
    t = T(d)
    x = sum(saw(f, t, dd) for dd in (-0.006, -0.002, 0.003, 0.007))
    x = filt(x, min(7000, f * 7)) * env(len(t), atak, 10, 1, r=min(0.2, d * 0.4))
    return x * (1 + 0.15 * np.sin(2 * np.pi * 6 * t)) / 4


def pizz(f, d=0.35):
    return ks(f, d, parlak=0.25, sonum=0.985)


def ney(f, d):
    """Ney / kaval / pan flüt: sinüs + nefes."""
    t = T(d)
    fv = vib(f, t, 5.2, 0.008, 0.25)
    x = osc_f(lambda p: np.sin(2 * np.pi * p) + 0.2 * np.sin(4 * np.pi * p), fv, t)
    nefes = filt(noise(len(t)), [f * 0.8, min(f * 4, 18000)], "band") * 0.35
    ch = filt(noise(len(t)), 3000, "high") * env(len(t), 0.002, 0.04) * 0.6
    return (x + nefes + ch) * env(len(t), 0.05, 10, 1, r=min(0.12, d * 0.4)) * 0.7


def kamis(f, d, burun=1.0):
    """Çift kamışlı (zurna, duduk, şenay): dar darbe + biçimlendirici süzgeçler."""
    t = T(d)
    fv = vib(f, t, 6, 0.01 * burun, 0.2)
    x = osc_f(lambda p: np.where(p % 1 < 0.18, 1.0, -0.22), fv, t)
    y = filt(x, [700, 1500], "band") * 1.2 * burun + filt(x, [2200, 3600], "band") * 0.7 * burun + filt(x, f * 3) * 0.8
    return y * env(len(t), 0.03, 10, 1, r=min(0.1, d * 0.4)) * 0.6


def akordeon(f, d):
    t = T(d)
    x = sqr(f, t, 0.4) + sqr(f * 1.004, t, 0.4) * 0.8 + sqr(f * 2.003, t) * 0.3
    return filt(x, 3500) * env(len(t), 0.03, 10, 1, r=0.08) * 0.35


def can(f, d=1.6, parcalar=(1, 2.76, 5.4, 8.93), parlak=1.0):
    t = T(d)
    x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.5 + k * 1.2 / parlak)) / (1 + i) for i, k in enumerate(parcalar))
    return x * env(len(t), 0.001, 10, 1) * 0.6


def marimba(f, d=0.6):
    t = T(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.4 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t * 22)
    return (x + filt(noise(len(t)), 2500) * np.exp(-t * 200) * 0.3) * 0.8


def klavsen(f, d=0.6):
    a = ks(f, d, parlak=0.95, sonum=0.997) * 0.8
    b = ks(f * 2, d * 0.6, parlak=1, sonum=0.995) * 0.25
    a[:len(b)] += b
    return a


def gong(f=70, d=4.0):
    t = T(d)
    x = sum(np.sin(2 * np.pi * f * k * t + rng.random() * 6) * np.exp(-t * (0.6 + 0.25 * i)) / (1 + 0.5 * i)
            for i, k in enumerate((1, 1.52, 2.03, 2.71, 3.33, 4.17, 5.43)))
    return x * env(len(t), 0.03, 10, 1) * 0.5


def gamelan(f, d=1.5):
    return can(f, d, (1, 2.0, 2.92, 4.95), parlak=1.4) + can(f * 1.007, d, (1,), 1) * 0.5


def bas(f, d, tur="saw"):
    t = T(d)
    if tur == "sin":
        x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    else:
        x = filt(saw(f, t) + saw(f, t, 0.006), f * 5) + np.sin(2 * np.pi * f * t) * 0.8
    return x * env(len(t), 0.005, d * 0.8, 0.5, r=0.04) * 0.36


def pad(f, d, atak=0.6):
    t = T(d)
    x = sum(saw(f * k, t, dd) for k in (1, 1.5, 2) for dd in (-0.004, 0.004))
    return filt(x, 1200) * env(len(t), atak, 10, 1, r=min(0.8, d * 0.4)) / 6


# ---------- vurmalılar ----------
def kick(g=1.0):
    t = T(0.45)
    f = 45 + 90 * np.exp(-t * 28)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    return (x + filt(noise(len(t)), 3000) * np.exp(-t * 300) * 0.4) * g


def trampet(g=1.0, ton=190):
    t = T(0.25)
    x = filt(noise(len(t)), [1200, 7000], "band") * np.exp(-t * 22) * 1.2 + np.sin(2 * np.pi * ton * t) * np.exp(-t * 30) * 0.6
    return x * g


def alkis(g=1.0):
    t = T(0.2)
    e = sum(np.exp(-np.maximum(t - k, 0) * 120) * (t >= k) for k in (0, 0.008, 0.017)) + np.exp(-t * 18) * 0.4
    return filt(noise(len(t)), [900, 3500], "band") * e * g


def tom(f=110, g=1.0, d=0.5):
    t = T(d)
    ff = f * (1 + 0.6 * np.exp(-t * 30))
    return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 6) * g


def taiko(g=1.0):
    t = T(1.0)
    ff = 55 * (1 + 0.8 * np.exp(-t * 18))
    x = np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 3.5) + filt(noise(len(t)), 600) * np.exp(-t * 25) * 0.8
    return x * g * 1.2


def davul(g=1.0):
    return topla(taiko(g) * 0.9, kick(g * 0.6))


def tek(g=1.0, f=3200):
    t = T(0.08)
    return filt(noise(len(t)), [f * 0.6, f * 1.6], "band") * np.exp(-t * 90) * g * 1.4


def dum(g=1.0, f=100):
    t = T(0.5)
    ff = f * (1 + 0.25 * np.exp(-t * 20))
    return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 6) * g


def tabla_na(g=1.0, f=520):
    t = T(0.4)
    x = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.02 * t) + 0.3 * np.sin(2 * np.pi * f * 3.01 * t)) * np.exp(-t * 9) * g * 0.6
    return topla(x, tek(g * 0.4, 4000))


def tabla_ge(g=1.0):
    t = T(0.6)
    ff = 95 + 60 * np.clip(t / 0.15, 0, 1)
    return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 5) * g


def zil_hh(g=1.0, d=0.06):
    t = T(d)
    return filt(noise(len(t)), 7000, "high") * np.exp(-t * (6 / d)) * g * 0.6


def zil_acik(g=1.0, d=1.6):
    t = T(d)
    x = filt(noise(len(t)), 5000, "high") + sum(np.sin(2 * np.pi * f * t) for f in (3311, 4977, 6203, 8117)) * 0.15
    return x * np.exp(-t * 3) * g * 0.45


def cingirak(g=1.0):
    t = T(0.25)
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 25) for f in (4120, 5310, 6890, 7740))
    return (x * 0.25 + filt(noise(len(t)), 6000, "high") * np.exp(-t * 30)) * g * 0.5


def zincir(g=1.0):
    out = np.zeros(int(SR * 0.4))
    for k in range(5):
        c = can(1800 + rng.random() * 2500, 0.15, (1, 2.4, 3.9), 0.5) * (0.6 + 0.4 * rng.random())
        s = int((k * 0.045 + rng.random() * 0.02) * SR); e = min(len(out), s + len(c)); out[s:e] += c[:e - s]
    return out * g


def saat(g=1.0):
    t = T(0.05)
    return filt(noise(len(t)), [2500, 6000], "band") * np.exp(-t * 200) * g + np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 120) * g * 0.4


DAVUL = {
    "k": lambda g: kick(g), "s": lambda g: trampet(g), "c": lambda g: alkis(g), "t": lambda g: tom(120, g),
    "T": lambda g: tom(80, g, 0.7), "j": lambda g: taiko(g), "D": lambda g: davul(g), "d": lambda g: dum(g),
    "e": lambda g: tek(g), "h": lambda g: zil_hh(g), "o": lambda g: zil_hh(g, 0.25), "n": lambda g: tabla_na(g),
    "g": lambda g: tabla_ge(g), "b": lambda g: cingirak(g), "z": lambda g: zincir(g), "w": lambda g: saat(g),
    "m": lambda g: tom(200, g, 0.3), "r": lambda g: tek(g, 1500),
}

CALGI = {
    "ud": lambda f, d: ks(f, max(d, 0.9), 0.45, 0.994), "saz": lambda f, d: ks(f, max(d, 0.8), 0.7, 0.995),
    "kora": lambda f, d: ks(f, max(d, 1.0), 0.55, 0.997), "koto": lambda f, d: ks(f, max(d, 1.0), 0.8, 0.996),
    "sitar": lambda f, d: ks(f, max(d, 1.2), 0.9, 0.998) + ks(f * 2.005, max(d, 1.2), 0.6, 0.997) * 0.3,
    "balalayka": lambda f, d: tremolo(f, max(d, 0.15), 15, parlak=0.75, sonum=0.993),
    "tar": lambda f, d: tremolo(f, max(d, 0.15), 12, parlak=0.65, sonum=0.995),
    "carango": lambda f, d: tremolo(f, max(d, 0.15), 16, parlak=0.9, sonum=0.99),
    "klavsen": lambda f, d: klavsen(f, max(d, 0.5)), "pizz": lambda f, d: pizz(f),
    "bakir": lambda f, d: bakir(f, d), "korno": lambda f, d: bakir(f, d, 0.55),
    "yayli": lambda f, d: yaylilar(f, d, 0.02), "yayli_yavas": lambda f, d: yaylilar(f, d, 0.3),
    "ney": lambda f, d: ney(f, d), "zurna": lambda f, d: kamis(f, d, 1.3), "duduk": lambda f, d: kamis(f, d, 0.55),
    "akordeon": lambda f, d: akordeon(f, d), "can": lambda f, d: can(f, max(d, 1.2)),
    "glok": lambda f, d: can(f, 1.0, (1, 3.0, 5.4), 1.6), "marimba": lambda f, d: marimba(f),
    "gamelan": lambda f, d: gamelan(f, max(d, 1.2)), "kalin_bas": lambda f, d: bas(f, d),
    "sin_bas": lambda f, d: bas(f, d, "sin"), "synth": lambda f, d: filt(sqr(f, T(d), 0.3) + saw(f, T(d), 0.01), 2600) * env(int(SR * d), 0.005, 0.12, 0.4, r=0.03) * 0.35,
}

# Diziler (yarım ton aralıkları)
DIZI = {
    "nihavent": [0, 2, 3, 5, 7, 8, 11], "hicaz": [0, 1, 4, 5, 7, 8, 10], "frig": [0, 1, 3, 5, 7, 8, 10],
    "dor": [0, 2, 3, 5, 7, 9, 10], "eol": [0, 2, 3, 5, 7, 8, 10], "minpent": [0, 3, 5, 7, 10],
    "in": [0, 1, 5, 7, 8], "pelog": [0, 1, 3, 7, 8], "lokr": [0, 1, 3, 5, 6, 8, 10], "cift_hicaz": [0, 1, 4, 5, 7, 8, 11],
    "tibet": [0, 2, 5, 7, 9], "kurdi": [0, 1, 3, 5, 7, 8, 10],
}


def nota(r, deg):
    sc = DIZI[r["dizi"]]
    n = len(sc)
    return r["kok"] + 12 * (deg // n) + sc[deg % n]


def ekle(buf, t, x, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i < 0:
        return
    e = min(len(buf), i + len(x))
    buf[i:e] += x[:e - i] * g


def yankı(x, sure=1.6, oran=0.22):
    t = T(sure)
    ir = noise(len(t)) * np.exp(-t * (6.0 / sure))
    ir = filt(ir, 5000)
    ir /= np.sqrt(np.sum(ir ** 2))
    w = fftconvolve(x, ir)[:len(x)]
    return x * (1 - oran * 0.5) + w * oran * 2.2


def yukselis(d, g=1.0):
    t = T(d)
    n = noise(len(t))
    lo = filt(n, 600); hi = filt(n, 4000, "high")
    k = (t / d) ** 2
    sw = np.sin(2 * np.pi * np.cumsum(200 + 900 * k) / SR) * 0.15
    return ((lo * (1 - k) + hi * k) * 0.5 + sw) * (k ** 1.2) * g


def darbe(g=1.0):
    t = T(2.5)
    x = np.zeros(len(t))
    x[:int(SR * 1.0)] += taiko(1.0)
    x[:int(SR * 0.45)] += kick(1.0)
    x += filt(noise(len(t)), 900) * np.exp(-t * 4) * 0.5
    x += zil_acik(0.9, 2.5)
    return x * g


def ruzgar(d, g=1.0, hiz=0.25):
    t = T(d)
    m = 0.5 + 0.5 * np.sin(2 * np.pi * hiz * t + 1)
    return (filt(noise(len(t)), [300, 900], "band") * m + filt(noise(len(t)), [900, 2200], "band") * (1 - m) * 0.6) * g


def gok_gurultu(d=2.5, g=1.0):
    t = T(d)
    x = filt(noise(len(t)), 220) * (np.exp(-t * 1.6) + 0.5 * np.exp(-np.maximum(t - 0.4, 0) * 2) * (t > 0.4))
    cat = filt(noise(len(t)), 4000, "high") * np.exp(-t * 18)
    return (x * 3 + cat) * g


def dalga(d, g=1.0):
    t = T(d)
    m = (0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t - 1.5)) ** 2
    return filt(noise(len(t)), 1400) * m * g


# ---------- besteci ----------
def calgi_cal(ad, m, d):
    return CALGI[ad](hz(m), d)


def besteci(r):
    L = r["sure"] + 0.9
    buf = np.zeros(int(SR * L))
    bpm = r["bpm"]
    adim_bar = r.get("adim", 16)
    beat = 60 / bpm
    adim = beat * 4 / adim_bar
    tA = r.get("giris", 1.6)            # ritmin girdiği an
    tZ = r["sure"] - 0.55               # son vuruş (sahne kapanırken)
    bar = adim * adim_bar
    hiz_art = r.get("hizlan", 0.0)      # Troyka gibi: tempo giderek artar

    def zaman(i):  # i. adımın zamanı (tA'dan)
        if not hiz_art:
            return tA + i * adim
        return tA + i * adim * (1 - hiz_art * min(1, i / (adim_bar * 4)) * 0.5)

    toplam = 0
    while zaman(toplam) < tZ - 0.05:
        toplam += 1

    # 1) Açılış: dron + yükseliş + çağrı
    kok = r["kok"]
    if r.get("dron"):
        ad, g = r["dron"]
        alt = kok - 12 if ad == "korno" else kok
        x = calgi_cal(ad, alt, tZ + 0.2)
        if ad in ("yayli_yavas", "bakir", "korno", "duduk", "akordeon"):
            x = x + calgi_cal(ad, alt + 7, tZ + 0.2) * 0.6
        ekle(buf, 0, x * env(len(x), 0.8, 10, 1), g)
    ekle(buf, max(0, tA - 1.4), yukselis(1.4, r.get("yukselis", 0.5)))
    for (t0, deg, d, ad, g) in r.get("cagri", []):
        ekle(buf, t0, calgi_cal(ad, nota(r, deg), d), g)

    # 2) Ritim
    for ses, (desen, g) in r["ritim"].items():
        for i in range(toplam):
            ch = desen[i % len(desen)]
            if ch in ("x", "o"):
                ekle(buf, zaman(i), DAVUL[ses](g * (1.0 if ch == "x" else 0.55)))

    # 3) Bas ve eşlik ostinatoları
    for ad, desen, g, okt in r.get("ostinato", []):
        for i in range(toplam):
            v = desen[i % len(desen)]
            if v is None:
                continue
            uz = 1
            while desen[(i + uz) % len(desen)] == "-" and uz < len(desen):
                uz += 1
            if v == "-":
                continue
            ekle(buf, zaman(i), calgi_cal(ad, nota(r, v) + 12 * okt, uz * adim * 0.95), g)

    # 4) Ezgi (meydan okuyan motif): ikinci bardan başlar
    ad, motif, g, okt, bas_bar = r["ezgi"]
    i = int(bas_bar * adim_bar)
    while i < toplam:
        for deg, uz in motif:
            if i >= toplam:
                break
            if deg is not None:
                d = sum(zaman(i + k + 1) - zaman(i + k) for k in range(uz))
                ekle(buf, zaman(i), calgi_cal(ad, nota(r, deg) + 12 * okt, d * 0.97), g)
            i += uz
        if not r.get("ezgi_tekrar", True):
            break

    # 5) Doruk: trampet/tom geçişi + son vuruş akoru
    dg = r.get("gecis", "s")
    if dg:
        n = 8
        for k in range(n):
            ekle(buf, tZ - 0.5 + k * 0.5 / n, DAVUL[dg](0.35 + 0.65 * k / n))
    ekle(buf, tZ, darbe(r.get("darbe", 0.9)))
    akor = r.get("akor", [0, 2, 4])
    for ad, g, okt in r.get("son", [("bakir", 0.5, 0), ("yayli", 0.45, 0)]):
        for deg in akor:
            ekle(buf, tZ, calgi_cal(ad, nota(r, deg) + 12 * okt, 1.3), g / len(akor) * 1.6)
    ekle(buf, tZ, calgi_cal("kalin_bas", kok - 12, 1.2), 0.8)

    # 6) Ortam
    for ek in r.get("ortam", []):
        if ek == "ruzgar":
            ekle(buf, 0, ruzgar(L, 0.35))
        elif ek == "gok":
            for t0 in (0.15, tA + bar * 1.5, tZ):
                ekle(buf, t0, gok_gurultu(2.5, 0.6))
        elif ek == "dalga":
            ekle(buf, 0, dalga(L, 0.3))
        elif ek == "gong":
            ekle(buf, 0.05, gong(hz(kok - 24) * 2, 4.0), 0.8)
            ekle(buf, tZ, gong(hz(kok - 24) * 2, 2.5), 0.6)
        elif ek == "zincir":
            for t0 in (0.4, 1.1, tZ - 0.9):
                ekle(buf, t0, zincir(0.7))
        elif ek == "kar":
            for i in range(int(L * 9)):
                ekle(buf, i / 9 + rng.random() * 0.05, cingirak(0.18))

    # 7) Son işlem: yankı, yumuşak sınır, kuyruk, ses düzeyi
    y = yankı(buf, r.get("yankı", 1.6), r.get("yankı_oran", 0.22))
    # Telefon hoparlörü 150 Hz altını pek veremez: alçakları hafiflet, orta bölgeyi öne al.
    y = filt(y, 45, "high")
    y = y - 0.7 * filt(y, 140)
    y = y + 0.35 * filt(y, [1500, 5000], "band")
    # Algılanan ses düzeyi orta bölgeye (telefon hoparlörünün duyurduğu yer) göre eşitlenir.
    orta = np.sqrt(np.mean(filt(y, [200, 6000], "band") ** 2)) + 1e-9
    y = y * (0.13 / orta)
    y = np.tanh(y * 1.2) / 1.2
    k = int(SR * 0.6)
    y[-k:] *= np.linspace(1, 0, k) ** 2
    y[:int(SR * 0.01)] *= np.linspace(0, 1, int(SR * 0.01))
    return y / max(np.max(np.abs(y)) / 0.84, 1.0)  # mp3 sonrası taşmasın (~ -1.5 dBFS)


# ---------- tarifler: her oyunun kendi sesi ----------
_ = None
ROCK = "x.......x.x.....",
TARIF = {
    # Gülbahar: gün batımında gül bahçesi. Nihavent, ud + yaylı ostinato, darbuka.
    "gulbaha": dict(sure=7.2, bpm=128, kok=62, dizi="nihavent", giris=1.4,
        dron=("yayli_yavas", 0.35), cagri=[(0.3, 4, 0.9, "ud", 0.6), (0.62, 7, 1.0, "ud", 0.7)],
        ritim={"d": ("x..o..x.x..o..x.", 0.75), "e": ("..x.x..x..x.x..x", 0.5), "k": ("x.......x.......", 0.6)},
        ostinato=[("kalin_bas", [0, _, "-", 0, _, _, 0, _, -3, _, "-", -3, _, _, -2, _], 0.6, -1),
                  ("pizz", [7, 4, 2, 4, 7, 4, 2, 4, 6, 4, 3, 4, 6, 4, 3, 1], 0.35, 0)],
        ezgi=("ud", [(7, 2), (8, 2), (7, 2), (6, 1), (5, 1), (4, 4), (2, 2), (4, 2)], 0.75, 0, 1)),
    # Hapis: gece, zincirli prangalar. Frig, gergin yaylı tremolo, ağır tomlar.
    "hapis": dict(sure=7.2, bpm=112, kok=61, dizi="frig", giris=1.5, ortam=["zincir"],
        dron=("yayli_yavas", 0.45), cagri=[(0.2, 0, 1.0, "korno", 0.5), (0.75, 1, 0.6, "korno", 0.55)],
        ritim={"T": ("x.....x...x.....", 1.0), "k": ("x..x....x..x..x.", 0.7), "z": ("....x.......x...", 0.45), "h": ("x.x.x.x.x.x.x.x.", 0.35)},
        ostinato=[("kalin_bas", [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 3, 0, 0, 0, 1, 0], 0.55, -1),
                  ("yayli", [0, "-", 1, "-", 0, "-", 1, "-", 3, "-", 1, "-", 0, "-", 1, "-"], 0.3, 1)],
        ezgi=("bakir", [(4, 3), (3, 1), (1, 4), (0, 2), (1, 2), (4, 4)], 0.6, 0, 1), akor=[0, 4, 7]),
    # Ters Tavla "Ayna": aynalı (ileri-geri) motif, cam çanlar, kurdi.
    "terstavla": dict(sure=7.2, bpm=120, kok=64, dizi="kurdi", giris=1.5,
        dron=("yayli_yavas", 0.3), cagri=[(0.2, 7, 1.4, "can", 0.5), (0.5, 4, 1.4, "can", 0.45), (0.8, 7, 1.4, "can", 0.5)],
        ritim={"k": ("x...x...x...x...", 0.85), "c": ("....x.......x...", 0.6), "h": ("..x...x...x...x.", 0.5), "t": ("..........x..x..", 0.5)},
        ostinato=[("kalin_bas", [0, _, 0, _, 3, _, 0, _, 5, _, 3, _, 0, _, -2, _], 0.6, -1),
                  ("glok", [0, 2, 4, 7, 4, 2, 0, _, 0, 2, 4, 7, 4, 2, 0, _], 0.3, 1)],
        ezgi=("yayli", [(4, 2), (5, 2), (7, 4), (5, 2), (4, 2), (2, 4)], 0.55, 1, 1)),
    # Limuzin "Arka kabin": gece şehri, kromatik bas, kısa bakır vuruşları.
    "limuzin": dict(sure=9.2, bpm=132, kok=57, dizi="eol", giris=1.8,
        dron=("yayli_yavas", 0.25), cagri=[(0.4, 0, 0.3, "bakir", 0.6), (0.65, 0, 0.3, "bakir", 0.6), (1.0, 5, 0.6, "bakir", 0.7)],
        ritim={"k": ("x.....x...x.....", 0.8), "s": ("....x.......x...", 0.7), "h": ("x.xxx.xxx.xxx.xx", 0.35), "o": ("..............x.", 0.4)},
        ostinato=[("kalin_bas", [0, _, 0, 1, 2, _, 2, 1, 0, _, 0, 1, 2, _, 4, _], 0.65, -1),
                  ("bakir", [_, _, _, _, 4, _, _, _, _, _, _, _, 5, _, _, _], 0.35, 0)],
        ezgi=("synth", [(7, 2), (6, 1), (7, 1), (9, 2), (7, 2), (4, 4), (5, 2), (6, 2)], 0.45, 0, 1)),
    # Viking "Drakkar": savaş davulları, boynuz çağrısı, eol.
    "brade": dict(sure=8.2, bpm=100, kok=50, dizi="eol", giris=1.9, ortam=["dalga"],
        dron=("korno", 0.4), cagri=[(0.25, 0, 1.2, "korno", 0.75), (1.0, 4, 0.8, "korno", 0.75)],
        ritim={"j": ("x...x...x.x.x...", 1.0), "T": ("..x...x.......x.", 0.7), "c": ("....x.......x...", 0.5)},
        ostinato=[("kalin_bas", [0, _, _, 0, _, _, 0, _, -2, _, _, -2, _, _, -3, _], 0.65, -1),
                  ("yayli", [0, 0, 4, 0, 0, 0, 5, 0, 0, 0, 4, 0, 6, 0, 5, 0], 0.25, 0)],
        ezgi=("bakir", [(4, 4), (5, 2), (4, 2), (2, 4), (0, 4)], 0.65, 0, 1), akor=[0, 4, 7], son=[("korno", 0.6, 0), ("yayli", 0.4, 0)]),
    # Marki "Fichet": barok saray, klavsen arpejleri, timpani, armonik minör.
    "trictrac": dict(sure=7.0, bpm=140, kok=55, dizi="nihavent", giris=1.3,
        dron=None, cagri=[(0.15, 0, 0.3, "bakir", 0.6), (0.4, 4, 0.3, "bakir", 0.6), (0.65, 7, 0.6, "bakir", 0.7)],
        ritim={"T": ("x.......x...x...", 0.9), "s": ("....x.......x.xx", 0.45)},
        ostinato=[("klavsen", [0, 2, 4, 7, 4, 2, 0, 2, -1, 1, 3, 6, 3, 1, -1, 1], 0.45, 1),
                  ("kalin_bas", [0, _, _, _, 0, _, _, _, -1, _, _, _, -3, _, _, _], 0.55, -1)],
        ezgi=("yayli", [(7, 2), (8, 2), (7, 1), (6, 1), (7, 2), (4, 4), (6, 4)], 0.5, 1, 1), son=[("bakir", 0.5, 0), ("klavsen", 0.5, 1)]),
    # Peyk "Kafile": kervan yürüyüşü, 6/8 develer, ney, hicaz.
    "jacquet": dict(sure=6.2, bpm=112, kok=62, dizi="hicaz", adim=12, giris=1.1,
        dron=("duduk", 0.3), cagri=[(0.15, 4, 0.8, "ney", 0.7)],
        ritim={"d": ("x.....x..x..", 0.95), "e": ("..x.x...x..x", 0.55), "b": ("x..x..x..x..", 0.35)},
        ostinato=[("kalin_bas", [0, _, _, 0, _, _, 1, _, _, 0, _, _], 0.6, -1), ("ud", [0, _, 2, 4, _, 2, 1, _, 2, 0, _, _], 0.4, 0)],
        ezgi=("ney", [(4, 3), (5, 3), (4, 2), (2, 1), (1, 3), (0, 6), (1, 3), (4, 3)], 0.7, 1, 0.5), son=[("ney", 0.5, 1), ("yayli", 0.5, 0)]),
    # Taht "Zenon'un atışı": Roma zafer borusu, marş trampeti, dor.
    "tabula": dict(sure=8.2, bpm=116, kok=57, dizi="dor", giris=1.8,
        dron=("yayli_yavas", 0.3), cagri=[(0.2, 0, 0.4, "bakir", 0.75), (0.55, 4, 0.4, "bakir", 0.75), (0.9, 7, 0.9, "bakir", 0.85)],
        ritim={"s": ("x.xxx.x.x.xxx.xx", 0.5), "T": ("x.......x.......", 0.85), "k": ("x...x...x...x...", 0.6)},
        ostinato=[("kalin_bas", [0, _, 0, _, 4, _, 0, _, 3, _, 3, _, 4, _, 4, _], 0.6, -1),
                  ("yayli", [0, 4, 7, 4, 0, 4, 7, 4, -1, 3, 6, 3, -1, 4, 6, 4], 0.25, 0)],
        ezgi=("bakir", [(7, 3), (7, 1), (8, 2), (7, 2), (5, 4), (4, 2), (5, 2), (7, 4)], 0.65, 0, 1)),
    # Kızları Kovalama "Fener Şenliği": kiraz ağaçları, koto, taiko, In dizisi.
    "kovalama": dict(sure=8.0, bpm=136, kok=64, dizi="in", giris=1.6,
        dron=None, cagri=[(0.1, 5, 1.2, "koto", 0.7), (0.35, 4, 1.2, "koto", 0.6), (0.6, 2, 1.2, "koto", 0.6)],
        ritim={"j": ("x.....x.x.......", 1.0), "m": ("..x.x.....x.x.xx", 0.6), "e": ("x.x.x.x.x.x.x.x.", 0.3)},
        ostinato=[("koto", [0, 2, 3, 4, 3, 2, 0, 2, 0, 2, 3, 5, 4, 3, 2, 1], 0.45, 0),
                  ("kalin_bas", [0, _, _, _, 0, _, _, _, 3, _, _, _, 2, _, 1, _], 0.55, -1)],
        ezgi=("ney", [(7, 2), (8, 2), (7, 4), (5, 2), (4, 2), (3, 4)], 0.65, 0, 1), son=[("koto", 0.6, 0), ("yayli", 0.4, 0)]),
    # İki-Bir "Gemi güvertesi": gün batımında deniz, dörtnala yaylılar, dor.
    "ikibir": dict(sure=8.0, bpm=126, kok=62, dizi="dor", giris=1.6, ortam=["dalga"],
        dron=("akordeon", 0.3), cagri=[(0.2, 0, 0.8, "korno", 0.6), (0.9, 4, 0.8, "korno", 0.6)],
        ritim={"T": ("x...x...x...x...", 0.8), "s": ("....x.......x...", 0.55), "h": ("x.xx", 0.3)},
        ostinato=[("yayli", [0, _, 0, 0, 0, _, 0, 0, 2, _, 2, 2, 3, _, 3, 3], 0.4, 0),
                  ("kalin_bas", [0, _, _, _, 0, _, _, _, -2, _, _, _, -3, _, _, _], 0.55, -1)],
        ezgi=("akordeon", [(4, 2), (5, 2), (7, 2), (8, 2), (7, 4), (4, 4)], 0.6, 0, 1)),
    # Rus Tavlası "Troyka": karlı tayga gecesi, balalayka tremolo, çıngıraklar, hızlanan tempo.
    "rustavlasi": dict(sure=8.0, bpm=118, kok=57, dizi="eol", giris=1.5, hizlan=0.35, ortam=["kar"],
        dron=("yayli_yavas", 0.3), cagri=[(0.2, 4, 1.0, "balalayka", 0.6), (0.7, 2, 0.6, "balalayka", 0.6)],
        ritim={"k": ("x...x...x...x...", 0.75), "b": ("x.x.x.x.x.x.x.x.", 0.5), "s": ("....x.......x...", 0.5)},
        ostinato=[("balalayka", [0, _, 4, _, 0, _, 4, _, -1, _, 3, _, -3, _, 2, _], 0.4, 0),
                  ("kalin_bas", [0, _, _, _, 0, _, _, _, -1, _, _, _, -3, _, _, _], 0.55, -1)],
        ezgi=("yayli", [(4, 2), (5, 2), (4, 2), (3, 2), (2, 4), (0, 4)], 0.5, 1, 1)),
    # Şimşek "Fırtına masası": hızlı, sert synth bas, gök gürültüsü, lokrik.
    "hypergammon": dict(sure=8.0, bpm=160, kok=52, dizi="lokr", giris=1.4, ortam=["gok"],
        dron=("yayli_yavas", 0.35), cagri=[(0.25, 0, 0.25, "synth", 0.7), (0.45, 0, 0.25, "synth", 0.7), (0.65, 4, 0.5, "synth", 0.75)],
        ritim={"k": ("x..x..x...x..x..", 0.9), "s": ("....x.......x...", 0.7), "h": ("xxxxxxxxxxxxxxxx", 0.25)},
        ostinato=[("kalin_bas", [0, 0, 7, 0, 0, 7, 0, 1, 0, 0, 7, 0, 4, 3, 1, 0], 0.6, -1),
                  ("yayli", [0, "-", 4, "-", 1, "-", 4, "-", 0, "-", 4, "-", 2, "-", 1, "-"], 0.25, 1)],
        ezgi=("synth", [(7, 2), (8, 2), (7, 1), (6, 1), (4, 2), (7, 4), (11, 4)], 0.5, 0, 1), akor=[0, 4, 7]),
    # Siper "Şafak nöbeti": sisli siper, uzak boru, trampet ruloları, C minör.
    "nackgammon": dict(sure=8.0, bpm=104, kok=60, dizi="eol", giris=1.9, ortam=["ruzgar"],
        dron=("yayli_yavas", 0.35), cagri=[(0.25, 4, 0.5, "korno", 0.45), (0.8, 7, 1.0, "korno", 0.5)],
        ritim={"s": ("x.xxx.x.xxx.x.xx", 0.45), "T": ("x.......x.......", 0.9), "k": ("x...x...x...x...", 0.6)},
        ostinato=[("kalin_bas", [0, _, 0, _, 0, _, 2, _, -2, _, -2, _, -3, _, -1, _], 0.6, -1),
                  ("yayli", [0, "-", "-", "-", 2, "-", "-", "-", -2, "-", "-", "-", -1, "-", "-", "-"], 0.35, 1)],
        ezgi=("bakir", [(4, 4), (2, 2), (4, 2), (5, 4), (4, 2), (2, 2)], 0.55, 0, 1)),
    # ALPGAMMON "Zar atölyesi": üç damga vuruşu (çan), hızlı klavsen arpeji, aksak dum-tek; G diyez hicaz, 148.
    "alpgammon": dict(sure=7.6, bpm=148, kok=56, dizi="hicaz", giris=1.1, ortam=[],
        dron=("yayli_yavas", 0.25), cagri=[(1.2, 0, 0.5, "can", 0.5), (2.0, 4, 0.5, "can", 0.5), (2.8, 7, 0.7, "can", 0.55)],
        ritim={"d": ("x..x..x.x..x..x.", 0.9), "t": ("..x..x...x..x.xx", 0.5), "z": ("x.x.x.x.x.x.x.x.", 0.22)},
        ostinato=[("kalin_bas", [0, _, 0, 7, _, 0, 1, _, 0, _, 0, 7, _, 4, 1, _], 0.6, -1),
                  ("klavsen", [0, 4, 7, 4, 1, 4, 7, 4, 0, 4, 7, 4, 3, 4, 1, 0], 0.3, 1)],
        ezgi=("bakir", [(0, 2), (1, 1), (4, 1), (7, 2), (5, 2), (4, 4), (7, 4)], 0.5, 0, 1), akor=[0, 4, 7]),
    # ZARVE 2121 "Piramit": gece indigosu, lokriyen dizi, sentez arpej ve taiko; motif 3-2-1 (üç vuruş, iki vuruş, tek uzun nota: tepe).
    "zarve2121": dict(sure=9.0, bpm=150, kok=53, dizi="lokr", giris=1.6, ortam=[],
        dron=("yayli_yavas", 0.3), cagri=[(0.5, 0, 0.2, "synth", 0.6), (0.62, 0, 0.2, "synth", 0.6), (0.74, 0, 0.2, "synth", 0.6), (1.0, 2, 0.25, "synth", 0.65), (1.14, 2, 0.25, "synth", 0.65), (1.45, 4, 0.9, "synth", 0.75)],
        ritim={"j": ("x.....x.....x...", 0.9), "k": ("x...x...x...x.x.", 0.7), "s": ("....x.......x..x", 0.6), "h": ("xxx.xx.xxxx.xx.x", 0.3)},
        ostinato=[("synth", [0, 2, 4, 7, 4, 2, 0, 2, 0, 2, 4, 9, 7, 4, 2, 4], 0.32, 1), ("kalin_bas", [0, _, 0, _, 0, _, 1, _, 0, _, 0, _, -2, _, -1, _], 0.65, -1)],
        ezgi=("bakir", [(0, 3), (0, 1), (2, 2), (2, 2), (4, 8)], 0.55, 0, 1), akor=[0, 3, 6]),
    # Hollanda "Yel değirmeni": dönen arpej (kanat), pizzikato, glokenşpil, armonik minör.
    "hollanda": dict(sure=8.0, bpm=144, kok=57, dizi="cift_hicaz", giris=1.5, ortam=["ruzgar"],
        dron=None, cagri=[(0.1, 0, 0.9, "glok", 0.6), (0.3, 4, 0.9, "glok", 0.6), (0.5, 7, 0.9, "glok", 0.6), (0.7, 11, 0.9, "glok", 0.6)],
        ritim={"k": ("x.......x.......", 0.75), "c": ("....x.......x...", 0.55), "e": ("x.x.x.x.x.x.x.x.", 0.3)},
        ostinato=[("pizz", [0, 2, 4, 7, 9, 7, 4, 2, 0, 2, 4, 7, 9, 7, 4, 2], 0.45, 0), ("kalin_bas", [0, _, _, _, 4, _, _, _, 5, _, _, _, 4, _, _, _], 0.55, -1)],
        ezgi=("yayli", [(7, 4), (8, 2), (7, 2), (6, 4), (4, 4)], 0.5, 1, 1), son=[("bakir", 0.5, 0), ("glok", 0.5, 1)]),
    # Kaf Yolu "Kaf Dağı": yıldızlı gece, tar tremolo, def, duduk ezgisi.
    "uzunnardi": dict(sure=8.0, bpm=112, kok=64, dizi="frig", giris=1.7,
        dron=("duduk", 0.3), cagri=[(0.2, 4, 1.4, "duduk", 0.6)],
        ritim={"d": ("x..x..x.x...x...", 0.95), "e": ("..x...x...xx..x.", 0.5), "r": ("x.......x.......", 0.45)},
        ostinato=[("tar", [0, _, 1, _, 0, _, 3, _, 1, _, 0, _, -1, _, 0, _], 0.4, 0), ("kalin_bas", [0, _, _, _, 0, _, _, _, -1, _, _, _, 0, _, _, _], 0.5, -1)],
        ezgi=("duduk", [(4, 4), (5, 2), (4, 2), (3, 2), (1, 2), (0, 4)], 0.65, 0, 1), son=[("duduk", 0.5, 0), ("yayli", 0.45, 0)]),
    # Bizingo "Kaptanlar meclisi": kahramanca bakırlar, alçak yaylı ostinato.
    "bizingo": dict(sure=7.4, bpm=124, kok=52, dizi="eol", giris=1.5,
        dron=("yayli_yavas", 0.35), cagri=[(0.2, 0, 1.0, "bakir", 0.7), (0.75, 4, 0.5, "bakir", 0.7)],
        ritim={"j": ("x.......x.x.....", 0.95), "s": ("....x.......x...", 0.6), "h": ("x.x.x.x.x.x.x.x.", 0.3)},
        ostinato=[("yayli", [0, 0, 7, 0, 0, 7, 0, 0, 5, 5, 7, 5, 4, 4, 5, 4], 0.35, 0), ("kalin_bas", [0, _, _, 0, _, _, 0, _, -2, _, _, -2, _, _, -3, _], 0.55, -1)],
        ezgi=("bakir", [(7, 2), (7, 1), (8, 1), (9, 4), (8, 2), (7, 2), (4, 4)], 0.65, 0, 1), akor=[0, 4, 7]),
    # Komikan "And dağlarında av": pan flüt, çarango, bombo, minör pentatonik.
    "komikan": dict(sure=7.4, bpm=130, kok=57, dizi="minpent", giris=1.4, ortam=["ruzgar"],
        dron=None, cagri=[(0.15, 5, 0.5, "ney", 0.65), (0.5, 4, 0.4, "ney", 0.6), (0.8, 2, 0.6, "ney", 0.6)],
        ritim={"T": ("x..x..x.x..x..x.", 0.9), "e": ("..x...x...x...x.", 0.5), "h": ("x.x.x.x.x.x.x.x.", 0.25)},
        ostinato=[("carango", [0, _, 2, _, 3, _, 2, _, 0, _, 2, _, 4, _, 3, _], 0.4, 0), ("kalin_bas", [0, _, _, 0, _, _, 0, _, -1, _, _, -1, _, _, -2, _], 0.55, -1)],
        ezgi=("ney", [(5, 2), (6, 2), (5, 1), (4, 1), (3, 2), (4, 4), (2, 4)], 0.7, 1, 1), son=[("ney", 0.5, 1), ("bakir", 0.4, 0)]),
    # Adugo "Pantanal'da jaguar gecesi": 3'e 2 kabile davulları, marimba, hırıltılı bas.
    "adugo": dict(sure=7.4, bpm=118, kok=50, dizi="minpent", adim=12, giris=1.3,
        dron=("yayli_yavas", 0.3), cagri=[(0.25, 0, 0.6, "korno", 0.5)],
        ritim={"j": ("x.....x.....", 0.95), "T": ("x...x...x...", 0.6), "m": ("..x..x..xx.x", 0.55), "e": ("x.xx.xx.xx.x", 0.3)},
        ostinato=[("marimba", [0, 2, 3, 2, 4, 3, 0, 2, 3, 5, 4, 3], 0.45, 1), ("kalin_bas", [0, _, _, 0, _, _, -1, _, _, -2, _, _], 0.6, -1)],
        ezgi=("korno", [(4, 3), (5, 3), (4, 3), (2, 3), (3, 6), (0, 6)], 0.55, 0, 1), akor=[0, 2, 3]),
    # Ming Mang "Rüzgârlı geçit": Tibet boruları, çanaklar, ağır davul, pentatonik.
    "mingmang": dict(sure=7.4, bpm=92, kok=50, dizi="tibet", giris=1.6, ortam=["ruzgar", "gong"],
        dron=("duduk", 0.22), cagri=[(0.4, 3, 1.4, "can", 0.6), (0.9, 5, 1.4, "can", 0.55)],
        ritim={"j": ("x.......x...x...", 0.85), "m": ("..x...x...x...xx", 0.45), "b": ("x...x...x...x...", 0.35)},
        ostinato=[("can", [5, _, 7, _, 8, _, 7, _, 9, _, 8, _, 7, _, 6, _], 0.3, 0), ("kalin_bas", [0, _, _, _, 0, _, _, _, 3, _, _, _, 4, _, _, _], 0.6, -1)],
        ezgi=("zurna", [(5, 4), (6, 2), (5, 2), (4, 4), (3, 4)], 0.45, 0, 1), akor=[0, 3, 5], son=[("zurna", 0.45, 0), ("can", 0.5, 1)]),
    # Pretwa "Lotus havuzu": sitar + tabla, dor (Kafi rengi).
    "pretwa": dict(sure=7.6, bpm=120, kok=62, dizi="dor", giris=1.5,
        dron=("yayli_yavas", 0.25), cagri=[(0.15, 7, 1.0, "sitar", 0.65), (0.5, 6, 0.4, "sitar", 0.6), (0.75, 4, 0.8, "sitar", 0.6)],
        ritim={"g": ("x.....x.x.......", 0.9), "n": ("..x.x...x.x.xx.x", 0.6), "h": ("x...x...x...x...", 0.2)},
        ostinato=[("sitar", [0, _, 4, _, 0, _, 3, _, 2, _, 4, _, 7, _, 4, _], 0.4, 0), ("kalin_bas", [0, _, _, _, 0, _, _, _, -3, _, _, _, -2, _, _, _], 0.5, -1)],
        ezgi=("sitar", [(7, 2), (9, 2), (8, 1), (7, 1), (6, 2), (7, 4), (4, 4)], 0.65, 0, 1), son=[("sitar", 0.6, 0), ("yayli", 0.45, 0)]),
    # Yoté "Yedek ordu ve çifte bedel": cembe, kora, balafon, 12/8.
    "yote": dict(sure=7.6, bpm=124, kok=53, dizi="minpent", adim=12, giris=1.3,
        dron=None, cagri=[(0.1, 4, 1.0, "kora", 0.6), (0.35, 3, 1.0, "kora", 0.6), (0.6, 2, 1.0, "kora", 0.6)],
        ritim={"d": ("x..x.....x..", 0.9), "m": ("..x.x..x.x.x", 0.6), "e": ("x.xx.xx.xx.x", 0.35), "T": ("x.....x.....", 0.5)},
        ostinato=[("kora", [0, 2, 4, 5, 4, 2, 0, 2, 3, 4, 3, 2], 0.45, 0), ("marimba", [0, _, _, 2, _, _, 3, _, _, 4, _, _], 0.4, 0)],
        ezgi=("marimba", [(5, 3), (6, 3), (5, 2), (4, 1), (3, 3), (2, 6), (4, 6)], 0.6, 1, 1), akor=[0, 2, 3], son=[("kora", 0.6, 0), ("bakir", 0.4, 0)]),
    # İzkapan: soyut tuzak oyunu, tik tak, gergin synth ardışık, kurdi.
    "izkapan": dict(sure=7.4, bpm=126, kok=55, dizi="kurdi", giris=1.4,
        dron=("yayli_yavas", 0.3), cagri=[(0.15, 0, 0.2, "synth", 0.6), (0.6, 1, 0.2, "synth", 0.6)],
        ritim={"w": ("x.x.x.x.x.x.x.x.", 0.5), "k": ("x.....x...x.....", 0.85), "c": ("....x.......x...", 0.55)},
        ostinato=[("synth", [0, 0, 3, 0, 1, 0, 3, 0, 0, 0, 4, 0, 1, 0, 3, 1], 0.35, 0), ("kalin_bas", [0, _, _, _, 0, _, _, _, 1, _, _, _, 0, _, -1, _], 0.6, -1)],
        ezgi=("yayli", [(4, 4), (5, 2), (4, 2), (3, 4), (1, 4)], 0.5, 1, 1)),
    # Surakarta: Cava, gamelan çanları ve gong, pelog, kendang.
    "surakarta": dict(sure=7.6, bpm=120, kok=60, dizi="pelog", giris=1.4, ortam=["gong"],
        dron=None, cagri=[(0.2, 4, 1.5, "gamelan", 0.6), (0.6, 3, 1.5, "gamelan", 0.55)],
        ritim={"d": ("x...x.x.x...x.x.", 0.85), "e": ("..x...x...x.xx.x", 0.5), "m": ("......x.......x.", 0.5)},
        ostinato=[("gamelan", [0, 1, 2, 1, 0, 1, 2, 4, 3, 2, 1, 2, 3, 4, 3, 1], 0.35, 1), ("kalin_bas", [0, _, _, _, 0, _, _, _, 3, _, _, _, 2, _, _, _], 0.5, -1)],
        ezgi=("gamelan", [(5, 2), (6, 2), (5, 2), (4, 2), (3, 4), (2, 4)], 0.55, 0, 1), akor=[0, 2, 3], son=[("gamelan", 0.7, 0), ("bakir", 0.35, 0)]),
    # Tintema (Çintemani): mehter rengi, davul, zil, zurna, hicaz; özgün ezgi.
    "tintema": dict(sure=7.4, bpm=104, kok=60, dizi="hicaz", giris=1.4,
        dron=("zurna", 0.15), cagri=[(0.2, 4, 1.0, "zurna", 0.55)],
        ritim={"D": ("x.......x...x...", 0.95), "e": ("....x.......x.x.", 0.6), "o": ("x...x...x...x...", 0.35)},
        ostinato=[("kalin_bas", [0, _, _, _, 0, _, _, _, 1, _, _, _, 0, _, _, _], 0.55, -1), ("saz", [0, _, 2, _, 4, _, 2, _, 1, _, 2, _, 0, _, _, _], 0.35, 0)],
        ezgi=("zurna", [(4, 2), (5, 2), (4, 1), (3, 1), (2, 2), (1, 4), (0, 4)], 0.5, 0, 1), son=[("zurna", 0.45, 0), ("bakir", 0.45, 0)]),
    # Hex "Bal peteğinde iki yol": lokriyen gerilim, ardışık synth, koşan sekizlikler, her taşta bir vuruş.
    "hex": dict(sure=7.4, bpm=150, kok=59, dizi="lokr", giris=1.3,
        dron=("yayli_yavas", 0.28), cagri=[(0.1, 0, 0.25, "synth", 0.6), (0.35, 4, 0.25, "synth", 0.6), (0.6, 1, 0.5, "synth", 0.65)],
        ritim={"k": ("x...x.x...x.x...", 0.9), "c": ("....x.......x..x", 0.55), "h": ("x.x.x.x.x.x.x.x.", 0.3), "t": ("..........x.x.xx", 0.45)},
        ostinato=[("synth", [0, 4, 7, 4, 1, 4, 7, 9, 0, 4, 7, 4, 2, 4, 8, 7], 0.35, 0), ("kalin_bas", [0, _, 0, _, _, _, 1, _, 0, _, 0, _, _, _, -1, _], 0.6, -1)],
        ezgi=("synth", [(4, 1), (5, 1), (7, 2), (9, 2), (8, 1), (7, 1), (5, 2), (4, 2), (1, 4), (7, 4)], 0.5, 1, 1), akor=[0, 3, 6], son=[("synth", 0.55, 1), ("bakir", 0.45, 0)]),
    # Bezik "Maça Kızı ile Karo Valesi": mum ışığında salon düellosu; 3/4 hızlı vals, klavsen öncü, yaylılar meydan okur, nihavent.
    "bezik": dict(sure=7.6, bpm=164, kok=62, dizi="nihavent", adim=12, giris=1.45,
        dron=("yayli_yavas", 0.26), cagri=[(0.1, 0, 0.3, "klavsen", 0.55), (0.28, 2, 0.3, "klavsen", 0.55), (0.46, 4, 0.3, "klavsen", 0.6), (0.64, 6, 0.3, "klavsen", 0.6), (0.82, 7, 0.9, "klavsen", 0.7)],
        ritim={"j": ("x...........", 0.6), "c": ("....x...x...", 0.4), "h": ("x.x.x.x.x.x.", 0.2), "b": ("........x.x.", 0.3)},
        ostinato=[("klavsen", [0, 4, 7, 4, 2, 4, 0, 5, 7, 5, 3, 5], 0.36, 0), ("kalin_bas", [0, _, _, _, 4, _, -3, _, _, _, 0, _], 0.6, -1), ("pizz", [_, _, 2, _, 4, _, _, _, 3, _, 5, _], 0.4, 0)],
        ezgi=("yayli", [(7, 4), (9, 2), (8, 2), (7, 2), (6, 2), (7, 4), (4, 2), (5, 2), (4, 2), (2, 2), (4, 6), (6, 6), (7, 12)], 0.62, 0, 1), akor=[0, 2, 4, 7],
        son=[("klavsen", 0.6, 1), ("yayli", 0.5, 0), ("bakir", 0.4, 0)]),
    # Alquerque "Avluda üçlü atlayış": Endülüs avlusu, çift hicaz, ud öncü, 12'lik el çırpma (3+3+2+2+2), darbuka; ezgi Endülüs inişiyle düşer.
    "alquerque": dict(sure=7.4, bpm=128, kok=60, dizi="cift_hicaz", adim=12, giris=1.3,
        dron=("yayli_yavas", 0.3), cagri=[(0.1, 7, 0.4, "ud", 0.65), (0.3, 6, 0.4, "ud", 0.6), (0.5, 5, 0.4, "ud", 0.6), (0.7, 4, 0.9, "ud", 0.7)],
        ritim={"c": ("x..x..x.x.x.", 0.6), "d": ("x.....x..x..", 0.85), "e": ("..x.x...x..x", 0.45), "h": ("x.xx.xx.xx.x", 0.22)},
        ostinato=[("ud", [0, 1, 4, 1, 0, 1, 4, 5, 4, 1, 0, -1], 0.38, 0), ("kalin_bas", [0, _, _, 0, _, _, -2, _, -3, _, -2, _], 0.6, -1)],
        ezgi=("ud", [(7, 2), (8, 1), (7, 1), (6, 2), (5, 2), (4, 3), (5, 3), (4, 2), (3, 2), (2, 2), (1, 6)], 0.72, 0, 1), akor=[0, 2, 4],
        son=[("ud", 0.6, 0), ("bakir", 0.4, 0)]),
    # Fanorona "Baobab gölgesinde beşli geri çekiliş": hızlı kora arpejleri, salegy esintili itiş, minör pentatonik, yükselen çağrı.
    "fanorona": dict(sure=7.4, bpm=138, kok=62, dizi="minpent", giris=1.2, ortam=["ruzgar"],
        dron=("yayli_yavas", 0.22), cagri=[(0.08, 0, 0.25, "kora", 0.6), (0.22, 2, 0.25, "kora", 0.6), (0.36, 3, 0.25, "kora", 0.6), (0.5, 4, 0.25, "kora", 0.62), (0.64, 6, 0.9, "kora", 0.7)],
        ritim={"k": ("x..x...x..x.x...", 0.9), "c": ("....x.......x..x", 0.55), "h": ("xxx.xxx.xxx.xxx.", 0.24), "T": ("..x...x...x.x.x.", 0.45)},
        ostinato=[("kora", [0, 3, 5, 7, 5, 3, 4, 2, 0, 3, 5, 8, 7, 5, 4, 3], 0.42, 0), ("kalin_bas", [0, _, _, 0, _, _, 2, _, -1, _, _, -1, _, _, -2, _], 0.6, -1)],
        ezgi=("kora", [(7, 1), (8, 1), (9, 2), (8, 1), (7, 1), (5, 2), (6, 2), (7, 4), (4, 2), (5, 2), (2, 6)], 0.68, 1, 1), akor=[0, 2, 4],
        son=[("kora", 0.6, 0), ("bakir", 0.45, 0)]),
    # Ay Halkası "Ay doğarken": durgun gece denizi, ağır yaylı ezgi, 12/8 tom yürüyüşü, pizzikato ay pırıltısı, nihavent.
    "ayhalkasi": dict(sure=7.2, bpm=100, kok=56, dizi="nihavent", adim=12, giris=1.5, ortam=["dalga"],
        dron=("yayli_yavas", 0.3), cagri=[(0.2, 7, 1.2, "can", 0.45), (0.55, 4, 1.2, "can", 0.4), (0.9, 6, 1.0, "can", 0.42)],
        ritim={"T": ("x.....x..x..", 0.9), "k": ("x........x..", 0.6), "e": ("...x.x...x.x", 0.4), "h": ("x.xx.xx.xx.x", 0.22)},
        ostinato=[("pizz", [0, 4, 7, 4, 9, 7, 6, 4, 2, 4, 6, 4], 0.38, 1), ("kalin_bas", [0, _, _, 0, _, _, -2, _, _, -3, _, -1], 0.6, -1)],
        ezgi=("yayli_yavas", [(4, 3), (5, 3), (6, 2), (7, 4), (6, 2), (8, 4), (7, 2), (4, 4)], 0.75, 1, 1), akor=[0, 2, 4],
        son=[("yayli", 0.5, 0), ("can", 0.45, 1)]),
    # Buz İzi "Buz çatlarken": kutup gecesi, kar ortamı, çan kristalleri, hızlanan kick-snare, eol.
    "buzizi": dict(sure=7.2, bpm=134, kok=63, dizi="eol", giris=1.3, hizlan=0.3, ortam=["kar"],
        dron=("yayli_yavas", 0.28), cagri=[(0.15, 7, 1.2, "can", 0.5), (0.4, 4, 1.2, "can", 0.45), (0.65, 9, 1.4, "can", 0.52)],
        ritim={"k": ("x..x..x.x..x..x.", 0.85), "s": ("....x.......x..x", 0.55), "h": ("x.xxx.xxx.xxx.xx", 0.25)},
        ostinato=[("can", [7, _, 9, 7, 11, _, 9, 7, 6, _, 7, 6, 4, _, 6, _], 0.3, 0),
                  ("kalin_bas", [0, _, 0, _, -2, _, -2, _, -3, _, -3, _, -4, _, -2, _], 0.6, -1)],
        ezgi=("can", [(4, 2), (6, 2), (7, 4), (9, 2), (7, 2), (11, 4), (9, 4)], 0.55, 1, 1), akor=[0, 2, 4],
        son=[("yayli", 0.5, 0), ("can", 0.5, 1)]),
    # Fener Ağı "Fenerler yanarken": gece denizi dalgaları, bakır boru çağrıları, pizzikato fener pırıltısı, tom yürüyüşü, dor.
    "feneragi": dict(sure=7.2, bpm=122, kok=52, dizi="dor", giris=1.4, hizlan=0.25, ortam=["dalga"],
        dron=("yayli_yavas", 0.3), cagri=[(0.2, 0, 0.5, "bakir", 0.7), (0.5, 4, 0.5, "bakir", 0.72), (0.85, 7, 1.0, "bakir", 0.8)],
        ritim={"T": ("x.....x...x.....", 0.9), "k": ("x...x...x...x...", 0.7), "s": ("....x.......x.x.", 0.5), "h": ("..x...x...x...x.", 0.25)},
        ostinato=[("pizz", [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 4, 10, 9, 7, 4], 0.35, 1),
                  ("kalin_bas", [0, _, 0, _, _, _, 3, _, 5, _, 5, _, _, _, 3, _], 0.6, -1)],
        ezgi=("bakir", [(4, 2), (5, 2), (7, 4), (9, 2), (7, 2), (5, 2), (4, 2), (7, 4)], 0.6, 1, 1), akor=[0, 2, 4],
        son=[("yayli", 0.5, 0), ("bakir", 0.55, 1)]),
    # İkiz İz "Yeşim avluda ikiz iz": iki sesli kanon gibi ikiz klavsen, frig; seken kick ve yüksek tom, yükselen çağrı.
    "ikiziz": dict(sure=7.2, bpm=132, kok=64, dizi="frig", giris=1.5,
        dron=("yayli_yavas", 0.28), cagri=[(0.25, 0, 0.5, "klavsen", 0.6), (0.45, 1, 0.5, "klavsen", 0.6), (0.65, 4, 0.9, "klavsen", 0.7), (1.0, 7, 0.9, "klavsen", 0.75)],
        ritim={"k": ("x..x..x...x..x..", 0.85), "c": ("....x.......x..x", 0.55), "m": ("..x...x.x...x...", 0.45), "h": ("xx.xxx.xxx.xxx.x", 0.3)},
        ostinato=[("kalin_bas", [0, _, 0, _, 1, _, 0, _, -2, _, -2, _, -1, _, 1, _], 0.6, -1),
                  ("klavsen", [7, 4, 8, 4, 7, 4, 6, 4, 5, 1, 6, 1, 5, 1, 4, 1], 0.32, 0)],
        ezgi=("klavsen", [(4, 1), (5, 1), (7, 2), (8, 1), (7, 1), (5, 2), (4, 1), (1, 1), (0, 2), (1, 2), (4, 2)], 0.7, 1, 1),
        akor=[0, 3, 5], son=[("klavsen", 0.55, 1), ("yayli", 0.45, 0)], gecis="m"),
    # Gelgit "Gece denizinde fenerler": eol, ağır ve dalgalı; taiko ve davul kabarması, yaylıların yükselen dalga ezgisi, korno çağrısı, deniz sesi.
    "gelgit": dict(sure=7.2, bpm=108, kok=54, dizi="eol", giris=1.7, ortam=["dalga"],
        dron=("yayli_yavas", 0.32), cagri=[(0.3, 0, 0.6, "korno", 0.55), (0.75, 4, 0.6, "korno", 0.6), (1.2, 7, 1.0, "yayli", 0.7)],
        ritim={"j": ("x.......x..x....", 0.8), "k": ("x...x...x...x.x.", 0.7), "s": ("....x.......x...", 0.5), "o": ("..x...x...x...xx", 0.28)},
        ostinato=[("kalin_bas", [0, _, 0, 0, _, 0, -2, _, -3, _, -3, -3, _, -3, -2, _], 0.6, -1),
                  ("yayli", [0, 4, 7, 4, 0, 4, 7, 4, -1, 3, 5, 3, -2, 2, 4, 2], 0.26, 0)],
        ezgi=("yayli", [(4, 2), (5, 1), (4, 1), (2, 2), (0, 2), (4, 2), (6, 2), (7, 4)], 0.7, 1, 1),
        akor=[0, 2, 4], son=[("korno", 0.55, 0), ("yayli", 0.5, 0)], gecis="T"),
    # Yıldız Dokusu "Gökte yıldız dokuması": tibet pentatoniği, ışıltılı sitar ve glokenşpil; tabla ve tom ile hızlanan nabız, göğe tırmanan ezgi.
    "yildizdokusu": dict(sure=7.2, bpm=112, kok=59, dizi="tibet", giris=1.6,
        dron=("yayli_yavas", 0.3), cagri=[(0.2, 0, 0.7, "sitar", 0.6), (0.55, 2, 0.7, "glok", 0.45), (0.9, 4, 0.7, "sitar", 0.65), (1.25, 7, 1.0, "glok", 0.5)],
        ritim={"g": ("x.....x...x.....", 0.7), "n": ("..x.x...x.x.x.xx", 0.45), "k": ("x.......x.......", 0.75), "t": ("......x.......x.", 0.5), "h": ("x.xxx.xxx.xxx.xx", 0.22)},
        ostinato=[("kalin_bas", [0, _, _, 0, _, _, 2, _, -1, _, _, -1, _, _, 1, _], 0.55, -1),
                  ("sitar", [5, 7, 9, 7, 5, 7, 9, 10, 4, 6, 8, 6, 4, 6, 8, 9], 0.28, 0)],
        ezgi=("sitar", [(5, 2), (6, 1), (7, 1), (9, 2), (8, 1), (7, 1), (6, 2), (7, 2), (9, 2), (10, 4)], 0.7, 1, 1),
        akor=[0, 2, 4], son=[("sitar", 0.5, 1), ("glok", 0.35, 1), ("yayli", 0.45, 0)], gecis="t"),
    # Bizans Satrancı "Porfir gece": Hipodrom gongu, korno çağrısı, hicaz duduk ezgisi; ağır ve meydan okuyan.
    "bizanssatranci": dict(sure=7.4, bpm=96, kok=58, dizi="hicaz", giris=1.5, ortam=["gong"],
        dron=("yayli_yavas", 0.35), cagri=[(0.25, 0, 0.6, "korno", 0.7), (0.7, 4, 0.6, "korno", 0.7), (1.05, 7, 1.0, "duduk", 0.6)],
        ritim={"j": ("x.....x...x.x...", 0.95), "T": ("....x.......x..x", 0.6), "b": ("..x...x...x...x.", 0.3), "s": ("............x.x.", 0.4)},
        ostinato=[("kalin_bas", [0, _, _, 0, _, _, 1, _, 0, _, _, 0, _, _, -3, _], 0.6, -1),
                  ("yayli", [0, 1, 0, "-", 4, 5, 4, "-", 0, 1, 0, "-", 4, 1, 0, "-"], 0.28, 0)],
        ezgi=("duduk", [(0, 2), (1, 1), (4, 1), (5, 2), (7, 4), (8, 2), (7, 2), (5, 4), (4, 2), (1, 2)], 0.7, 1, 1),
        akor=[0, 2, 4], son=[("korno", 0.55, 0), ("duduk", 0.45, 1)]),
    # Toguz Korgool "Bozkır gecesi": at koşusu ritmi (dum ve tom), çıngırak, tar tremolosu öncü, korno çağrısı, kurdi; rüzgâr.
    "toguzkorgool": dict(sure=7.2, bpm=140, kok=53, dizi="kurdi", giris=1.3, ortam=["ruzgar"],
        dron=("yayli_yavas", 0.28), cagri=[(0.2, 0, 0.4, "tar", 0.6), (0.38, 2, 0.4, "tar", 0.6), (0.56, 4, 0.8, "korno", 0.6)],
        ritim={"d": ("x..x..x.x..x..x.", 0.9), "T": ("x.......x..x....", 0.65), "e": ("..x..x....x..x.x", 0.4), "b": ("x.x.x.x.x.x.x.x.", 0.22)},
        ostinato=[("kalin_bas", [0, _, _, 0, _, _, 4, _, 3, _, _, 3, _, _, 1, _], 0.6, -1),
                  ("tar", [0, 1, 2, _, 0, 1, 3, _, 2, 1, 0, _, 2, 3, 4, _], 0.32, 0)],
        ezgi=("tar", [(4, 1), (5, 1), (7, 2), (6, 1), (5, 1), (4, 2), (2, 1), (3, 1), (4, 4), (1, 2), (0, 4)], 0.65, 0, 1),
        akor=[0, 2, 4], son=[("tar", 0.6, 0), ("korno", 0.45, 0)]),
    # Tilki ve Kazlar "Karlı orman avı": av kornosu çağrısı (beşli sıçrayış) öncü, kaz kanadı gibi kesik pizz ostinato,
    # tilki koşusu ritmi (kick + tom + kesik trampet), dor; kar çıngırakları ve rüzgâr.
    "tilkikaz": dict(sure=7.2, bpm=132, kok=55, dizi="dor", giris=1.4, ortam=["ruzgar", "kar"],
        dron=("yayli_yavas", 0.3), cagri=[(0.15, 0, 0.35, "korno", 0.6), (0.45, 4, 0.35, "korno", 0.6), (0.75, 7, 0.9, "korno", 0.65)],
        ritim={"k": ("x...x..x..x.x...", 0.85), "t": ("..x....x.x....x.", 0.5), "s": ("....x.......x.xo", 0.55), "h": ("x.xxx.xxx.xxx.xx", 0.2)},
        ostinato=[("sin_bas", [0, _, 0, 4, _, 0, 3, _, 0, _, 0, 4, _, 5, 4, _], 0.6, -1),
                  ("pizz", [7, 4, 7, 5, 7, 4, 3, 4, 7, 4, 7, 8, 7, 5, 4, 2], 0.3, 0)],
        ezgi=("korno", [(0, 1), (4, 1), (7, 2), (8, 1), (7, 1), (5, 2), (4, 1), (5, 1), (7, 3), (9, 1), (7, 4), (4, 2), (0, 2)], 0.7, 0, 1),
        akor=[0, 2, 4], son=[("korno", 0.6, 0), ("yayli", 0.4, 0)]),
    # Hasami Shogi "Kyoto'da şogi akşamı": in dizisi, koto ostinatosu, taiko ve tahta tokmak, kıskaç gibi kapanan iki yönlü ezgi.
    "hasamishogi": dict(sure=7.6, bpm=116, kok=57, dizi="in", giris=1.5, ortam=["ruzgar"],
        dron=("yayli_yavas", 0.28), cagri=[(0.15, 5, 1.2, "koto", 0.7), (0.42, 4, 1.0, "koto", 0.6), (0.62, 2, 1.0, "koto", 0.6), (0.85, 0, 1.4, "ney", 0.55)],
        ritim={"j": ("x.....x...x.x...", 1.0), "r": ("..x...x...x...xx", 0.55), "T": ("....x.......x..x", 0.6), "h": ("x...x.x.x...x.x.", 0.3)},
        ostinato=[("koto", [0, 2, 4, 5, 4, 2, 0, _, 1, 2, 4, 6, 4, 2, 1, _], 0.42, 1), ("kalin_bas", [0, _, _, 0, _, _, 0, _, -2, _, _, -2, _, _, -1, _], 0.6, -1)],
        ezgi=("koto", [(5, 2), (7, 2), (6, 1), (5, 1), (4, 2), (5, 4), (2, 2), (3, 2), (4, 4), (0, 4)], 0.7, 0, 1), akor=[0, 2, 4], son=[("koto", 0.6, 1), ("bakir", 0.45, 0)]),
    # Dört Mühür: gece, mühürhanede mum ışığı. Frig, glokenşpil çağrısı ve ostinatosu (mühür vuruşları), taiko ve saat tıkırtısı, gergin yaylı.
    "dortmuhur": dict(sure=7.4, bpm=146, kok=61, dizi="frig", giris=1.4, ortam=["ruzgar"],
        dron=("yayli_yavas", 0.32), cagri=[(0.1, 0, 0.8, "glok", 0.65), (0.28, 2, 0.8, "glok", 0.6), (0.46, 4, 0.8, "glok", 0.6), (0.7, 7, 1.2, "korno", 0.5)],
        ritim={"j": ("x.....x...x.x...", 1.0), "w": ("x.x.x.x.x.x.x.x.", 0.3), "T": ("....x.......x.xx", 0.6), "c": ("....x.......x...", 0.45)},
        ostinato=[("glok", [0, 4, 7, 4, 1, 4, 7, 8, 0, 4, 7, 4, 1, 3, 5, 3], 0.36, 1), ("kalin_bas", [0, _, 0, _, _, 0, _, 0, 1, _, 1, _, _, 1, _, -1], 0.62, -1)],
        ezgi=("yayli", [(7, 2), (8, 2), (7, 1), (5, 1), (4, 2), (5, 4), (8, 2), (7, 2), (5, 2), (4, 2), (0, 4)], 0.6, 0, 1), akor=[0, 2, 4], son=[("glok", 0.6, 1), ("bakir", 0.5, 0)]),
    # Kōnane "Mauna Kea'da Kōnane": yanardağ eteğinde gün batımı. Minör pentatonik, balalayka tremolosu öncü,
    # ipu benzeri dum ve tom, uzaktan gök gürültüsü; ezgi yükselip sıçrar (taşların atlayışı gibi).
    "konane": dict(sure=7.2, bpm=126, kok=64, dizi="minpent", giris=1.4, ortam=["gok"],
        dron=("yayli_yavas", 0.3), cagri=[(0.2, 0, 0.5, "balalayka", 0.6), (0.45, 2, 0.5, "balalayka", 0.6), (0.7, 4, 0.9, "balalayka", 0.7)],
        ritim={"d": ("x..x..x...x..x..", 0.9), "m": ("....x.......x.x.", 0.6), "e": ("x.x.x.xxx.x.x.xx", 0.35), "T": ("x...............", 0.7)},
        ostinato=[("kalin_bas", [0, _, _, 0, _, _, 2, _, 3, _, _, 3, _, _, 1, _], 0.6, -1),
                  ("balalayka", [0, _, 2, 3, _, 2, 4, _, 3, _, 2, 0, _, 2, 1, _], 0.3, 0)],
        ezgi=("balalayka", [(5, 2), (7, 2), (6, 1), (5, 1), (7, 2), (8, 4), (6, 2), (5, 2)], 0.7, 0, 1), akor=[0, 2, 4],
        son=[("balalayka", 0.6, 0), ("bakir", 0.45, 0)]),
    # Senet "Nil'de Senet": Nil kıyısında meşaleli gece. Çift hicaz, zurna öncü; maksum ritmiyle dum ve tek, sistrum (çıngırak),
    # suyun dalgası ve tapınak gongu; ezgi çubukların atılışı gibi sıçrar, sonda altın sütun gibi yükselir.
    "senet": dict(sure=7.4, bpm=112, kok=52, dizi="cift_hicaz", giris=1.5, ortam=["dalga", "gong"],
        dron=("zurna", 0.12), cagri=[(0.2, 0, 0.6, "zurna", 0.55), (0.55, 1, 0.4, "zurna", 0.5), (0.85, 4, 0.9, "zurna", 0.65)],
        ritim={"d": ("x.......x.....x.", 0.9), "e": ("..x..x....x..x..", 0.55), "b": ("x.x.x.x.x.x.x.x.", 0.28), "T": ("x...............", 0.6)},
        ostinato=[("kalin_bas", [0, _, _, 0, _, _, 4, _, 0, _, _, 0, _, 3, 4, _], 0.6, -1),
                  ("ud", [0, 1, _, 4, 5, _, 4, 1, 0, 1, _, 4, 5, 7, 5, 4], 0.32, 0)],
        ezgi=("zurna", [(7, 2), (8, 1), (7, 1), (6, 2), (5, 2), (4, 2), (5, 2), (7, 4), (9, 4)], 0.6, 0, 1), akor=[0, 2, 4],
        son=[("zurna", 0.5, 0), ("bakir", 0.5, 0)]),
    # Mū Tōrere "Matariki gecesi": haka ayak vuruşları ve el çırpışları, minör pentatonik, marimba çağrısı; ezgi sekiz kollu yıldız gibi dönerek yükselir.
    "mutorere": dict(sure=7.4, bpm=144, kok=57, dizi="minpent", giris=1.5, ortam=["dalga"],
        dron=("yayli_yavas", 0.28), cagri=[(0.2, 0, 0.5, "marimba", 0.7), (0.45, 2, 0.5, "marimba", 0.7), (0.7, 4, 0.5, "marimba", 0.75), (0.95, 5, 0.9, "marimba", 0.8)],
        ritim={"j": ("x..x..x.x..x..x.", 0.95), "c": ("....x..x....x.xx", 0.6), "T": ("x.....x.......x.", 0.55), "h": ("..x...x...x...x.", 0.3)},
        ostinato=[("kalin_bas", [0, _, 0, _, _, 0, _, 3, 0, _, 0, _, _, 2, _, 1], 0.6, -1),
                  ("marimba", [0, 2, 4, 2, 5, 4, 2, 4, 0, 2, 4, 2, 6, 5, 4, 2], 0.32, 1)],
        ezgi=("marimba", [(5, 1), (4, 1), (5, 2), (7, 2), (6, 1), (5, 1), (4, 2), (2, 2), (4, 4)], 0.7, 1, 1), akor=[0, 2, 4],
        son=[("marimba", 0.55, 1), ("bakir", 0.4, 0)], gecis="T"),
    # Ur "Kraliyet mezarı": kandil ışığında Mezopotamya gecesi. Kürdi, ney çağrısı, lir (kora) ostinatosu, ağır çerçeve davulu ve taiko;
    # dört dört yüzlü zarın yuvarlanışı gibi dörtlü vuruşlar, ezgi zigguratın basamakları gibi adım adım yükselir.
    "ur": dict(sure=7.6, bpm=98, kok=50, dizi="kurdi", giris=1.7, ortam=["ruzgar"],
        dron=("yayli_yavas", 0.32), cagri=[(0.15, 0, 0.7, "ney", 0.7), (0.55, 1, 0.4, "ney", 0.6), (0.8, 3, 1.1, "ney", 0.8)],
        ritim={"D": ("x.....x...x.x...", 0.95), "j": ("x.......x.......", 0.8), "d": ("..x.x..x..x.x..x", 0.55), "e": ("x.x.x.x.x.x.x.x.", 0.28)},
        ostinato=[("kalin_bas", [0, _, 0, _, 1, _, 0, _, 0, _, 0, _, -1, _, 0, _], 0.6, -1),
                  ("kora", [0, 3, 4, 3, 0, 3, 5, 4, 0, 3, 4, 3, 1, 3, 4, 1], 0.34, 1)],
        ezgi=("ney", [(4, 2), (5, 1), (4, 1), (3, 2), (4, 2), (5, 2), (7, 2), (6, 1), (5, 1), (4, 4)], 0.72, 1, 1), akor=[0, 2, 4],
        son=[("bakir", 0.5, 0), ("yayli", 0.45, 0)], gecis="D"),
    # Temas "Kor ile Buz": döküm atölyesinde iki gücün çarpışması. Nihavent, 152 bpm; öncü pizzikato koşan ezgi (kenar kenara değen kıvılcımlar),
    # yükselen pizzikato çağrısı ve bakır vuruş, kırık kick + alkış + sık zil, tom geçişi; ezgi yükselip kıskaç gibi iki kez aynı sese çarpar.
    "temas": dict(sure=7.4, bpm=152, kok=60, dizi="nihavent", giris=1.3,
        dron=("yayli_yavas", 0.26), cagri=[(0.1, 0, 0.2, "pizz", 0.7), (0.22, 2, 0.2, "pizz", 0.7), (0.34, 4, 0.2, "pizz", 0.72), (0.46, 6, 0.2, "pizz", 0.75), (0.62, 7, 0.9, "bakir", 0.6)],
        ritim={"k": ("x..x..x.x.x..x..", 0.9), "c": ("....x.......x...", 0.55), "h": ("xxxx.xxxxx.xxx.x", 0.22), "T": ("x.........x.x...", 0.5)},
        ostinato=[("kalin_bas", [0, _, 0, 0, _, 0, _, 0, -2, _, -2, -2, _, -1, _, -1], 0.6, -1),
                  ("pizz", [0, 4, 2, 4, 0, 4, 2, 4, -1, 3, 1, 3, -1, 3, 1, 6], 0.3, 1)],
        ezgi=("pizz", [(7, 1), (8, 1), (7, 1), (6, 1), (7, 2), (4, 2), (5, 1), (6, 1), (7, 1), (9, 1), (8, 2), (6, 2), (7, 2), (7, 2)], 0.78, 1, 1), akor=[0, 2, 4],
        son=[("bakir", 0.55, 0), ("yayli", 0.5, 0)], gecis="T"),
    # Üçyol: çöl kavşağında iki gezgin; piyonlar düz çizgilerde kayar, iz bırakır, tahta ikiye bölünür. Pelog, korno çağrısı, çarango tremolosu, davul ve gergin yaylı.
    "ucyol": dict(sure=7.4, bpm=136, kok=55, dizi="pelog", giris=1.3, ortam=["ruzgar"],
        dron=("yayli_yavas", 0.3), cagri=[(0.1, 0, 1.0, "korno", 0.55), (0.42, 3, 0.6, "carango", 0.6), (0.68, 5, 1.2, "korno", 0.55)],
        ritim={"j": ("x..x....x..x.x..", 1.0), "T": ("....x.......x..x", 0.6), "c": ("....x.......x...", 0.4), "h": ("x.x.x.x.x.x.x.x.", 0.28)},
        ostinato=[("carango", [0, 2, 3, 2, 4, 3, 2, 3, 0, 2, 3, 5, 4, 3, 2, 1], 0.42, 1), ("kalin_bas", [0, _, _, 0, _, _, 0, _, -1, _, _, -1, _, -2, _, _], 0.6, -1)],
        ezgi=("yayli", [(5, 2), (6, 2), (5, 1), (3, 1), (2, 2), (3, 4), (6, 2), (5, 2), (3, 2), (1, 2), (0, 4)], 0.6, 0, 1), akor=[0, 2, 3], son=[("carango", 0.55, 1), ("bakir", 0.5, 0)]),
    # Zincirleme Makine "Saat Kurgusu": bir Rube Goldberg düzeneği kuruluyor; saat çarkı tıklar, marimba dişlileri döner,
    # zincir gerilir, tempo zincirleme tepki gibi giderek hızlanır. Dor, 148 bpm (başka oyunda yok); glokenşpil çağrısı, korno meydan okuması.
    "zincirleme": dict(sure=7.4, bpm=148, kok=58, dizi="dor", giris=1.4, hizlan=0.3,
        dron=("yayli_yavas", 0.22), cagri=[(0.15, 0, 0.3, "glok", 0.5), (0.4, 2, 0.3, "glok", 0.52), (0.65, 4, 0.3, "glok", 0.55), (0.9, 7, 0.6, "korno", 0.55)],
        ritim={"w": ("x.x.x.x.x.x.x.x.", 0.42), "k": ("x..x..x...x..x..", 0.85), "s": ("....x.......x..x", 0.55), "z": ("............x...", 0.4), "h": ("..x...x...x...x.", 0.25)},
        ostinato=[("marimba", [0, 2, 4, 2, 0, 2, 4, 6, 1, 3, 5, 3, 1, 3, 5, 7], 0.4, 1),
                  ("kalin_bas", [0, _, 0, _, 0, _, 0, 0, 1, _, 1, _, -1, _, -1, -1], 0.6, -1)],
        ezgi=("korno", [(4, 2), (5, 1), (6, 1), (7, 2), (4, 2), (6, 1), (7, 1), (8, 2), (9, 2), (7, 4)], 0.62, 0, 1), akor=[0, 2, 4],
        son=[("bakir", 0.55, 0), ("glok", 0.4, 1)], gecis="m"),
    # Kural Dışı "Ters Yerçekimi": deney odası döner, yerçekimi yön değiştirir. Çift hicaz (başka oyunda yok), 142 bpm (başka oyunda yok);
    # synth arpejleri bir aşağı bir yukarı akar (yerçekimi dönüyor), taiko vuruşları dönüşleri işaretler, bakır meydan okur, gong kanunu kırar.
    "kuraldisi": dict(sure=7.6, bpm=142, kok=57, dizi="cift_hicaz", giris=1.3, hizlan=0.2, ortam=["gong"],
        dron=("yayli_yavas", 0.3), cagri=[(0.1, 0, 0.25, "synth", 0.6), (0.3, 4, 0.25, "synth", 0.62), (0.5, 7, 0.25, "synth", 0.64), (0.78, 11, 0.7, "bakir", 0.6)],
        ritim={"j": ("x.......x...x...", 1.0), "k": ("x..x..x...x..x..", 0.8), "s": ("....x.......x..x", 0.55), "h": ("x.x.x.x.x.x.x.x.", 0.3), "T": ("..............xx", 0.6)},
        ostinato=[("synth", [7, 6, 5, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 5, 6, 7], 0.42, 1),
                  ("kalin_bas", [0, _, 0, _, _, 0, _, 0, -1, _, -1, _, _, -2, _, -3], 0.62, -1)],
        ezgi=("bakir", [(4, 2), (5, 1), (4, 1), (7, 2), (8, 2), (7, 1), (5, 1), (4, 2), (1, 2), (0, 4)], 0.6, 0, 1), akor=[0, 2, 4],
        son=[("bakir", 0.6, 0), ("synth", 0.4, 1)], gecis="T"),
}


def uret(oyun, cikti):
    r = TARIF[oyun]
    y = besteci(r)
    os.makedirs(cikti, exist_ok=True)
    wav = os.path.join(cikti, oyun + ".wav")
    wavfile.write(wav, SR, (y * 32767).astype(np.int16))
    mp3 = os.path.join(cikti, oyun + ".mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k", mp3], check=True)
    os.remove(wav)
    return mp3, len(y) / SR


if __name__ == "__main__":
    cikti = sys.argv[1] if len(sys.argv) > 1 else "cikti/acilis-muzik"
    secim = sys.argv[2:] or list(TARIF)
    for o in secim:
        mp3, s = uret(o, cikti)
        print(f"{o:12s} {s:4.1f} sn  {os.path.getsize(mp3) // 1024} KB")
