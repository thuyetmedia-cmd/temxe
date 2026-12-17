import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { models, styles, productsFor, number, productSlug, imagePath } from "./catalog.mjs";

const base = "https://mana-decal-studio.versatilehost2.chatgpt.site/";
const dist = resolve("dist");
const shell = readFileSync("src/shell.html", "utf8");
const hero = readFileSync("src/hero.html", "utf8");
const esc = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const modelUrl = (model) => "san-pham/" + model.slug + ".html";
const productUrl = (model, index) => "san-pham/" + productSlug(model, index) + ".html";
const productName = (model, index) => productsFor(model)[index].name;
const publicPath = (path) => path === "index.html" ? "" : path.replace(/\.html$/, "");
const hasNamedProducts = (model) => model.slug === "exciter-150" || model.slug === "exciter-155" || model.slug === "air-blade-160" || model.slug === "wave-110";

function writePage(path, options) {
  const root = path.includes("/") ? "../" : "";
  const canonical = base + publicPath(path);
  const schema = options.schema ? '<script type="application/ld+json">' + JSON.stringify(options.schema).replace(/</g, "\\u003c") + "</script>" : "";
  const values = {
    TITLE: esc(options.title), DESCRIPTION: esc(options.description), CANONICAL: esc(canonical),
  OGIMAGE: esc(base + (options.image || "assets/mana-cover-interactive.webp")), OGTYPE: options.product ? "product" : "website",
    ROOT: root, BODY: options.body, BODYCLASS: options.bodyClass || "inner-page",
    SCHEMA: schema, NAV_HOME: options.nav === "home" ? 'class="active" aria-current="page"' : "",
    NAV_PRODUCTS: options.nav === "products" ? 'class="active"' : "",
    NAV_BENEFITS: options.nav === "benefits" ? 'class="active" aria-current="page"' : "",
    NAV_PROMO: options.nav === "promo" ? 'class="active" aria-current="page"' : ""
  };
  const html = shell.replace(/\{\{([A-Z_]+)\}\}/g, (_, key) => values[key] ?? "")
    .replace(/href="([^"]*?)\.html(?=[#?"])/g, (_, path) =>
      'href="' + (path.endsWith("index") ? (path.slice(0, -5) || "./") : path));
  writeFileSync(resolve(dist, path), html, "utf8");
}

function ribbon() {
  return '<div class="ribbon-art" aria-hidden="true"><svg viewBox="0 0 1800 340" preserveAspectRatio="xMidYMid slice">' +
    '<g class="ribbon-motion"><path d="M -250 300 L 235 72 Q 265 57 300 72 L 670 250 Q 705 265 740 246 L 1110 68 Q 1140 54 1175 72 L 1540 246 Q 1580 263 1620 244 L 1990 70" fill="none" stroke="#537b11" stroke-width="82"/>' +
    '<path id="ribbon-path" d="M -250 285 L 235 57 Q 265 42 300 57 L 670 235 Q 705 250 740 231 L 1110 53 Q 1140 39 1175 57 L 1540 231 Q 1580 248 1620 229 L 1990 55" fill="none" stroke="#b6f600" stroke-width="66"/>' +
    '<text fill="#10170a" font-size="27" font-weight="900" letter-spacing="1.5"><textPath href="#ribbon-path" startOffset="0%">' +
    Array(12).fill("MANA DECAL - THIẾT KẾ TEM XE ★ ").join("") + '</textPath></text></g></svg></div>';
}

function modelNav(active, root) {
  return '<nav class="model-nav" aria-label="Chọn dòng xe">' + models.map((model) =>
    '<a class="model-tab' + (active.slug === model.slug ? " selected" : "") + '" ' +
    (active.slug === model.slug ? 'aria-current="true" ' : "") + 'href="' + root + modelUrl(model) + '#mau-tem">' +
    '<span>' + esc(model.name) + '</span><small>' + productsFor(model).length + ' mẫu</small></a>'
  ).join("") + "</nav>";
}

