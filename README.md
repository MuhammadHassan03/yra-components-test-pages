# YRA Monitor Components test pages

Small, fictional pages with accessibility problems built in on purpose (faint links, images without alt text, repeated cards). They are scanned by YRA Monitor's stage environment to test the Components feature. Nothing here is real content.

Pages: `kit/index.html`, `kit/about.html`, `kit/contact.html`, `kit/roots.html`, `kit/classes-1.html`, `kit/classes-2.html`.

## Moved: the full test site is on Vercel

The harder test site, **Larkspur & Pine** (58 pages, crawlable from its home page), is live at
https://yra-components-test-site.vercel.app/ . Its source is in `site-source/`:
run `node build.mjs` there, and see `TRAPS.md` for every page and trap.
The simple pages under `kit/` stay here and are also served at `/kit/` on the Vercel site.

## Deep checks: `site-source/deep-src/`

Pairs of pages built to verify specific Components bugs on stage (served at `/deep/` on the Vercel site):

| Pages | Checks |
|---|---|
| `tooltip.html` | classes inside an HTML tooltip attribute (YRA-Tech/yra-monitor#1121) |
| `webforms-1/2.html` | a page wrapped in one `<form>`, as ASP.NET Web Forms (#1122) |
| `nav-1/2/3.html` | `is-active` on the current nav link (#1123) |
| `long.html`, `short.html` | a 24,000 px page vs. one screen, for thumbnail cost (#1116) |
| `variants.html`, `variant.html` | one page linked as `variant.html` and `variant.html?`, for a crawl (#1120) |
| `longtag-1/2.html`, `svg-1/2.html` | controls: long start tags and SVG icons group correctly |
| `shadow-1/2.html` | links inside open shadow roots (#1125) |

`kit-src/new-page.html` and `new-page-2.html` were added for the rescan test, and `kit-src/index.html` has the card images' alt text fixed (the "fixed" state of that test).
