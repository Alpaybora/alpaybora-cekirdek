'use strict';
const test = require('node:test'), assert = require('node:assert');
const { suz } = require('../suzgec');

test('uygunsuz söz yıldızlanır, harf oyunu da yakalanır', () => {
  assert.strictEqual(suz('sen bir salaksın').metin, 'sen bir ********');
  assert.strictEqual(suz('s4l4k').metin, '*****');
  assert.strictEqual(suz('Fuuuck you').metin, '****** you');
  assert.ok(suz('mal mısın').maskeli);
});
test('masum sözler geçer', () => {
  for (const x of ['Malatya', 'malzeme lazım', 'sikke', 'sıkıldım biraz', 'gotik', 'ocakta görüşürüz', 'iyi oyun', 'mallar ucuz']) assert.strictEqual(suz(x).metin, x, x);
});
test('bağlantı, e-posta, numara ve uygulama adı geçmez', () => {
  for (const x of ['beni ara 0532 123 45 67', 'www.site.com', 'ali@mail.com', 'bak site.com.tr', 'ali at gmail nokta com', 'insta: ali_99', 'https://x.y', 'whatsapp yaz']) assert.strictEqual(suz(x).neden, 'icerik', x);
});
test('zar dizisi ve skor numara sayılmaz', () => {
  assert.ok(suz('6-5 5-4 3-3 2-1').ok); assert.ok(suz('skor 12-10 oldu').ok);
});
test('boş ve görünmez karakter', () => {
  assert.strictEqual(suz('   ').neden, 'bos');
  assert.strictEqual(suz('w​w​w.site.com').neden, 'icerik');
});