function purchaseLinks(model, index) {
  const name = esc(hasNamedProducts(model) ? productName(model, index) : model.name + " · Mẫu " + number(index));
  return '<div class="purchase-actions">' +
    '<a class="purchase-file" href="#lien-he" data-qr="Mua file" data-product="' + name + '" aria-haspopup="dialog" aria-controls="qr-zalo" aria-label="Mua file ' + name + ' qua Zalo">Mua file</a>' +
    '<a class="purchase-tem" href="#lien-he" data-qr="Mua tem" data-product="' + name + '" aria-haspopup="dialog" aria-controls="qr-zalo" aria-label="Mua tem ' + name + ' qua Zalo">Mua tem</a></div>';
}

function productCard(model, index, root) {
  const product = productsFor(model)[index];
  const title = hasNamedProducts(model) ? product.name : "Mẫu " + number(index) + " · " + product.color;
  const artClass = hasNamedProducts(model) ? " product-art" : "";
  return '<article class="product-card"><a class="product-image-link' + artClass + '" href="' + root + productUrl(model, index) + '" aria-label="Xem ' + esc(product.name) + '">' +
    '<img class="' + (hasNamedProducts(model) ? "product-art" : "") + '" src="' + root + imagePath(model, index) + '" width="506" height="335" loading="lazy" alt="' +
    esc("Minh họa " + product.name) + '">' +
    '</a><div class="product-card-copy"><span class="product-model">' + esc(model.maker + " " + model.name) + '</span>' +
    '<h3>' + esc(title) + '</h3>' + purchaseLinks(model, index) + '</div></article>';
}

function catalog(model, root, home) {
  const products = productsFor(model);
  const heading = home
    ? '<div class="eyebrow section-eyebrow"><span class="square-mark"></span> DANH MỤC SẢN PHẨM</div><h2 id="catalog-title">MẪU TEM NỔI BẬT</h2>'
    : '<nav class="breadcrumb" aria-label="Đường dẫn"><a href="../index.html">Trang chủ</a><span> / </span><a href="../index.html#mau-tem">Sản phẩm</a><span> / </span><span aria-current="page">' + esc(model.name) + '</span></nav>' +
      '<div class="eyebrow section-eyebrow"><span class="square-mark"></span> ' + esc(model.maker) + '</div><h1 id="catalog-title">TEM XE ' + esc(model.name.toUpperCase()) + '</h1>';
  return '<section id="mau-tem" class="catalog-section grid-field" aria-labelledby="catalog-title"><div class="wrap catalog-inner">' +
    '<div class="catalog-heading">' + heading + '</div>' +
    modelNav(model, root) +
    '<div class="catalog-subheading"><h2>Tem xe ' + esc(model.name) + '</h2><span>' + products.length + ' mẫu</span></div>' +
    '<div class="product-grid">' + products.map((_, i) => productCard(model, i, root)).join("") + '</div>' +
    '<p class="catalog-note">Hình ảnh minh họa ý tưởng. Khi nhắn Zalo, bạn có thể gửi tên dòng xe và số mẫu để shop hỗ trợ.</p>' +
    '</div></section>';
}

const benefits = [
  ["Phom tem chuẩn từng đời xe", "Khuôn tem được đo đạc và tinh chỉnh trực tiếp theo dáng dàn áo thực tế. Dán lên xe ôm khít từng đường cong, không hụt mí hay lệch góc; thợ mua file về có thể in cắt ngay mà không mất công căn chỉnh lại."],
  ["Thiết kế & phối màu theo gu riêng", "Hỗ trợ đổi màu theo màu sơn hoặc giấy tờ xe, thêm tên, số, logo theo yêu cầu. Bạn được xem trước bản phối thực tế và chỉnh sửa đến khi ưng ý trước khi chốt in hoặc xuất file."],
  ["File vector gốc, chuẩn thông số in ấn", "File thiết kế sạch nét, tách lớp rõ ràng, không vỡ hình khi phóng to thu nhỏ và đi kèm sẵn đường bế. Phù hợp cho cả anh em thiết kế lẫn xưởng in tải về là xuất máy chạy được luôn."],
  ["Tem in sắc nét, bám chắc không hại sơn", "Tem thành phẩm sử dụng chất liệu decal dẻo dễ dán, mực in chuẩn màu và được cán màng bảo vệ chống trầy, hạn chế bay màu dưới nắng mưa. Khi cần đổi mẫu mới, lột ra sạch sẽ, không để lại keo chết trên sơn zin."]
];

