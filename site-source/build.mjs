// Builds the YRA Monitor Components test site into ./site.
// Fictional store "Larkspur & Pine". Every accessibility problem here is on purpose.
// Run: node build.mjs     Deploy: vercel deploy site --prod
//
// The page map, and what each trap is for, is in TRAPS.md.

import { mkdirSync, writeFileSync, rmSync, cpSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'site');
const pages = []; // every page path, for the home page, the site map and sitemap.xml

// Clear the old build but keep Vercel's project link (site/.vercel).
mkdirSync(OUT, { recursive: true });
for (const entry of readdirSync(OUT)) {
  if (entry !== '.vercel' && entry !== '.gitignore') rmSync(join(OUT, entry), { recursive: true, force: true });
}

const GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const FAINT = '#b9b9b9'; // about 1.9:1 on white: fails 1.4.3 (AA)
const AAA_ONLY = '#6b6b6b'; // about 5.3:1 on white: passes 1.4.3, fails 1.4.6 (AAA)

function write(path, html) {
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (path.endsWith('.html')) pages.push(path);
}

const css = `
body{font-family:system-ui,sans-serif;margin:0;color:#222;background:#fff}
a{color:${FAINT}}
.lp-header,.lp-footer{padding:12px;background:#fff;border-bottom:1px solid #eee}
.lp-header__link,.lp-footer__link,.menu-item a{color:${FAINT};margin-right:10px}
.lp-header__icon-btn,.lp-footer__social{width:16px;height:16px;padding:0;border:0;background:#ddd;display:inline-block}
.product-card{display:inline-block;width:160px;margin:6px;border:1px solid #eee;padding:6px;vertical-align:top}
.product-card__price{color:${FAINT}}
.promo-strip__text{color:${AAA_ONLY}}
.consent{position:fixed;bottom:0;left:0;right:0;background:#f4f4f4;padding:6px}
.consent button{width:14px;height:14px;font-size:8px;padding:0}
.faint{color:${FAINT}}
`;
write('assets/site.css', css);

// ---------------------------------------------------------------------------
// Shared chrome. `variant` changes generated class names, the way a new build would.
// ---------------------------------------------------------------------------

// Five to eight characters with a capital, no readable words: what Wix and Next.js builds emit.
const WIX = ['ZS_qLz iincGk', 'OrbgmN ptLEUT', 'FBAIyH x0UOau'];

function header(variant = 0, { legacyWrap = false } = {}) {
  // A menu link 12 steps below the landmark, the same unclassed structure in the footer (plan Q12).
  const deepMenu = `<section><div><div><div><div><nav><ul><li><div><div><a href="/index.html" class="faint">Deep menu link</a></div></div></li></ul></nav></div></div></div></div></section>`;
  const menuItems = ['Tents', 'Packs', 'Boots', 'Stoves', 'Maps']
    .map((t, i) => `<li class="menu-item menu-item-${101 + i + variant * 7} menu-item-type-taxonomy"><a href="/category/c-${(i % 4) + 1}.html">${t}</a></li>`)
    .join('');
  const inner = `
<header class="lp-header">
  <a class="lp-header__logo" href="/index.html"><img src="${GIF}" width="90" height="30"></a>
  <nav class="lp-header__nav" aria-label="Main">
    <a class="lp-header__link" href="/index.html">Home</a>
    <a class="lp-header__link" href="/catalog/all.html">Shop all</a>
    <a class="lp-header__link" href="/journal/index.html">Journal</a>
    <a class="lp-header__link" href="/site-map.html">Site map</a>
  </nav>
  <ul class="lp-menu">${menuItems}</ul>
  <button class="lp-header__icon-btn"></button>
  <button class="lp-header__icon-btn lp-header__icon-btn--cart"></button>
  ${deepMenu}
</header>`;
  return legacyWrap ? `<div class="legacy-shell">${inner}</div>` : inner;
}

