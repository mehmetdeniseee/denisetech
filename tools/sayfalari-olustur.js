// Her sayfa için ayrı, Google'ın okuyabileceği HTML üretir: index.html, servis/, endustri/ ... + sitemap.xml + 404.html
// Kullanım (site klasöründe):  node tools/sayfalari-olustur.js
// index.html, css veya js değiştirildikten sonra yeniden çalıştırın.
const fs = require("fs"), path = require("path"), http = require("http"), vm = require("vm");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "..");
process.chdir(ROOT);

const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync("js/data.js", "utf8"), ctx);
const { SITE, SEO } = ctx.window;
const ROUTE_IDS = [...fs.readFileSync("js/app.js", "utf8").matchAll(/\{ id: "([a-z-]+)", title:/g)].map((m) => m[1]);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const MARK = /<!--ON-->[\s\S]*?<!--\/ON-->/;
// CSS/JS değişince telefonlar eski dosyayı önbellekten göstermesin: adrese içerik sürümü ekle (?v=...)
const ver = (f) => require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
const template = fs.readFileSync("index.html", "utf8").replace(MARK, "<!--ON--><!--/ON-->")
  .replace(/(href|src)="((?:css|js)\/[\w.-]+\.(?:css|js))(?:\?v=\w+)?"/g, (m, attr, f) => `${attr}="${f}?v=${ver(f)}"`);

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".webmanifest": "application/manifest+json", ".xml": "application/xml" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  if (p === "/index.html") return res.end(template); // ön-render içermeyen temiz şablon
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader("Content-Type", TYPES[path.extname(f)] || "application/octet-stream");
  res.end(fs.readFileSync(f));
});

function page(id, body, base) {
  const seo = SEO[id] || {}, url = SITE.url + (id === "home" ? "" : id + "/");
  let h = template;
  const set = (re, val) => { if (!re.test(h)) throw new Error("bulunamadı: " + re); h = h.replace(re, val); };
  if (base) h = h.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n  <base href="${base}">`);
  set(/<title>[^<]*<\/title>/, `<title>${esc(seo.title)}</title>`);
  set(/(<meta name="description" content=")[^"]*/, `$1${esc(seo.desc || "")}`);
  set(/(<link rel="canonical" href=")[^"]*/, `$1${url}`);
  set(/(<meta property="og:title" content=")[^"]*/, `$1${esc(seo.title)}`);
  set(/(<meta property="og:description" content=")[^"]*/, `$1${esc(seo.desc || "")}`);
  set(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
  if (seo.noindex || base === new URL(SITE.url).pathname) h = h.replace("</title>", '</title>\n  <meta name="robots" content="noindex">');
  return h.replace(MARK, `<!--ON-->${body}<!--/ON-->`);
}

(async () => {
  await new Promise((r) => server.listen(0, r));
  const origin = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1180, height: 900 } });
  const errors = []; tab.on("pageerror", (e) => errors.push(e.message));
  const bodies = {};
  for (const id of ROUTE_IDS) {
    await tab.goto(origin + (id === "home" ? "" : "#" + id));
    await tab.waitForFunction((want) => location.pathname === want, id === "home" ? "/" : `/${id}/`);
    bodies[id] = await tab.$eval("#page", (el) => el.innerHTML);
  }
  await browser.close(); server.close();
  if (errors.length) throw new Error("Sayfa hatası: " + errors.join("; "));

  const today = new Date().toISOString().slice(0, 10), urls = [];
  for (const id of ROUTE_IDS) {
    const file = id === "home" ? "index.html" : `${id}/index.html`;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, page(id, bodies[id], id === "home" ? null : "../"));
    if (!(SEO[id] || {}).noindex) urls.push(SITE.url + (id === "home" ? "" : id + "/"));
    console.log("✓", file);
  }
  fs.writeFileSync("404.html", page("home", bodies.home, new URL(SITE.url).pathname));
  fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u, i) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod><priority>${i ? "0.8" : "1.0"}</priority></url>`).join("\n") + "\n</urlset>\n");
  console.log("✓ 404.html, sitemap.xml (" + urls.length + " adres)");
})().catch((e) => { console.error(e); process.exit(1); });
