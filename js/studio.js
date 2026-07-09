/* ═══════════════════════════════════════════════════════════
   JML STUDIO — interactions & motion
   ═══════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const hasGSAP = typeof gsap !== "undefined";
  const hasST = typeof ScrollTrigger !== "undefined";
  const hasLenis = typeof Lenis !== "undefined";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hasGSAP && hasST) gsap.registerPlugin(ScrollTrigger);

  /* Smooth scroll */
  let lenis = null;
  if (hasLenis && !reduceMotion) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })();
    if (hasST) lenis.on("scroll", ScrollTrigger.update);
  }
  function scrollTo(target) {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -70, duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth" });
  }
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); closeMenu(); scrollTo(id); }
    });
  });

  /* Split text */
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.textContent;
    el.textContent = "";
    [...text].forEach((c) => {
      if (c === " " || c === " ") { el.appendChild(document.createTextNode(" ")); return; }
      const s = document.createElement("span");
      s.className = "ch"; s.textContent = c; el.appendChild(s);
    });
  });

  /* WhatsApp wiring */
  const waIntro = "Hi JML Studio! I'd like to enquire about videography.";
  if (window.JML) {
    ["waFab", "heroWa", "workWa", "contactWa", "lbWa"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = window.JML.waHref(waIntro);
    });
  }

  /* Preloader */
  const preloader = document.getElementById("preloader");
  const fill = document.getElementById("preloaderFill");
  const count = document.getElementById("preloaderCount");
  let p = 0, loaded = false;
  const tick = setInterval(() => {
    const target = loaded ? 100 : 90;
    p += (target - p) * (loaded ? 0.3 : 0.06) + 0.25;
    if (p >= 100) p = 100;
    fill.style.width = p + "%"; count.textContent = Math.round(p) + "%";
    if (p === 100) { clearInterval(tick); setTimeout(finish, 220); }
  }, 40);
  window.addEventListener("load", () => (loaded = true));
  setTimeout(() => (loaded = true), 4500);

  function finish() {
    preloader.classList.add("is-done");
    document.body.classList.add("is-ready");
    setTimeout(() => preloader.remove(), 1100);
    heroIntro();
  }

  function heroIntro() {
    if (!hasGSAP || reduceMotion) return;
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.from(".hero-kicker span", { yPercent: 120, duration: 0.8 })
      .from(".hero-title .line .ch", { yPercent: 110, opacity: 0, stagger: 0.03, duration: 0.9 }, "-=0.4")
      .from(".hero-title .line-italic", { opacity: 0, x: -20, duration: 0.6 }, "-=0.7")
      .from(".hero-sub", { y: 20, opacity: 0, duration: 0.7 }, "-=0.5")
      .from(".hero-ctas > *", { y: 20, opacity: 0, stagger: 0.1, duration: 0.6 }, "-=0.4")
      .from(".rec-badge, .timecode, .scroll-cue", { opacity: 0, duration: 0.6 }, "-=0.3");
  }

  /* Scroll reveals */
  if (hasGSAP && hasST && !reduceMotion) {
    [
      [".svc-card", ".svc-grid"],
      [".frame", ".frames"],
      [".pkg-card", ".pkg-grid"],
      [".process-step", ".process"],
      [".contact-left > *", ".contact-grid"],
      [".contact-form", ".contact-grid"],
    ].forEach(([sel, trigger]) => {
      gsap.from(sel, {
        scrollTrigger: { trigger, start: "top 82%" },
        y: 46, opacity: 0, stagger: 0.09, duration: 0.9, ease: "power3.out", clearProps: "transform",
      });
    });
    document.querySelectorAll(".mega-title, .contact-title").forEach((t) => {
      gsap.from(t.querySelectorAll(".ch"), {
        scrollTrigger: { trigger: t, start: "top 85%" },
        yPercent: 110, opacity: 0, stagger: 0.02, duration: 0.8, ease: "power4.out",
      });
    });
    gsap.from(".footer-word .ch", {
      scrollTrigger: { trigger: ".footer-word", start: "top 95%" },
      yPercent: 100, opacity: 0, stagger: 0.04, duration: 0.9, ease: "power4.out",
    });
    // hero parallax
    gsap.to(".hero-bg", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  /* Fake running timecode in hero */
  const tc = document.getElementById("timecode");
  if (tc && !reduceMotion) {
    let f = 0;
    setInterval(() => {
      f = (f + 1) % (25 * 60 * 60);
      const ff = f % 25, s = Math.floor(f / 25) % 60, m = Math.floor(f / 1500) % 60, h = Math.floor(f / 90000);
      const pad = (n) => String(n).padStart(2, "0");
      tc.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(ff)}`;
    }, 40);
  }

  /* Header hide/show */
  const header = document.getElementById("siteHeader");
  let lastY = 0;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    if (y > 300 && y > lastY) header.classList.add("is-hidden");
    else header.classList.remove("is-hidden");
    lastY = y;
  }, { passive: true });

  /* Mobile menu */
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  function closeMenu() {
    menuToggle.classList.remove("is-open");
    mobileMenu.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
  }
  menuToggle.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("is-open");
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileMenu.setAttribute("aria-hidden", String(!open));
  });

  /* Cursor */
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
    let rx = 0, ry = 0, tx = 0, ty = 0;
    window.addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; dot.style.left = tx + "px"; dot.style.top = ty + "px"; });
    (function follow() { rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16; ring.style.left = rx + "px"; ring.style.top = ry + "px"; requestAnimationFrame(follow); })();
    document.querySelectorAll("a, button, .frame").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
    });
  }

  /* Lightbox (frames + showreel) */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const frames = [...document.querySelectorAll("#frames .frame")];
  const framesSrc = frames.map((f) => {
    const img = f.querySelector("img");
    return { src: img ? img.src : "", label: (f.querySelector(".frame-tc") || {}).textContent || "" };
  });
  let current = 0;
  function openLb(i) {
    current = (i + framesSrc.length) % framesSrc.length;
    lbImg.src = framesSrc[current].src;
    lbImg.alt = framesSrc[current].label;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
    document.body.style.overflow = "hidden";
  }
  function closeLb() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
    document.body.style.overflow = "";
  }
  frames.forEach((f, i) => f.addEventListener("click", () => openLb(i)));
  const reelFrame = document.getElementById("reelFrame");
  if (reelFrame) reelFrame.addEventListener("click", () => openLb(0));
  document.getElementById("lbClose").addEventListener("click", closeLb);
  document.getElementById("lbPrev").addEventListener("click", () => openLb(current - 1));
  document.getElementById("lbNext").addEventListener("click", () => openLb(current + 1));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox || e.target.classList.contains("lb-stage")) closeLb(); });
  window.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") openLb(current - 1);
    if (e.key === "ArrowRight") openLb(current + 1);
  });

  /* Contact form → WhatsApp / email */
  const form = document.getElementById("contactForm");
  function gather() {
    const data = new FormData(form);
    const addons = data.getAll("addon").join(", ");
    return [
      ["Names", data.get("name")],
      ["Date", data.get("date") || "TBC"],
      ["Film type", data.get("type")],
      ["Add-ons", addons],
      ["Details", data.get("message")],
    ];
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (window.JML) window.JML.toWhatsApp("🎬 New JML Studio film enquiry", gather());
  });
  const emailBtn = document.getElementById("emailBtn");
  if (emailBtn) emailBtn.addEventListener("click", () => {
    const data = new FormData(form);
    if (window.JML) window.JML.toEmail(`Film enquiry: ${data.get("type")} — ${data.get("name")}`, "JML Studio film enquiry", gather());
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
