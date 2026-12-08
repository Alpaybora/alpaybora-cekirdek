"""Tavla oyunu ses efektleri üretici (tamamen sentez, telifsiz).
Çıktı: tavla_sesleri/*.wav, *.ogg, *.mp3 (44.1 kHz mono)
"""
import os
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100
OUT = "cekirdek/kit/dosyalar/ses"   # depo kökünden çalıştır: python3 araclar/ses-uret.py
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.002, d=0.1, curve=1.0):
    t = np.arange(n) / SR
    att = np.clip(t / max(a, 1e-5), 0, 1)
    dec = np.exp(-np.maximum(t - a, 0) / max(d, 1e-5)) ** curve
    return att * dec


def bp(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return lfilter(b, a, x)


def lp(x, f, order=2):
    b, a = butter(order, f / (SR / 2), btype="low")
    return lfilter(b, a, x)


def hp(x, f, order=2):
    b, a = butter(order, f / (SR / 2), btype="high")
    return lfilter(b, a, x)


def mix(dst, src, at):
    i = int(at * SR)
    end = min(len(dst), i + len(src))
    dst[i:end] += src[: end - i]
    return dst


def norm(x, peak=0.89):
    x = x - np.mean(x)
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def fade_out(x, d=0.02):
    n = int(d * SR)
    x[-n:] *= np.linspace(1, 0, n)
    return x


# ---------- yapı taşları ----------
def click(f=3000, d=0.012, amp=1.0):
    n = int(SR * 0.04)
    noise = rng.standard_normal(n)
    c = bp(noise, f * 0.6, min(f * 1.6, 20000)) * env(n, 0.0005, d)
    return c * amp


def metal(f, d=0.6, partials=(1, 2.76, 5.40, 8.93), amp=1.0):
    t = t_(d * 4)
    s = np.zeros_like(t)
    for k, p in enumerate(partials):
        s += np.sin(2 * np.pi * f * p * t + rng.random() * 6) * (0.6 ** k) * np.exp(-t / (d / (1 + k * 0.6)))
    return s * amp


def bell(f, d=1.2, amp=1.0):
    return metal(f, d, partials=(1, 2.0, 2.4, 3.0, 4.07, 5.43), amp=amp)


def tink(f=None, amp=1.0):
    f = f or rng.uniform(2800, 4200)
    s = metal(f, 0.18, partials=(1, 1.47, 2.09, 2.56, 3.6), amp=1)
    hit = click(6000, 0.004, 0.8)
    s[: len(hit)] += hit
    return s * amp


def thump(f=90, d=0.08, amp=1.0):
    t = t_(d * 5)
    fr = f * (1 + 1.5 * np.exp(-t / 0.01))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    return np.sin(ph) * np.exp(-t / d) * amp


def square(f, t, duty=0.5):
    return np.where((t * f) % 1 < duty, 1.0, -1.0)


def tone(f, d, kind="pulse", vib=0.0):
    t = t_(d)
    fm = f * (1 + vib * np.sin(2 * np.pi * 6 * t))
    ph = np.cumsum(fm) / SR
    if kind == "pulse":
        s = np.where(ph % 1 < 0.25, 1.0, -1.0) * 0.5 + np.sin(2 * np.pi * ph) * 0.5
        s = lp(s, 5000)
    else:
        s = np.sin(2 * np.pi * ph) + 0.3 * np.sin(4 * np.pi * ph)
    return s * env(len(t), 0.004, d * 0.6)


NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)

# ---------- sesler ----------

def kol_cekme():
    out = np.zeros(int(SR * 1.0))
    # cırcır (ratchet) — hızlanan tıklar
    tt, gap = 0.0, 0.045
    for i in range(9):
        mix(out, click(2500 + i * 60, 0.01, 0.7), tt)
        mix(out, metal(1800, 0.03, amp=0.12), tt)
        tt += gap
        gap *= 0.9
    # yay geri dönüşü + tok vuruş
    mix(out, thump(110, 0.07, 1.0), tt + 0.02)
    mix(out, metal(620, 0.25, amp=0.35), tt + 0.02)
    spring = np.sin(2 * np.pi * 180 * t_(0.4) * (1 + 0.4 * np.sin(2 * np.pi * 14 * t_(0.4)))) * env(int(SR * 0.4), 0.005, 0.12) * 0.25
    mix(out, spring, tt + 0.05)
    return out


def zar_donme(d=2.0):
    """Döngüye uygun zar dönme sesi (başı-sonu yumuşak)."""
    n = int(SR * d)
    out = np.zeros(n)
    # uğultu
    whir = bp(rng.standard_normal(n), 300, 1400) * 0.25
    t = t_(d)
    whir *= 0.8 + 0.2 * np.sin(2 * np.pi * 22 * t)
    out += whir
    # hızlı tıklar (2 zar, hafif farklı hızlar)
    for rate, f in [(26, 2600), (24.3, 2200), (27.7, 3000)]:
        tt = rng.random() / rate
        while tt < d:
            mix(out, click(f + rng.uniform(-200, 200), 0.006, 0.35), tt)
            tt += 1 / rate * rng.uniform(0.95, 1.05)
    out += lp(np.sin(2 * np.pi * 55 * t), 200) * 0.15  # motor
    return out