function footer(variant = 0, { legacyWrap = false } = {}) {
  const deepMenu = `<section><div><div><div><div><nav><ul><li><div><div><a href="/index.html" class="faint">Deep menu link</a></div></div></li></ul></nav></div></div></div></div></section>`;
  const col = (title, links) =>
    `<div class="lp-footer__col"><h2 class="lp-footer__heading">${title}</h2><ul>${links
      .map((l) => `<li><a class="lp-footer__link" href="#${l.toLowerCase()}">${l}</a></li>`)
      .join('')}</ul></div>`;
  const inner = `
<footer class="lp-footer">
  ${col('Help', ['Shipping', 'Returns', 'Warranty'])}
  ${col('Company', ['About', 'Careers', 'Press'])}
  <div class="lp-footer__socials">
    <a class="lp-footer__social" href="#fb"></a><a class="lp-footer__social" href="#ig"></a><a class="lp-footer__social" href="#yt"></a>
  </div>
  ${deepMenu}
</footer>`;
  return legacyWrap ? `<div class="legacy-shell"><div>${inner}</div></div>` : inner;
}

function consent(variant = 0) {
  return `<div class="consent ${WIX[variant % WIX.length]}" id="consent-${variant}"><span>We use cookies.</span> <button>OK</button> <button>No</button></div>`;
}

