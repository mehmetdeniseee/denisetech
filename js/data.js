// Site içeriği — firma bilgilerini ve ürünleri buradan düzenleyin.
window.SITE = {
  name: "DeniseTech",
  phone: "+905444781799",
  phoneText: "0544 478 17 99",
  whatsapp: "905444781799",
  email: "mehmetdeniseee@gmail.com",
  formEmail: "mehmetdeniseee@gmail.com", // formlar bu adrese e-posta olarak gelir (FormSubmit)
  web3formsKey: "bd888afd-db2f-4c2c-8fae-bc44bb2eaf72", // Web3Forms erişim anahtarı girilirse formlar onunla gönderilir
  address: "Gebze / Kocaeli",
  url: "https://mehmetdeniseee.github.io/denisetech/", // sitenin yayın adresi (alan adı alınırsa değiştirin)
  repo: "mehmetdeniseee/denisetech", // 2. el ürünleri yönetim sayfası bu GitHub reposuna kaydeder
  branch: "main",
  hours: [["Normal çalışma (her gün)", "08:00 – 20:00"], ["Acil servis", "7/24"]],
};

// Google'da görünecek sayfa başlıkları ve açıklamaları (her sayfanın kendi adresi var: /servis/, /direksiyon/ ...)
window.SEO = {
  home: { title: "DeniseTech Bilişim Hizmetleri | Gebze Kocaeli Yerinde 7/24 Teknik Servis",
    desc: "Gebze ve Kocaeli'de yerinde 7/24 teknik servis, adreste müdahale. Bilgisayar ve laptop tamir, parça değişimi, yazılım çözümleri, makina tamir ve tasarım, PLC otomasyon, 3D baskı, kamera, alarm, yangın algılama, network ve özel direksiyon eğitimi. 0544 478 17 99" },
  servis: { title: "Bilgisayar, Laptop ve Teknik Servis Gebze Kocaeli | Yerinde 7/24 – DeniseTech",
    desc: "Gebze ve Kocaeli'de bilgisayar tamir ve bakım, laptop servisi, parça değişimi, yazılım çözümleri, cihaz arıza ve onarımı, bilgi işlem ve network kurulumu. Adreste müdahale, acil servis 7/24. Hemen servis talebi oluşturun." },
  endustri: { title: "Makina Tamir, Makina Tasarım ve PLC Otomasyon Gebze Kocaeli – DeniseTech",
    desc: "Gebze ve Kocaeli'de makina tamir ve servis, makina tasarım, PLC otomasyon yazılımı ve arıza tespiti, 3D modelleme ve 3D baskı. Üretim hattınız durmasın: 7/24 adreste müdahale." },
  guvenlik: { title: "Kamera, Alarm ve Yangın Algılama Sistemleri Gebze Kocaeli – DeniseTech",
    desc: "Gebze ve Kocaeli'de güvenlik kamerası, akıllı alarm ve yangın algılama sistemleri kurulumu, bakımı ve servisi. Ev ve işyeri için ücretsiz keşif randevusu." },
  "ikinci-el": { title: "2. El Cihaz Alım Satım Gebze Kocaeli – DeniseTech",
    desc: "Gebze ve Kocaeli'de test edilmiş, garantili 2. el cihaz satışı. Cihazınızı bize satın: hızlı değerleme ve yerinde alım." },
  direksiyon: { title: "Özel Direksiyon Eğitimi Gebze Kocaeli | Birebir Ders – DeniseTech",
    desc: "Gebze ve Kocaeli'de özel direksiyon eğitimi: trafiğe alışma, park ve manevra, sınav öncesi pratik, otomatik vites ve uzun yol. Birebir eğitmen, esnek saatler." },
  iletisim: { title: "İletişim | DeniseTech Bilişim Hizmetleri Gebze Kocaeli",
    desc: "DeniseTech Bilişim Hizmetleri iletişim: 0544 478 17 99, WhatsApp. Gebze / Kocaeli. Normal çalışma 08:00 – 20:00, acil servis 7/24." },
  daha: { title: "Daha Fazla – DeniseTech", noindex: true },
};

