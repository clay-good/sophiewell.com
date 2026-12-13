# spec-v1966 — every built page has a skip link and paints in its theme

> Status: **SHIPPED**

A scan of all 2,412 built pages in `dist/` checked each for `<html lang>`, a `<title>`, one `<h1>`, a
`<main>`, a viewport meta, a description and duplicate ids. Each failure below hit only `/commitments/` and
`/open-data/`, the two pages spec-v1965 found with no layout rule:

| failure | fix (in `build-commitments-page.mjs`, `build-open-data.mjs`) |
|---|---|
| no "Skip to content" link, which every other page has | the same `<a class="skip-link" href="#main">` |
| `theme.js` loaded with `defer`, though its header says it must run synchronously in `<head>` so the page paints in the reader's theme, not the default dark one first | loaded like every other page |

## Proof

- `static-pages-frame.spec.js` reads every built `index.html` from disk and requires both. With the previous
  builders it lists exactly these two pages.
