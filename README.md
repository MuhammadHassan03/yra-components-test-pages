# YRA Monitor Components test pages

Small, fictional pages with accessibility problems built in on purpose (faint links, images without alt text, repeated cards). They are scanned by YRA Monitor's stage environment to test the Components feature. Nothing here is real content.

Pages: `kit/index.html`, `kit/about.html`, `kit/contact.html`, `kit/roots.html`, `kit/classes-1.html`, `kit/classes-2.html`.

## Moved: the full test site is on Vercel

The harder test site, **Larkspur & Pine** (58 pages, crawlable from its home page), is live at
https://yra-components-test-site.vercel.app/ . Its source is in `site-source/`:
run `node build.mjs` there, and see `TRAPS.md` for every page and trap.
The simple pages under `kit/` stay here and are also served at `/kit/` on the Vercel site.
