'use strict';
// Kalıcı kayıt: tek JSON dosyası, yazma önce geçici dosyaya, sonra yer değiştirme (yarım yazılmış dosya kalmaz).
// Küçük ve orta ölçek için yeter (on binlerce oyuncu). Büyürse bir veritabanına taşınır; arayüz (al, kaydet) aynı kalır.
const fs = require('fs'), path = require('path');

const BOS = () => ({ oyuncular: {}, kodlar: {}, haklar: {}, katman: {}, aboneSahibi: {}, islemler: {}, bekleyen: {}, sikayetler: [], yaptirim: {} });

class Depo {
  constructor(dizin) {
    this.dosya = dizin ? path.join(dizin, 'kayit.json') : '';
    this.v = BOS();
    if (this.dosya) {
      fs.mkdirSync(dizin, { recursive: true });
      if (fs.existsSync(this.dosya)) this.v = Object.assign(BOS(), JSON.parse(fs.readFileSync(this.dosya, 'utf8')));
    }
    this.zaman = null;
  }
  kaydet(hemen) {
    if (!this.dosya) return;
    clearTimeout(this.zaman);
    const yaz = () => { const g = this.dosya + '.yeni'; fs.writeFileSync(g, JSON.stringify(this.v)); fs.renameSync(g, this.dosya); };
    if (hemen) yaz(); else this.zaman = setTimeout(yaz, 300);
  }
}
module.exports = { Depo };