function benefitCards() {
  return '<div class="benefit-cards">' + benefits.map(([title, detail], i) =>
    '<article class="benefit-card"><span class="benefit-number">' + number(i) + '</span><h3>' +
    esc(title) + '</h3><p>' + esc(detail) + '</p></article>'
  ).join("") + "</div>";
}

function contact(root = "") {
  return '<section id="lien-he" class="contact brand-contact"><div class="wrap contact-inner">' +
    '<div><div class="brand-kicker"><span></span> MANA DECAL</div><h2>LIÊN HỆ MANA DECAL</h2>' +
    '<p>Liên hệ để hỏi mua file thiết kế hoặc tem dán xe.</p><div class="contact-actions">' +
    '<a class="button brand-primary" href="tel:0394007899">Gọi 0394 007 899</a>' +
    '<a class="button brand-secondary" href="#lien-he" data-qr="Chat Zalo" aria-haspopup="dialog" aria-controls="qr-zalo">Chat Zalo</a></div></div>' +
    '<figure class="zalo-code"><img src="' + root + 'assets/zalo-qr.png" width="1000" height="1000" loading="lazy" alt="Mã QR Zalo do Mana Decal cung cấp">' +
    '<figcaption>Quét QR Zalo</figcaption></figure></div></section>';
}

function breadcrumb(items) {
  return '<nav class="breadcrumb" aria-label="Đường dẫn">' + items.map(([name, href]) =>
    href ? '<a href="' + href + '">' + esc(name) + '</a>' : '<span aria-current="page">' + esc(name) + '</span>'
  ).join('<span aria-hidden="true"> / </span>') + "</nav>";
}

function crumbs(items) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map(([name, url], i) => ({
      "@type": "ListItem", position: i + 1, name, item: base + publicPath(url)
    })) };
}

function collectionSchema(model) {
  const products = productsFor(model);
  return { "@context": "https://schema.org", "@type": "CollectionPage",
    name: "Tem xe " + model.name, url: base + publicPath(modelUrl(model)),
    mainEntity: { "@type": "ItemList", numberOfItems: products.length,
      itemListElement: products.map((_, i) => ({ "@type": "ListItem", position: i + 1,
        url: base + publicPath(productUrl(model, i)), name: productName(model, i) })) } };
}

function productBody(model, index) {
  const product = productsFor(model)[index];
  const related = [1, 2, 3, 4].map((offset) => productCard(model, (index + offset) % productsFor(model).length, "../")).join("");
  const artClass = hasNamedProducts(model) ? " product-art" : "";
  const crumbName = hasNamedProducts(model) ? product.name : "Mẫu " + number(index);
  return '<section class="product-detail grid-field"><div class="wrap">' +
    breadcrumb([["Trang chủ", "../index.html"], ["Sản phẩm", "../index.html#mau-tem"], [model.name, model.slug + ".html"], [crumbName, ""]]) +
    '<div class="detail-layout"><figure class="detail-photo"><img class="' + artClass.trim() + '" src="../' + imagePath(model, index) + '" width="506" height="335" alt="' +
    esc("Minh họa " + product.name) + '"><figcaption>Hình ảnh minh họa</figcaption></figure>' +
    '<div class="detail-copy"><div class="eyebrow section-eyebrow"><span class="square-mark"></span> ' + esc(model.maker + " " + model.name) + '</div>' +
    '<h1>' + esc(product.name) + '</h1><p class="detail-color">Phối màu ' + esc(product.color) + '</p><p>' +
    esc(product.detail) + '</p><p>Đối chiếu đời xe và bề mặt dàn áo trước khi chọn bộ tem.</p>' +
    purchaseLinks(model, index) +
    '<a class="back-link" href="' + model.slug + '.html#mau-tem">Xem đủ ' + productsFor(model).length + ' mẫu ' + esc(model.name) + '</a></div></div></div></section>' +
    '<section class="related-section grid-field"><div class="wrap"><div class="catalog-subheading"><h2>Mẫu khác cho ' +
    esc(model.name) + '</h2></div><div class="product-grid">' + related + '</div></div></section>' + contact("../");
}

