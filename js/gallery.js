/* ==========================================================================
   MUTTS & NUTTS — gallery.js
   Masonry filtering + lightbox with keyboard navigation.
   ========================================================================== */

(() => {
"use strict";

/* --------------------------------------------------------------------------
   Category filtering
   -------------------------------------------------------------------------- */
function initGalleryFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  const items = document.querySelectorAll(".masonry__item");
  if (!buttons.length || !items.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      const filter = btn.dataset.filter;
      items.forEach((item) => {
        const show = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("is-filtered-out", !show);
      });
    });
  });
}

/* --------------------------------------------------------------------------
   Lightbox
   -------------------------------------------------------------------------- */
function initLightbox() {
  const items = [...document.querySelectorAll(".masonry__item")];
  const lightbox = document.getElementById("lightbox");
  if (!items.length || !lightbox) return;

  const imgEl = lightbox.querySelector(".lightbox__img");
  const captionEl = lightbox.querySelector(".lightbox__caption");
  const countEl = lightbox.querySelector(".lightbox__count");
  let current = 0;

  // Only navigate through items that are visible under the active filter
  const visibleItems = () => items.filter((i) => !i.classList.contains("is-filtered-out"));

  function render(list) {
    const item = list[current];
    const img = item.querySelector("img");
    const title = item.querySelector(".masonry__caption")?.childNodes[0]?.textContent?.trim() || "";
    const sub = item.querySelector(".masonry__caption span")?.textContent || "";
    // Swap in a larger rendition of the same photo for the lightbox
    imgEl.src = img.src.replace(/w=\d+/, "w=1600");
    imgEl.alt = img.alt;
    captionEl.innerHTML = `<strong>${title}</strong> — ${sub}`;
    countEl.textContent = `${current + 1} / ${list.length}`;
  }

  function open(item) {
    const list = visibleItems();
    current = list.indexOf(item);
    if (current < 0) return;
    render(list);
    lightbox.classList.add("is-open");
    document.body.classList.add("lightbox-open");
    lightbox.querySelector(".lightbox__close")?.focus();
  }

  function close() {
    lightbox.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
  }

  function move(dir) {
    const list = visibleItems();
    current = (current + dir + list.length) % list.length;
    render(list);
  }

  items.forEach((item) => {
    item.addEventListener("click", () => open(item));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(item);
      }
    });
  });

  lightbox.querySelector(".lightbox__close")?.addEventListener("click", close);
  lightbox.querySelector(".lightbox__prev")?.addEventListener("click", () => move(-1));
  lightbox.querySelector(".lightbox__next")?.addEventListener("click", () => move(1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") move(-1);
    if (e.key === "ArrowRight") move(1);
  });

  // Touch swipe
  let touchX = null;
  lightbox.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  lightbox.addEventListener(
    "touchend",
    (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 60) move(dx > 0 ? -1 : 1);
      touchX = null;
    },
    { passive: true }
  );
}

document.addEventListener("DOMContentLoaded", () => {
  initGalleryFilters();
  initLightbox();
});
})();
