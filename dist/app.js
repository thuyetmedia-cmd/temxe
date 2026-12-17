const nav = document.querySelector("#main-nav");
const menu = document.querySelector(".menu-toggle");

function closeMenu() {
  if (!nav || !menu) return;
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Mở menu");
}

menu?.addEventListener("click", () => {
  const open = !nav.classList.contains("open");
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
});
nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
window.addEventListener("resize", () => { if (window.innerWidth > 760) closeMenu(); });

const themeToggle = document.querySelector("[data-theme-toggle]");
const themeIcon = themeToggle?.querySelector("use");
const themeLabel = themeToggle?.querySelector("[data-theme-label]");
function setTheme(theme, persist = false) {
  const nextTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = nextTheme;
  const targetTheme = nextTheme === "dark" ? "light" : "dark";
  themeIcon?.setAttribute("href", targetTheme === "dark" ? "#moon" : "#sun");
  if (themeLabel) themeLabel.textContent = targetTheme === "dark" ? "Tối" : "Sáng";
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(nextTheme === "dark"));
    themeToggle.setAttribute("aria-label", "Chuyển sang giao diện " + (targetTheme === "dark" ? "tối" : "sáng"));
    themeToggle.setAttribute("title", "Chuyển sang giao diện " + (targetTheme === "dark" ? "tối" : "sáng"));
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", nextTheme === "dark" ? "#0b110c" : "#f4f9ef");
  if (persist) {
    try { localStorage.setItem("mana-theme", nextTheme); } catch {}
  }
}
const initialTheme = ["light", "dark"].includes(document.documentElement.dataset.theme)
  ? document.documentElement.dataset.theme
  : document.body.classList.contains("promo-page") ? "dark" : "light";
setTheme(initialTheme);
themeToggle?.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true);
});

const folderToggle = document.querySelector("[data-folder-toggle]");
const coverArt = folderToggle?.closest(".cover-art");
const decalBurst = document.querySelector("[data-decal-burst]");
let burstCloseTimer;
let burstResetTimer;
let burstPulseTimer;
let burstStyleIndex = 0;
function nextBurstStyle() {
  burstStyleIndex = burstStyleIndex % 3 + 1;
  coverArt.classList.remove("burst-style-1", "burst-style-2", "burst-style-3");
  coverArt.classList.add("burst-style-" + burstStyleIndex);
}
function setBurstOpen(open) {
  coverArt?.classList.toggle("is-open", open);
  folderToggle?.setAttribute("aria-expanded", String(open));
  if (decalBurst) decalBurst.setAttribute("aria-hidden", String(!open));
}
function triggerDecalBurst() {
  if (!coverArt || !folderToggle) return;
  const alreadyOpen = coverArt.classList.contains("is-open");
  window.clearTimeout(burstCloseTimer);
  window.clearTimeout(burstResetTimer);
  window.clearTimeout(burstPulseTimer);
  coverArt.classList.remove("is-closing");
  nextBurstStyle();
  if (alreadyOpen) {
    coverArt.classList.remove("is-reburst");
    void coverArt.offsetWidth;
    coverArt.classList.add("is-reburst");
    burstPulseTimer = window.setTimeout(() => coverArt.classList.remove("is-reburst"), 560);
  } else {
    void coverArt.offsetWidth;
    setBurstOpen(true);
  }
  burstCloseTimer = window.setTimeout(() => {
    setBurstOpen(false);
    coverArt.classList.add("is-closing");
    burstResetTimer = window.setTimeout(() => coverArt.classList.remove("is-closing"), 900);
  }, 1750);
}
coverArt?.addEventListener("click", triggerDecalBurst);

const motion = document.querySelector("[data-motion-toggle]");
function setMotionPaused(paused) {
  document.body.classList.toggle("motion-paused", paused);
  if (motion) {
    motion.setAttribute("aria-pressed", String(paused));
    motion.textContent = paused ? "Bật chuyển động" : "Tạm dừng chuyển động";
  }
}
try { setMotionPaused(localStorage.getItem("mana-motion-paused") === "1"); } catch {}
motion?.addEventListener("click", () => {
  const paused = !document.body.classList.contains("motion-paused");
  setMotionPaused(paused);
  try { localStorage.setItem("mana-motion-paused", paused ? "1" : "0"); } catch {}
});

const qrDialog = document.querySelector("#qr-zalo");
let qrTrigger;
function openQr(context, trigger) {
  if (!qrDialog || typeof qrDialog.showModal !== "function") return false;
  try {
    document.querySelector("#qr-context").textContent = context;
    if (!qrDialog.open) qrDialog.showModal();
    qrTrigger = trigger;
    return true;
  } catch {
    return false;
  }
}
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-qr]");
  if (!trigger) return;
  const action = trigger.dataset.qr;
  const product = trigger.dataset.product;
  if (openQr(product ? action + " · " + product : action, trigger)) event.preventDefault();
});
qrDialog?.querySelector("[data-qr-close]")?.addEventListener("click", () => qrDialog.close());
qrDialog?.addEventListener("click", (event) => {
  if (event.target !== qrDialog) return;
  const box = qrDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) qrDialog.close();
});
qrDialog?.addEventListener("close", () => {
  qrTrigger?.focus({ preventScroll: true });
  qrTrigger = undefined;
});

const adviceDialog = document.querySelector("#advice-dialog");
let adviceTrigger;
document.querySelector("[data-advice-open]")?.addEventListener("click", (event) => {
  if (!adviceDialog || typeof adviceDialog.showModal !== "function") return;
  try {
    adviceDialog.showModal();
    adviceTrigger = event.currentTarget;
    event.preventDefault();
  } catch {
    // The contact section remains available as a fallback.
  }
});
adviceDialog?.querySelector("[data-advice-close]")?.addEventListener("click", () => adviceDialog.close());
adviceDialog?.addEventListener("click", (event) => {
  if (event.target !== adviceDialog) return;
  const box = adviceDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) adviceDialog.close();
});
adviceDialog?.addEventListener("close", () => {
  if (!qrDialog?.open) adviceTrigger?.focus({ preventScroll: true });
});
document.querySelector("#advice-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const context = data.get("need") + " · " + data.get("model");
  adviceDialog.close();
  if (!openQr(context, adviceTrigger)) window.location.hash = "lien-he";
});
