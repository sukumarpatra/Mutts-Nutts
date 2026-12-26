/* ==========================================================================
   MUTTS & NUTTS — Shared header & footer
   Edit the site navigation, footer links and contact details HERE.
   Every page has <div data-include="header"> / <div data-include="footer">
   placeholders that js/main.js swaps for this markup. Kept as a plain script
   (not fetched) so pages also work when opened straight from disk.
   ========================================================================== */
window.MN_COMPONENTS = {
  header: `
<!-- ============ SITE HEADER (injected via data-include) ============ -->
<div class="scroll-progress" aria-hidden="true"></div>

<header class="site-header" id="siteHeader">
  <div class="topbar">
    <div class="container topbar__inner">
      <div class="topbar__meta">
        <span>Open 365 days · 7:00 AM – 9:00 PM</span>
        <span>Camp Lake Ranch, Kannamangala · Whitefield, Bengaluru</span>
      </div>
      <a href="tel:+916366127771">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        +91 63661 27771
      </a>
    </div>
  </div>

  <nav class="navbar" aria-label="Primary">
    <div class="container navbar__inner">
      <a class="brand" href="index.html" aria-label="Mutts &amp; Nutts — home">
        <img class="brand__logo" src="assets/images/logo-wide.webp" alt="Mutts &amp; Nutts Pet Services" width="485" height="288" fetchpriority="high">
      </a>

      <ul class="nav-list">
        <li><a class="nav-link" href="about.html" data-nav="about">About</a></li>
        <li class="nav-item--dropdown">
          <a class="nav-link nav-link--drop" href="boarding.html" data-nav="services" aria-haspopup="true" aria-expanded="false" aria-controls="servicesMenu">
            Services
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </a>
          <div class="dropdown" id="servicesMenu">
            <div class="dropdown__grid">
              <a class="dropdown__item" href="boarding.html" data-nav="boarding">
                <svg class="dropdown__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h14V9"/></svg>
                <span class="dropdown__text">
                  <span class="dropdown__name">Overnight Boarding</span>
                  <span class="dropdown__desc">Private suites &amp; meadow walks</span>
                  <span class="dropdown__price">From <strong>₹900 / night</strong></span>
                </span>
              </a>
              <a class="dropdown__item" href="daycare.html" data-nav="daycare">
                <svg class="dropdown__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
                <span class="dropdown__text">
                  <span class="dropdown__name">Daycare &amp; Play</span>
                  <span class="dropdown__desc">Supervised pack play &amp; swims</span>
                  <span class="dropdown__price">From <strong>₹400 / half-day</strong></span>
                </span>
              </a>
              <a class="dropdown__item" href="grooming.html" data-nav="grooming">
                <svg class="dropdown__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 8.5 20 20M8.5 15.5 20 4"/></svg>
                <span class="dropdown__text">
                  <span class="dropdown__name">Spa &amp; Grooming</span>
                  <span class="dropdown__desc">Fear-free baths &amp; styling</span>
                  <span class="dropdown__price">From <strong>₹800 / session</strong></span>
                </span>
              </a>
              <a class="dropdown__item" href="pet-taxi.html" data-nav="pet-taxi">
                <svg class="dropdown__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17h14l-1.5-6h-11z"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M6.5 11 8 6h8l1.5 5"/></svg>
                <span class="dropdown__text">
                  <span class="dropdown__name">Pet Cab</span>
                  <span class="dropdown__desc">AC door-to-ranch rides</span>
                  <span class="dropdown__price">From <strong>₹500 / trip</strong></span>
                </span>
              </a>
              <a class="dropdown__item" href="training.html" data-nav="training">
                <svg class="dropdown__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 15 8l6 .9-4.4 4.3 1 6.1L12 16.4 6.4 19.3l1-6.1L3 8.9 9 8z"/></svg>
                <span class="dropdown__text">
                  <span class="dropdown__name">Dog Training</span>
                  <span class="dropdown__desc">Reward-based, puppy to adult</span>
                  <span class="dropdown__price">From <strong>₹1,200 / session</strong></span>
                </span>
              </a>
              <a class="dropdown__item" href="board-train.html" data-nav="board-train">
                <svg class="dropdown__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>
                <span class="dropdown__text">
                  <span class="dropdown__name">Board &amp; Train</span>
                  <span class="dropdown__desc">2–4 immersive weeks at the ranch</span>
                  <span class="dropdown__price">From <strong>₹22,000 / 2 wks</strong></span>
                </span>
              </a>
              <a class="dropdown__item" href="pet-photography.html" data-nav="pet-photography">
                <svg class="dropdown__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                <span class="dropdown__text">
                  <span class="dropdown__name">Pet Photography</span>
                  <span class="dropdown__desc">Meadow portraits &amp; action shots</span>
                  <span class="dropdown__price">From <strong>₹2,500 / session</strong></span>
                </span>
              </a>
              <a class="dropdown__item" href="veterinary-support.html" data-nav="veterinary-support">
                <svg class="dropdown__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                <span class="dropdown__text">
                  <span class="dropdown__name">Veterinary Support</span>
                  <span class="dropdown__desc">Check-ups &amp; on-call vet care</span>
                  <span class="dropdown__price">From <strong>₹600 / check-up</strong></span>
                </span>
              </a>
            </div>
            <div class="dropdown__footer">
              <p class="dropdown__help">Not sure what your dog needs? <a href="tel:+916366127771">Call us</a> or <a href="https://wa.me/916366127771" rel="noopener" target="_blank">WhatsApp</a> — we'll help you choose.</p>
              <a class="dropdown__cta" href="booking.html">
                Book Any Service
                <svg class="dropdown__cta-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
              </a>
            </div>
          </div>
        </li>
        <li><a class="nav-link" href="membership.html" data-nav="membership">Membership</a></li>
        <li><a class="nav-link" href="gallery.html" data-nav="gallery">Gallery</a></li>
        <li><a class="nav-link" href="blog.html" data-nav="blog">Journal</a></li>
        <li><a class="nav-link" href="faq.html" data-nav="faq">FAQ</a></li>
        <li><a class="nav-link" href="contact.html" data-nav="contact">Contact</a></li>
      </ul>

      <div class="navbar__actions">
        <a class="btn btn--primary" href="booking.html" data-nav="booking">
          Reserve a Stay
          <svg class="btn__arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </a>
        <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu">
          <span class="nav-toggle__lines"></span>
        </button>
      </div>
    </div>
  </nav>
</header>

<!-- Mobile menu -->
<div class="mobile-menu" id="mobileMenu" aria-hidden="true">
  <ul class="mobile-menu__list">
    <li><a class="mobile-menu__link" href="index.html" data-nav="home">Home</a></li>
    <li><a class="mobile-menu__link" href="about.html" data-nav="about">About the Ranch</a></li>
    <li>
      <span class="mobile-menu__link" style="border-bottom:0;">Services</span>
      <div class="mobile-menu__sub">
        <a href="boarding.html">Overnight Boarding</a>
        <a href="daycare.html">Daycare &amp; Play</a>
        <a href="grooming.html">Spa &amp; Grooming</a>
        <a href="pet-taxi.html">Pet Cab</a>
        <a href="training.html">Dog Training</a>
        <a href="board-train.html">Board &amp; Train</a>
        <a href="pet-photography.html">Pet Photography</a>
        <a href="veterinary-support.html">Veterinary Support</a>
      </div>
    </li>
    <li><a class="mobile-menu__link" href="membership.html" data-nav="membership">Membership</a></li>
    <li><a class="mobile-menu__link" href="gallery.html" data-nav="gallery">Gallery</a></li>
    <li><a class="mobile-menu__link" href="blog.html" data-nav="blog">Journal</a></li>
    <li><a class="mobile-menu__link" href="faq.html" data-nav="faq">FAQ</a></li>
    <li><a class="mobile-menu__link" href="contact.html" data-nav="contact">Contact</a></li>
  </ul>
  <div class="mobile-menu__footer">
    <a class="btn btn--gold btn--block" href="booking.html">Reserve a Stay</a>
    <a class="tel" href="tel:+916366127771">+91 63661 27771</a>
    <span style="font-size:0.78rem;">Camp Lake Ranch, Kannamangala · Whitefield, Bengaluru</span>
  </div>
</div>
`,

  footer: `
<!-- ============ SITE FOOTER (injected via data-include) ============ -->
<footer class="site-footer">
  <div class="footer-cta">
    <div class="container footer-cta__inner">
      <h2>Come see the ranch. <em>First visit is on us.</em></h2>
      <div style="display:flex; gap:1rem; flex-wrap:wrap;">
        <a class="btn btn--gold btn--lg" href="booking.html">Book a Trial Day</a>
        <a class="btn btn--ghost-light btn--lg" href="contact.html">Plan a Ranch Tour</a>
      </div>
    </div>
  </div>

  <div class="container footer-grid">
    <div class="footer-brand">
      <a class="brand brand--tile" href="index.html" aria-label="Mutts &amp; Nutts — home">
        <img class="brand__logo" src="assets/images/logo-wide.webp" alt="Mutts &amp; Nutts Pet Services" width="485" height="288" loading="lazy">
      </a>
      <p>Bengaluru's lakeside dog ranch — boarding, daycare, grooming and training beside Camp Lake, Whitefield.</p>
      <h3>Connect with Us</h3>
      <div class="footer-social">
        <a href="https://www.instagram.com/" aria-label="Instagram" rel="noopener" target="_blank">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
        </a>
        <a href="https://www.facebook.com/" aria-label="Facebook" rel="noopener" target="_blank">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
        </a>
        <a href="https://wa.me/916366127771" aria-label="WhatsApp" rel="noopener" target="_blank">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
        </a>
      </div>
    </div>

    <div class="footer-col">
      <h3>Contact Us</h3>
      <ul class="footer-contact">
        <li>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <span><strong>M&amp;N Camp Lake,</strong><br>Whitefield - Hoskote Rd,<br>next to Indane Godown, near Kannamangala,<br>Bengaluru, Karnataka 560067</span>
        </li>
        <li>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
          <span>Email: <a href="mailto:info@muttsandnutts.in">info@muttsandnutts.in</a></span>
        </li>
        <li>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          <span>Phone: <a href="tel:+916366127771">+91 63661 27771</a></span>
        </li>
      </ul>
    </div>

    <div class="footer-col">
      <h3>Services</h3>
      <ul>
        <li><a href="boarding.html">Overnight Boarding</a></li>
        <li><a href="daycare.html">Daycare &amp; Play</a></li>
        <li><a href="grooming.html">Spa &amp; Grooming</a></li>
        <li><a href="pet-taxi.html">Pet Cab</a></li>
        <li><a href="training.html">Dog Training</a></li>
        <li><a href="board-train.html">Board &amp; Train</a></li>
        <li><a href="pet-photography.html">Pet Photography</a></li>
        <li><a href="veterinary-support.html">Veterinary Support</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <h3>Quick Links</h3>
      <ul>
        <li><a href="index.html">M&amp;N</a></li>
        <li><a href="about.html">Ranch Cafe</a></li>
        <li><a href="about.html">Rescue Pack</a></li>
        <li><a href="about.html">Stallion's Valley</a></li>
        <li><a href="gallery.html">Gallery</a></li>
        <li><a href="contact.html">Contact</a></li>
      </ul>
    </div>
  </div>

  <div class="footer-bottom">
    <div class="container footer-bottom__inner">
      <span>© <span id="footerYear">2026</span> Mutts &amp; Nutts Dog Ranch. All rights reserved.</span>
      <div class="legal">
        <a href="faq.html#policies">Boarding Policies</a>
        <a href="faq.html#vaccination">Vaccination Rules</a>
        <a href="contact.html">Directions</a>
      </div>
    </div>
  </div>
</footer>

<button class="back-to-top" id="backToTop" aria-label="Back to top">
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
</button>

<div class="toast" id="toast" role="status" aria-live="polite"></div>
`
};