window.SERVICE_CATEGORIES = [
  { id: "beyaz", icon: "washing-machine", title: "Beyaz Eşya", desc: "Çamaşır, bulaşık makinesi, fırın", color: "#007aff" },
  { id: "buzdolabi", icon: "refrigerator", title: "Buzdolabı", desc: "Gaz dolumu, kompresör, termostat", color: "#5ac8fa" },
  { id: "tv", icon: "tv", title: "TV & Elektronik", desc: "Panel, anakart, güç kartı", color: "#af52de" },
  { id: "pc", icon: "monitor-cog", title: "Bilgisayar Tamir & Bakım", desc: "Arıza tespiti, format, toz temizliği, bakım", color: "#34c759" },
  { id: "laptop", icon: "laptop", title: "Laptop Servisi", desc: "Ekran, klavye, menteşe, anakart, şarj", color: "#0a84ff" },
  { id: "parca", icon: "hard-drive", title: "Parça Değişimi", desc: "SSD, RAM, ekran, batarya, fan", color: "#a2845e" },
  { id: "yazilim", icon: "code-xml", title: "Yazılım Çözümleri", desc: "Kurulum, lisans, özel yazılım, veri kurtarma", color: "#bf5af2" },
  { id: "telefon", icon: "smartphone", title: "Telefon & Tablet", desc: "Ekran, batarya, şarj soketi", color: "#ff9500" },
  { id: "klima", icon: "air-vent", title: "Klima & Kombi", desc: "Bakım, gaz, montaj", color: "#ff3b30" },
  { id: "network", icon: "network", title: "Bilgi İşlem & Network", desc: "Ağ kurulumu, sunucu, kablolama", color: "#5856d6" },
  { id: "makina", icon: "cog", title: "Makina Tamiri", desc: "Endüstriyel makina arıza & bakım", color: "#8e8e93" },
];

// Makina & otomasyon hizmetleri
window.INDUSTRIAL = [
  { id: "tasarim", icon: "drafting-compass", title: "Makina Tasarım", color: "#007aff",
    desc: "İhtiyaca özel makina ve aparat tasarımı.",
    items: ["2D / 3D CAD modelleme", "İmalat ve montaj resimleri", "Mevcut makinada revizyon", "Prototip ve imalat takibi"] },
  { id: "3dmodel", icon: "rotate-3d", title: "3D Modelleme", color: "#5856d6",
    desc: "Fikirden üretime hazır 3D model.",
    items: ["Parça ve ürün modelleme", "Tersine mühendislik (ölçüden model)", "STL / STEP / teknik resim çıktısı", "Render ve sunum görselleri"] },
  { id: "3dbaski", icon: "printer", title: "3D Baskı", color: "#30b0c7",
    desc: "Prototip ve fonksiyonel parça baskısı.",
    items: ["PLA, PETG, ABS, TPU malzeme", "Kırık / bulunamayan yedek parça", "Prototip ve küçük seri üretim", "Aparat, fikstür ve kalıp"] },
  { id: "tamir", icon: "cog", title: "Makina Tamir & Servis", color: "#ff9500",
    desc: "Üretim hattınız durmasın; yerinde hızlı müdahale.",
    items: ["Mekanik, hidrolik, pnömatik arıza", "Redüktör, rulman, kayış değişimi", "Periyodik bakım planı", "Yedek parça temini"] },
  { id: "plc", icon: "circuit-board", title: "PLC Otomasyon Yazılım", color: "#34c759",
    desc: "PLC, HMI ve SCADA programlama ve devreye alma.",
    items: ["Siemens, Delta, Mitsubishi, Omron", "HMI / operatör panel tasarımı", "Program yedekleme ve revizyon", "Yeni hat devreye alma"] },
  { id: "ariza", icon: "gauge", title: "Arıza Tespit", color: "#ff3b30",
    desc: "Elektrik ve otomasyon arızalarında hızlı teşhis.",
    items: ["Elektrik pano ve kumanda", "Sürücü / inverter / servo", "Sensör ve enkoder arızaları", "Raporlama ve çözüm önerisi"] },
];

// 2. el ürünler artık data/urunler.json dosyasında (logoya dokun → yönetim sayfası).
// Aşağıdaki liste yalnızca o dosya okunamazsa yedek olarak kullanılır.
window.PRODUCTS = [
  { id: 1, cat: "telefon", icon: "smartphone", title: "iPhone 13 128 GB", cond: "Çok İyi", price: 21500, warranty: "6 ay garanti", color: "#ff9500" },
  { id: 2, cat: "pc", icon: "laptop", title: "Lenovo ThinkPad T14 i5 16GB", cond: "İyi", price: 14900, warranty: "6 ay garanti", color: "#34c759" },
  { id: 3, cat: "beyaz", icon: "washing-machine", title: "Bosch 9 kg Çamaşır Makinesi", cond: "Çok İyi", price: 9800, warranty: "1 yıl garanti", color: "#007aff" },
  { id: 4, cat: "tv", icon: "tv", title: "Samsung 55\" 4K Smart TV", cond: "İyi", price: 12500, warranty: "6 ay garanti", color: "#af52de" },
  { id: 5, cat: "beyaz", icon: "refrigerator", title: "Arçelik No-Frost Buzdolabı", cond: "İyi", price: 11200, warranty: "1 yıl garanti", color: "#5ac8fa" },
  { id: 6, cat: "guvenlik", icon: "cctv", title: "Hikvision 4'lü Kamera Seti", cond: "Yeni Gibi", price: 6400, warranty: "1 yıl garanti", color: "#ff3b30" },
  { id: 7, cat: "telefon", icon: "smartphone", title: "Samsung Galaxy S22", cond: "İyi", price: 13900, warranty: "6 ay garanti", color: "#ff9500" },
  { id: 8, cat: "pc", icon: "monitor", title: "Dell 27\" QHD Monitör", cond: "Çok İyi", price: 5200, warranty: "6 ay garanti", color: "#34c759" },
];

