"""
Build a single, self-contained index.html from the multi-page site.

    python tools/build_single_file.py            (run from website/)

Output: ../single-file/index.html

Every page becomes a <div class="mn-route"> inside one <main>; a tiny hash
router (#/about, #/booking?service=Daycare, #/faq?to=policies) shows one at a
time. CSS, JS, the header/footer components and every image are inlined, and
each image is embedded once and shared by all the places that use it.

The multi-page site in website/ stays the source of truth: edit there, then
re-run this script.
"""

import base64
import glob
import html as htmllib
import json
import mimetypes
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(os.path.dirname(ROOT), "single-file")
CSS_FILES = ["variables.css", "style.css", "animations.css", "responsive.css"]
# Order matters: components before main (injection), form before booking (helpers)
JS_FILES = ["components.js", "main.js", "animations.js", "form.js", "booking.js", "gallery.js"]


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return f.read()


def data_uri(path):
    mime = mimetypes.guess_type(path)[0] or ("image/webp" if path.endswith(".webp") else "application/octet-stream")
    with open(os.path.join(ROOT, path), "rb") as f:
        return f"data:{mime};base64,{base64.b64encode(f.read()).decode()}"


def route_of(filename):
    stem = filename[:-5]
    return "home" if stem == "index" else stem


PAGES = sorted(glob.glob(os.path.join(ROOT, "*.html")))
ROUTES = {route_of(os.path.basename(p)) for p in PAGES}


def rewrite_links(html):
    """page.html[?q][#frag] -> #/page[?q&to=frag]; leaves external links alone."""

    def repl(m):
        page, query, frag = m.group(2), m.group(3) or "", m.group(4) or ""
        route = route_of(page + ".html")
        if route not in ROUTES:
            return m.group(0)
        params = query.lstrip("?")
        if frag:
            params = (params + "&" if params else "") + "to=" + frag.lstrip("#")
        target = "#/" + ("" if route == "home" else route) + ("?" + params if params else "")
        return f'{m.group(1)}"{target}"'

    return re.sub(r'(href=)"([a-z0-9-]+)\.html(\?[^"#]*)?(#[^"]*)?"', repl, html)


IMG_RE = re.compile(r'src="assets/images/([^"?]+)"')


def defer_images(html, used):
    """Swap local image src for a data-mn-img key; the router fills it from one shared copy."""

    def repl(m):
        used.add(m.group(1))
        return f'data-mn-img="{m.group(1)}"'

    # Images are already embedded, so lazy loading only delays them (and keeps
    # the fade-in rule in animations.css holding them at opacity 0)
    html = re.sub(r'(<img\b[^>]*?)\s+loading="lazy"', r"\1", html)
    return IMG_RE.sub(repl, html)


