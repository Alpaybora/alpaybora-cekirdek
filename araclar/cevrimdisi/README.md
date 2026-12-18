# Çevrimdışı oyun paketi

Bu dizinde Linux, Python 3.11+, Node.js ve npm ile çalıştırın. İlk argüman İzkapan ve oyunlar.txt içindeki 13 oyunun web klasörlerini barındıran yerel dizindir. İzkapan için izkapan/game/iz3b, diğerleri için oyun klasöründe index.html, game ve kit gerekir.

```sh
npm ci
python3 build.py /yol/oyunlar
python3 test.py
```

Test için Python Playwright ve /usr/bin/chromium gereklidir. Test, HTML belgesini ağ kapalıyken belleğe yükler ve hamleleri sınar. Çıktılar Alpaybora.html ve Alpaybora-14.zip bu dizine yazılır. Pakete oyun kodları ve modeller gömülür. Özel kaynaklar içeren çıktıları açık depoya eklemeyin.