function page({ title, lang = 'en', body, variant = 0, legacy = false, noTitle = false, noLang = false }) {
  return `<!DOCTYPE html>
<html${noLang ? '' : ` lang="${lang}"`}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${noTitle ? '' : `<title>${title} | Larkspur &amp; Pine (test site)</title>`}<link rel="stylesheet" href="/assets/site.css"></head>
<body>
${header(variant, { legacyWrap: legacy })}
<main>
${body}
</main>
${footer(variant, { legacyWrap: legacy })}
${consent(variant)}
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Product card: a BEM block. Generated classes change with `build` (A or B).
// ---------------------------------------------------------------------------

// Build A and build B: the same components, new hashes, as after a rebuild.
const BUILD = {
  A: { moduleLower: 'Button_root__kqztv', moduleMixed: 'Button_root__a1B2c', sc: 'sc-bdVaJa', emo: 'css-1x2y3z', stylable: 'StylableButton2545352419__root', spacing: 'mt-4' },
  B: { moduleLower: 'Button_root__mxwpd', moduleMixed: 'Button_root__x9Y8z', sc: 'sc-htpNat', emo: 'css-9k8j7h', stylable: 'StylableButton9081726354__root', spacing: 'mt-2' },
};

function card(n, { sale = false, build = 'A' } = {}) {
  const b = BUILD[build];
  return `<article class="product-card${sale ? ' product-card--sale' : ''}">
  <img class="product-card__img" src="${GIF}" width="148" height="90">
  <h3 class="product-card__title"><a href="/products/p-${String((n % 24) + 1).padStart(2, '0')}.html" class="product-card__link"></a></h3>
  <p class="product-card__price">$${(19 + n * 3) % 300}.00</p>
  <button class="${b.moduleLower} ${b.sc}">Add</button>
</article>`;
}

// ---------------------------------------------------------------------------
// Home page: links to every page, so a crawl from / finds them all.
// ---------------------------------------------------------------------------

const productPaths = Array.from({ length: 24 }, (_, i) => `products/p-${String(i + 1).padStart(2, '0')}.html`);

// Products: 24 pages, two "builds" (odd A, even B), cards in main, buy box with every kind of generated class.
productPaths.forEach((path, i) => {
  const build = i % 2 === 0 ? 'A' : 'B';
  const b = BUILD[build];
  const related = [1, 2, 3, 4].map((k) => card(i + k, { sale: k === 2, build })).join('\n');
  write(
    path,
    page({
      title: `Product ${i + 1}`,
      variant: i % 3,
      body: `
<h1>Trail product ${i + 1}</h1>
<div class="buy-box">
  <button class="${b.moduleLower}">Add to cart</button>
  <button class="${b.moduleMixed}">Save</button>
  <a href="#size" class="btn ${b.spacing}">Size guide</a>
  <button class="${b.stylable}">Compare</button>
  <span class="${b.emo} rating" role="img"></span>
  <div class="${b.sc} price-note faint">Free returns</div>
</div>
<div class="promo-strip" data-component="promo-strip"><p class="promo-strip__text">Members save 10% (AAA contrast only)</p></div>
<section class="related"><h2>Related</h2>
${related}
</section>`,
    }),
  );
});

// Catalog: 60 cards on one page (one pattern, many places on one page).
write(
  'catalog/all.html',
  page({
    title: 'Shop all',
    body: `<h1>Shop all</h1><div class="grid">${Array.from({ length: 60 }, (_, i) => card(i, { sale: i % 7 === 0 })).join('\n')}</div>`,
  }),
);

// Categories: the same card at another position (aside vs main) and on "legacy" pages whose chrome is wrapped.
for (let c = 1; c <= 4; c++) {
  write(
    `category/c-${c}.html`,
    page({
      title: `Category ${c}`,
      legacy: c >= 3, // c-3 and c-4: header and footer sit one or two steps deeper
      body: `<h1>Category ${c}</h1>
<div class="cat-layout"><aside class="cat-aside"><h2>Picks</h2>${card(c)}${card(c + 1)}</aside>
<div class="cat-grid">${Array.from({ length: 6 }, (_, i) => card(c * 10 + i)).join('')}</div></div>`,
    }),
  );
}

// Journal: article pages with a video (no captions), a figure with no alt, page-level issues.
const journal = ['first-trail', 'winter-camp', 'map-reading', 'stove-care', 'rain-gear'];
write(
  'journal/index.html',
  page({ title: 'Journal', body: `<h1>Journal</h1><ul>${journal.map((j) => `<li><a href="/journal/${j}.html">${j.replace(/-/g, ' ')}</a></li>`).join('')}</ul>` }),
);
journal.forEach((j, i) =>
  write(
    `journal/${j}.html`,
    page({
      title: j,
      noLang: i < 2, // two articles with no lang: an issue on <html>, never suggested
      noTitle: i === 4, // one with no <title>
      body: `<article class="post"><h1>${j.replace(/-/g, ' ')}</h1>
<figure class="post__figure"><img class="post__img" src="${GIF}" width="300" height="160"><figcaption class="faint">Photo</figcaption></figure>
<video class="post__video" width="320" height="180" controls src="/assets/blank.mp4"></video>
<p>Text of the article. <a href="#more">click here</a> <a href="#more2">click here</a></p></article>`,
    }),
  ),
);

// ---------------------------------------------------------------------------
// Stress pages: the edges of the suggestion rules and of the names.
// ---------------------------------------------------------------------------

write(
  'stress/three-only.html',
  page({
    title: 'Three only',
    body: `<h1>Edges of "found often enough"</h1>
<section class="three"><b class="three-only">One</b> <b class="three-only">Two</b> <b class="three-only">Three</b></section>
<section class="four"><i class="four-here">A</i> <i class="four-here">B</i> <i class="four-here">C</i> <i class="four-here">D</i></section>
<section class="two-pages"><u class="two-pages-mark">Once here</u></section>`,
  }),
);
write(
  'stress/two-pages.html',
  page({ title: 'Two pages', body: `<h1>Second page</h1><section class="two-pages"><u class="two-pages-mark">Once here too</u></section>` }),
);

// Unclassed elements that read the same in a list (plan Q8): same short path, different parents, same landmark.
write(
  'stress/unclassed.html',
  page({
    title: 'Unclassed',
    body: `<h1>Unclassed lookalikes</h1>
<section><div><div><div><span class="faint">In a section</span></div></div></div></section>
<article><div><div><div><span class="faint">In an article</span></div></div></div></article>
<section><div><div><div><span class="faint">In a section again</span></div></div></div></section>
<article><div><div><div><span class="faint">In an article again</span></div></div></div></article>`,
  }),
);

// Deep nesting: 14 levels, and 90 levels (long XPath; Testaro may shorten it with "...").
const nest = (n, inner) => (n === 0 ? inner : `<div>${nest(n - 1, inner)}</div>`);
write(
  'stress/deep.html',
  page({
    title: 'Deep',
    body: `<h1>Deep elements</h1>
<section class="deep-14">${nest(14, '<a href="#d14" class="faint">Fourteen down</a>')}</section>
<section class="deep-90">${nest(90, '<a href="#d90" class="faint">Ninety down</a>')}</section>`,
  }),
);

// Different ids, no class, same place (plan Q10): different things that share a pattern.
write(
  'stress/ids.html',
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Ids | test</title><link rel="stylesheet" href="/assets/site.css"></head><body>
<div id="modal-root"><a href="#m" class="faint">Modal link</a></div>
<div id="consent-root"><a href="#c" class="faint">Consent link</a></div>
<div id="dup"><span class="faint">Duplicate id one</span></div>
<div id="dup"><span class="faint">Duplicate id two</span></div>
<main><h1>Ids</h1></main></body></html>`,
);

