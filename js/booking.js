/* ==========================================================================
   MUTTS & NUTTS — booking.js
   Multi-step reservation wizard + Google Sheets (Apps Script) submission.
   ========================================================================== */

(() => {
"use strict";
const { showToast, validateGroup, attachLiveValidation, initDropzones, fileToBase64 } = window.MN;


/* --------------------------------------------------------------------------
   CONFIG — paste your deployed Google Apps Script Web App URL here.
   See /google-apps-script/Code.gs and README.md for the 5-minute setup.
   -------------------------------------------------------------------------- */
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby2q9UTT2qLprh7MvJqL_0MgJ7YRmaucfvpivkMl9hXui4VpQc2GFLNBQv-tVGCwD9w/exec";

/* --------------------------------------------------------------------------
   Booking ID — MN-YYYYMMDD-XXXX (also regenerated server-side as fallback)
   -------------------------------------------------------------------------- */
function generateBookingId() {
  const d = new Date();
  const ymd = [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MN-${ymd}-${rand}`;
}

/* --------------------------------------------------------------------------
   Google Sheets submission (shared with the contact form)
   -------------------------------------------------------------------------- */
async function submitToSheet(payload) {
  if (!payload.bookingId) payload.bookingId = generateBookingId();
  payload.submittedAt = new Date().toISOString();
  payload.pageUrl = window.location.href;

  if (APPS_SCRIPT_URL.startsWith("PASTE_")) {
    // Endpoint not configured yet — log locally so the flow is testable.
    console.warn("[booking] APPS_SCRIPT_URL not configured. Payload:", payload);
    await new Promise((r) => setTimeout(r, 900)); // simulate latency
    return { status: "ok", bookingId: payload.bookingId, demo: true };
  }

  // text/plain keeps this a CORS "simple request" — no preflight, which is
  // exactly what Apps Script web apps need.
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Apps Script responded ${res.status}`);
  const data = await res.json().catch(() => ({ status: "ok" }));
  if (data.status === "error") throw new Error(data.message || "Sheet write failed");
  return { bookingId: payload.bookingId, ...data };
}

/* --------------------------------------------------------------------------
   Wizard
   -------------------------------------------------------------------------- */
function initBookingWizard() {
  const form = document.getElementById("bookingForm");
  if (!form) return;

  const steps = [...form.querySelectorAll(".booking-step")];
  const progress = [...document.querySelectorAll(".booking-progress__step")];
  const prevBtn = document.getElementById("bookingPrev");
  const nextBtn = document.getElementById("bookingNext");
  const submitBtn = document.getElementById("bookingSubmit");
  const bookingId = generateBookingId();
  let index = 0;

  document.querySelectorAll("[data-booking-id]").forEach((el) => (el.textContent = bookingId));

  // Sensible date bounds: today → +1 year
  const dateInput = form.querySelector("#bkDate");
  if (dateInput) {
    const today = new Date();
    const max = new Date(today);
    max.setFullYear(max.getFullYear() + 1);
    dateInput.min = today.toISOString().split("T")[0];
    dateInput.max = max.toISOString().split("T")[0];
  }

  function goTo(i, { scroll = true } = {}) {
    index = i;
    steps.forEach((step, n) => step.classList.toggle("is-active", n === i));
    progress.forEach((p, n) => {
      p.classList.toggle("is-active", n === i);
      p.classList.toggle("is-done", n < i);
    });
    prevBtn.style.visibility = i === 0 ? "hidden" : "visible";
    nextBtn.style.display = i === steps.length - 1 ? "none" : "";
    submitBtn.style.display = i === steps.length - 1 ? "" : "none";
    if (i === steps.length - 1) renderReview();
    // Bring the panel into view when changing steps, but not on first load
    if (scroll) document.querySelector(".booking-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    updateSummary();
  }

  nextBtn.addEventListener("click", () => {
    if (!validateGroup(steps[index])) {
      showToast("Please complete the highlighted fields before continuing.", "error");
      return;
    }
    goTo(Math.min(index + 1, steps.length - 1));
  });

  prevBtn.addEventListener("click", () => goTo(Math.max(index - 1, 0)));

  /* ------ Data collection ------ */
  const val = (sel) => form.querySelector(sel)?.value.trim() ?? "";
  const checked = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value ?? "";

  function collect() {
    return {
      formType: "booking",
      bookingId,
      service: checked("service"),
      bookingDate: val("#bkDate"),
      bookingTime: val("#bkTime"),
      ownerName: val("#bkOwnerName"),
      phone: val("#bkPhone"),
      email: val("#bkEmail"),
      address: val("#bkAddress"),
      emergencyContact: val("#bkEmergency"),
      petName: val("#bkPetName"),
      breed: val("#bkBreed"),
      age: val("#bkAge"),
      gender: checked("gender"),
      weight: val("#bkWeight"),
      temperament: val("#bkTemperament"),
      foodPreference: val("#bkFood"),
      vaccinationStatus: checked("vaccination"),
      medicalConditions: val("#bkMedical"),
      medication: val("#bkMedication"),
      veterinarian: val("#bkVet"),
      specialInstructions: val("#bkNotes"),
    };
  }

  /* ------ Live summary (sidebar) ------ */
  function updateSummary() {
    const d = collect();
    const set = (key, value) => {
      const el = document.querySelector(`[data-summary="${key}"]`);
      if (el) el.textContent = value || "—";
    };
    set("service", d.service);
    set("date", d.bookingDate ? new Date(d.bookingDate + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");
    set("time", d.bookingTime);
    set("pet", d.petName && d.breed ? `${d.petName} · ${d.breed}` : d.petName);
    set("owner", d.ownerName);
  }
  form.addEventListener("input", updateSummary);
  form.addEventListener("change", updateSummary);

  /* ------ Review step ------ */
  function renderReview() {
    const d = collect();
    const target = document.getElementById("bookingReview");
    if (!target) return;
    const rows = [
      ["Service", d.service],
      ["Date & time", [d.bookingDate, d.bookingTime].filter(Boolean).join(" · ")],
      ["Pet", [d.petName, d.breed, d.age && `${d.age}`, d.weight && `${d.weight} kg`].filter(Boolean).join(" · ")],
      ["Owner", [d.ownerName, d.phone].filter(Boolean).join(" · ")],
      ["Vaccination", d.vaccinationStatus],
      ["Food", d.foodPreference],
    ];
    target.innerHTML = rows
      .map(
        ([k, v]) =>
          `<div class="glass-row" style="border-color:var(--line); color:var(--ink-soft);"><span>${k}</span><strong style="color:var(--forest); font-family:var(--font-display);">${v || "—"}</strong></div>`
      )
      .join("");
  }

  /* ------ Submit ------ */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateGroup(steps[index])) return;

    submitBtn.classList.add("is-loading");
    try {
      const payload = collect();

      // Attach uploads (photo + vaccination certificate) as base64
      const photo = form.querySelector("#bkPhoto")?.files[0];
      const cert = form.querySelector("#bkCert")?.files[0];
      if (photo) payload.petPhoto = await fileToBase64(photo);
      if (cert) payload.vaccinationCertificate = await fileToBase64(cert);

      const result = await submitToSheet(payload);

      // Success state
      form.hidden = true;
      document.querySelector(".booking-progress").hidden = true;
      const success = document.getElementById("bookingSuccess");
      success.hidden = false;
      success.querySelector("[data-success-id]").textContent = result.bookingId || bookingId;
      success.scrollIntoView({ behavior: "smooth", block: "center" });
      if (result.demo) {
        showToast("Demo mode: connect Google Sheets to store submissions (see README).", "default");
      }
    } catch (err) {
      console.error("[booking] submission failed:", err);
      showToast("We couldn't submit your reservation. Please try again or call +91 63661 27771.", "error");
    } finally {
      submitBtn.classList.remove("is-loading");
    }
  });

  attachLiveValidation(form);
  initDropzones(form);
  goTo(0, { scroll: false });

  /* Pre-select service from ?service= query param (used by service pages) */
  const requested = new URLSearchParams(window.location.search).get("service");
  if (requested) {
    const radio = [...form.querySelectorAll('input[name="service"]')].find(
      (r) => r.value.toLowerCase() === requested.toLowerCase()
    );
    if (radio) {
      radio.checked = true;
      updateSummary();
    }
  }
}

document.addEventListener("DOMContentLoaded", initBookingWizard);

// Shared with the other page scripts (no ES modules, so the site also works from file://)
window.MN = Object.assign(window.MN || {}, { submitToSheet });
})();