const ribbonBand = () => '<div class="ribbon-band grid-field">' + ribbon() + '</div>';

const homeBody = hero.replace("{{MODEL_OPTIONS}}", models.map((model) =>
  '<option value="' + esc(model.name) + '">' + esc(model.name) + '</option>'
).join("")) + catalog(models[0], "", true) + ribbonBand() +
  '<section class="benefits-page grid-field" aria-labelledby="home-reasons"><div class="wrap benefits-inner">' +
  '<div class="benefits-heading"><div class="eyebrow section-eyebrow"><span class="square-mark"></span> MANA DECAL</div>' +
  '<h2 id="home-reasons">4 LÝ DO NÊN CHỌN TEM MANADECAL</h2><p>Từ tư vấn đến thiết kế file in, cùng bạn chọn bộ tem phù hợp.</p></div>' +
  benefitCards() + '<div class="reasons-guide"><a class="button button-dark" href="loi-ich.html">Xem hướng dẫn chọn tem</a></div></div></section>' + contact();

mkdirSync(resolve(dist, "san-pham"), { recursive: true });
writePage("index.html", { title: "ManaDecal - in ấn tạo mẫu tem xe | Tem decal xe máy", bodyClass: "home-page", image: "assets/mana-cover-interactive-v2.png",
  description: "Cập nhật các mẫu tem xe mới nhất trên thị trường. ManaDecal đề cao tính cá nhân hóa theo yêu cầu của chủ xe để tạo phong cách riêng.",
  body: homeBody, nav: "home", schema: { "@context": "https://schema.org", "@type": "WebSite", name: "Mana Decal", url: base } });

for (const model of models) {
  const products = productsFor(model);
  writePage(modelUrl(model), {
    title: "Tem xe " + model.name + " – " + products.length + " mẫu phối màu | Mana Decal",
    description: "Xem " + products.length + " mẫu tem decal " + model.maker + " " + model.name + " với các phối màu từ thể thao đến tối giản. Liên hệ Zalo Mana Decal để hỏi mua file hoặc tem.",
    image: imagePath(model, 0), body: catalog(model, "../", false) + ribbonBand() + contact("../"), nav: "products",
    schema: collectionSchema(model)
  });
  for (let i = 0; i < products.length; i++) {
    const name = productName(model, i);
    const description = name + " phối " + products[i].color.toLowerCase() + ". " + products[i].detail + " Liên hệ Mana Decal qua Zalo để hỏi mua file hoặc tem.";
    writePage(productUrl(model, i), {
      title: name + " · " + products[i].color + " | Mana Decal", description,
      image: imagePath(model, i), product: true, body: productBody(model, i), nav: "products",
      schema: [
        { "@context": "https://schema.org", "@type": "Product", name, description,
          image: base + imagePath(model, i), category: "Tem decal xe máy" },
        crumbs([["Trang chủ", ""], [model.name, modelUrl(model)], [hasNamedProducts(model) ? name : "Mẫu " + number(i), productUrl(model, i)]])
      ]
    });
  }
}

