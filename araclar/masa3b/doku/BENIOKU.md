# Dokular

Üreteç (`uret.py`) her malzemenin desenini kodla, dikişsiz (döşenebilir) gürültüden üretir.
Bu klasöre malzeme adıyla bir görsel konursa (`<malzeme>.webp` ya da `<malzeme>.png`, kare, dikişsiz, yazısız ve logosuz) üreteç kod desenini bırakıp o görseli kullanır: renkli görsel olduğu gibi alınır, `renk` paleti uygulanmaz.
Malzeme adları `malzeme.json` → `malzemeler` içindedir (ör. `ceviz.webp`, `mermer_krem.webp`). Görsel değişince tahtalar yeniden üretilir:
`python3 araclar/masa3b/uret.py <tanım.json> --stil hepsi --cikti varliklar/secim/glb/tahta`.
