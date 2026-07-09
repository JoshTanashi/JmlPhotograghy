/* ═══════════════════════════════════════════════════════════
   JML PHOTOGRAPHY — interactions & motion
   GSAP + ScrollTrigger + Lenis (all optional: page works without them)
   ═══════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  const hasGSAP = typeof gsap !== "undefined";
  const hasST = typeof ScrollTrigger !== "undefined";
  const hasLenis = typeof Lenis !== "undefined";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (hasGSAP && hasST) gsap.registerPlugin(ScrollTrigger);

  /* ───────────── Smooth scroll (Lenis) ───────────── */
  let lenis = null;
  if (hasLenis && !reduceMotion) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    if (hasST) lenis.on("scroll", ScrollTrigger.update);
  }

  function scrollToTarget(target) {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -70, duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth" });
  }

  // Anchor links → smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        closeMobileMenu();
        scrollToTarget(id);
      }
    });
  });

  /* ───────────── Split text into chars ───────────── */
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.textContent;
    el.setAttribute("aria-hidden", "true");
    el.textContent = "";
    [...text].forEach((ch) => {
      if (ch === " " || ch === " ") { el.appendChild(document.createTextNode(" ")); return; }
      const span = document.createElement("span");
      span.className = "ch";
      span.textContent = ch;
      el.appendChild(span);
    });
  });

  /* ───────────── Preloader ───────────── */
  const preloader = document.getElementById("preloader");
  const fill = document.getElementById("preloaderFill");
  const count = document.getElementById("preloaderCount");
  let progress = 0;
  let loaded = false;

  const tick = setInterval(() => {
    // ease towards 90 until real load, then sprint to 100
    const target = loaded ? 100 : 90;
    progress += (target - progress) * (loaded ? 0.3 : 0.06) + 0.2;
    if (progress >= 100) progress = 100;
    fill.style.width = progress + "%";
    count.textContent = Math.round(progress) + "%";
    if (progress === 100) {
      clearInterval(tick);
      setTimeout(finishPreload, 250);
    }
  }, 40);

  window.addEventListener("load", () => (loaded = true));
  setTimeout(() => (loaded = true), 4500); // safety net

  function finishPreload() {
    preloader.classList.add("is-done");
    document.body.classList.add("is-ready");
    setTimeout(() => preloader.remove(), 1100);
    heroIntro();
  }

  /* ───────────── Hero intro timeline ───────────── */
  function heroIntro() {
    if (!hasGSAP || reduceMotion) return;
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.from(".hero-kicker span", { yPercent: 120, duration: 0.9 })
      .from(".hero-word .ch", { yPercent: 110, opacity: 0, stagger: 0.035, duration: 1 }, "-=0.6")
      .from(".hero-sub .ch", { yPercent: 100, opacity: 0, stagger: 0.008, duration: 0.7 }, "-=0.7")
      .from(".hero-card", { y: 60, opacity: 0, stagger: 0.12, duration: 1 }, "-=0.5");
  }

  /* ───────────── Scroll reveals ───────────── */
  if (hasGSAP && hasST && !reduceMotion) {
    // generic rise-in for grouped elements
    const groups = [
      [".about-grid > *", ".about"],
      [".strip-item", ".about-strip"],
      [".stat", ".stats"],
      [".work-row", ".work-rows"],
      [".m-item", ".masonry"],
      [".service-card", ".service-grid"],
      [".process-step", ".process"],
      [".contact-left > *", ".contact-grid"],
      [".contact-form", ".contact-grid"],
    ];
    groups.forEach(([sel, trigger]) => {
      gsap.from(sel, {
        scrollTrigger: { trigger, start: "top 82%" },
        y: 48,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: "power3.out",
        clearProps: "transform",
      });
    });

    // mega titles: chars slide up
    document.querySelectorAll(".mega-title, .contact-title").forEach((title) => {
      gsap.from(title.querySelectorAll(".ch"), {
        scrollTrigger: { trigger: title, start: "top 85%" },
        yPercent: 110,
        opacity: 0,
        stagger: 0.02,
        duration: 0.8,
        ease: "power4.out",
      });
    });

    // footer wordmark
    gsap.from(".footer-word .ch", {
      scrollTrigger: { trigger: ".footer-word", start: "top 95%" },
      yPercent: 100,
      opacity: 0,
      stagger: 0.03,
      duration: 0.9,
      ease: "power4.out",
    });

    // parallax images
    document.querySelectorAll("[data-parallax]").forEach((img) => {
      const strength = parseFloat(img.dataset.parallax) || 10;
      gsap.fromTo(
        img,
        { yPercent: -strength / 2 },
        {
          yPercent: strength / 2,
          ease: "none",
          scrollTrigger: { trigger: img.closest("figure"), start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });
  }

  /* ───────────── Stats count-up ───────────── */
  const stats = document.querySelectorAll(".stat-num");
  if (stats.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          io.unobserve(el);
          const end = parseInt(el.dataset.count, 10);
          const dur = 1600;
          const t0 = performance.now();
          (function step(t) {
            const p = Math.min((t - t0) / dur, 1);
            el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step);
          })(t0);
        });
      },
      { threshold: 0.6 }
    );
    stats.forEach((s) => io.observe(s));
  }

  /* ───────────── Header hide/show on scroll ───────────── */
  const header = document.getElementById("siteHeader");
  let lastY = 0;
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 40);
      if (y > 300 && y > lastY) header.classList.add("is-hidden");
      else header.classList.remove("is-hidden");
      lastY = y;
    },
    { passive: true }
  );

  /* ───────────── Mobile menu ───────────── */
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  function closeMobileMenu() {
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

  /* ───────────── Custom cursor ───────────── */
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
    let rx = 0, ry = 0, tx = 0, ty = 0;
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.left = tx + "px";
      dot.style.top = ty + "px";
    });
    (function follow() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.left = rx + "px";
      ring.style.top = ry + "px";
      requestAnimationFrame(follow);
    })();
    document.querySelectorAll("a, button, .m-item").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
    });
  }

  /* ───────────── Lightbox ───────────── */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCaption = document.getElementById("lbCaption");
  const items = [...document.querySelectorAll("#gallery .m-item")];
  let current = 0;

  function openLightbox(i) {
    current = (i + items.length) % items.length;
    const img = items[current].querySelector("img");
    const cap = items[current].querySelector("figcaption");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = cap ? cap.textContent : "";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
    document.body.style.overflow = "";
  }

  items.forEach((item, i) => item.addEventListener("click", () => openLightbox(i)));
  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("lbPrev").addEventListener("click", () => openLightbox(current - 1));
  document.getElementById("lbNext").addEventListener("click", () => openLightbox(current + 1));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  window.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(current - 1);
    if (e.key === "ArrowRight") openLightbox(current + 1);
  });

  /* ───────────── WhatsApp wiring ───────────── */
  const waIntro = "Hi JML Photography! I'd like to enquire about a shoot.";
  if (window.JML) {
    ["waFab", "contactWa"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = window.JML.waHref(waIntro);
    });
  }

  /* ───────────── Contact form → WhatsApp / email ───────────── */
  const form = document.getElementById("contactForm");
  function gather() {
    const data = new FormData(form);
    return [
      ["Names", data.get("name")],
      ["Date", data.get("date") || "TBC"],
      ["Type", data.get("type")],
      ["Story", data.get("message")],
    ];
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (window.JML) window.JML.toWhatsApp("📸 New JML Photography enquiry", gather());
  });
  const emailBtn = document.getElementById("emailBtn");
  if (emailBtn) emailBtn.addEventListener("click", () => {
    const data = new FormData(form);
    if (window.JML) window.JML.toEmail(`Enquiry: ${data.get("type")} — ${data.get("name")}`, "JML Photography enquiry", gather());
  });

  /* ───────────── Footer year ───────────── */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