const benefitsBody = '<section class="benefits-page grid-field">' + ribbon() + '<div class="wrap benefits-inner">' +
  breadcrumb([["Trang chủ", "index.html"], ["Vì sao chọn ManaDecal", ""]]) +
  '<div class="benefits-heading"><div class="eyebrow section-eyebrow"><span class="square-mark"></span> MANA DECAL</div>' +
  '<h1>4 LÝ DO NÊN CHỌN TEM MANADECAL</h1><p>Thiết kế theo yêu cầu, bán tem thành phẩm và cung cấp file in cho khách lẻ, thợ và xưởng.</p></div>' +
  benefitCards() + '</div></section>' +
  '<section class="seo-guide"><div class="wrap guide-inner"><h2>CHỌN TEM XE MÁY PHÙ HỢP</h2>' +
  '<p>Khi tìm tem dán xe máy, hãy đối chiếu dòng xe, đời xe và hình dáng dàn áo. Decal xe máy có thể tạo sọc thể thao hoặc điểm nhấn tối giản tùy cách phối màu. Bề mặt dán cần sạch, khô và phẳng để tem bám đều.</p>' +
  '<h3>Tem xe theo từng dòng</h3><p>Chọn trang tương ứng để xem các mẫu phối màu của từng dòng xe.</p>' +
  '<div class="guide-links">' + models.map((m) => '<a href="' + modelUrl(m) + '">Tem xe ' + esc(m.name) + '</a>').join("") + '</div>' +
  '<h3>Cách chăm sóc tem sau khi dán</h3><p>Rửa xe nhẹ bằng khăn mềm và dung dịch phù hợp. Tránh chà mạnh ở mép tem hoặc phun nước áp lực cao sát mép. Hỏi shop về thời gian chờ trước khi rửa lần đầu.</p>' +
  '<h3>Câu hỏi thường gặp</h3><details><summary>Tem có dùng chung cho mọi đời xe không?</summary><p>Kích thước và dàn áo có thể thay đổi theo đời xe. Hãy gửi ảnh xe và năm sản xuất để shop kiểm tra mẫu phù hợp.</p></details>' +
  '<details><summary>Chọn tem bóng hay tem nhám?</summary><p>Tem bóng phản chiếu ánh sáng rõ hơn, còn tem nhám cho cảm giác dịu và ít phản chiếu. Hãy xem chất liệu thực tế trước khi chọn.</p></details>' +
  '</div></section>' + contact();
writePage("loi-ich.html", { title: "4 lý do chọn tem ManaDecal và cách chọn mẫu tem xe máy",
  description: "Tem đúng phom từng đời xe, thiết kế phối màu theo yêu cầu, file vector chuẩn in ấn và tem thành phẩm sắc nét từ ManaDecal.",
  body: benefitsBody, nav: "benefits", schema: { "@context": "https://schema.org", "@type": "Article",
    headline: "4 lý do nên chọn tem ManaDecal", url: base + "loi-ich", inLanguage: "vi" } });