// Güvenlik paketleri artık data/paketler.json dosyasında (logoya dokun → yönetim → Paketler).
// Aşağıdaki liste yalnızca o dosya okunamazsa yedek olarak kullanılır.
window.SECURITY_PACKAGES = [
  { id: "ev", title: "Ev Başlangıç", price: "₺8.900'den", featured: false,
    items: ["4 adet 2MP Full HD kamera", "4 kanal kayıt cihazı + 1 TB", "Telefondan canlı izleme", "Ücretsiz montaj & kablolama"] },
  { id: "isyeri", title: "İşyeri Pro", price: "₺17.500'den", featured: true,
    items: ["8 adet 4MP gece görüşlü kamera", "8 kanal NVR + 2 TB", "Hareket algılama bildirimi", "2 yıl bakım garantisi"] },
  { id: "alarm", title: "Akıllı Alarm", price: "₺6.750'den", featured: false,
    items: ["Kablosuz alarm paneli + siren", "3 hareket, 2 kapı sensörü", "Mobil uygulama ile kurma", "İsteğe bağlı izleme merkezi"] },
  { id: "yangin", title: "Yangın Algılama", price: "Keşfe göre", featured: false,
    items: ["Adresli / konvansiyonel yangın paneli", "Duman, ısı ve gaz dedektörleri", "Yangın ihbar butonu ve flaşörlü siren", "Periyodik test, bakım ve raporlama"] },
];

// Servis sayfasındaki bakım fiyatları artık data/bakim.json'da (logoya dokun → yönetim → Bakım Fiyatları).
// Aşağıdaki liste yalnızca o dosya okunamazsa yedek olarak kullanılır.
window.MAINTENANCE = [
  { id: "b1", ico: "air-vent", color: "#ff3b30", title: "Klima bakımı", sub: "Filtre, gaz kontrolü, dezenfeksiyon", price: "₺900" },
  { id: "b2", ico: "washing-machine", color: "#007aff", title: "Çamaşır makinesi", sub: "Kireç, filtre, kayış kontrolü", price: "₺750" },
  { id: "b3", ico: "laptop", color: "#34c759", title: "Bilgisayar / laptop bakımı", sub: "Toz temizliği, termal macun, fan kontrolü", price: "₺600" },
  { id: "b4", ico: "cctv", color: "#ff3b30", title: "Kamera sistemi bakımı", sub: "Lens, kayıt, disk kontrolü", price: "₺1.200" },
  { id: "b5", ico: "network", color: "#5856d6", title: "Network & sunucu bakımı", sub: "Switch, modem, kablolama, yedekleme", price: "₺1.500" },
  { id: "b6", ico: "flame", color: "#ff6a00", title: "Yangın sistemi bakımı", sub: "Dedektör testi, panel kontrolü, rapor", price: "Keşfe göre" },
];

window.REVIEWS = [
  { name: "Ayşe K.", text: "Çamaşır makinemi aynı gün tamir ettiler, çok ilgililer.", stars: 5 },
  { name: "Mehmet T.", text: "İşyerime 8 kamera kuruldu, telefondan sorunsuz izliyorum.", stars: 5 },
  { name: "Kaya Plastik", text: "Gece yarısı duran hattımıza 1 saatte geldiler, PLC arızasını çözdüler.", stars: 5 },
  { name: "Elif D.", text: "Eski laptopumu iyi fiyata aldılar, işlem 15 dakika sürdü.", stars: 5 },
];

// Özel direksiyon eğitimi
window.DRIVING = [
  { id: "alisma", icon: "traffic-cone", title: "Trafiğe Alışma", color: "#ff9500",
    desc: "Ehliyeti olup trafiğe çıkmaya çekinenler için.",
    items: ["Trafik korkusunu yenme", "Şehir içi yoğun trafik", "Kavşak ve şerit değiştirme", "Adım adım özgüven"] },
  { id: "park", icon: "circle-parking", title: "Park & Manevra", color: "#007aff",
    desc: "En çok zorlanılan konulara özel pratik.",
    items: ["Paralel ve dik park", "Rampada kalkış", "Dar sokakta geri manevra", "Otopark giriş-çıkış"] },
  { id: "sinav", icon: "id-card", title: "Sınav Öncesi Pratik", color: "#34c759",
    desc: "Direksiyon sınavı öncesi ek pratik dersleri.",
    items: ["Sınav güzergâhına benzer parkur", "Sınav kriterlerine göre çalışma", "Hata analizi ve tekrar", "Sınav günü ipuçları"] },
  { id: "otomatik", icon: "car-front", title: "Otomatik Vites & Uzun Yol", color: "#af52de",
    desc: "Otomatik araca geçiş ve şehirlerarası sürüş.",
    items: ["Otomatik araçla eğitim", "Manuelden otomatiğe geçiş", "Otoyol ve uzun yol", "Gece sürüşü"] },
];
