import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { models, productsFor, imagePath } from "./catalog.mjs";

const dist = resolve("dist");
const fail = (message) => { throw new Error(message); };
const pages = ["index.html", "loi-ich.html", "uu-dai-tiktok.html", ...readdirSync(resolve(dist, "san-pham")).filter((f) => f.endsWith(".html")).map((f) => "san-pham/" + f)];
const productCount = models.reduce((sum, model) => sum + productsFor(model).length, 0);
const expectedPages = 3 + models.length + productCount;
if (pages.length !== expectedPages) fail("Expected " + expectedPages + " pages, found " + pages.length);
const titles = new Set();
const canonicals = new Set();
for (const page of pages) {
  const file = resolve(dist, page);
  const html = readFileSync(file, "utf8");
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!title || titles.has(title)) fail("Missing or duplicate title: " + page);
  if (!canonical || canonicals.has(canonical)) fail("Missing or duplicate canonical: " + page);
  titles.add(title);
  canonicals.add(canonical);
  if (!/<meta name="description" content="[^"]+"/.test(html) || /\{\{[A-Z_]+\}\}/.test(html)) fail("Invalid metadata: " + page);
  if (html.includes("Chọn dòng xe để xem 8 mẫu tem và mở chi tiết từng mẫu.") || html.includes("Xem chi tiết")) fail("Old catalog copy: " + page);
  const cards = (html.match(/class="product-card"/g) || []).length;
  const detail = html.includes('class="product-detail grid-field"') ? 1 : 0;
  for (const action of ["purchase-file", "purchase-tem"]) {
    if ((html.match(new RegExp('class="' + action + '"', "g")) || []).length !== cards + detail) fail("Missing purchase links: " + page);
  }
  for (const action of ["Mua file", "Mua tem"]) {
    if ((html.match(new RegExp('data-qr="' + action + '"', "g")) || []).length !== cards + detail) fail("Missing QR action: " + page);
  }
  if (!html.includes('id="qr-zalo"') || !html.includes('data-qr="Chat Zalo"')) fail("Missing QR dialog: " + page);
  if (page === "index.html" && !html.includes('src="assets/mana-cover-interactive.webp"')) fail("Missing new cover image");
  if (!html.includes('lime-theme.css')) fail("Missing green theme: " + page);
  if (!html.includes('href="tel:0394007899"') || !html.includes('href="https://zalo.me/0394007899"')) fail("Missing contact: " + page);
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const url = match[1].split(/[?#]/)[0];
    if (!url || /^(?:https?:|mailto:|tel:|data:)/.test(url)) continue;
    const target = resolve(dirname(file), url);
    const candidates = [target, target + ".html", resolve(target, "index.html")];
    if (!candidates.some((candidate) => existsSync(candidate) && statSync(candidate).isFile())) fail("Broken link in " + page + " → " + url);
  }
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(match[1]);
}
for (const model of models) {
  const products = productsFor(model);
  const html = readFileSync(resolve(dist, "san-pham", model.slug + ".html"), "utf8");
  if ((html.match(/class="product-card"/g) || []).length !== products.length) fail("Wrong count: " + model.slug);
  products.forEach((_, i) => {
    const file = resolve(dist, imagePath(model, i));
    if (!existsSync(file) || statSync(file).size < 1000) fail("Invalid image: " + file);
  });
}
const sitemap = readFileSync(resolve(dist, "sitemap.xml"), "utf8");
if ((sitemap.match(/<loc>/g) || []).length !== pages.length) fail("Sitemap count mismatch");
for (const canonical of canonicals) if (!sitemap.includes("<loc>" + canonical + "</loc>")) fail("Missing sitemap entry: " + canonical);
console.log("Verified " + pages.length + " pages, " + productCount + " images, local links, metadata and sitemap.");
