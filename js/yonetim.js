// DeniseTech · 2. el cihaz yönetimi
// Şifre → (bu cihazda bir kez) GitHub anahtarı → ürün listesi / ekle / düzenle / sil.
// Ürünler data/urunler.json'a, fotoğraflar img/urunler/ klasörüne GitHub API ile kaydedilir.
(() => {
  const $ = (s) => document.querySelector(s);
  const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tl = (n) => "₺" + Number(n).toLocaleString("tr-TR");

  // Şifre: 123456 (SHA-256 özeti). Değiştirmek için: yeni şifrenin SHA-256 özetini buraya yazın.
  // Not: Bu sadece ekran kilidi; asıl koruma GitHub anahtarıdır (anahtarı olmayan kayıt yapamaz).
  const SIFRE_OZET = "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92";
  const REPO = (window.SITE && SITE.repo) || "mehmetdeniseee/denisetech";
  const BRANCH = (window.SITE && SITE.branch) || "main";
  const DOSYA = "data/urunler.json";
  const API = `https://api.github.com/repos/${REPO}/contents/`;
  const K_OTURUM = "dt-yonetim", K_ANAHTAR = "dt-gh-token";
  const MAX_FOTO = 8;

  let urunler = [], sha = null, duzenlenen = null, fotolar = []; // fotolar: {src, yol?} veya {src, yeni:true, b64}

  // ---------- Yardımcılar ----------
  const store = {
    get: (k, ses) => { try { return (ses ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: (k, v, ses) => { try { (ses ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} },
    del: (k, ses) => { try { (ses ? sessionStorage : localStorage).removeItem(k); } catch (e) {} },
  };
  let toastT;
  const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); };
  const busy = (m) => { $("#busy").hidden = !m; if (m) $("#busy-text").textContent = m; };
  const goster = (id) => { document.querySelectorAll(".admin-view").forEach((v) => (v.hidden = v.id !== id)); window.scrollTo(0, 0); };
  async function ozet(s) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  const b64Yaz = (str) => { const by = new TextEncoder().encode(str); let s = ""; by.forEach((x) => (s += String.fromCharCode(x))); return btoa(s); };
  const b64Oku = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

  async function gh(yol, opt = {}) {
    const r = await fetch(API + yol + (opt.method ? "" : (yol.includes("?") ? "&" : "?") + "ref=" + BRANCH), {
      method: opt.method || "GET", cache: "no-store",
      headers: { Authorization: "Bearer " + store.get(K_ANAHTAR), Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      body: opt.body ? JSON.stringify(opt.body) : undefined,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.message || "HTTP " + r.status); e.status = r.status; e.adim = (opt.method || "GET") + " " + yol.split("?")[0]; throw e; }
    return j;
  }
  const hataMetni = (e) => (e.status === 401 ? "GitHub anahtarı geçersiz veya süresi dolmuş. Yeni anahtar girin."
    : e.status === 403 || e.status === 404 ? "Anahtarın bu depoya yazma izni yok. GitHub → Settings → Personal access tokens → anahtar → Edit: depo “denisetech”, Contents: “Read and write” → Update."
    : e.status === 409 ? "Aynı anda başka bir değişiklik yapıldı, tekrar deneyin." : "Bağlantı hatası.")
    + (e.message ? "\n\nGitHub yanıtı (" + (e.status || "-") + "): " + e.message + (e.adim ? "\nAdım: " + e.adim : "") : "");

  // ---------- Akış ----------
  function basla() {
    document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
    if (store.get(K_OTURUM, true) !== "1") return goster("v-sifre");
    if (!store.get(K_ANAHTAR)) return goster("v-anahtar");
    goster("v-liste"); yukle(); paketYukle(); bakimYukle();
  }

  $("#f-sifre").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (await ozet($("#sifre").value.trim()) === SIFRE_OZET) { store.set(K_OTURUM, "1", true); $("#sifre").value = ""; basla(); }
    else { $("#sifre-hata").textContent = "Şifre yanlış."; $("#sifre").select(); }
  });

  $("#f-anahtar").addEventListener("submit", async (e) => {
    e.preventDefault();
    const t = $("#anahtar").value.trim();
    if (!t) return;
    store.set(K_ANAHTAR, t);
    busy("Bağlanılıyor…");
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Authorization: "Bearer " + t, Accept: "application/vnd.github+json" } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(j.message || r.status), { status: r.status });
      if (j.permissions && !j.permissions.push) throw Object.assign(new Error("yazma izni yok"), { status: 403 });
      $("#anahtar").value = ""; busy(); toast("Bağlandı"); basla();
    } catch (err) { store.del(K_ANAHTAR); busy(); $("#anahtar-hata").textContent = hataMetni(err); }
  });

  $("#b-cikis").addEventListener("click", () => { store.del(K_OTURUM, true); goster("v-sifre"); });
  $("#b-anahtar-sil").addEventListener("click", () => {
    if (!confirm("Bu cihazdaki GitHub anahtarı silinsin mi? Tekrar kayıt yapmak için yeni anahtar girmeniz gerekir.")) return;
    store.del(K_ANAHTAR); goster("v-anahtar");
  });
  $("#b-yenile").addEventListener("click", () => { yukle(); paketYukle(); bakimYukle(); });

  async function yukle() {
    $("#liste-bilgi").textContent = "Yükleniyor…";
    try {
      const j = await gh(DOSYA);
      sha = j.sha; urunler = JSON.parse(b64Oku(j.content));
      if (!Array.isArray(urunler)) urunler = [];
    } catch (e) {
      if (e.status === 404) { urunler = []; sha = null; }
      else { $("#liste-bilgi").textContent = hataMetni(e); if (e.status === 401) { store.del(K_ANAHTAR); goster("v-anahtar"); } return; }
    }
    listele();
  }

  function listele() {
    const satista = urunler.filter((u) => !u.satildi && !u.gizli).length;
    $("#liste-bilgi").textContent = `${urunler.length} cihaz · ${satista} satışta · ${urunler.filter((u) => u.satildi).length} satıldı`;
    $("#liste").innerHTML = urunler.length ? urunler.map((u) => {
      const img = (u.resimler || [])[0];
      return `<button type="button" class="card admin-item" data-id="${esc(u.id)}">
        <span class="ai-thumb">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : icon("image-plus")}</span>
        <span class="ai-info"><b>${esc(u.title)}</b><small>${Number(u.price) ? tl(u.price) : "Fiyat yok"} · ${esc(u.cond || "")}</small>
          <span class="ai-tags">${u.satildi ? '<i class="t sold">Satıldı</i>' : ""}${u.gizli ? `<i class="t hid">${icon("eye-off")} Gizli</i>` : ""}${!u.satildi && !u.gizli ? '<i class="t live">Satışta</i>' : ""}</span></span>
        <span class="chev">${icon("pencil")}</span></button>`;
    }).join("") : `<div class="card pad"><p class="muted" style="margin:0">Henüz cihaz yok. “Yeni Cihaz” ile ekleyin.</p></div>`;
  }
  $("#liste").addEventListener("click", (e) => {
    const b = e.target.closest(".admin-item"); if (!b) return;
    formAc(urunler.find((u) => String(u.id) === b.dataset.id));
  });
  $("#b-yeni").addEventListener("click", () => formAc(null));
  $("#b-geri").addEventListener("click", () => { if (degisti() && !confirm("Kaydedilmemiş değişiklikler silinsin mi?")) return; goster("v-liste"); });

  // ---------- Form ----------
  let ilkHal = "";
  const formHal = () => JSON.stringify([$("#u-baslik").value, $("#u-fiyat").value, $("#u-kategori").value, $("#u-durum").value, $("#u-garanti").value,
    $("#u-ozellik").value, $("#u-aciklama").value, $("#u-satildi").checked, $("#u-gizli").checked, fotolar.map((f) => f.src.slice(0, 80))]);
  const degisti = () => formHal() !== ilkHal;

  function formAc(u) {
    duzenlenen = u || null;
    $("#form-baslik").textContent = u ? "Cihazı Düzenle" : "Yeni Cihaz";
    $("#u-baslik").value = u ? u.title : "";
    $("#u-fiyat").value = u && Number(u.price) ? u.price : "";
    $("#u-kategori").value = u ? u.cat || "diger" : "telefon";
    $("#u-durum").value = u ? u.cond || "İyi" : "İyi";
    $("#u-garanti").value = u ? u.warranty || "" : "";
    $("#u-ozellik").value = u ? (u.ozellikler || []).join("\n") : "";
    $("#u-aciklama").value = u ? u.aciklama || "" : "";
    $("#u-satildi").checked = !!(u && u.satildi);
    $("#u-gizli").checked = !!(u && u.gizli);
    fotolar = (u ? u.resimler || [] : []).map((yol) => ({ src: yol, yol }));
    $("#b-sil").hidden = !u;
    fotoCiz(); goster("v-form"); ilkHal = formHal();
  }

  function fotoCiz() {
    $("#fotolar").innerHTML = fotolar.map((f, i) => `<div class="ph">
      <img src="${esc(f.src)}" alt="Fotoğraf ${i + 1}">${i === 0 ? '<span class="ph-kapak">Kapak</span>' : ""}
      <div class="ph-btns">${i > 0 ? `<button type="button" data-act="kapak" data-i="${i}" aria-label="Kapak yap">★</button>` : ""}
      <button type="button" data-act="sil" data-i="${i}" aria-label="Fotoğrafı kaldır">${icon("x")}</button></div></div>`).join("")
      || `<p class="muted ph-bos">Henüz fotoğraf yok.</p>`;
    $(".photo-add").style.display = fotolar.length >= MAX_FOTO ? "none" : "";
  }
  $("#fotolar").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const i = Number(b.dataset.i);
    if (b.dataset.act === "sil") fotolar.splice(i, 1);
    else fotolar.unshift(fotolar.splice(i, 1)[0]);
    fotoCiz();
  });

  // Fotoğrafı JPEG'e çevir, en uzun kenar 1600px, ~450 KB'a kadar sıkıştır
  function sikistir(file) {
    return new Promise((res) => {
      if (!file || !(file.type || "").startsWith("image/")) return res(null);
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width, h = img.height; const o = Math.min(1, 1600 / Math.max(w, h)); w = Math.round(w * o); h = Math.round(h * o);
          let d = null;
          for (let tur = 0; tur < 6 && !d; tur++) {
            const c = document.createElement("canvas"); c.width = w; c.height = h;
            const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
            for (const q of [0.82, 0.72, 0.62, 0.5]) { const t = c.toDataURL("image/jpeg", q); if (t.length * 0.75 < 450 * 1024) { d = t; break; } }
            w = Math.round(w * 0.8); h = Math.round(h * 0.8);
          }
          res(d);
        };
        img.onerror = () => res(null);
        img.src = fr.result;
      };
      fr.onerror = () => res(null);
      fr.readAsDataURL(file);
    });
  }
  $("#foto-sec").addEventListener("change", async (e) => {
    const files = [...e.target.files]; e.target.value = "";
    const resim = files.filter((f) => (f.type || "").startsWith("image/"));
    if (resim.length < files.length) toast("Yalnızca resim dosyaları eklenebilir");
    const yer = MAX_FOTO - fotolar.length;
    if (resim.length > yer) toast(`En fazla ${MAX_FOTO} fotoğraf; ilk ${yer} tanesi eklendi`);
    busy("Fotoğraflar hazırlanıyor…");
    let hata = 0;
    for (const f of resim.slice(0, yer)) { const d = await sikistir(f); if (d) fotolar.push({ src: d, yeni: true }); else hata++; }
    busy(); fotoCiz();
    if (hata) alert(hata + " fotoğraf açılamadı. iPhone'da Ayarlar → Kamera → Biçimler → “En Uyumlu” seçebilir veya ekran görüntüsü ekleyebilirsiniz.");
  });

  async function kaydetJson(mesaj, yeniListe) {
    const govde = { message: mesaj, content: b64Yaz(JSON.stringify(yeniListe, null, 2) + "\n"), branch: BRANCH };
    if (sha) govde.sha = sha;
    const j = await gh(DOSYA, { method: "PUT", body: govde });
    sha = j.content.sha; urunler = yeniListe;
  }
  async function dosyaSil(yol) {
    try { const j = await gh(yol); await gh(yol, { method: "DELETE", body: { message: "Fotoğraf silindi: " + yol, sha: j.sha, branch: BRANCH } }); } catch (e) { console.warn(e); }
  }

  $("#f-urun").addEventListener("submit", async (e) => {
    e.preventDefault();
    const baslik = $("#u-baslik").value.trim();
    if (!baslik) return toast("Cihaz adını yazın");
    const id = duzenlenen ? String(duzenlenen.id) : Date.now().toString(36);
    try {
      busy("Güncel liste alınıyor…");
      await yukle(); // başka cihazdan yapılan değişikliklerin üzerine yazmamak için
      const resimler = [];
      let n = 0;
      for (const f of fotolar) {
        if (!f.yeni) { resimler.push(f.yol); continue; }
        n++; busy(`Fotoğraf yükleniyor (${n}/${fotolar.filter((x) => x.yeni).length})…`);
        const yol = `img/urunler/${id}-${Date.now().toString(36)}${n}.jpg`;
        await gh(yol, { method: "PUT", body: { message: "Fotoğraf: " + baslik, content: f.src.split(",")[1], branch: BRANCH } });
        f.yeni = false; f.yol = yol; resimler.push(yol);
      }
      const eski = urunler.find((u) => String(u.id) === id);
      const kayit = Object.assign({}, eski || {}, {
        id, title: baslik, price: Number($("#u-fiyat").value) || 0, cat: $("#u-kategori").value, cond: $("#u-durum").value,
        warranty: $("#u-garanti").value.trim(), ozellikler: $("#u-ozellik").value.split("\n").map((s) => s.trim()).filter(Boolean),
        aciklama: $("#u-aciklama").value.trim(), resimler, satildi: $("#u-satildi").checked, gizli: $("#u-gizli").checked,
        eklenme: (eski && eski.eklenme) || new Date().toISOString().slice(0, 10), guncelleme: new Date().toISOString().slice(0, 16),
      });
      if (!eski) { delete kayit.icon; delete kayit.color; }
      else if (kayit.cat !== eski.cat) { delete kayit.icon; delete kayit.color; } // kategori değişince ikon/renk kategoriden gelsin
      const liste = eski ? urunler.map((u) => (String(u.id) === id ? kayit : u)) : [kayit].concat(urunler);
      busy("Kaydediliyor…");
      await kaydetJson((eski ? "Cihaz güncellendi: " : "Cihaz eklendi: ") + baslik, liste);
      // Kaldırılan eski fotoğrafları depodan sil
      const kalan = new Set(resimler);
      for (const y of ((eski && eski.resimler) || [])) if (!kalan.has(y)) await dosyaSil(y);
      busy(); toast("Kaydedildi · sitede 1–2 dk içinde görünür");
      duzenlenen = kayit; ilkHal = formHal(); listele(); goster("v-liste");
    } catch (err) { busy(); alert("Kaydedilemedi. " + hataMetni(err)); if (err.status === 401) { store.del(K_ANAHTAR); goster("v-anahtar"); } }
  });

  $("#b-sil").addEventListener("click", async () => {
    if (!duzenlenen || !confirm(`“${duzenlenen.title}” silinsin mi? Bu geri alınamaz.\n(Sadece “Satıldı” işaretlemek isterseniz silmeyin.)`)) return;
    try {
      busy("Siliniyor…");
      await yukle();
      const id = String(duzenlenen.id);
      const u = urunler.find((x) => String(x.id) === id);
      await kaydetJson("Cihaz silindi: " + duzenlenen.title, urunler.filter((x) => String(x.id) !== id));
      for (const y of ((u && u.resimler) || [])) await dosyaSil(y);
      busy(); toast("Silindi"); listele(); goster("v-liste");
    } catch (err) { busy(); alert("Silinemedi. " + hataMetni(err)); }
  });

  // ---------- Güvenlik paketleri ----------
  const PDOSYA = "data/paketler.json";
  let paketler = [], pSha = null, pDuz = null;
  $("#sekmeler").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-sekme]"); if (!b) return;
    document.querySelectorAll("#sekmeler button").forEach((x) => x.classList.toggle("on", x === b));
    $("#sekme-cihaz").hidden = b.dataset.sekme !== "cihaz";
    $("#sekme-paket").hidden = b.dataset.sekme !== "paket";
    $("#sekme-bakim").hidden = b.dataset.sekme !== "bakim";
  });
  async function paketYukle() {
    $("#paket-bilgi").textContent = "Yükleniyor…";
    try { const j = await gh(PDOSYA); pSha = j.sha; paketler = JSON.parse(b64Oku(j.content)); if (!Array.isArray(paketler)) paketler = []; }
    catch (e) { if (e.status === 404) { paketler = []; pSha = null; } else { $("#paket-bilgi").textContent = hataMetni(e); return; } }
    paketListele();
  }
  function paketListele() {
    $("#paket-bilgi").textContent = `${paketler.length} paket · ${paketler.filter((p) => !p.gizli).length} sitede`;
    $("#paket-liste").innerHTML = paketler.length ? paketler.map((p, i) => `
      <div class="card admin-item pkg-item">
        <span class="sira">
          <button type="button" data-p="yukari" data-i="${i}" ${i === 0 ? "disabled" : ""} aria-label="Yukarı taşı">▲</button>
          <button type="button" data-p="asagi" data-i="${i}" ${i === paketler.length - 1 ? "disabled" : ""} aria-label="Aşağı taşı">▼</button>
        </span>
        <button type="button" class="ai-info pkg-ac" data-p="ac" data-i="${i}"><b>${esc(p.title)}</b>
          <small>${esc(p.price || "Fiyat yok")} · ${(p.items || []).length} madde</small>
          <span class="ai-tags">${p.featured ? `<i class="t live">${esc(p.etiket || "Öne çıkan")}</i>` : ""}${p.gizli ? `<i class="t hid">${icon("eye-off")} Gizli</i>` : ""}</span></button>
        <span class="chev">${icon("pencil")}</span>
      </div>`).join("") : `<div class="card pad"><p class="muted" style="margin:0">Henüz paket yok.</p></div>`;
  }
  async function paketYaz(mesaj, yeni) {
    const govde = { message: mesaj, content: b64Yaz(JSON.stringify(yeni, null, 2) + "\n"), branch: BRANCH };
    if (pSha) govde.sha = pSha;
    const j = await gh(PDOSYA, { method: "PUT", body: govde });
    pSha = j.content.sha; paketler = yeni;
  }
  $("#paket-liste").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-p]"); if (!b) return;
    const i = Number(b.dataset.i);
    if (b.dataset.p === "ac") return paketAc(paketler[i]);
    const j = b.dataset.p === "yukari" ? i - 1 : i + 1;
    if (j < 0 || j >= paketler.length) return;
    const yeni = paketler.slice(); [yeni[i], yeni[j]] = [yeni[j], yeni[i]];
    try { busy("Sıra kaydediliyor…"); await paketYaz("Paket sırası değişti", yeni); busy(); paketListele(); toast("Sıra kaydedildi"); }
    catch (err) { busy(); alert("Kaydedilemedi. " + hataMetni(err)); paketYukle(); }
  });
  $("#b-yeni-paket").addEventListener("click", () => paketAc(null));
  $("#b-paket-geri").addEventListener("click", () => goster("v-liste"));
  $("#p-one").addEventListener("change", () => { $("#p-etiket-alan").hidden = !$("#p-one").checked; });
  function paketAc(p) {
    pDuz = p || null;
    $("#paket-baslik").textContent = p ? "Paketi Düzenle" : "Yeni Paket";
    $("#p-ad").value = p ? p.title : ""; $("#p-fiyat").value = p ? p.price || "" : "";
    $("#p-maddeler").value = p ? (p.items || []).join("\n") : "";
    $("#p-one").checked = !!(p && p.featured); $("#p-etiket").value = p ? p.etiket || "" : "";
    $("#p-etiket-alan").hidden = !$("#p-one").checked;
    $("#p-gizli").checked = !!(p && p.gizli);
    $("#b-paket-sil").hidden = !p;
    goster("v-paket");
  }
  $("#f-paket").addEventListener("submit", async (e) => {
    e.preventDefault();
    const ad = $("#p-ad").value.trim(); if (!ad) return toast("Paket adını yazın");
    try {
      busy("Kaydediliyor…");
      await paketYukle();
      const id = pDuz ? pDuz.id : "p" + Date.now().toString(36);
      const eski = paketler.find((x) => x.id === id);
      const kayit = Object.assign({}, eski || {}, { id, title: ad, price: $("#p-fiyat").value.trim(),
        items: $("#p-maddeler").value.split("\n").map((s) => s.trim()).filter(Boolean),
        featured: $("#p-one").checked, etiket: $("#p-one").checked ? ($("#p-etiket").value.trim() || "En çok tercih edilen") : "", gizli: $("#p-gizli").checked });
      const yeni = eski ? paketler.map((x) => (x.id === id ? kayit : x)) : paketler.concat([kayit]);
      await paketYaz((eski ? "Paket güncellendi: " : "Paket eklendi: ") + ad, yeni);
      busy(); toast("Kaydedildi · sitede 1–2 dk içinde görünür"); paketListele(); goster("v-liste");
    } catch (err) { busy(); alert("Kaydedilemedi. " + hataMetni(err)); }
  });
  $("#b-paket-sil").addEventListener("click", async () => {
    if (!pDuz || !confirm(`“${pDuz.title}” paketi silinsin mi? (Geçici kaldırmak için “Sitede gizle” kullanabilirsiniz.)`)) return;
    try { busy("Siliniyor…"); await paketYukle(); await paketYaz("Paket silindi: " + pDuz.title, paketler.filter((x) => x.id !== pDuz.id)); busy(); toast("Silindi"); paketListele(); goster("v-liste"); }
    catch (err) { busy(); alert("Silinemedi. " + hataMetni(err)); }
  });

  // ---------- Bakım fiyatları ----------
  const BDOSYA = "data/bakim.json";
  const IKONLAR = [["air-vent", "Klima", "#ff3b30"], ["washing-machine", "Çamaşır / Bulaşık", "#007aff"], ["refrigerator", "Buzdolabı", "#5ac8fa"],
    ["laptop", "Bilgisayar", "#34c759"], ["smartphone", "Telefon", "#ff9500"], ["tv", "TV", "#af52de"], ["cctv", "Kamera", "#ff3b30"],
    ["siren", "Alarm", "#af52de"], ["flame", "Yangın", "#ff6a00"], ["network", "Network", "#5856d6"], ["cog", "Makina", "#8e8e93"], ["wrench", "Genel servis", "#ff9500"]];
  $("#k-ikon").innerHTML = IKONLAR.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
  let bakimlar = [], bSha = null, bDuz = null;
  async function bakimYukle() {
    $("#bakim-bilgi").textContent = "Yükleniyor…";
    try { const j = await gh(BDOSYA); bSha = j.sha; bakimlar = JSON.parse(b64Oku(j.content)); if (!Array.isArray(bakimlar)) bakimlar = []; }
    catch (e) { if (e.status === 404) { bakimlar = []; bSha = null; } else { $("#bakim-bilgi").textContent = hataMetni(e); return; } }
    bakimListele();
  }
  function bakimListele() {
    $("#bakim-bilgi").textContent = `${bakimlar.length} kalem · ${bakimlar.filter((b) => !b.gizli).length} sitede`;
    $("#bakim-liste").innerHTML = bakimlar.length ? bakimlar.map((b, i) => `
      <div class="card admin-item pkg-item">
        <span class="sira">
          <button type="button" data-b="yukari" data-i="${i}" ${i === 0 ? "disabled" : ""} aria-label="Yukarı taşı">▲</button>
          <button type="button" data-b="asagi" data-i="${i}" ${i === bakimlar.length - 1 ? "disabled" : ""} aria-label="Aşağı taşı">▼</button>
        </span>
        <span class="bk-ico" style="background:${esc(b.color || "#8e8e93")}">${icon(b.ico || "wrench")}</span>
        <button type="button" class="ai-info pkg-ac" data-b="ac" data-i="${i}"><b>${esc(b.title)}</b>
          <small>${esc(b.price || "Fiyat yok")}${b.sub ? " · " + esc(b.sub) : ""}</small>
          ${b.gizli ? `<span class="ai-tags"><i class="t hid">${icon("eye-off")} Gizli</i></span>` : ""}</button>
        <span class="chev">${icon("pencil")}</span>
      </div>`).join("") : `<div class="card pad"><p class="muted" style="margin:0">Henüz kalem yok.</p></div>`;
  }
  async function bakimYaz(mesaj, yeni) {
    const govde = { message: mesaj, content: b64Yaz(JSON.stringify(yeni, null, 2) + "\n"), branch: BRANCH };
    if (bSha) govde.sha = bSha;
    const j = await gh(BDOSYA, { method: "PUT", body: govde });
    bSha = j.content.sha; bakimlar = yeni;
  }
  $("#bakim-liste").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-b]"); if (!b) return;
    const i = Number(b.dataset.i);
    if (b.dataset.b === "ac") return bakimAc(bakimlar[i]);
    const j = b.dataset.b === "yukari" ? i - 1 : i + 1;
    if (j < 0 || j >= bakimlar.length) return;
    const yeni = bakimlar.slice(); [yeni[i], yeni[j]] = [yeni[j], yeni[i]];
    try { busy("Sıra kaydediliyor…"); await bakimYaz("Bakım fiyatları sırası değişti", yeni); busy(); bakimListele(); toast("Sıra kaydedildi"); }
    catch (err) { busy(); alert("Kaydedilemedi. " + hataMetni(err)); bakimYukle(); }
  });
  $("#b-yeni-bakim").addEventListener("click", () => bakimAc(null));
  $("#b-bakim-geri").addEventListener("click", () => goster("v-liste"));
  function bakimAc(b) {
    bDuz = b || null;
    $("#bakim-baslik").textContent = b ? "Kalemi Düzenle" : "Yeni Kalem";
    $("#k-ad").value = b ? b.title : ""; $("#k-fiyat").value = b ? b.price || "" : ""; $("#k-alt").value = b ? b.sub || "" : "";
    $("#k-ikon").value = b && IKONLAR.some((x) => x[0] === b.ico) ? b.ico : "wrench";
    $("#k-gizli").checked = !!(b && b.gizli);
    $("#b-bakim-sil").hidden = !b;
    goster("v-bakim");
  }
  $("#f-bakim").addEventListener("submit", async (e) => {
    e.preventDefault();
    const ad = $("#k-ad").value.trim(); if (!ad) return toast("Hizmet adını yazın");
    try {
      busy("Kaydediliyor…");
      await bakimYukle();
      const id = bDuz ? bDuz.id : "b" + Date.now().toString(36);
      const eski = bakimlar.find((x) => x.id === id);
      const ik = IKONLAR.find((x) => x[0] === $("#k-ikon").value) || IKONLAR[IKONLAR.length - 1];
      const kayit = Object.assign({}, eski || {}, { id, title: ad, price: $("#k-fiyat").value.trim(), sub: $("#k-alt").value.trim(),
        ico: ik[0], color: eski && eski.ico === ik[0] && eski.color ? eski.color : ik[2], gizli: $("#k-gizli").checked });
      const yeni = eski ? bakimlar.map((x) => (x.id === id ? kayit : x)) : bakimlar.concat([kayit]);
      await bakimYaz((eski ? "Bakım fiyatı güncellendi: " : "Bakım kalemi eklendi: ") + ad, yeni);
      busy(); toast("Kaydedildi · sitede 1–2 dk içinde görünür"); bakimListele(); goster("v-liste");
    } catch (err) { busy(); alert("Kaydedilemedi. " + hataMetni(err)); }
  });
  $("#b-bakim-sil").addEventListener("click", async () => {
    if (!bDuz || !confirm(`“${bDuz.title}” silinsin mi? (Geçici kaldırmak için “Sitede gizle” kullanabilirsiniz.)`)) return;
    try { busy("Siliniyor…"); await bakimYukle(); await bakimYaz("Bakım kalemi silindi: " + bDuz.title, bakimlar.filter((x) => x.id !== bDuz.id)); busy(); toast("Silindi"); bakimListele(); goster("v-liste"); }
    catch (err) { busy(); alert("Silinemedi. " + hataMetni(err)); }
  });

  basla();
})();
