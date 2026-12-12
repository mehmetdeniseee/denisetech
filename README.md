# DeniseTech Bilişim Hizmetleri

iPhone / iPad görünümlü tanıtım sitesi: teknik servis, makina & PLC otomasyon, 3D modelleme & baskı,
bilgi işlem & network, kamera / alarm / yangın algılama, 2. el alım satım, özel direksiyon eğitimi.

- Firma bilgileri, ürünler, paketler: `js/data.js`
- Sayfalar: `js/app.js` · Tasarım: `css/style.css` · Logo: `img/`
- İkonlar: [Lucide](https://github.com/lucide-icons/lucide) (ISC lisansı)

## Sayfalar ve Google
Her bölümün kendi adresi var (`/servis/`, `/endustri/`, `/guvenlik/`, `/ikinci-el/`, `/direksiyon/`, `/iletisim/`).
Sayfa başlıkları ve Google açıklamaları `js/data.js` içindeki `window.SEO` bölümünde.
`index.html`, `css/` veya `js/` değiştirdikten sonra sayfaları ve `sitemap.xml`'i yeniden üretin:

```bash
node tools/sayfalari-olustur.js
```

## 2. el cihaz yönetimi
Sitedeki logoya dokunun → `yonetim/` sayfası (şifre: 123456, `js/yonetim.js` içinde SHA-256 özeti olarak).
İlk girişte o cihaza bir kez GitHub anahtarı (fine-grained token, yalnızca bu depo, *Contents: Read and write*) girilir.
Eklenen cihazlar `data/urunler.json`'a, fotoğraflar `img/urunler/` klasörüne kaydedilir; site bu dosyayı okur.
Aynı sayfada **Güvenlik Paketleri** (`data/paketler.json`) ve **Bakım Fiyatları** (`data/bakim.json`) sekmeleri: ad, fiyat, açıklama/maddeler, gizleme ve sıra.
