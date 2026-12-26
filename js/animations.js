/* ==========================================================================
   MUTTS & NUTTS — animations.js
   Scroll reveals, counters, lazy images, card tilt. All IntersectionObserver
   driven; everything degrades gracefully without JS.
   ========================================================================== */

(() => {
"use strict";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Tell the stylesheet JS is alive, so the no-JS fallback in animations.css
// stops forcing everything visible and the reveal animations can take over.
document.documentElement.classList.add("js-on");

/* --------------------------------------------------------------------------
   Scroll reveal
   -------------------------------------------------------------------------- */
function initReveals() {
  const targets = document.querySelectorAll("[data-reveal], [data-reveal-stagger], .img-reveal");
  if (!targets.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
  );

  targets.forEach((el) => io.observe(el));
}

/* --------------------------------------------------------------------------
   Animated counters — <span data-counter="12000" data-duration="1800">
   -------------------------------------------------------------------------- */
function animateCounter(el) {
  const target = parseFloat(el.dataset.counter);
  const duration = parseInt(el.dataset.duration || "1800", 10);
  const decimals = (el.dataset.counter.split(".")[1] || "").length;
  const start = performance.now();

  function frame(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 4); // ease-out-quart
    el.textContent = (target * eased).toLocaleString("en-IN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function initCounters() {
  const counters = document.querySelectorAll("[data-counter]");
  if (!counters.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    counters.forEach((el) => {
      el.textContent = parseFloat(el.dataset.counter).toLocaleString("en-IN");
    });
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((el) => io.observe(el));
}

/* --------------------------------------------------------------------------
   Lazy image fade-in (native loading="lazy" + graceful class toggle)
   -------------------------------------------------------------------------- */
function initLazyImages() {
  document.querySelectorAll('img[loading="lazy"]:not(.is-loaded)').forEach((img) => {
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add("is-loaded");
    } else {
      img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
      img.addEventListener("error", () => img.classList.add("is-loaded"), { once: true });
    }
  });
}

/* --------------------------------------------------------------------------
   Mouse-tracked tilt on .tilt-card
   -------------------------------------------------------------------------- */
function initTiltCards() {
  if (prefersReducedMotion || !window.matchMedia("(hover: hover)").matches) return;

  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.classList.add("is-tilting");
      card.style.setProperty("--tilt-x", `${(-py * 6).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${(px * 8).toFixed(2)}deg`);
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("is-tilting");
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    });
  });
}

/* --------------------------------------------------------------------------
   Testimonial rail arrows
   -------------------------------------------------------------------------- */
function initReviewRail() {
  const track = document.querySelector(".reviews__track");
  if (!track) return;
  const step = () => Math.min(track.clientWidth * 0.85, 460);
  document.querySelector("[data-reviews-prev]")?.addEventListener("click", () => {
    track.scrollBy({ left: -step(), behavior: "smooth" });
  });
  document.querySelector("[data-reviews-next]")?.addEventListener("click", () => {
    track.scrollBy({ left: step(), behavior: "smooth" });
  });
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initReveals();
  initCounters();
  initLazyImages();
  // Header/footer are injected after DOMContentLoaded; pick up their lazy images too
  document.addEventListener("components:loaded", initLazyImages);
  initTiltCards();
  initReviewRail();
});
})();