const tiktokPromoBody = `<section class="tiktok-promo" aria-labelledby="tiktok-title">
  <div class="wrap tiktok-promo-wrap">
    <nav class="breadcrumb" aria-label="Đường dẫn"><a href="index.html">Trang chủ</a><span aria-hidden="true"> / </span><span aria-current="page">Ưu đãi TikTok</span></nav>
    <div class="tiktok-promo-hero">
      <div class="tiktok-promo-copy">
        <p class="tiktok-promo-kicker"><span class="tiktok-kicker-dot" aria-hidden="true"></span> ƯU ĐÃI DÀNH RIÊNG CHO FOLLOWER</p>
        <h1 id="tiktok-title">Follow TikTok,<br><span>giảm ngay 10%</span></h1>
        <p class="tiktok-promo-lead">Quét mã để theo dõi <strong>@manadecal</strong>. Khám phá mẫu tem mới, cách phối màu và hậu trường thiết kế từ Mana Decal.</p>
        <p class="tiktok-promo-detail">Khi đặt tem, nhắn shop rằng bạn đã follow TikTok để được hướng dẫn nhận ưu đãi giảm 10%.</p>
        <div class="tiktok-promo-actions">
          <a class="tiktok-button tiktok-button-primary" href="#tiktok-qr">Quét mã nhận ưu đãi <span aria-hidden="true">↓</span></a>
          <a class="tiktok-button tiktok-button-secondary" href="https://www.tiktok.com/@manadecal" target="_blank" rel="noopener noreferrer">Mở TikTok <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <div class="tiktok-promo-art" id="tiktok-qr">
        <span class="tiktok-float-icon tiktok-float-note" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 4v12.2a3.3 3.3 0 1 1-2-3V8.1l8-1.8v8.8a3.3 3.3 0 1 1-2-3V4.7L14 6z"/></svg></span>
        <span class="tiktok-float-icon tiktok-float-spark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 2 1.7 7.3L21 12l-7.3 1.7L12 21l-1.7-7.3L3 12l7.3-2.7z"/></svg></span>
        <span class="tiktok-float-icon tiktok-float-heart" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.1-8.8 11.1-8.8 11.1S3.2 13.9 3.2 8.8A4.3 4.3 0 0 1 12 6.9a4.3 4.3 0 0 1 8.8 1.9Z"/></svg></span>
        <div class="tiktok-qr-card">
          <span class="tiktok-discount-pill"><span aria-hidden="true">✦</span> FOLLOW &amp; SAVE 10%</span>
          <img src="assets/tiktok-qr.png" width="1250" height="1250" loading="lazy" alt="Mã QR TikTok Mana Decal, tài khoản @manadecal">
          <p><span class="tiktok-qr-note" aria-hidden="true">♪</span> Quét mã để follow <strong>@manadecal</strong></p>
        </div>
      </div>
    </div>
    <div class="tiktok-steps" aria-label="Cách nhận ưu đãi">
      <article><span class="tiktok-step-number">01</span><span class="tiktok-step-icon" aria-hidden="true">▦</span><h2>Quét mã</h2><p>Dùng camera điện thoại để mở kênh TikTok Mana Decal.</p></article>
      <article><span class="tiktok-step-number">02</span><span class="tiktok-step-icon tiktok-step-follow" aria-hidden="true">♥</span><h2>Nhấn Follow</h2><p>Theo dõi <strong>@manadecal</strong> để cập nhật mẫu tem và ý tưởng phối màu.</p></article>
      <article><span class="tiktok-step-number">03</span><span class="tiktok-step-icon" aria-hidden="true">%</span><h2>Nhận giảm 10%</h2><p>Nhắn shop khi đặt tem và cho biết bạn đã follow để được hướng dẫn áp dụng ưu đãi.</p></article>
    </div>
    <div class="tiktok-promo-footer"><p>Chọn mẫu tem bạn thích — phần ưu đãi để Mana Decal lo.</p><a href="index.html#mau-tem">Khám phá bộ sưu tập tem xe</a></div>
  </div>
</section>`;

writePage("uu-dai-tiktok.html", {
  title: "Follow TikTok nhận ưu đãi giảm 10% | Mana Decal",
  description: "Theo dõi TikTok @manadecal để xem mẫu tem xe mới và nhận ưu đãi giảm 10% khi đặt tem tại Mana Decal.",
  bodyClass: "promo-page", body: tiktokPromoBody, nav: "promo",
  schema: { "@context": "https://schema.org", "@type": "WebPage", name: "Ưu đãi TikTok giảm 10% | Mana Decal", url: base + "uu-dai-tiktok", inLanguage: "vi" }
});

const urls = ["", "loi-ich.html", "uu-dai-tiktok.html", ...models.map(modelUrl),
  ...models.flatMap((model) => productsFor(model).map((_, i) => productUrl(model, i)))];
writeFileSync(resolve(dist, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  urls.map((url) => "<url><loc>" + base + publicPath(url) + "</loc></url>").join("") + "</urlset>\n");
writeFileSync(resolve(dist, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + base + "sitemap.xml\n");
console.log("Generated " + urls.length + " pages and sitemap.");
