/* ==========================================================================
   MUTTS & NUTTS — main.js
   Chrome & shared behaviours: component includes, navigation, scroll UI.
   ========================================================================== */

"use strict";

/* --------------------------------------------------------------------------
   Component includes
   Header/footer live in /components and are injected into every page,
   so navigation is edited in exactly one place.
   -------------------------------------------------------------------------- */
async function loadComponents() {
  const slots = document.querySelectorAll("[data-include]");
  await Promise.all(
    [...slots].map(async (slot) => {
      const url = slot.getAttribute("data-include");
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`${url} → ${res.status}`);
        slot.outerHTML = await res.text();
      } catch (err) {
        console.error("[include] failed:", err);
      }
    })
  );
  document.dispatchEvent(new CustomEvent("components:loaded"));
}

/* --------------------------------------------------------------------------
   Toast (shared, used by forms)
   -------------------------------------------------------------------------- */
let toastTimer;
export function showToast(message, type = "default") {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast is-visible${type !== "default" ? ` toast--${type}` : ""}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4200);
}

/* --------------------------------------------------------------------------
   Navigation state & behaviours
   -------------------------------------------------------------------------- */
function initNavigation() {
  const page = document.body.dataset.page || "";

  // Mark the active link (desktop + mobile)
  document.querySelectorAll(`[data-nav="${page}"]`).forEach((link) => {
    link.setAttribute("aria-current", "page");
  });
  // Service pages highlight the Services trigger
  const servicePages = ["boarding", "daycare", "grooming", "training", "board-train", "pet-taxi", "pet-photography", "veterinary-support"];
  if (servicePages.includes(page)) {
    document.querySelectorAll('[data-nav="services"]').forEach((link) => {
      link.setAttribute("aria-current", "page");
    });
  }

  // Mobile menu toggle
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("mobileMenu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.setAttribute("aria-hidden", String(!open));
    });
    menu.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        document.body.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
        menu.setAttribute("aria-hidden", "true");
      })
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
        toggle.click();
      }
    });
  }

  // Sticky header: solid after scroll, hides on scroll-down, returns on scroll-up
  const header = document.getElementById("siteHeader");
  if (header) {
    let lastY = window.scrollY;
    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        header.classList.toggle("is-scrolled", y > 40);
        const goingDown = y > lastY && y > 320;
        header.classList.toggle("is-hidden", goingDown && !document.body.classList.contains("menu-open"));
        lastY = y;
      },
      { passive: true }
    );
  }
}

/* --------------------------------------------------------------------------
   Scroll progress bar + back-to-top
   -------------------------------------------------------------------------- */
function initScrollUI() {
  const bar = document.querySelector(".scroll-progress");
  const topBtn = document.getElementById("backToTop");

  window.addEventListener(
    "scroll",
    () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar && max > 0) bar.style.transform = `scaleX(${window.scrollY / max})`;
      if (topBtn) topBtn.classList.toggle("is-visible", window.scrollY > 700);
    },
    { passive: true }
  );

  topBtn?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* --------------------------------------------------------------------------
   Smooth scrolling for same-page anchors (offset for fixed header)
   -------------------------------------------------------------------------- */
function initSmoothAnchors() {
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.getAttribute("href") === "#") return;
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    const headerH = document.getElementById("siteHeader")?.offsetHeight ?? 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 20;
    window.scrollTo({ top, behavior: "smooth" });
  });
}

/* --------------------------------------------------------------------------
   Button ripple micro-interaction
   -------------------------------------------------------------------------- */
function initRipples() {
  document.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });
}

/* --------------------------------------------------------------------------
   FAQ accordion (shared by home, FAQ, service pages)
   -------------------------------------------------------------------------- */
function initFaq() {
  document.querySelectorAll(".faq-item__q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const wasOpen = item.classList.contains("is-open");
      // Close siblings within the same list for a tidy read
      item.closest(".faq-list")?.querySelectorAll(".faq-item.is-open").forEach((open) => {
        open.classList.remove("is-open");
        open.querySelector(".faq-item__q")?.setAttribute("aria-expanded", "false");
      });
      item.classList.toggle("is-open", !wasOpen);
      btn.setAttribute("aria-expanded", String(!wasOpen));
    });
  });
}

/* --------------------------------------------------------------------------
   Inline expanders (journal "Continue reading")
   -------------------------------------------------------------------------- */
function initExpanders() {
  document.querySelectorAll("[data-expand]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".post-card");
      if (!card) return;
      const expanded = card.classList.toggle("is-expanded");
      btn.setAttribute("aria-expanded", String(expanded));
      btn.childNodes[0].textContent = expanded ? "Show less " : "Continue reading ";
      const icon = btn.querySelector("svg");
      if (icon) icon.style.transform = expanded ? "rotate(180deg)" : "";
    });
  });
}

/* --------------------------------------------------------------------------
   Page loader
   -------------------------------------------------------------------------- */
function initLoader() {
  const loader = document.querySelector(".page-loader");
  if (!loader) return;
  const done = () => loader.classList.add("is-done");
  if (document.readyState === "complete") {
    done();
  } else {
    window.addEventListener("load", done);
    // Never trap the user behind the loader
    setTimeout(done, 2500);
  }
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", async () => {
  initLoader();
  await loadComponents();

  initNavigation();
  initScrollUI();
  initSmoothAnchors();
  initRipples();
  initFaq();
  initExpanders();

  const year = document.getElementById("footerYear");
  if (year) year.textContent = new Date().getFullYear();
});