def main():
    used_images = set()
    index_src = read("index.html")
    head = index_src[: index_src.index("</head>")]

    # --- head: keep charset/viewport/meta/fonts/schema from the homepage; drop file links
    head = re.sub(r'\s*<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>', "", head)
    head = re.sub(r'\s*<link rel="stylesheet" href="css/[^"]+">', "", head)
    head = re.sub(r'\s*<link rel="canonical"[^>]*>', "", head)
    favicon = data_uri("assets/icons/favicon-32.png")
    css = "\n".join(f"/* ---- {name} ---- */\n{read('css/' + name)}" for name in CSS_FILES)
    css += "\n/* ---- single-file router ---- */\n.mn-route[hidden] { display: none !important; }\n"
    head += f'\n  <link rel="icon" type="image/png" href="{favicon}">\n  <style>\n{css}\n  </style>\n'

    # --- body: loader + header slot from the homepage, then every page's <main> content
    body_open = re.search(r"<body[^>]*>", index_src)
    pre_main = index_src[body_open.end(): index_src.index("<main")]
    post_main_idx = index_src.index("</main>") + len("</main>")
    footer_slot = re.search(r'<div data-include="footer"></div>', index_src[post_main_idx:]).group(0)

    routes_meta = {}
    route_blocks = []
    extras = []  # page-level overlays that live outside <main> (e.g. the gallery lightbox)
    for path in PAGES:
        src = open(path, encoding="utf-8").read()
        route = route_of(os.path.basename(path))
        title = re.search(r"<title>(.*?)</title>", src, re.S).group(1).strip()
        desc = re.search(r'<meta name="description" content="([^"]*)"', src)
        routes_meta[route] = {
            "title": htmllib.unescape(title),
            "description": htmllib.unescape(desc.group(1)) if desc else "",
        }
        inner = src[src.index(">", src.index("<main")) + 1: src.index("</main>")]
        route_blocks.append(
            f'\n<div class="mn-route" data-route="{route}" hidden>\n{inner}\n</div><!-- /{route} -->\n'
        )

        # Keep anything else a page adds outside <main> (besides loader/includes/scripts)
        body = src[src.index("<body"): src.index("</body>")]
        outside = body[: body.index("<main")] + body[body.index("</main>") + 7:]
        outside = re.sub(r'<div class="page-loader".*?</span>\s*</div>\s*</div>', "", outside, flags=re.S)
        outside = re.sub(r"<body[^>]*>|<!--.*?-->|<script[^>]*></script>|<div data-include=\"\w+\"></div>", "", outside, flags=re.S)
        if outside.strip():
            extras.append(f"\n<!-- from {os.path.basename(path)} -->\n{outside.strip()}\n")
            print(f"included extra markup from {os.path.basename(path)} outside <main>")

    body_html = pre_main + '<main id="main">' + "".join(route_blocks) + "</main>\n\n  " + footer_slot + "\n" + "".join(extras)
    body_html = defer_images(rewrite_links(body_html), used_images)

    # --- scripts: components get the same link/image rewriting as the pages
    js_parts = []
    for name in JS_FILES:
        code = read("js/" + name)
        if name == "components.js":
            code = defer_images(rewrite_links(code), used_images)
        js_parts.append(f"/* ---- {name} ---- */\n{code}")

    # Every image referenced anywhere else in JS/CSS must exist too (none today, but fail loudly)
    for name in used_images:
        if not os.path.exists(os.path.join(ROOT, "assets/images", name)):
            raise SystemExit(f"missing image: {name}")
    assets = {name: data_uri("assets/images/" + name) for name in sorted(used_images)}

    router = ROUTER_JS.replace("__ROUTES__", json.dumps(routes_meta, ensure_ascii=False))
    assets_js = "window.MN_ASSETS = " + json.dumps(assets) + ";"

    html = (
        head
        + "</head>\n"
        + '<body data-page="home">\n'
        + body_html
        + f"\n<script>\n{assets_js}\n</script>\n"
        + f"<script>\n{router}\n</script>\n"
        + "".join(f"<script>\n{part}\n</script>\n" for part in js_parts)
        + "</body>\n</html>\n"
    )
    # Scripts must not be closed early by a literal </script> inside inlined code
    for part in js_parts:
        assert "</script" not in part.lower(), "inlined JS contains </script>"

    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, "index.html")
    with open(out, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Wrote {out}: {len(html) / 1e6:.1f} MB, {len(routes_meta)} pages, {len(assets)} images")


ROUTER_JS = r"""
/* ==========================================================================
   Single-file router: shows one .mn-route at a time based on location.hash
   ========================================================================== */
(() => {
"use strict";
const ROUTES = __ROUTES__;
const SERVICE_ROUTES = ["boarding", "daycare", "grooming", "training", "board-train", "pet-taxi", "pet-photography", "veterinary-support"];

// Fill <img data-mn-img> from the one shared copy of each image
function hydrateImages(root) {
  root.querySelectorAll("img[data-mn-img]").forEach((img) => {
    const uri = window.MN_ASSETS[img.getAttribute("data-mn-img")];
    if (uri) img.src = uri;
    img.removeAttribute("data-mn-img");
  });
}

function parse() {
  const raw = location.hash.startsWith("#/") ? location.hash.slice(2) : "";
  const [path, query = ""] = raw.split("?");
  const route = ROUTES[path] ? path : "home";
  return { route, params: new URLSearchParams(query) };
}

function markNav(route) {
  document.querySelectorAll("[data-nav][aria-current]").forEach((a) => a.removeAttribute("aria-current"));
  document.querySelectorAll(`[data-nav="${route}"]`).forEach((a) => a.setAttribute("aria-current", "page"));
  if (SERVICE_ROUTES.includes(route)) {
    document.querySelectorAll('[data-nav="services"]').forEach((a) => a.setAttribute("aria-current", "page"));
  }
}

function render({ scrollTop = true } = {}) {
  const { route, params } = parse();
  document.querySelectorAll(".mn-route").forEach((el) => { el.hidden = el.dataset.route !== route; });
  document.body.dataset.page = route;
  document.title = ROUTES[route].title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", ROUTES[route].description);
  markNav(route);

  // Close any open navigation
  document.body.classList.remove("menu-open");
  document.getElementById("navToggle")?.setAttribute("aria-expanded", "false");
  document.getElementById("mobileMenu")?.setAttribute("aria-hidden", "true");
  document.querySelector(".nav-item--dropdown")?.classList.remove("is-open");
  document.activeElement?.blur?.();

  // Booking: pre-select the service passed as ?service=
  const service = params.get("service");
  if (route === "booking" && service) {
    const radio = [...document.querySelectorAll('#bookingForm input[name="service"]')]
      .find((r) => r.value.toLowerCase() === service.toLowerCase());
    if (radio) { radio.checked = true; radio.dispatchEvent(new Event("change", { bubbles: true })); }
  }

  const to = params.get("to");
  const target = to && document.getElementById(to);
  if (target) {
    requestAnimationFrame(() => {
      const headerH = document.getElementById("siteHeader")?.offsetHeight ?? 0;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - headerH - 20, behavior: "auto" });
    });
  } else if (scrollTop) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

hydrateImages(document);
document.addEventListener("components:loaded", () => { hydrateImages(document); markNav(parse().route); });
render({ scrollTop: false });
window.addEventListener("hashchange", () => render());
})();
"""

if __name__ == "__main__":
    main()
