(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;
  const tl = (n) => "₺" + n.toLocaleString("tr-TR");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wa = (text) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

  const ROUTES = [
    { id: "home", title: "Ana Sayfa", tab: "Ana Sayfa", icon: "house", color: "#007aff" },
    { id: "servis", title: "Teknik Servis", tab: "Servis", icon: "wrench", color: "#ff9500" },
    { id: "endustri", title: "Makina & Otomasyon", tab: "Endüstri", icon: "factory", color: "#636366" },
    { id: "ikinci-el", title: "2. El Alım Satım", tab: "2. El", icon: "recycle", color: "#34c759", more: true },
    { id: "guvenlik", title: "Güvenlik & Yangın", tab: "Güvenlik", icon: "cctv", color: "#ff3b30" },
    { id: "direksiyon", title: "Özel Direksiyon Eğitimi", tab: "Direksiyon Eğitimi", icon: "steering-wheel", color: "#ff2d55", more: true },
    { id: "iletisim", title: "İletişim", tab: "İletişim", icon: "message-circle", color: "#5856d6", more: true },
    { id: "daha", title: "Daha Fazla", tab: "Daha Fazla", icon: "ellipsis", color: "#8e8e93", hidden: true },
  ];

  // ---------- Adresler: her sayfanın kendi URL'si (SEO) ----------
  // Yayında /servis/, /direksiyon/ gibi gerçek adresler; tek dosya önizlemede (file://) #servis.
  const PATH_NAV = location.protocol !== "file:";
  const baseEl = document.querySelector("base");
  const ROOT = new URL(baseEl ? baseEl.getAttribute("href") : "./", location.href).href;
  if (PATH_NAV) { const b = document.querySelector("base") || document.head.appendChild(document.createElement("base")); b.href = ROOT; }
  const isRoute = (id) => ROUTES.some((r) => r.id === id);
  const link = (id) => (PATH_NAV ? (id === "home" ? "./" : id + "/") : "#" + id);
  function currentId() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (isRoute(h)) return h;
    if (!PATH_NAV) return "home";
    const rel = location.href.split(/[?#]/)[0].startsWith(ROOT) ? location.href.split(/[?#]/)[0].slice(ROOT.length) : "";
    const seg = decodeURIComponent(rel.replace(/index\.html$/, "").replace(/\/+$/, ""));
    return isRoute(seg) ? seg : "home";
  }
  function nav(id) {
    if (!PATH_NAV) { location.hash = id; return; }
    const url = new URL(link(id), ROOT).href;
    if (url !== location.href) history.pushState(null, "", url);
    render();
  }

  const state = { shopMode: "buy", shopCat: "all", shopQuery: "" };

  // ---------- Görünüm & tema tercihleri ----------
  const PREF_KEY = "dt-prefs";
  const VIEWPORT_DEFAULT = "width=device-width, initial-scale=1, viewport-fit=cover";
  const loadPrefs = () => { try { return JSON.parse(localStorage.getItem(PREF_KEY) || "{}"); } catch (e) { return {}; } };
  let prefs = loadPrefs();
  function applyPrefs() {
    const r = document.documentElement;
    if (prefs.theme === "light" || prefs.theme === "dark") r.dataset.theme = prefs.theme; else delete r.dataset.theme;
    if (prefs.view === "mobile" || prefs.view === "desktop") r.dataset.view = prefs.view; else delete r.dataset.view;
    const vp = document.querySelector('meta[name="viewport"]');
    const narrow = Math.min(screen.width, screen.height) < 1000;
    vp.setAttribute("content", prefs.view === "desktop" && narrow ? "width=1180" : VIEWPORT_DEFAULT);
  }
  function setPref(k, v) {
    prefs[k] = v;
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {}
    applyPrefs();
  }
  const viewIcon = () => ({ mobile: "smartphone", desktop: "monitor" }[prefs.view] || "monitor-smartphone");
  const themeIcon = () => ({ light: "sun", dark: "moon" }[prefs.theme] || "sun-moon");
  const seg = (k, opts) => `<div class="segment">${opts.map(([v, ic, t]) =>
    `<button type="button" data-action="pref" data-k="${k}" data-v="${v}" class="${(prefs[k] || "auto") === v ? "on" : ""}">${icon(ic)} ${t}</button>`).join("")}</div>`;
  const prefsPanel = () => `
    <div class="list">
      <div class="pref-row"><span>${icon("monitor-smartphone")} Görünüm</span>${seg("view", [["auto", "monitor-smartphone", "Otomatik"], ["mobile", "smartphone", "Mobil"], ["desktop", "monitor", "Masaüstü"]])}</div>
      <div class="pref-row"><span>${icon("sun-moon")} Tema</span>${seg("theme", [["auto", "sun-moon", "Otomatik"], ["light", "sun", "Açık"], ["dark", "moon", "Koyu"]])}</div>
    </div>
    <p class="pref-note">Otomatik: cihazınızın ekranına ve açık/koyu mod ayarına göre seçilir. Tercihiniz bu cihazda hatırlanır.</p>`;
  const openPrefs = () => sheet.open("Görünüm ve Tema", prefsPanel());

  // ---------- Ortak parçalar ----------
  const field = (label, input) => `<div class="field"><label>${label}</label>${input}</div>`;
  const select = (name, opts) => `<select name="${name}" required><option value="" disabled selected>Seçin</option>${opts.map((o) => `<option>${o}</option>`).join("")}</select>`;
  const row = ({ ico, color, title, sub, val, href, action, chev = true }) => {
    const tag = href ? "a" : action ? "button" : "div";
    const attrs = href ? `href="${href}"` : action ? `type="button" data-action="${action}"` : "";
    return `<${tag} class="row ${ico ? "has-ico" : ""}" ${attrs}>
      ${ico ? `<span class="ico" style="background:${color}">${icon(ico)}</span>` : ""}
      <span class="grow">${title}${sub ? `<small>${sub}</small>` : ""}</span>
      ${val ? `<span class="val">${val}</span>` : ""}
      ${chev && (href || action) ? `<span class="chev">${icon("chevron-right")}</span>` : ""}
    </${tag}>`;
  };
  const header = (title, sub) => `<h1 class="large-title">${title}</h1>${sub ? `<p class="subtitle">${sub}</p>` : ""}`;

  // ---------- Sayfalar ----------
  const pages = {
    home: () => `
      <div class="home-head">
        <img class="home-logo" src="img/logo.svg" alt="DeniseTech logo" width="64" height="64">
        <div><h1 class="large-title"><span class="w3d">Denise</span><span class="accent">Tech</span></h1><p class="home-tag">Bilişim Hizmetleri</p></div>
        <div class="head-actions">
          <button class="round-btn" data-action="prefs" aria-label="Görünüm: mobil / masaüstü">${icon(viewIcon())}</button>
          <button class="round-btn" data-action="prefs" aria-label="Tema: açık / koyu">${icon(themeIcon())}</button>
        </div>
      </div>
      <p class="subtitle">Bilgisayar & laptop servis, parça değişimi, yazılım çözümleri, makina, otomasyon, 3D modelleme & baskı, bilgi işlem, güvenlik, yangın sistemleri ve özel direksiyon eğitimi. Yerinde 7/24 servis, adreste müdahale.</p>
      <div class="quick">
        <button data-go="servis"><span class="ico" style="background:#ff9500">${icon("wrench")}</span><b class="ql">Arıza Bildir</b></button>
        <button data-go="endustri"><span class="ico" style="background:#636366">${icon("cog")}</span><b class="ql">Makina & PLC</b></button>
        <button data-go="endustri" data-anchor="3D Baskı"><span class="ico" style="background:#30b0c7">${icon("printer")}</span><b class="ql">3D Baskı</b></button>
        <button data-action="survey" data-pkg="Kamera"><span class="ico" style="background:#ff3b30">${icon("cctv")}</span><b class="ql">Kamera</b></button>
        <button data-action="survey" data-pkg="Yangın Algılama"><span class="ico" style="background:#ff6a00">${icon("flame")}</span><b class="ql">Yangın</b></button>
        <button data-go="direksiyon"><span class="ico" style="background:#ff2d55">${icon("steering-wheel")}</span><b class="ql">Direksiyon Eğitimi</b></button>
        <button data-go="ikinci-el"><span class="ico" style="background:#34c759">${icon("recycle")}</span><b class="ql">2. El</b></button>
        <button data-action="whatsapp"><span class="ico" style="background:#25d366">${icon("message-circle")}</span><b class="ql">WhatsApp</b></button>
      </div>
      <section class="hero mt">
        <div class="hero-art">${icon("wrench")}</div>
        <span class="pill">${icon("timer")} Yerinde 7/24 Servis</span>
        <h2>Arızanızı bildirin,<br>7/24 yerinde servis.</h2>
        <p>Bilgisayar, laptop, makina, PLC otomasyon, 3D baskı, bilgi işlem, güvenlik ve yangın sistemlerinde gece gündüz adreste müdahale. Ücretsiz arıza tespiti.</p>
        <div class="hero-actions">
          <a class="btn white" href="${link("servis")}">${icon("wrench")} Servis Talebi</a>
          <a class="btn glass" href="tel:${SITE.phone}">${icon("phone")} Hemen Ara</a>
        </div>
      </section>


      <div class="stats">
        <div class="card stat"><b>26+</b><span>Yıllık tecrübe</span></div>
        <div class="card stat"><b>1.500+</b><span>Onarılan cihaz</span></div>
        <div class="card stat"><b>7/24</b><span>Adreste müdahale</span></div>
      </div>

      <h2 class="section-title">Hizmetlerimiz</h2>
      <div class="grid">
        <a class="card tile" href="${link("servis")}"><span class="ico" style="background:#ff9500">${icon("wrench")}</span><strong>Teknik Servis</strong><span class="d">Cihaz onarım, bakım ve parça değişimi</span></a>
        <a class="card tile" href="${link("endustri")}"><span class="ico" style="background:#007aff">${icon("drafting-compass")}</span><strong>Makina Tasarım</strong><span class="d">2D/3D CAD, imalat resmi, revizyon</span></a>
        <a class="card tile" href="${link("endustri")}"><span class="ico" style="background:#636366">${icon("cog")}</span><strong>Makina Tamir & Servis</strong><span class="d">Mekanik, hidrolik, pnömatik arıza</span></a>
        <a class="card tile" href="${link("endustri")}"><span class="ico" style="background:#34c759">${icon("circuit-board")}</span><strong>PLC Otomasyon</strong><span class="d">Yazılım, HMI ve arıza tespit</span></a>
        <a class="card tile" href="${link("servis")}"><span class="ico" style="background:#34c759">${icon("monitor-cog")}</span><strong>Bilgisayar Tamir & Bakım</strong><span class="d">Arıza tespiti, format, temizlik</span></a>
        <a class="card tile" href="${link("servis")}"><span class="ico" style="background:#0a84ff">${icon("laptop")}</span><strong>Laptop Servisi</strong><span class="d">Ekran, klavye, menteşe, anakart</span></a>
        <a class="card tile" href="${link("servis")}"><span class="ico" style="background:#a2845e">${icon("hard-drive")}</span><strong>Parça Değişimi</strong><span class="d">SSD, RAM, ekran, batarya, fan</span></a>
        <a class="card tile" href="${link("servis")}"><span class="ico" style="background:#bf5af2">${icon("code-xml")}</span><strong>Yazılım Çözümleri</strong><span class="d">Kurulum, lisans, özel yazılım</span></a>
        <a class="card tile" href="${link("servis")}"><span class="ico" style="background:#5856d6">${icon("network")}</span><strong>Bilgi İşlem & Network</strong><span class="d">Ağ kurulumu, sunucu, servis</span></a>
        <a class="card tile" href="${link("guvenlik")}"><span class="ico" style="background:#ff3b30">${icon("cctv")}</span><strong>Kamera Sistemleri</strong><span class="d">Ev ve işyeri güvenlik kamerası</span></a>
        <a class="card tile" href="${link("guvenlik")}"><span class="ico" style="background:#af52de">${icon("siren")}</span><strong>Alarm Sistemleri</strong><span class="d">Kablosuz akıllı alarm kurulumu</span></a>
        <a class="card tile" href="${link("guvenlik")}"><span class="ico" style="background:#ff6a00">${icon("flame")}</span><strong>Yangın Algılama</strong><span class="d">Panel, dedektör, test ve bakım</span></a>
        <a class="card tile" href="${link("ikinci-el")}"><span class="ico" style="background:#30b0c7">${icon("recycle")}</span><strong>2. El Alım Satım</strong><span class="d">Garantili, test edilmiş cihazlar</span></a>
        <a class="card tile" href="${link("servis")}"><span class="ico" style="background:#30b0c7">${icon("printer")}</span><strong>3D Modelleme & Baskı</strong><span class="d">Tasarım, prototip, yedek parça</span></a>
        <a class="card tile" href="${link("direksiyon")}"><span class="ico" style="background:#ff2d55">${icon("steering-wheel")}</span><strong>Özel Direksiyon Eğitimi</strong><span class="d">Birebir eğitmen, esnek saatler</span></a>
        <a class="card tile" href="${link("servis")}"><span class="ico" style="background:#a2845e">${icon("settings")}</span><strong>Periyodik Bakım</strong><span class="d">Planlı bakım sözleşmeleri</span></a>
      </div>


      <h2 class="section-title">Vitrindekiler <a href="${link("ikinci-el")}">Tümü</a></h2>
      <div class="grid products">${visibleProducts().slice(0, 4).map(productCard).join("")}</div>

      <h2 class="section-title">Neden biz?</h2>
      <div class="list">
        ${row({ ico: "badge-check", color: "#34c759", title: "Garantili işçilik", sub: "Tüm onarımlarda 6 ay – 2 yıl garanti" })}
        ${row({ ico: "truck", color: "#007aff", title: "Ücretsiz alım & teslim", sub: "Şehir içi kapıdan kapıya" })}
        ${row({ ico: "timer", color: "#ff9500", title: "Yerinde 7/24 servis", sub: "Adreste müdahale; gece, hafta sonu, bayram fark etmez" })}
        ${row({ ico: "lock", color: "#5856d6", title: "Orijinal parça", sub: "Faturalı ve şeffaf fiyat" })}
      </div>

      <h2 class="section-title">Müşteri yorumları</h2>
      <div class="reviews">${REVIEWS.map((r) => `
        <div class="card review"><div class="stars">${icon("star").repeat(r.stars)}</div><p>“${r.text}”</p><small>${r.name}</small></div>`).join("")}
      </div>`,

    servis: () => `
      ${header("Teknik Servis", "Yerinde 7/24 servis, adreste müdahale. Hangi cihazınız arızalı? Kategori seçin veya formu doldurun.")}
      <div class="grid">${SERVICE_CATEGORIES.map((c) => `
        <button class="card tile" data-action="pick-cat" data-cat="${c.title}">
          <span class="ico" style="background:${c.color}">${icon(c.icon)}</span><strong>${c.title}</strong><span class="d">${c.desc}</span>
        </button>`).join("")}
      </div>

      <h2 class="section-title">Nasıl çalışıyoruz?</h2>
      <div class="steps">
        <div class="card step"><div class="n">1</div><strong>Talep oluşturun</strong><span>Form, telefon veya WhatsApp</span></div>
        <div class="card step"><div class="n">2</div><strong>Ücretsiz tespit</strong><span>Teknisyen arızayı inceler</span></div>
        <div class="card step"><div class="n">3</div><strong>Onay & onarım</strong><span>Fiyat onayınızla işlem</span></div>
        <div class="card step"><div class="n">4</div><strong>Garantili teslim</strong><span>Faturalı, garantili</span></div>
      </div>

      <div class="two-col">
        <div>
          <h2 class="section-title" id="talep">Servis talebi</h2>
          <form class="form" data-form="servis">
            <div class="list">
              ${field("Cihaz", select("cihaz", SERVICE_CATEGORIES.map((c) => c.title).concat("Diğer")))}
              ${field("Marka/Model", `<input name="marka" placeholder="Örn. Bosch WAT28" >`)}
              ${field("Hizmet", select("hizmet", ["Arıza / Onarım", "Periyodik Bakım", "Montaj / Kurulum"]))}
            </div>
            <div class="list mt"><div class="field area"><label>Arıza</label><textarea name="aciklama" placeholder="Sorunu kısaca anlatın…" required></textarea></div></div>
            <div class="list mt">
              ${field("Ad Soyad", `<input name="ad" autocomplete="name" placeholder="Zorunlu" required>`)}
              ${field("Telefon", `<input name="tel" type="tel" autocomplete="tel" placeholder="05xx xxx xx xx" required>`)}
              ${field("Adres", `<input name="adres" autocomplete="street-address" placeholder="İlçe, mahalle">`)}
              ${field("Tarih", `<input name="tarih" type="date">`)}
            </div>
            <p class="form-foot">Talebiniz alındıktan sonra 30 dk içinde sizi arıyoruz.</p>
            <button class="btn block">${icon("check")} Talebi Gönder</button>
          </form>
        </div>
        <div>
          <h2 class="section-title">Servis takibi</h2>
          <form class="form" data-form="takip">
            <div class="list">${field("Takip No", `<input name="kod" placeholder="TS-123456" required>`)}</div>
            <button class="btn tinted block">${icon("search")} Sorgula</button>
          </form>
          <h2 class="section-title">Bakım paketleri</h2>
          <div class="list">
            ${row({ ico: "air-vent", color: "#ff3b30", title: "Klima bakımı", sub: "Filtre, gaz kontrolü, dezenfeksiyon", val: "₺900" })}
            ${row({ ico: "washing-machine", color: "#007aff", title: "Çamaşır makinesi", sub: "Kireç, filtre, kayış kontrolü", val: "₺750" })}
            ${row({ ico: "laptop", color: "#34c759", title: "Bilgisayar / laptop bakımı", sub: "Toz temizliği, termal macun, fan kontrolü", val: "₺600" })}
            ${row({ ico: "cctv", color: "#ff3b30", title: "Kamera sistemi bakımı", sub: "Lens, kayıt, disk kontrolü", val: "₺1.200" })}
            ${row({ ico: "network", color: "#5856d6", title: "Network & sunucu bakımı", sub: "Switch, modem, kablolama, yedekleme", val: "₺1.500" })}
            ${row({ ico: "flame", color: "#ff6a00", title: "Yangın sistemi bakımı", sub: "Dedektör testi, panel kontrolü, rapor", val: "Keşfe göre" })}
          </div>
        </div>
      </div>`,

    endustri: () => `
      ${header("Makina & Otomasyon", "Makina tasarım, 3D modelleme ve baskı, tamir, PLC otomasyon ve arıza tespit. Yerinde 7/24 servis, adreste müdahale.")}
      <section class="hero">
        <div class="hero-art">${icon("factory")}</div>
        <span class="pill">${icon("timer")} Hat durursa 7/24 yanınızdayız</span>
        <h2>Üretiminiz<br>durmasın.</h2>
        <p>Makina tasarımı ve 3D baskıdan otomasyon yazılımına, arıza tespitinden bakımına kadar tek adres.</p>
        <div class="hero-actions">
          <a class="btn white" href="#endustri-talep" data-action="scroll-talep">${icon("wrench")} Servis Çağır</a>
          <a class="btn glass" href="tel:${SITE.phone}">${icon("phone")} Acil Hat</a>
        </div>
      </section>

      <div class="pkgs six mt">${INDUSTRIAL.map((x) => `
        <div class="card pkg" id="ind-${x.id}">
          <span class="ico-lg" style="background:${x.color}">${icon(x.icon)}</span>
          <h3>${x.title}</h3>
          <p class="muted" style="margin:0">${x.desc}</p>
          <ul>${x.items.map((i) => `<li>${icon("check")}<span>${i}</span></li>`).join("")}</ul>
          <button class="btn tinted block" data-action="ind-pick" data-ind="${x.title}">Teklif / Servis İste</button>
        </div>`).join("")}
      </div>

      <h2 class="section-title">Çalıştığımız sistemler</h2>
      <div class="list">
        ${row({ ico: "circuit-board", color: "#34c759", title: "PLC", sub: "Siemens S7, Delta, Mitsubishi, Omron, Schneider" })}
        ${row({ ico: "monitor", color: "#007aff", title: "HMI / SCADA", sub: "Operatör panelleri, izleme ve raporlama" })}
        ${row({ ico: "zap", color: "#ff9500", title: "Sürücü & Servo", sub: "Inverter, servo motor, step motor" })}
        ${row({ ico: "cable", color: "#636366", title: "Elektrik Pano", sub: "Kumanda, güç ve otomasyon panoları" })}
        ${row({ ico: "hammer", color: "#a2845e", title: "Mekanik", sub: "Hidrolik, pnömatik, redüktör, konveyör" })}
      </div>

      <h2 class="section-title" id="endustri-talep">Endüstriyel servis talebi</h2>
      <form class="form" data-form="endustri">
        <div class="list">
          ${field("Hizmet", select("hizmet", INDUSTRIAL.map((x) => x.title)))}
          ${field("Firma", `<input name="firma" autocomplete="organization" placeholder="Firma adı">`)}
          ${field("Makina", `<input name="makina" placeholder="Marka / model / PLC tipi">`)}
          ${field("Aciliyet", select("aciliyet", ["Hat durdu – acil", "Bugün içinde", "Planlı / teklif"]))}
        </div>
        <div class="list mt"><div class="field area"><label>Açıklama</label><textarea name="aciklama" placeholder="Arıza ya da ihtiyacınızı yazın…" required></textarea></div></div>
        <div class="list mt">
          ${field("Ad Soyad", `<input name="ad" autocomplete="name" required>`)}
          ${field("Telefon", `<input name="tel" type="tel" autocomplete="tel" required>`)}
          ${field("Konum", `<input name="konum" placeholder="İl / OSB / adres">`)}
        </div>
        <p class="form-foot">Acil durumlarda doğrudan ${SITE.phoneText} numarasını arayın.</p>
        <button class="btn block">${icon("check")} Talebi Gönder</button>
      </form>`,

    "ikinci-el": () => `
      ${header("2. El Alım Satım", "Test edilmiş, garantili cihazlar. Eski cihazınızı da değerinde alıyoruz.")}
      <div class="segment" role="tablist">
        <button data-action="mode" data-mode="buy" class="${state.shopMode === "buy" ? "on" : ""}">Satın Al</button>
        <button data-action="mode" data-mode="sell" class="${state.shopMode === "sell" ? "on" : ""}">Bize Sat</button>
      </div>
      ${state.shopMode === "buy" ? shopBuy() : shopSell()}`,

    guvenlik: () => `
      ${header("Güvenlik & Yangın", "Kamera, alarm ve yangın algılama sistemlerinde anahtar teslim çözümler, 7/24 servis.")}
      <section class="hero" style="background:radial-gradient(120% 140% at 100% 0%,#ff6b5e 0%,#ff3b30 40%,#b0170e 100%)">
        <div class="hero-art">${icon("shield-check")}</div>
        <h2>Ücretsiz keşif,<br>profesyonel montaj.</h2>
        <p>Mekânınızı inceliyor, ihtiyacınıza göre kamera, alarm ve yangın algılama sistemi planlıyoruz.</p>
        <div class="hero-actions"><button class="btn white" style="color:#b0170e" data-action="survey">${icon("calendar")} Keşif Randevusu</button></div>
      </section>

      <h2 class="section-title">Paketler</h2>
      <div class="pkgs">${(window.SECURITY_PACKAGES || []).filter((p) => !p.gizli).map((p) => `
        <div class="card pkg ${p.featured ? "featured" : ""}">
          ${p.featured ? `<span class="badge blue tag">${esc(p.etiket || "En çok tercih edilen")}</span>` : ""}
          <h3>${esc(p.title)}</h3>
          <div class="price">${esc(p.price || "")}</div>
          <ul>${(p.items || []).map((i) => `<li>${icon("check")}<span>${esc(i)}</span></li>`).join("")}</ul>
          <button class="btn ${p.featured ? "" : "tinted"} block" data-action="survey" data-pkg="${esc(p.title)}">Teklif Al</button>
        </div>`).join("")}
      </div>

      <h2 class="section-title">Özellikler</h2>
      <div class="list">
        ${row({ ico: "smartphone", color: "#007aff", title: "Mobil izleme", sub: "iPhone ve Android'den canlı görüntü" })}
        ${row({ ico: "camera", color: "#5856d6", title: "Gece görüşü", sub: "Karanlıkta 30 m'ye kadar net görüntü" })}
        ${row({ ico: "bell-ring", color: "#ff9500", title: "Anlık bildirim", sub: "Hareket algılandığında telefona uyarı" })}
        ${row({ ico: "cpu", color: "#34c759", title: "Yapay zekâ algılama", sub: "İnsan / araç ayrımı, yanlış alarm yok" })}
        ${row({ ico: "flame", color: "#ff6a00", title: "Yangın algılama", sub: "Duman, ısı, gaz dedektörü ve yangın paneli" })}
        ${row({ ico: "headset", color: "#ff3b30", title: "Yerinde 7/24 servis", sub: "Arıza durumunda gece gündüz adreste müdahale" })}
      </div>`,

    direksiyon: () => `
      ${header("Özel Direksiyon Eğitimi", "Birebir eğitmenle, kendi temponuzda güvenli sürüş. Akşam ve hafta sonu dahil esnek saatler.")}
      <section class="hero" style="background:radial-gradient(120% 140% at 100% 0%,#ff6482 0%,#ff2d55 45%,#a3002a 100%)">
        <div class="hero-art" style="color:#fff">${icon("steering-wheel")}</div>
        <span class="pill">${icon("users")} Birebir · Esnek saat</span>
        <h2>Direksiyona<br>güvenle geçin.</h2>
        <p>Trafik korkusu, park, manevra ya da sınav öncesi pratik… İhtiyacınıza göre planlanan özel derslerle kısa sürede rahat sürüş.</p>
        <div class="hero-actions">
          <a class="btn white" style="color:#a3002a" href="#ders-talep" data-action="scroll-ders">${icon("calendar-check")} Ders Randevusu</a>
          <a class="btn glass" href="tel:${SITE.phone}">${icon("phone")} Hemen Ara</a>
        </div>
      </section>

      <div class="pkgs mt">${DRIVING.map((x) => `
        <div class="card pkg">
          <span class="ico-lg" style="background:${x.color}">${icon(x.icon)}</span>
          <h3>${x.title}</h3>
          <p class="muted" style="margin:0">${x.desc}</p>
          <ul>${x.items.map((i) => `<li>${icon("check")}<span>${i}</span></li>`).join("")}</ul>
          <button class="btn tinted block" data-action="ders-pick" data-ders="${x.title}">Bu eğitimi seç</button>
        </div>`).join("")}
      </div>

      <h2 class="section-title">Neden özel ders?</h2>
      <div class="list">
        ${row({ ico: "user", color: "#ff2d55", title: "Birebir eğitmen", sub: "Tüm ders boyunca sadece size odaklı" })}
        ${row({ ico: "clock", color: "#ff9500", title: "Esnek saatler", sub: "Sabah, akşam ve hafta sonu seçenekleri" })}
        ${row({ ico: "car", color: "#007aff", title: "Manuel & otomatik", sub: "Size uygun vites tipiyle eğitim" })}
        ${row({ ico: "route", color: "#34c759", title: "Size özel program", sub: "Seviyenize göre ders planı" })}
      </div>

      <h2 class="section-title" id="ders-talep">Ders randevusu</h2>
      <form class="form" data-form="direksiyon">
        <div class="list">
          ${field("Eğitim", select("egitim", DRIVING.map((x) => x.title)))}
          ${field("Vites", select("vites", ["Manuel", "Otomatik"]))}
          ${field("Ehliyet", select("ehliyet", ["Var", "Sınava hazırlanıyorum", "Yok"]))}
          ${field("Ders sayısı", select("ders", ["1 ders (deneme)", "5 ders", "10 ders", "Henüz bilmiyorum"]))}
        </div>
        <div class="list mt">
          ${field("Tarih", `<input name="tarih" type="date">`)}
          ${field("Saat", select("saat", ["Sabah", "Öğleden sonra", "Akşam", "Hafta sonu"]))}
          ${field("Ad Soyad", `<input name="ad" autocomplete="name" required>`)}
          ${field("Telefon", `<input name="tel" type="tel" autocomplete="tel" required>`)}
          ${field("İlçe", `<input name="ilce" placeholder="Buluşma yeri / ilçe">`)}
        </div>
        <p class="form-foot">Randevunuzu telefonla teyit ediyoruz.</p>
        <button class="btn block" style="background:#ff2d55">${icon("calendar-check")} Randevu İste</button>
      </form>`,

    daha: () => `
      ${header("Daha Fazla")}
      <div class="list">${ROUTES.filter((r) => r.more).map((r) => row({ ico: r.icon, color: r.color, title: r.title, href: link(r.id) })).join("")}</div>
      <p class="group-label">Hızlı iletişim</p>
      <div class="list">
        ${row({ ico: "phone", color: "#34c759", title: "Ara", val: SITE.phoneText, href: `tel:${SITE.phone}` })}
        ${row({ ico: "message-circle", color: "#25d366", title: "WhatsApp", val: "Mesaj gönder", href: wa("Merhaba, bilgi almak istiyorum.") })}
      </div>
      <p class="group-label">Görünüm ve tema</p>
      ${prefsPanel()}
      <div class="about card mt">
        <img src="img/logo.svg" alt="" width="56" height="56">
        <div><strong>DeniseTech Bilişim Hizmetleri</strong><small>Yerinde servis · adreste müdahale</small></div>
      </div>`,

    iletisim: () => `
      ${header("İletişim", "Yerinde 7/24 servis, adreste müdahale. Bize en hızlı telefon ve WhatsApp ile ulaşırsınız.")}
      <div class="two-col">
        <div>
          <div class="map">${icon("map-pin")}</div>
          <div class="list mt">
            ${row({ ico: "phone", color: "#34c759", title: "Telefon", val: SITE.phoneText, href: `tel:${SITE.phone}` })}
            ${row({ ico: "message-circle", color: "#25d366", title: "WhatsApp", val: "Mesaj gönder", href: wa("Merhaba, bilgi almak istiyorum.") })}
            ${row({ ico: "package", color: "#007aff", title: "E-posta", val: SITE.email, href: `mailto:${SITE.email}` })}
            ${row({ ico: "map-pin", color: "#ff3b30", title: "Adres", sub: SITE.address, href: `https://maps.google.com/?q=${encodeURIComponent(SITE.address)}` })}
          </div>
          <p class="group-label">Çalışma saatleri</p>
          <div class="list">${SITE.hours.map(([d, h]) => row({ title: d, val: h })).join("")}</div>
        </div>
        <div>
          <p class="group-label" style="margin-top:0">Bize yazın</p>
          <form class="form" data-form="iletisim">
            <div class="list">
              ${field("Ad Soyad", `<input name="ad" autocomplete="name" required>`)}
              ${field("Telefon", `<input name="tel" type="tel" autocomplete="tel" required>`)}
              ${field("Konu", select("konu", ["Teknik Servis", "Bilgisayar / Laptop Servis", "Parça Değişimi", "Yazılım Çözümleri", "Makina Tasarım", "Makina Tamir & Servis", "PLC Otomasyon / Arıza", "3D Modelleme / Baskı", "Bilgi İşlem & Network", "Kamera / Alarm", "Yangın Algılama", "2. El Alım / Satış", "Özel Direksiyon Eğitimi", "Diğer"]))}
            </div>
            <div class="list mt"><div class="field area"><label>Mesaj</label><textarea name="mesaj" required></textarea></div></div>
            <button class="btn block mt">${icon("message-circle")} Gönder</button>
          </form>
        </div>
      </div>`,
  };

  // 2. el ürünler: data/urunler.json (yönetim sayfasından düzenlenir); dosya okunamazsa js/data.js'teki liste
  const CAT_ICON = { telefon: "smartphone", pc: "laptop", beyaz: "washing-machine", tv: "tv", guvenlik: "cctv", diger: "package" };
  const CAT_COLOR = { telefon: "#ff9500", pc: "#34c759", beyaz: "#007aff", tv: "#af52de", guvenlik: "#ff3b30", diger: "#8e8e93" };
  const pIcon = (p) => p.icon || CAT_ICON[p.cat] || "package";
  const pColor = (p) => p.color || CAT_COLOR[p.cat] || "#8e8e93";
  const price = (p) => (Number(p.price) ? tl(Number(p.price)) : "Fiyat sorunuz");
  const visibleProducts = () => (window.PRODUCTS || []).filter((p) => !p.gizli).sort((a, b) => (a.satildi ? 1 : 0) - (b.satildi ? 1 : 0));
  // Güvenlik paketleri: data/paketler.json (yönetim sayfasından düzenlenir)
  fetch("data/paketler.json?t=" + Date.now(), { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((list) => {
      if (!Array.isArray(list)) return;
      window.SECURITY_PACKAGES = list;
      if (currentId() === "guvenlik") { const y = scrollY; render(); window.scrollTo(0, y); }
    }).catch(() => {});
  fetch("data/urunler.json?t=" + Date.now(), { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((list) => {
      if (!Array.isArray(list)) return;
      window.PRODUCTS = list;
      if (["home", "ikinci-el"].includes(currentId()) && state.shopMode === "buy") { const y = scrollY; render(); window.scrollTo(0, y); }
    }).catch(() => {});

  function productCard(p) {
    const img = (p.resimler || [])[0];
    const thumb = img
      ? `<div class="thumb photo"><img src="${esc(img)}" alt="${esc(p.title)}" loading="lazy"></div>`
      : `<div class="thumb" style="background:linear-gradient(135deg, ${pColor(p)}, color-mix(in srgb, ${pColor(p)} 55%, #000))">${icon(pIcon(p))}</div>`;
    return `<button class="card product ${p.satildi ? "sold" : ""}" data-action="product" data-id="${esc(p.id)}">
      ${thumb}${p.satildi ? `<span class="sold-tag">Satıldı</span>` : ""}
      <div class="info"><span class="badge">${icon("badge-check")} ${esc(p.cond || "")}</span><span class="t">${esc(p.title)}</span><span class="p">${price(p)}</span></div>
    </button>`;
  }

  function shopBuy() {
    const cats = [["all", "Tümü"], ["telefon", "Telefon"], ["pc", "Bilgisayar"], ["beyaz", "Beyaz Eşya"], ["tv", "TV"], ["guvenlik", "Güvenlik"], ["diger", "Diğer"]]
      .filter(([id]) => id === "all" || visibleProducts().some((p) => p.cat === id));
    const q = state.shopQuery.toLocaleLowerCase("tr");
    const list = visibleProducts().filter((p) => (state.shopCat === "all" || p.cat === state.shopCat) && p.title.toLocaleLowerCase("tr").includes(q));
    return `
      <label class="search">${icon("search")}<input id="shopSearch" type="search" placeholder="Ürün ara" value="${esc(state.shopQuery)}"></label>
      <div class="chips">${cats.map(([id, t]) => `<button class="chip ${state.shopCat === id ? "on" : ""}" data-action="cat" data-cat="${id}">${t}</button>`).join("")}</div>
      <div class="grid products" id="productGrid">${list.length ? list.map(productCard).join("") : `<p class="muted">Sonuç bulunamadı.</p>`}</div>`;
  }

  function shopSell() {
    return `
      <div class="list">
        ${row({ ico: "tag", color: "#34c759", title: "Anında fiyat teklifi", sub: "Fotoğraf gönderin, 1 saat içinde teklif" })}
        ${row({ ico: "hand-coins", color: "#ff9500", title: "Peşin ödeme", sub: "Nakit veya aynı gün havale" })}
        ${row({ ico: "truck", color: "#007aff", title: "Adresten alım", sub: "Büyük cihazlar için ücretsiz" })}
      </div>
      ${sellForm()}`;
  }

  function sellForm() {
    return `
      <form class="form mt" data-form="sat">
        <div class="list">
          ${field("Cihaz", select("cihaz", ["Telefon", "Tablet", "Bilgisayar", "Laptop", "TV", "Beyaz Eşya", "Kamera Sistemi", "Diğer"]))}
          ${field("Marka/Model", `<input name="model" placeholder="Örn. iPhone 12" required>`)}
          ${field("Durum", select("durum", ["Yeni Gibi", "Çok İyi", "İyi", "Arızalı"]))}
          ${field("Beklenti", `<input name="fiyat" inputmode="numeric" placeholder="₺ (isteğe bağlı)">`)}
        </div>
        <div class="list mt">
          ${field("Ad Soyad", `<input name="ad" autocomplete="name" required>`)}
          ${field("Telefon", `<input name="tel" type="tel" autocomplete="tel" required>`)}
        </div>
        <p class="form-foot">Fotoğrafları WhatsApp üzerinden iletebilirsiniz.</p>
        <button class="btn green block">${icon("hand-coins")} Teklif İste</button>
      </form>`;
  }

  // ---------- Sheet & toast ----------
  const sheet = {
    open(title, html) {
      $("#sheetTitle").textContent = title;
      $("#sheetBody").innerHTML = html;
      $("#sheetBackdrop").hidden = false;
      document.body.style.overflow = "hidden";
    },
    close() { $("#sheetBackdrop").hidden = true; document.body.style.overflow = ""; },
  };
  let toastT;
  const toast = (msg) => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200); };

  function success(title, text, code, waText) {
    sheet.open(title, `<div class="success">
      <div class="big">${icon("check")}</div>
      <p>${text}</p>
      ${code ? `<div class="muted">Takip numaranız</div><div class="code">${code}</div>` : ""}
      <a class="btn green block" href="${wa(waText)}" target="_blank" rel="noopener">${icon("message-circle")} WhatsApp ile de gönder</a>
    </div>`);
  }

  function surveyForm(pkg = "") {
    sheet.open("Ücretsiz Keşif", `
      <form class="form" data-form="kesif">
        <div class="list">
          ${field("Mekân", select("mekan", ["Ev / Daire", "Müstakil Ev", "İşyeri / Dükkân", "Fabrika / Depo", "Site / Apartman"]))}
          ${field("Sistem", `<select name="sistem" required>${["Kamera", "Alarm", "Kamera + Alarm", "Yangın Algılama"].map((o) => `<option ${o === pkg ? "selected" : ""}>${o}</option>`).join("")}</select>`)}
          ${field("Paket", `<input name="paket" value="${esc(pkg)}" placeholder="Bilmiyorum">`)}
          ${field("Ad Soyad", `<input name="ad" autocomplete="name" required>`)}
          ${field("Telefon", `<input name="tel" type="tel" autocomplete="tel" required>`)}
          ${field("Tarih", `<input name="tarih" type="date">`)}
        </div>
        <button class="btn block mt">${icon("calendar")} Randevu Oluştur</button>
      </form>`);
  }

  // ---------- Router ----------
  function render() {
    const id = currentId();
    const route = ROUTES.find((r) => r.id === id) || ROUTES[0];
    if (PATH_NAV && isRoute(decodeURIComponent(location.hash.slice(1)))) history.replaceState(null, "", new URL(link(route.id), ROOT).href);
    $("#page").innerHTML = pages[route.id]();
    $("#page").style.animation = "none"; void $("#page").offsetWidth; $("#page").style.animation = "";
    $("#smallTitle").textContent = route.title;
    const seo = (window.SEO || {})[route.id] || {};
    document.title = seo.title || `${route.title} · ${SITE.name}`;
    const md = document.querySelector('meta[name="description"]'); if (md && seo.desc) md.content = seo.desc;
    const cn = document.querySelector('link[rel="canonical"]'); if (cn && SITE.url) cn.href = SITE.url + (route.id === "home" ? "" : route.id + "/");
    document.querySelectorAll("[data-route]").forEach((b) => b.classList.toggle("active", b.dataset.route === route.id || (b.dataset.route === "daha" && !!route.more)));
    window.scrollTo({ top: 0 });
    bindSearch();
  }

  function bindSearch() {
    const s = $("#shopSearch");
    if (!s) return;
    s.addEventListener("input", () => {
      state.shopQuery = s.value;
      const q = s.value.toLocaleLowerCase("tr");
      const list = visibleProducts().filter((p) => (state.shopCat === "all" || p.cat === state.shopCat) && p.title.toLocaleLowerCase("tr").includes(q));
      $("#productGrid").innerHTML = list.length ? list.map(productCard).join("") : `<p class="muted">Sonuç bulunamadı.</p>`;
    });
  }

  function buildNav() {
    $("#tabbar").innerHTML = ROUTES.filter((r) => !r.more).map((r) => `<button class="tab" data-route="${r.id}">${icon(r.icon)}<span>${r.tab}</span></button>`).join("");
    $("#sideNav").innerHTML = ROUTES.filter((r) => !r.hidden).map((r) => `<button class="side-item" data-route="${r.id}"><span class="ico" style="background:${r.color}">${icon(r.icon)}</span>${r.title}</button>`).join("");
    document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  }

  // ---------- Olaylar ----------
  document.addEventListener("click", (e) => {
    if (e.target.closest(".home-logo, .brand-img")) { location.href = new URL(PATH_NAV ? "yonetim/" : "yonetim/index.html", ROOT).href; return; }
    const r = e.target.closest("[data-route]");
    if (r) { nav(r.dataset.route); return; }
    const ln = e.target.closest("a[href]");
    if (ln && PATH_NAV && !e.ctrlKey && !e.metaKey && !e.shiftKey && ln.target !== "_blank" && ln.href.startsWith(ROOT)) {
      const rel = ln.href.split(/[?#]/)[0].slice(ROOT.length).replace(/index\.html$/, "").replace(/\/+$/, "");
      const hid = ln.href.includes("#") ? ln.href.split("#")[1] : "";
      const id = rel === "" && !hid ? "home" : isRoute(rel) ? rel : isRoute(hid) && rel === "" ? hid : null;
      if (id) { e.preventDefault(); nav(id); return; }
    }
    const go = e.target.closest("[data-go]");
    if (go) {
      nav(go.dataset.go);
      if (go.dataset.anchor) setTimeout(() => {
        const el = [...document.querySelectorAll(".pkg h3")].find((h) => h.textContent === go.dataset.anchor);
        if (el) el.closest(".pkg").scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
      return;
    }
    const a = e.target.closest("[data-action]");
    if (!a) return;
    const act = a.dataset.action;
    if (act === "prefs") openPrefs();
    else if (act === "pref") {
      setPref(a.dataset.k, a.dataset.v);
      const inSheet = !$("#sheetBackdrop").hidden;
      const y = scrollY; render(); window.scrollTo(0, y);
      if (inSheet) $("#sheetBody").innerHTML = prefsPanel();
      toast(a.dataset.k === "theme" ? `Tema: ${a.textContent.trim()}` : `Görünüm: ${a.textContent.trim()}`);
    }
    else if (act === "mode") { state.shopMode = a.dataset.mode; render(); }
    else if (act === "cat") { state.shopCat = a.dataset.cat; render(); }
    else if (act === "sell") sheet.open("Cihazını Sat", sellForm());
    else if (act === "survey") surveyForm(a.dataset.pkg);
    else if (act === "whatsapp") window.open(wa("Merhaba, bilgi almak istiyorum."), "_blank");
    else if (act === "ind-pick" || act === "scroll-talep") {
      e.preventDefault();
      const sel = $('select[name="hizmet"]'); if (sel && a.dataset.ind) sel.value = a.dataset.ind;
      $("#endustri-talep").scrollIntoView({ behavior: "smooth", block: "start" });
      if (a.dataset.ind) toast(`${a.dataset.ind} seçildi`);
    }
    else if (act === "ders-pick" || act === "scroll-ders") {
      e.preventDefault();
      const sel = $('select[name="egitim"]'); if (sel && a.dataset.ders) sel.value = a.dataset.ders;
      $("#ders-talep").scrollIntoView({ behavior: "smooth", block: "start" });
      if (a.dataset.ders) toast(`${a.dataset.ders} seçildi`);
    }
    else if (act === "pick-cat") {
      const sel = $('select[name="cihaz"]'); if (sel) sel.value = a.dataset.cat;
      $("#talep").scrollIntoView({ behavior: "smooth", block: "start" });
      toast(`${a.dataset.cat} seçildi`);
    } else if (act === "product") {
      const p = (window.PRODUCTS || []).find((x) => String(x.id) === String(a.dataset.id));
      if (!p) return;
      const imgs = p.resimler || [];
      const gallery = imgs.length
        ? `<div class="gallery">${imgs.map((src, i) => `<img src="${esc(src)}" alt="${esc(p.title)} fotoğraf ${i + 1}" loading="lazy">`).join("")}</div>
           ${imgs.length > 1 ? `<p class="gallery-hint">${imgs.length} fotoğraf · kaydırın</p>` : ""}`
        : `<div class="detail-thumb" style="background:linear-gradient(135deg, ${pColor(p)}, color-mix(in srgb, ${pColor(p)} 55%, #000))">${icon(pIcon(p))}</div>`;
      const ozl = (p.ozellikler || []).filter(Boolean);
      sheet.open(p.title, `
        ${gallery}
        ${p.satildi ? `<p class="sold-note">${icon("tag")} Bu ürün satıldı. Benzeri için bize yazın.</p>` : ""}
        <div class="list">
          ${row({ title: "Fiyat", val: `<b style="color:var(--text)">${price(p)}</b>` })}
          ${p.cond ? row({ title: "Durum", val: esc(p.cond) }) : ""}
          ${p.warranty ? row({ title: "Garanti", val: esc(p.warranty) }) : ""}
          ${row({ title: "Test", val: "48 nokta kontrol edildi" })}
        </div>
        ${ozl.length ? `<h3 class="detail-h">Özellikler</h3><div class="list spec-list">${ozl.map((o) => `<div class="row"><span class="grow">${esc(o)}</span></div>`).join("")}</div>` : ""}
        ${p.aciklama ? `<h3 class="detail-h">Açıklama</h3><p class="detail-desc">${esc(p.aciklama)}</p>` : ""}
        <a class="btn green block mt" target="_blank" rel="noopener" href="${wa(`Merhaba, "${p.title}" (${price(p)}) ürünü hakkında bilgi almak istiyorum.`)}">${icon("message-circle")} WhatsApp'tan Sor</a>
        <a class="btn tinted block mt" href="tel:${SITE.phone}">${icon("phone")} Ara</a>`);
    }
  });

  // ---------- Formları e-posta ile gönder (FormSubmit) ----------
  const FORM_TITLES = {
    servis: "Servis Talebi", endustri: "Endüstriyel Servis Talebi", sat: "2. El Satış Teklifi",
    kesif: "Güvenlik / Yangın Keşif Randevusu", direksiyon: "Direksiyon Dersi Randevusu", iletisim: "İletişim Mesajı",
  };
  async function sendMail(f, type, code) {
    const data = { _subject: `${FORM_TITLES[type]} – ${code}`, _template: "table", _captcha: "false",
      "Form": FORM_TITLES[type], "Takip No": code };
    f.querySelectorAll(".field").forEach((fd) => {
      const l = fd.querySelector("label"), el = fd.querySelector("input, select, textarea");
      if (l && el) data[l.textContent.trim()] = el.value || "-";
    });
    data["Gönderim zamanı"] = new Date().toLocaleString("tr-TR");
    let url = `https://formsubmit.co/ajax/${SITE.formEmail}`;
    if (SITE.web3formsKey) {
      url = "https://api.web3forms.com/submit";
      data.access_key = SITE.web3formsKey; data.subject = data._subject; data.from_name = "DeniseTech Web Sitesi";
      delete data._subject; delete data._template; delete data._captcha;
    }
    try {
      const r = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data),
      });
      const j = await r.json().catch(() => ({}));
      return { ok: r.ok && String(j.success) !== "false", msg: j.message || "" };
    } catch (err) { return { ok: false, msg: "" }; }
  }

  document.addEventListener("submit", async (e) => {
    const f = e.target.closest("form[data-form]");
    if (!f) return;
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const code = "TS-" + Math.floor(100000 + Math.random() * 900000);
    const type = f.dataset.form;
    if (FORM_TITLES[type]) {
      const btn = f.querySelector("button:not([type=button])");
      const label = btn.innerHTML; btn.disabled = true; btn.innerHTML = "Gönderiliyor…";
      const res = await sendMail(f, type, code);
      btn.disabled = false; btn.innerHTML = label;
      if (!res.ok) {
        sheet.open("Gönderilemedi", `<div class="success">
          <p>${/activat/i.test(res.msg) ? "Form e-postası henüz etkinleştirilmedi." : "Bağlantı sorunu nedeniyle talebiniz gönderilemedi."}
          Lütfen bize telefon veya WhatsApp ile ulaşın.</p>
          <a class="btn green block" href="${wa(FORM_TITLES[type] + " – " + code)}" target="_blank" rel="noopener">${icon("message-circle")} WhatsApp</a>
          <a class="btn tinted block mt" href="tel:${SITE.phone}">${icon("phone")} ${SITE.phoneText}</a></div>`);
        return;
      }
    }
    if (type === "servis") {
      success("Talep alındı", `Teşekkürler ${esc(d.ad)}, teknisyenimiz kısa süre içinde sizi arayacak.`, code,
        `Servis talebi ${code}\nCihaz: ${d.cihaz} ${d.marka}\nHizmet: ${d.hizmet}\nArıza: ${d.aciklama}\nAd: ${d.ad}\nTel: ${d.tel}\nAdres: ${d.adres}\nTarih: ${d.tarih}`);
      f.reset();
    } else if (type === "endustri") {
      success("Talep alındı", `Teşekkürler ${esc(d.ad)}, teknik ekibimiz hemen sizinle iletişime geçecek.`, code,
        `Endüstriyel servis ${code}\nHizmet: ${d.hizmet}\nAciliyet: ${d.aciliyet}\nFirma: ${d.firma}\nMakina: ${d.makina}\nAçıklama: ${d.aciklama}\nAd: ${d.ad}\nTel: ${d.tel}\nKonum: ${d.konum}`);
      f.reset();
    } else if (type === "direksiyon") {
      success("Randevu talebi alındı", `Teşekkürler ${esc(d.ad)}, ders gün ve saatini teyit için sizi arayacağız.`, code,
        `Direksiyon dersi ${code}\nEğitim: ${d.egitim}\nVites: ${d.vites}\nEhliyet: ${d.ehliyet}\nDers: ${d.ders}\nTarih: ${d.tarih} (${d.saat})\nAd: ${d.ad}\nTel: ${d.tel}\nİlçe: ${d.ilce}`);
      f.reset();
    } else if (type === "takip") {
      sheet.open("Servis Durumu", `<div class="list">
        ${row({ title: "Takip No", val: esc(d.kod.toUpperCase()) })}
        ${row({ ico: "check", color: "#34c759", title: "Talep alındı" })}
        ${row({ ico: "search", color: "#34c759", title: "Arıza tespiti yapıldı" })}
        ${row({ ico: "wrench", color: "#ff9500", title: "Onarımda", sub: "Tahmini teslim: yarın" })}
        ${row({ ico: "truck", color: "#8e8e93", title: "Teslim edilecek" })}
      </div><p class="form-foot">Örnek görünüm — gerçek takip için bir sunucu bağlantısı eklenecek.</p>`);
    } else if (type === "sat") {
      success("Teklif talebi alındı", "1 saat içinde fiyat teklifimizi iletiyoruz.", code,
        `Cihaz satış ${code}\n${d.cihaz}: ${d.model}\nDurum: ${d.durum}\nBeklenti: ${d.fiyat}\nAd: ${d.ad}\nTel: ${d.tel}`);
    } else if (type === "kesif") {
      success("Randevu talebi alındı", "Keşif günü ve saatini teyit için sizi arayacağız.", code,
        `Keşif randevusu ${code}\nMekân: ${d.mekan}\nSistem: ${d.sistem}\nPaket: ${d.paket}\nAd: ${d.ad}\nTel: ${d.tel}\nTarih: ${d.tarih}`);
    } else if (type === "iletisim") {
      success("Mesajınız iletildi", "En kısa sürede dönüş yapacağız.", "",
        `${d.konu}\n${d.mesaj}\n— ${d.ad} (${d.tel})`);
      f.reset();
    }
  });

  $("#sheetClose").addEventListener("click", sheet.close);
  $("#sheetBackdrop").addEventListener("click", (e) => { if (e.target.id === "sheetBackdrop") sheet.close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") sheet.close(); });
  window.addEventListener("scroll", () => $("#topbar").classList.toggle("scrolled", scrollY > 30), { passive: true });
  window.addEventListener("hashchange", render);
  window.addEventListener("popstate", render);


  applyPrefs();
  buildNav();
  render();
})();
