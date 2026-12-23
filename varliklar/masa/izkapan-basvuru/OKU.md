# İzkapan 3B sahnesi (başvuru)

Kaynak: `Alpaybora/izkapan`, 23 Aralık 2026. Oyunlara kurulmaz; başka bir masa oyununa 3B sahne yapılırken örnek alınır.

- `board3d.js`: ekranı kaplayan 3B sahne (dağ zirvesinde taş masa, tahta, taşlar, piyon, kapanlar). Arayüz: `mount, build, update, resize, setCalm, snapshot, destroy, supported, holeScreen`.
- `pisir.js`: ahşap, taş ve kumaş dokularını cihazda üretir (görsel dosyası gerekmez).
- `three.module.min.js` için `kit/vendor/` gerekir. Yalnız `k` ve `h` tahta biçimlerini tanır; yeni oyunda `cloneGeo` uyarlanır.
- Çizici düşünce `opts.onFail` çağrılır; oyun `Kit.dus3B` ile yeniden kurar.
