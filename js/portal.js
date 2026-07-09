/* ═══════════════════════════════════════════════════════════
   JML — Portal interactions
   ═══════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  const hasGSAP = typeof gsap !== "undefined";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Split titles into chars */
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.textContent;
    el.textContent = "";
    [...text].forEach((c) => {
      if (c === " " || c === " ") { el.appendChild(document.createTextNode(" ")); return; }
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = c;
      el.appendChild(s);
    });
  });

  /* Preloader */
  const preloader = document.getElementById("preloader");
  const fill = document.getElementById("preloaderFill");
  const count = document.getElementById("preloaderCount");
  let p = 0, loaded = false;
  const tick = setInterval(() => {
    const target = loaded ? 100 : 90;
    p += (target - p) * (loaded ? 0.3 : 0.06) + 0.3;
    if (p >= 100) p = 100;
    fill.style.width = p + "%";
    count.textContent = Math.round(p) + "%";
    if (p === 100) { clearInterval(tick); setTimeout(reveal, 220); }
  }, 40);
  window.addEventListener("load", () => (loaded = true));
  setTimeout(() => (loaded = true), 3500);

  function reveal() {
    preloader.classList.add("is-done");
    setTimeout(() => preloader.remove(), 1000);
    if (!hasGSAP || reduceMotion) return;
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.from(".half-photo", { xPercent: -100, duration: 1, ease: "power3.inOut" }, 0)
      .from(".half-studio", { xPercent: 100, duration: 1, ease: "power3.inOut" }, 0)
      .from(".portal-logo", { y: -30, opacity: 0, duration: 0.8 }, 0.4)
      .from(".portal-tagline", { y: 10, opacity: 0, duration: 0.6 }, 0.6)
      .from(".half-content > *", { y: 30, opacity: 0, stagger: 0.06, duration: 0.7 }, 0.6)
      .from(".portal-hint, .portal-foot", { opacity: 0, duration: 0.6 }, 0.9);
  }

  /* WhatsApp links */
  const waMsg = "Hi JML! I'd love to know more about your photography & videography.";
  const fab = document.getElementById("waFab");
  const footWa = document.getElementById("footWa");
  if (window.JML) {
    if (fab) fab.href = window.JML.waHref(waMsg);
    if (footWa) footWa.href = window.JML.waHref(waMsg);
  }

  /* Cursor */
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
    let rx = 0, ry = 0, tx = 0, ty = 0;
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.left = tx + "px"; dot.style.top = ty + "px";
    });
    (function follow() {
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      requestAnimationFrame(follow);
    })();
    document.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
    });
  }

  document.getElementById("year").textContent = new Date().getFullYear();
})();
