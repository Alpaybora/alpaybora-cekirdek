# Yılbaşı takımı (ChatGPT, 19 Aralık 2026) ve Ayna pulları: ham görselleri ailenin biçimine çevirir.
# python3 -I yilbasi-hazirla.py <ham klasör (02_Yilbasi_Ayna_2026_12_19)> <çıktı klasörü (…/game/img)>
import sys, os
import numpy as np, cv2
SRC, OUT = sys.argv[1], sys.argv[2]
def oku(ad): return cv2.imread(os.path.join(SRC, ad), cv2.IMREAD_COLOR)
def yaz(yol, im, q=86):
    os.makedirs(os.path.dirname(yol), exist_ok=True); cv2.imwrite(yol, im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(os.path.relpath(yol, OUT), im.shape[1], 'x', im.shape[0], os.path.getsize(yol))
def zemin_farki(im):   # köşelerden alınan gri zemine uzaklık
    h, w = im.shape[:2]; k = np.concatenate([im[:30, :30].reshape(-1, 3), im[:30, -30:].reshape(-1, 3), im[-30:, :30].reshape(-1, 3), im[-30:, -30:].reshape(-1, 3)]).astype(np.float32)
    return np.abs(im.astype(np.float32) - np.median(k, 0)).max(2)
def daire(im):   # pulun dairesi: gölge altta kaldığı için yalnız üst yarının kenar noktalarına daire oturtulur
    m = (zemin_farki(im) > 22).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    c = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea).reshape(-1, 2).astype(np.float64)
    (x0, y0), r0 = cv2.minEnclosingCircle(c.astype(np.float32)); p = c[c[:, 1] < y0 - r0 * .15]
    A = np.c_[2 * p[:, 0], 2 * p[:, 1], np.ones(len(p))]; b = (p ** 2).sum(1); cx, cy, k = np.linalg.lstsq(A, b, rcond=None)[0]
    return cx, cy, float(np.sqrt(k + cx * cx + cy * cy))
def pul(im, yol, D=225, S=256):   # ailenin ölçüsü: 256 karede 225 çaplı pul, üstten 5 piksel, altında gölge payı
    cx, cy, r = daire(im); r -= 2.5; k = D / (2 * r); M = np.float32([[k, 0, S / 2 - cx * k], [0, k, 5 + D / 2 - cy * k]])
    rgb = cv2.warpAffine(im, M, (S * 4, S * 4), flags=cv2.INTER_AREA) if False else None
    B = 4; Mb = M.copy(); Mb[:, :] *= B; buy = cv2.warpAffine(im, Mb, (S * B, S * B), flags=cv2.INTER_CUBIC)
    a = np.zeros((S * B, S * B), np.uint8); cv2.circle(a, (int(S * B / 2), int((5 + D / 2) * B)), int(D * B / 2), 255, -1, cv2.LINE_AA)
    rgb = cv2.resize(buy, (S, S), interpolation=cv2.INTER_AREA); a = cv2.resize(a, (S, S), interpolation=cv2.INTER_AREA)
    g = np.zeros((S, S), np.float32); cv2.circle(g, (S // 2, int(5 + D / 2 + 9)), int(D / 2 - 2), 1, -1, cv2.LINE_AA); g = cv2.GaussianBlur(g, (0, 0), 5) * .5   # yumuşak gölge
    af = a.astype(np.float32) / 255; alfa = af + (1 - af) * g; renk = rgb.astype(np.float32) * (af / np.maximum(alfa, 1e-4))[..., None]
    yaz(yol, np.dstack([renk.clip(0, 255).astype(np.uint8), (alfa * 255).clip(0, 255).astype(np.uint8)]), 90)
def zar(im, yol, S=160):
    gri = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); z = float(np.median(np.concatenate([gri[:30, :30].ravel(), gri[-30:, -30:].ravel()])))
    m = (gri > z + 45).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    c = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea); d = np.zeros_like(m); cv2.drawContours(d, [c], -1, 255, -1)   # noktalar dolu sayılır
    d = cv2.erode(d, np.ones((5, 5), np.uint8)); d = cv2.GaussianBlur(d, (0, 0), 1.2); x, y, w, h = cv2.boundingRect((d > 127).astype(np.uint8)); n = max(w, h); x -= (n - w) // 2; y -= (n - h) // 2
    kes = np.dstack([im, d])[y:y + n, x:x + n]; yaz(yol, cv2.resize(kes, (S, S), interpolation=cv2.INTER_AREA), 90)
t = oku('yilbasi_tahta_ust.png'); yaz(OUT + '/tahta/yilbasi.webp', cv2.resize(t, (1200, 889), interpolation=cv2.INTER_AREA), 88); yaz(OUT + '/tahta/yilbasi_k.webp', cv2.resize(t, (240, 178), interpolation=cv2.INTER_AREA), 80)
pul(oku('yilbasi_pul_acik.png'), OUT + '/pul/yilbasi_light.webp'); pul(oku('yilbasi_pul_koyu.png'), OUT + '/pul/yilbasi_dark.webp')
for i in range(1, 7): zar(oku('yilbasi_zar_%d.png' % i), OUT + '/zar/yilbasi_%d.webp' % i)
a = oku('ayna_pullari.png'); pul(a[:, :1024], OUT + '/pul/ayna_light.webp'); pul(a[:, 1024:], OUT + '/pul/ayna_dark.webp')