// Long opening tags: a root longer than 300 characters, and a class list long enough that the excerpt may be cut.
const longStyle = 'border:1px solid #eee;'.repeat(20);
const longClasses = Array.from({ length: 120 }, (_, i) => `u-utility-class-name-${String.fromCharCode(97 + (i % 26))}x`).join(' ');
write(
  'stress/long-tags.html',
  page({
    title: 'Long tags',
    body: `<h1>Long tags</h1>
<div data-testid="very-long-root" data-tracking-payload="${'x'.repeat(200)}" style="${longStyle}"><img src="${GIF}" width="60" height="40"></div>
<p class="${longClasses} long-tail-class">Faint text with a very long class list</p>`,
  }),
);

// Class names in other scripts and with odd characters.
write(
  'stress/unicode.html',
  page({
    title: 'Unicode',
    body: `<h1>Unicode classes</h1>
<div class="카드"><span class="카드__제목 faint">Korean BEM</span></div>
<div class="carte"><span class="carte__titre faint">Café</span></div>
<p class="faint 🌲">Emoji class</p><p class="faint 🌲">Emoji class again</p><p class="faint 🌲">Again</p><p class="faint 🌲">And again</p>`,
  }),
);

// Content added by script after load.
write(
  'stress/dynamic.html',
  page({
    title: 'Dynamic',
    body: `<h1>Cards added after load</h1><div id="late"></div>
<script>setTimeout(function(){document.getElementById('late').innerHTML=${JSON.stringify(
      [1, 2, 3, 4].map((n) => card(n)).join(''),
    )};},800);</script>`,
  }),
);

// Same page reachable at several addresses (query string, hash, upper case, index.html vs folder).
write(
  'stress/aliases.html',
  page({
    title: 'Aliases',
    body: `<h1>Links to the same pages under other addresses</h1><ul>
<li><a href="/products/p-01.html?ref=aliases">p-01 with a query string</a></li>
<li><a href="/products/p-01.html#reviews">p-01 with a hash</a></li>
<li><a href="/journal/">journal folder</a></li>
<li><a href="/journal/index.html">journal index.html</a></li>
<li><a href="https://www.example.com/">an outside site (must not be crawled)</a></li></ul>`,
  }),
);

// ---------------------------------------------------------------------------
// Roots (step 12a): every marker, every trap.
// ---------------------------------------------------------------------------

const img = `<img src="${GIF}" width="60" height="40">`;
write(
  'roots/markers.html',
  page({
    title: 'Root markers',
    body: `<h1>Every kind of root marker</h1>
<div data-component="hero"><div>${img}</div></div>
<div data-testid="newsletter"><div>${img}</div></div>
<div data-test="gallery"><div>${img}</div></div>
<div data-qa="badge"><div>${img}</div></div>
<div data-cy="carousel"><div>${img}</div></div>
<site-promo><span>${img}</span></site-promo>
<div class="tile"><div class="tile--wide"><span>${img}</span></div></div>
<button class="pill pill--primary"></button>
<div data-component="outer"><div data-testid="inner"><span>${img}</span></div></div>`,
  }),
);

