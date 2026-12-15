# spec-v2015 — the deploy ships only what the site loads

> Status: **SHIPPED**

An audit of `npm run build` output against `wrangler.toml`, `_headers`, the service worker's pack, the
manifest, the 404 page and every generated page. One defect was fixed; the rest checked clean.

## Fixed: `docs/` was deployed

`scripts/build.mjs` copied `docs/` into `dist/` whole, as it has since the first build: 2,954 files (19 MB)
of internal specs, audits and scope notes. Nothing on the site loads them; every doc link the site prints
goes to GitHub. Among them was `docs/one-box-mockup.html`, an unlinked, crawlable page on the production
origin whose inline script the site's CSP blocks. It also took 2,954 of the deploy's files, which count
toward Cloudflare's per-version asset limit.

`docs/` is no longer copied. `CHANGELOG.md`, `sbom.json` and `sbom.md` still are: they are small and
conventional at a site root. `scripts/build.mjs` now exports its copy lists and runs only as a script.

**Proof.** `test/unit/build-copy-list.test.js`: the copy list leaves out `docs/`, and no page or module
the site runs links, fetches, imports or sources a same-origin `docs/` path. With `docs` put back in
the list, the first test fails with `COPY_DIRS: lib, views, data, docs, vendored, samples`. A clean
rebuild has no `dist/docs/`, ships 10,797 files instead of 13,751 (151 MB instead of 170 MB), keeps the same
offline pack version (`5434da4de1367cf7`), and still has 0 broken local references (below).
`docs/deployment.md` listed the old copy set and the retired single-page fallback; both lines now match
the build.

## Checked clean

| Check | Result |
|---|---|
| Local `href`/`src`/`content` references in all 2,426 built HTML pages, 404 included | 0 broken |
| Precache manifest entries, manifest icons, sitemap URLs (2,424), `_redirects` targets (28 lines) | all exist in `dist/` |
| `_headers` paths (`/*`, `/index.html`, `/`, `/sw.js`, `/styles.css`, `/app.js`, `/data/*`) | all match real paths |
| Title, description, canonical, `og:*`, `twitter:card` per page | exactly one each; canonical absolute and equal to `og:url` |
| Titles, descriptions, canonicals across pages | no duplicates |
| `#id` links in static pages (2,405) | each is a tool |
| `not_found_handling = "404-page"`; 404 page uses absolute asset paths | correct for a hash-routed app |
| CSP | no inline executable script on any shipped page; vendored OCR worker loads same-origin, not `blob:` |
| `npx wrangler deploy --dry-run` | reads the assets directory, no warnings |

## Not fixed (outside this track, or not a clear win)

- **First load is about 8.3 MB gzip, 2,532 files** (`npm run perf:boot`, December 15, 2026), up from the
  6.4 MB that `docs/performance.md` records for October 3. `app.js` statically imports every view.
- **`lib/pa/rules.js` (281 KB gzip) and `lib/pa/staleness-ledger.js` (18 KB) load on every boot** for one
  tool, `pa-lint`: `views/pa-lint.js` imports `lib/pa/engine.js` statically. A dynamic import in that view
  would cut about 3.6% of the first load. Views are outside this track.
- `scripts/build.mjs` never clears `dist/`, so a file removed from the source stays in a local `dist/` and
  would ship from a local `wrangler deploy`. Cloudflare's build starts clean.
- `robots.txt` disallows `/dist/`, `/test/` and `/node_modules/`, none of which is ever served.
- The `/index.html` header rule applies only to a redirect: the default `html_handling` sends
  `/index.html` to `/`, which has its own rule.
- The ld+json block in `index.html` gets a `sha256` in `script-src`. It is data, not script, so the hash
  is unneeded but harmless.

## Unverified

- Content types Cloudflare serves for `.mjs` and `.gz` (pdf.js, tesseract language data). Needs a
  deployed check; nothing local can show it.