def zar_durma(pitch=1.0):
    out = np.zeros(int(SR * 0.7))
    mix(out, thump(95 * pitch, 0.06, 1.0), 0)
    mix(out, click(1800 * pitch, 0.02, 0.9), 0)
    mix(out, metal(880 * pitch, 0.12, amp=0.3), 0.002)
    mix(out, click(2400 * pitch, 0.008, 0.4), 0.05)  # küçük sekme
    return out


def buton():
    out = np.zeros(int(SR * 0.25))
    mix(out, click(4000, 0.005, 0.8), 0)
    beep = np.sin(2 * np.pi * 1320 * t_(0.09)) * env(int(SR * 0.09), 0.002, 0.04)
    mix(out, beep * 0.5, 0.01)
    return out


def kapi_sesi():
    out = np.zeros(int(SR * 0.9))
    mix(out, tink(3600, 1.0), 0)
    mix(out, click(2000, 0.01, 0.4), 0.06)  # yarığa sürtünme
    # içeride yuvarlanıp düşme
    tt = 0.14
    for i in range(5):
        mix(out, tink(rng.uniform(2200, 3200), 0.5 * 0.7 ** i), tt)
        tt += 0.07 * 0.8 ** i
    mix(out, thump(160, 0.04, 0.4), tt + 0.03)
    return out


def pul_dokulme(d=2.5):
    out = np.zeros(int(SR * (d + 0.6)))
    n_pul = int(d * 45)
    for i in range(n_pul):
        tt = (i / n_pul) * d + rng.uniform(0, 0.02)
        a = rng.uniform(0.3, 0.9) * (0.6 + 0.4 * np.sin(np.pi * i / n_pul))
        mix(out, tink(None, a), tt)
    # metal hazne tınısı
    out += bp(rng.standard_normal(len(out)), 2000, 7000) * 0.05 * np.concatenate([np.ones(int(SR * d)), np.linspace(1, 0, len(out) - int(SR * d))])
    return out


def melodi(notes, step=0.09, kind="pulse", hold=None, vib=0.0):
    total = step * len(notes) + (hold or step) + 0.5
    out = np.zeros(int(SR * total))
    for i, n in enumerate(notes):
        if n is None:
            continue
        d = hold if (hold and i == len(notes) - 1) else step * 1.6
        mix(out, tone(NOTE(n), d, kind, vib if i == len(notes) - 1 else 0), i * step)
    return out


def kazanma_kucuk():
    out = melodi([72, 76, 79, 84, 79, 84], step=0.075, hold=0.45, vib=0.01)
    mix(out, bell(NOTE(96), 0.5, 0.15), 0.38)
    return out


def kazanma_orta():
    m = melodi([67, 72, 76, 79, 76, 79, 84, 88, 91], step=0.07, hold=0.7, vib=0.012)
    out = np.zeros(len(m) + int(SR * 0.6))
    out[: len(m)] += m
    for k in range(6):
        mix(out, tink(None, 0.35), 0.35 + k * 0.08)
    return out


def mars_sesi():
    d = 4.5
    out = np.zeros(int(SR * d))
    # yükselen fanfar
    fan = melodi([60, 64, 67, 72, 64, 67, 72, 76, 67, 72, 76, 79, 84], step=0.08, hold=1.0, vib=0.015)
    mix(out, fan, 0)
    # alarm zili (elektrikli zil: hızlı çekiç vuruşları)
    tt = 0.2
    while tt < 3.4:
        mix(out, bell(NOTE(100), 0.25, 0.18), tt)
        tt += 1 / 22
    # siren tonu
    t = t_(3.2)
    sir = np.sin(2 * np.pi * np.cumsum(900 + 250 * np.sin(2 * np.pi * 3 * t)) / SR) * 0.12
    sir *= np.minimum(1, t / 0.2) * np.minimum(1, (3.2 - t) / 0.4)
    # parıltı
    for i in range(110):
        mix(out, tink(None, rng.uniform(0.2, 0.55)), 1.0 + i * 0.025 + rng.uniform(0, 0.02))
    return out


def yakin_kayip():
    out = melodi([76, 75, 74, 73], step=0.14, kind="sine", hold=0.6, vib=0.03)
    return out


def kaybetme():
    out = np.zeros(int(SR * 0.8))
    t = t_(0.6)
    f = 300 * np.exp(-t * 1.6)
    s = square(1, np.cumsum(f) / SR, 0.5)
    s = lp(s, 1800) * env(len(t), 0.005, 0.35) * 0.5
    mix(out, s, 0)
    return out


