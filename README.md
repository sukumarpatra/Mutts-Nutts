# Mutts & Nutts — Luxury Dog Ranch Website

A handcrafted, production-ready website for the Mutts & Nutts dog resort in Whitefield, Bengaluru.
Pure **HTML5 + CSS3 + vanilla JavaScript** — no frameworks, no build step.

## Project structure

```
website/
├── index.html              Home
├── about.html              Story, values, team
├── boarding.html           Overnight boarding + rates
├── daycare.html            Daycare, swimming, plans
├── grooming.html           Spa menu + process
├── training.html           Training programmes
├── board-train.html        Residential board & train
├── pet-taxi.html           Transport zones & fares
├── membership.html         Ranch Club tiers
├── gallery.html            Filterable masonry + lightbox
├── blog.html               The Ranch Journal
├── faq.html                FAQ + policies (FAQ schema)
├── contact.html            Contact form + map + hours
├── booking.html            4-step reservation wizard  ★
├── robots.txt / sitemap.xml
├── css/
│   ├── variables.css       Design tokens (colors, type, spacing, motion)
│   ├── style.css           All components
│   ├── animations.css      Keyframes + scroll-reveal system
│   └── responsive.css      Breakpoints 360px → ultra-wide + print
├── js/
│   ├── main.js             Includes, nav, scroll UI, FAQ, ripple, loader
│   ├── animations.js       IntersectionObserver reveals, counters, tilt
│   ├── gallery.js          Filters + lightbox (keyboard + swipe)
│   ├── form.js             Validation helpers, dropzones, contact form
│   └── booking.js          Wizard + Google Sheets submission
├── components/
│   ├── header.html         Injected into every page via data-include
│   └── footer.html
├── assets/images/logo.webp
└── google-apps-script/Code.gs   Google Sheets backend
```

## Run locally

The header/footer are loaded with `fetch()`, so the site needs any static server
(opening files directly with `file://` won't load the shared components):

```bash
cd website
python -m http.server 8000     # or: npx serve
# open http://localhost:8000
```

## Google Sheets integration (5 minutes)

Every booking and contact submission is appended to a Google Sheet, with the pet
photo and vaccination certificate saved to Drive and linked from the row.

1. Create a Google Sheet (e.g. **"Mutts & Nutts Bookings"**).
2. In the sheet: **Extensions → Apps Script**, delete the default code, and paste
   the contents of `google-apps-script/Code.gs`.
3. **Deploy → New deployment → Web app**, with:
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
4. Copy the Web app URL.
5. Open `js/booking.js` and replace the placeholder at the top:

   ```js
   const APPS_SCRIPT_URL = "https://script.google.com/macros/s/XXXX/exec";
   ```

Sheet columns are created automatically on first submission:
Timestamp, Booking ID, Owner Name, Phone, Email, Address, Pet Name, Breed, Age,
Gender, Weight, Vaccination, Medical Notes, Medication, Food Preference,
Temperament, Emergency Contact, Veterinarian, Selected Service, Booking Date,
Booking Time, Special Instructions, Pet Photo, Vaccination Certificate,
**Booking Status**, **Payment Status**, **Internal Notes** (the last three are
for your team to manage — add data-validation dropdowns if you like).

Until the URL is configured, the form runs in **demo mode**: it validates,
generates a Booking ID and shows the success screen, logging the payload to the
console instead of posting it.

## Deployment

Any static host works — upload the `website/` folder contents:

- **Netlify**: drag-and-drop the folder at app.netlify.com/drop
- **Vercel**: `npx vercel` from the `website/` directory
- **GitHub Pages**: push and enable Pages on the repo root
- **cPanel/shared hosting**: upload to `public_html/`

After deploying, update the domain in `sitemap.xml`, `robots.txt` and the
`canonical`/OG tags if it differs from `www.muttsandnutts.com`.

## Customisation notes

- **Design tokens** live in `css/variables.css` — change the palette, type scale
  or radii once and the whole site follows.
- **Navigation** is edited once in `components/header.html` / `footer.html`.
- **Images** are premium Unsplash placeholders (hotlinked). For production,
  replace them with the ranch's own photography in `assets/images/` and swap the
  URLs. Keep the same aspect ratios to avoid layout shift.
- **Booking pre-selection**: link to `booking.html?service=Daycare` (any service
  name) to pre-select that service in the wizard.
- Phone, email and address appear in `components/`, page schema blocks and the
  contact page — search for `63661` to find every instance.