write(
  'roots/traps.html',
  `<!DOCTYPE html>
<html lang="en" data-component="whole-page">
<head><meta charset="utf-8"><title>Root traps | test</title><link rel="stylesheet" href="/assets/site.css"></head>
<body data-testid="page-body">
<main>
  <h1>Things that must NOT be roots</h1>
  <div title="see data-testid docs"><span>${img}</span></div>
  <div aria-label="box data-qa demo"><span>${img}</span></div>
  <div data-test-id="hyphenated"><span>${img}</span></div>
  <div data-testids="plural"><span>${img}</span></div>
  <div data-component-name="longer"><span>${img}</span></div>
  <div class="wrapper"><span class="card__orphan">${img}</span></div>
  <div class="Card"><span class="card__wrongcase">${img}</span></div>
</main>
<div class="shell"><aside><span class="shell__note faint">Block above the landmark</span></aside></div>
<app-shell><footer><a href="#x" class="faint">Footer inside a custom element</a></footer></app-shell>
</body>
</html>`,
);
write(
  'roots/hidden-places.html',
  page({
    title: 'Shadow DOM and frames',
    body: `<h1>Inside shadow roots and frames (known limit: no root)</h1>
<shadow-card></shadow-card>
<script>customElements.define('shadow-card',class extends HTMLElement{constructor(){super();const r=this.attachShadow({mode:'open'});r.innerHTML='<div class="sc-inner"><img src="${GIF}" width="60" height="40"><a href="#s" style="color:${FAINT}">Shadow link</a></div>';}});</script>
<iframe title="Embedded" src="/roots/frame-inner.html" width="300" height="120"></iframe>`,
  }),
);
write(
  'roots/frame-inner.html',
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Frame inner | test</title></head><body><div data-testid="framed"><img src="${GIF}" width="60" height="40"></div></body></html>`,
);

// ---------------------------------------------------------------------------
// Scorecard pages: forms, a dialog, and a page with no problems in the card.
// ---------------------------------------------------------------------------

write(
  'forms/checkout.html',
  page({
    title: 'Checkout',
    body: `<h1>Checkout</h1>
<form class="checkout" data-component="checkout-form">
  <div class="field"><input class="field__input" type="text"></div>
  <div class="field"><input class="field__input" type="email"></div>
  <div class="field"><select class="field__input"><option>US</option></select></div>
  <div class="field"><input class="field__input" type="text" placeholder="Postcode"></div>
  <button class="checkout__submit" type="submit"></button>
</form>`,
  }),
);
write(
  'dialog.html',
  page({
    title: 'Dialog',
    body: `<h1>Dialog</h1><dialog open class="lp-dialog"><p class="lp-dialog__text faint">Sign up?</p><button class="lp-dialog__close"></button></dialog>`,
  }),
);
write(
  'clean/card-fixed.html',
  page({
    title: 'Fixed card',
    body: `<h1>A product card with nothing wrong</h1><article class="product-card"><img class="product-card__img" src="${GIF}" width="148" height="90" alt="Blue tent"><h3 class="product-card__title"><a class="product-card__link" href="/products/p-01.html" style="color:#1a1a1a">Blue tent</a></h3><p class="product-card__price" style="color:#1a1a1a">$99.00</p></article>`,
  }),
);

// ---------------------------------------------------------------------------
// Kit (the first, simple pages) kept at /kit/ so older notes still work.
// ---------------------------------------------------------------------------

cpSync(join(ROOT, 'kit-src'), join(OUT, 'kit'), { recursive: true });
cpSync(join(ROOT, 'deep-src'), join(OUT, 'deep'), { recursive: true });
for (const f of ['tooltip', 'webforms-1', 'webforms-2', 'nav-1', 'nav-2', 'nav-3', 'long', 'short', 'variants', 'variant', 'longtag-1', 'longtag-2', 'svg-1', 'svg-2', 'shadow-1', 'shadow-2']) pages.push(`deep/${f}.html`);
for (const f of ['index', 'about', 'contact', 'roots', 'classes-1', 'classes-2', 'new-page', 'new-page-2']) pages.push(`kit/${f}.html`);

// A tiny valid MP4 is not needed: a missing video still makes the media rules run on <video>.
writeFileSync(join(OUT, 'assets/blank.mp4'), '');

// ---------------------------------------------------------------------------
// Site map page, home page, sitemap.xml, robots.txt.
// ---------------------------------------------------------------------------

const listed = [...new Set(pages)].filter((p) => p !== 'index.html' && p !== 'site-map.html' && p !== 'roots/frame-inner.html').sort();
write(
  'site-map.html',
  page({ title: 'Site map', body: `<h1>Site map</h1><ul>${listed.map((p) => `<li><a href="/${p}">/${p}</a></li>`).join('')}</ul>` }),
);
write(
  'index.html',
  page({
    title: 'Home',
    body: `<h1>Larkspur &amp; Pine: test store</h1>
<p>A fictional store made to test YRA Monitor. Every problem on it is on purpose. <a href="/site-map.html">Site map</a>.</p>
<section class="featured"><h2>Featured</h2>${[0, 1, 2, 3].map((i) => card(i, { sale: i === 1 })).join('')}</section>
<div class="promo-strip" data-component="promo-strip"><p class="promo-strip__text">Free shipping over $50</p></div>
<nav aria-label="All pages"><ul>${listed.map((p) => `<li><a href="/${p}">${p}</a></li>`).join('')}</ul></nav>`,
  }),
);

const BASE = process.env.SITE_BASE || 'https://yra-components-test-site.vercel.app';
const all = [...new Set(pages)].filter((p) => p !== 'roots/frame-inner.html').sort();
writeFileSync(
  join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((p) => `  <url><loc>${BASE}/${p}</loc></url>`).join('\n')}\n</urlset>\n`,
);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
writeFileSync(join(OUT, 'vercel.json'), JSON.stringify({ cleanUrls: false, trailingSlash: false }, null, 2));

console.log(`${all.length} pages written to ${OUT}`);