def zil():
    out = np.zeros(int(SR * 1.6))
    mix(out, bell(NOTE(93), 0.9, 1.0), 0)
    mix(out, bell(NOTE(100), 0.7, 0.6), 0.12)
    return out


def skor_sayaci(n=20):
    """Puan sayarken çıkan hızlı tik sesleri."""
    step = 0.045
    out = np.zeros(int(SR * (n * step + 0.4)))
    for i in range(n):
        f = 1600 + i * 25
        b = np.sin(2 * np.pi * f * t_(0.03)) * env(int(SR * 0.03), 0.001, 0.012)
        mix(out, b * 0.6, i * step)
    mix(out, bell(NOTE(96), 0.4, 0.3), n * step)
    return out


def tahta(f=None, amp=1.0):
    """Tahta/pul tıkırtısı: kısa, kuru, rezonanslı."""
    f = f or rng.uniform(900, 1500)
    n = int(SR * 0.12)
    nz = bp(rng.standard_normal(n), f * 0.7, f * 2.5) * env(n, 0.0004, 0.008)
    t = t_(0.12)
    body = (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*2.3*t)) * np.exp(-t/0.018) * 0.5
    low = np.sin(2*np.pi*f*0.25*t) * np.exp(-t/0.03) * 0.4
    return (nz + body + low) * amp


def zar_sallama(d=0.9):
    out = np.zeros(int(SR * (d + 0.2)))
    tt = 0.0
    while tt < d:
        g = 0.6 + 0.4 * np.sin(np.pi * tt / d)
        mix(out, tahta(rng.uniform(1400, 2600), rng.uniform(0.3, 0.8) * g), tt)
        tt += rng.uniform(0.018, 0.05)
    return out


def zar_atma():
    out = np.zeros(int(SR * 1.0))
    tt, a = 0.0, 1.0
    for i in range(7):
        for z in range(2):
            mix(out, tahta(rng.uniform(1300, 2200), a * rng.uniform(0.7, 1.0)), tt + z * rng.uniform(0.01, 0.04))
        tt += 0.13 * 0.78 ** i
        a *= 0.68
    return out


def pul_koyma():
    out = np.zeros(int(SR * 0.3))
    mix(out, tahta(1100, 1.0), 0)
    mix(out, thump(140, 0.03, 0.5), 0)
    return out


def pul_kayma():
    out = np.zeros(int(SR * 0.45))
    n = int(SR * 0.25)
    sl = bp(rng.standard_normal(n), 1500, 5000) * np.hanning(n) * 0.35
    mix(out, sl, 0)
    mix(out, tahta(1050, 0.9), 0.24)
    return out


def pul_toplama(d=1.6):
    out = np.zeros(int(SR * (d + 0.3)))
    for i in range(15):
        tt = i * d / 15 + rng.uniform(0, 0.02)
        mix(out, tahta(rng.uniform(1000, 1400), rng.uniform(0.6, 1.0)), tt)
    return out


SESLER = {
    "01_zar_sallama": zar_sallama,
    "02_zar_atma": zar_atma,
    "03_zar_donme_dongu": zar_donme,
    "04_zar_durma_1": lambda: zar_durma(1.0),
    "05_zar_durma_2": lambda: zar_durma(1.12),
    "06_cift_zar": lambda: zar_durma(1.26),
    "07_dugme": buton,
    "08_pul_koyma": pul_koyma,
    "09_pul_kayma": pul_kayma,
    "10_pul_toplama": pul_toplama,
    "11_pul_kirma": kazanma_kucuk,
    "12_kapi_alma": kapi_sesi,
    "13_oyun_kazanma": kazanma_orta,
    "14_mars": mars_sesi,
    "15_kil_payi": yakin_kayip,
    "16_kirilma": kaybetme,
    "17_sira_degisimi": zil,
    "18_skor_sayaci": skor_sayaci,
}

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for ad, fn in SESLER.items():
        x = fn()
        x = hp(x, 30)
        x = norm(x, 0.85 if "dongu" in ad else 0.89)
        if "dongu" in ad:
            # döngü: kenarları çapraz geçişle birleştir
            n = int(0.05 * SR)
            x[:n] = x[:n] * np.linspace(0, 1, n) + x[-n:] * np.linspace(1, 0, n)
            x = x[:-n]
        else:
            # sondaki sessizliği kırp
            idx = np.where(np.abs(x) > 0.002)[0]
            x = x[: idx[-1] + int(0.03 * SR)]
            x = fade_out(x, 0.02)
        ad = ad.split("_", 1)[1]   # numara öneki dosya adına girmez
        wav = os.path.join("/tmp", ad + ".wav")
        wavfile.write(wav, SR, (x * 32767).astype(np.int16))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "libmp3lame", "-q:a", "3",
                        os.path.join(OUT, ad + ".mp3")], check=True)
        print(f"{ad}: {len(x)/SR:.2f} sn")
