# spec-v2025 — the prior-auth rule engine loads when a packet is dropped, not on every page

> Status: **SHIPPED**

`views/pa-lint.js` imported `lib/pa/engine.js`, `report.js`, `staleness.js`, `staleness-ledger.js` and
`ocr.js` at the top of the file. `app.js` imports that view at boot for its `renderers` and `acceptFiles`,
so every visit to any page downloaded and parsed the Prior-Auth Packet Linter's rule set (`lib/pa/rules.js`,
1.5 MB raw) and the rest of its pipeline, though one tool uses them and only after a file is dropped.

The view now loads those five modules with `import()` the first time `processFiles` runs, and keeps them in a
module variable for the report downloads that follow. `renderers` and `acceptFiles` need none of it, so
`app.js` is unchanged. A failed load says "Could not load the rule engine" and is forgotten, so the next drop
retries. The specifiers are literal and relative, so `scripts/build-precache.mjs` (which follows `import()`)
still puts every `lib/pa/` module in the offline pack; the built manifest was checked for all 14.

## Measured

`npm run perf:boot` method (Chromium, CPU 4x, cold cache, no service worker, median of 3), with `/#pa-lint`
added to the routes and "ready" taken as the linter's file picker on screen:

| Route | Before | After |
|---|---|---|
| `/` | 2,532 files, 25.7 MB raw, 8,762,138 B gzip | 2,521 files, 24.0 MB raw, 8,428,914 B gzip |
| `/#pa-lint` | the same | the same (the engine is not loaded until a drop) |

Every page's first visit is 333,224 B (325 KB) gzip lighter. Boot and ready times did not move (1.1 s / 1.2 s).

## Proof

- `test/integration/works-offline.spec.js`, new case: with the server down after install, `/#pa-lint` opens,
  `lib/pa/rules.js` is not among the loaded resources, a dropped TXT renders findings, and `rules.js` is then
  loaded. It fails against the old view ("the rule set is not loaded at boot") and against a pack with
  `rules.js` removed from the manifest (no findings render).
- Unchanged and passing: the pa-lint engine, DOCX, PDF and OCR specs and `test/integration/pa-no-network.spec.js`,
  the rest of `works-offline` (Chromium); unit `pa-*.test.js`, `sw-shell`, `offline-pack`, `related-tools`,
  `fuzz-tools`.

## Not changed

- `docs/performance.md`'s cold-boot table (October 3, 2026) and `scripts/measure-boot.mjs`'s route list.
- `lib/print.js` still imports `lib/pa/docx.js`, and the upload workers `lib/pa/redact.js`; both are small.
