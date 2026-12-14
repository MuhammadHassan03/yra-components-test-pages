# Larkspur & Pine: page map and traps

This is a fictional store built to test YRA Monitor's Components feature. Every accessibility problem on it is there on purpose.

- Live site: https://yra-components-test-site.vercel.app/
- Build: `node build.mjs` writes everything into `site/`.
- Deploy: `vercel deploy --prod --yes --cwd site`

The test cases that use each page are CT-52 to CT-68 in `components-system-tests.md`.

## On every page (except `/stress/ids.html` and the root pages)

| Part | Problems on purpose | Why it is there |
|---|---|---|
| Header `header.lp-header` | Logo image with no alt text, faint links, two empty icon buttons, a 5-item `menu-item menu-item-NNN` list, a link 12 levels deep with no classes | Footer and header suggestions, trailing-number classes, long names (CT-53, CT-57) |
| Footer `footer.lp-footer` | Faint links, three empty social links, the same 12-level deep link | Footer suggestions, region names (CT-55, CT-57) |
| Cookie bar | Tiny unlabelled buttons inside Wix-style generated classes (`ZS_qLz iincGk`, and others) that change from page to page | Wix-style classes must be left out (CT-53) |
| Legacy pages (`category/c-3`, `c-4`) | Header and footer wrapped in one or two extra `div`s | The same footer at two depths (CT-55) |

## Pages

| Page | What is on it | Cases |
|---|---|---|
| `/` | 4 product cards, the promo strip, links to every page | CT-52, CT-54 |
| `/site-map.html`, `/sitemap.xml`, `/robots.txt` | Every page listed | CT-52 |
| `/products/p-01` … `p-24` | Odd pages build A, even pages build B: the same buy box with different generated classes, the promo strip, 4 related cards | CT-53, CT-54, CT-66 |
| `/catalog/all.html` | 60 product cards on one page | CT-54, CT-67, CT-68 |
| `/category/c-1` … `c-4` | 2 cards in a side column and 6 in a grid; c-3 and c-4 are legacy | CT-54, CT-55 |
| `/journal/` and 5 articles | Image with no alt, a video with no captions, two "click here" links; 2 articles have no `lang`, 1 has no `<title>` | CT-56 |
| `/stress/three-only.html`, `/stress/two-pages.html` | 3 copies, 4 copies, and 1 copy on each of 2 pages | CT-56 |
| `/stress/unclassed.html` | Unclassed lookalikes under `section` and `article` | CT-57 |
| `/stress/deep.html` | Links 14 and 90 levels deep | CT-58 |
| `/stress/ids.html` | `#modal-root` and `#consent-root` links, a duplicated id | CT-59 |
| `/stress/long-tags.html` | A root tag over 600 characters; a 120-class list | CT-63 |
| `/stress/unicode.html` | Korean and French BEM classes, an emoji class | CT-56, CT-64 |
| `/stress/dynamic.html` | 4 cards added 0.8 s after load | CT-65 |
| `/stress/aliases.html` | The same pages under `?query`, `#hash`, folder and `index.html` addresses; an outside link | CT-52 |
| `/roots/markers.html` | Every kind of root marker, and a nested pair | CT-60 |
| `/roots/traps.html` | Ten things that look like roots and are not | CT-61 |
| `/roots/hidden-places.html` (+ `frame-inner.html`) | A shadow root and an iframe | CT-62 |
| `/forms/checkout.html` | Inputs with no labels, an empty submit button | CT-66 |
| `/dialog.html` | An open dialog with faint text and an empty close button | CT-66 |
| `/clean/card-fixed.html` | A product card with nothing wrong | CT-66 |
| `/kit/…` | The first six simple pages, unchanged | Sections A to K |

## Build A and build B (products)

| Element | Build A (odd pages) | Build B (even pages) |
|---|---|---|
| Add-to-cart | `Button_root__kqztv` | `Button_root__mxwpd` |
| Save | `Button_root__a1B2c` | `Button_root__x9Y8z` |
| Size guide | `btn mt-4` | `btn mt-2` |
| Compare | `StylableButton2545352419__root` | `StylableButton9081726354__root` |
| Rating | `css-1x2y3z rating` | `css-9k8j7h rating` |
| Price note | `sc-bdVaJa price-note` | `sc-htpNat price-note` |

## Colours

- Faint `#b9b9b9` on white is about 1.9 : 1, which fails 1.4.3 (AA).
- The promo strip uses `#6b6b6b` on white, about 5.3 : 1. It passes 1.4.3 (AA) and fails 1.4.6 (AAA).
