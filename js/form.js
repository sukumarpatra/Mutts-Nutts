/* ==========================================================================
   MUTTS & NUTTS — form.js
   Shared validation helpers + contact form handling.
   Exported helpers are reused by booking.js.
   ========================================================================== */

(() => {
"use strict";
const { showToast } = window.MN;


/* --------------------------------------------------------------------------
   Validators
   -------------------------------------------------------------------------- */
const validators = {
  required: (value) => String(value).trim().length > 0,
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim()),
  phone: (value) => /^[+]?[\d\s()-]{8,16}$/.test(String(value).trim()),
  number: (value) => value === "" || (!Number.isNaN(Number(value)) && Number(value) >= 0),
};

/* --------------------------------------------------------------------------
   Field-level validation
   A field opts in via data-validate="required email" and shows its own
   .error-msg. Returns true when valid.
   -------------------------------------------------------------------------- */
function validateField(input) {
  const field = input.closest(".field");
  if (!field) return true;
  const rules = (input.dataset.validate || "").split(/\s+/).filter(Boolean);
  if (!rules.length) return true;

  // Optional fields only validate format when non-empty
  const failing = rules.find((rule) => {
    if (rule !== "required" && input.value.trim() === "") return false;
    const fn = validators[rule];
    return fn ? !fn(input.value) : false;
  });

  field.classList.toggle("has-error", Boolean(failing));
  if (failing) {
    const msg = field.querySelector(".error-msg");
    if (msg && input.dataset[`msg${capitalize(failing)}`]) {
      msg.textContent = input.dataset[`msg${capitalize(failing)}`];
    }
  }
  return !failing;
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/* Validate every opted-in control inside a container. */
function validateGroup(container) {
  const controls = container.querySelectorAll("[data-validate]");
  let firstInvalid = null;
  controls.forEach((input) => {
    const ok = validateField(input);
    if (!ok && !firstInvalid) firstInvalid = input;
  });
  if (firstInvalid) {
    firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    firstInvalid.focus({ preventScroll: true });
  }
  return !firstInvalid;
}

/* Live re-validation: clear errors as the user fixes them. */
function attachLiveValidation(scope) {
  scope.querySelectorAll("[data-validate]").forEach((input) => {
    const evt = input.tagName === "SELECT" ? "change" : "blur";
    input.addEventListener(evt, () => validateField(input));
    input.addEventListener("input", () => {
      if (input.closest(".field")?.classList.contains("has-error")) validateField(input);
    });
  });
}

/* --------------------------------------------------------------------------
   File dropzones — click, drag & drop, name display, size guard
   -------------------------------------------------------------------------- */
function initDropzones(scope = document) {
  scope.querySelectorAll(".dropzone").forEach((zone) => {
    const input = zone.querySelector('input[type="file"]');
    const nameEl = zone.querySelector(".file-name");
    if (!input) return;

    const maxMB = parseFloat(zone.dataset.maxMb || "5");

    function setFile(file) {
      if (!file) return;
      if (file.size > maxMB * 1024 * 1024) {
        showToast(`"${file.name}" is larger than ${maxMB} MB — please choose a smaller file.`, "error");
        input.value = "";
        if (nameEl) nameEl.textContent = "";
        return;
      }
      if (nameEl) nameEl.textContent = `✓ ${file.name}`;
    }

    zone.addEventListener("click", () => input.click());
    zone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        input.click();
      }
    });
    input.addEventListener("click", (e) => e.stopPropagation());
    input.addEventListener("change", () => setFile(input.files[0]));

    ["dragenter", "dragover"].forEach((evt) =>
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        zone.classList.add("is-dragover");
      })
    );
    ["dragleave", "drop"].forEach((evt) =>
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        zone.classList.remove("is-dragover");
      })
    );
    zone.addEventListener("drop", (e) => {
      if (e.dataTransfer.files.length) {
        input.files = e.dataTransfer.files;
        setFile(input.files[0]);
      }
    });
  });
}

/* Read a File into a base64 payload for the Apps Script endpoint. */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        data: String(reader.result).split(",")[1],
      });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/* --------------------------------------------------------------------------
   Contact form
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  attachLiveValidation(form);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateGroup(form)) {
      showToast("Please fix the highlighted fields.", "error");
      return;
    }
    // Contact messages ride the same Google Sheets pipeline as bookings.
    const btn = form.querySelector('button[type="submit"]');
    btn.classList.add("is-loading");

    import("./booking.js")
      .then(({ submitToSheet }) =>
        submitToSheet({
          formType: "contact",
          ownerName: form.querySelector("#contactName").value.trim(),
          email: form.querySelector("#contactEmail").value.trim(),
          phone: form.querySelector("#contactPhone").value.trim(),
          service: form.querySelector("#contactTopic").value,
          specialInstructions: form.querySelector("#contactMessage").value.trim(),
        })
      )
      .then(() => {
        form.reset();
        showToast("Thank you — we'll get back to you within one working day.", "success");
      })
      .catch(() => {
        showToast("Something went wrong. Please call us on +91 63661 27771.", "error");
      })
      .finally(() => btn.classList.remove("is-loading"));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initDropzones();
  initContactForm();
});

// Shared with the other page scripts (no ES modules, so the site also works from file://)
window.MN = Object.assign(window.MN || {}, { validators, validateField, validateGroup, attachLiveValidation, initDropzones, fileToBase64 });
})();
