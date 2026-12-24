(function (global) {
  "use strict";

  const prefersReduced = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Auto-enhance page elements with 3D scroll-reveal, parallax depth, and magnetic tilt
  function enhanceElements3D() {
    const revealSelectors = [
      ".hero__content",
      ".hero__panel",
      ".section__head",
      ".feature-card",
      ".tracker-card",
      ".result-card",
      ".stat-card",
      ".info-card",
      ".chart-card",
      ".simulator-card",
      ".article-banner",
      ".faq-item"
    ];

    revealSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el, idx) => {
        el.classList.add("reveal-3d");
        el.style.setProperty("--reveal-delay", `${Math.min(idx * 70, 280)}ms`);
      });
    });

    const tiltSelectors = [
      { sel: ".hero__panel", max: 4.5 },
      { sel: ".mini-card", max: 7 },
      { sel: ".panel-stat", max: 8 },
      { sel: ".feature-card", max: 6.5 },
      { sel: ".stat-card", max: 6 },
      { sel: ".info-card", max: 3.5 },
      { sel: ".chart-card", max: 3.5 },
      { sel: ".simulator-card", max: 2.5 },
      { sel: ".article-banner", max: 3 },
      { sel: ".metric", max: 6 }
    ];

    tiltSelectors.forEach(({ sel, max }) => {
      document.querySelectorAll(sel).forEach((el) => {
        el.classList.add("tilt-3d");
        if (!el.hasAttribute("data-tilt-max")) {
          el.setAttribute("data-tilt-max", String(max));
        }
      });
    });

    const parallaxTargets = [
      { sel: ".hero__panel", depth: 22 },
      { sel: ".hero__content", depth: 10 },
      { sel: ".result-card", depth: 16 },
      { sel: ".charts-grid .chart-card", depth: 14 },
      { sel: ".article-banner", depth: 12 }
    ];

    parallaxTargets.forEach(({ sel, depth }) => {
      document.querySelectorAll(sel).forEach((el) => {
        el.setAttribute("data-parallax-depth", String(depth));
      });
    });
  }

  // 1. Scroll Progress Bar
  function initScrollProgress() {
    const bar = document.getElementById("scrollProgressBar");
    if (!bar) return;

    function update() {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / max));
      bar.style.transform = `scaleX(${pct})`;
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  // 2. 3D Scroll-Reveal Choreography via IntersectionObserver
  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal-3d");
    if (prefersReduced() || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            setTimeout(() => entry.target.classList.add("is-settled"), 750);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
    );

    els.forEach((el) => observer.observe(el));

    // Immediately reveal elements already above the fold
    requestAnimationFrame(() => {
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.95) {
          el.classList.add("is-visible");
          setTimeout(() => el.classList.add("is-settled"), 750);
        }
      });
    });
  }

  // 3. Continuous Scroll-Driven 3D Parallax
  function initScrollParallax() {
    if (prefersReduced()) return;
    const items = Array.from(document.querySelectorAll("[data-parallax-depth]"));
    if (!items.length) return;

    let ticking = false;
    function update() {
      ticking = false;
      const vh = window.innerHeight || 800;
      items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > vh + 160) return;
        const depth = parseFloat(el.getAttribute("data-parallax-depth")) || 12;
        const offset = (rect.top + rect.height / 2 - vh / 2) / vh;
        const ty = Math.max(-26, Math.min(26, offset * depth * -1));
        const rx = Math.max(-4, Math.min(4, offset * 4));
        el.style.setProperty("--px-y", `${ty.toFixed(1)}px`);
        el.style.setProperty("--px-rx", `${rx.toFixed(2)}deg`);
      });
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  // 4. Interactive 3D Magnetic Tilt + Specular Glass Glare
  function bindTiltCard(card) {
    if (card.dataset.tiltBound || prefersReduced()) return;
    card.dataset.tiltBound = "true";

    const maxTilt = parseFloat(card.getAttribute("data-tilt-max")) || 6;

    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      const rotY = (x - 0.5) * maxTilt * 2;
      const rotX = (0.5 - y) * maxTilt * 2;

      card.style.setProperty("--tilt-rx", `${rotX.toFixed(2)}deg`);
      card.style.setProperty("--tilt-ry", `${rotY.toFixed(2)}deg`);
      card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      card.classList.add("is-tilting");
    });

    card.addEventListener("mouseleave", () => {
      card.style.setProperty("--tilt-rx", "0deg");
      card.style.setProperty("--tilt-ry", "0deg");
      card.classList.remove("is-tilting");
    });
  }

  function refreshTilt() {
    document.querySelectorAll(".tilt-3d").forEach(bindTiltCard);
  }

  function init() {
    enhanceElements3D();
    initScrollProgress();
    initScrollReveal();
    initScrollParallax();
    refreshTilt();
  }

  global.HealthTrackMotion = {
    refreshTilt
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
