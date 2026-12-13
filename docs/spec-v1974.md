# spec-v1974 — a long tool name keeps its bracketed list in the title

> Status: **SHIPPED**

The fourth clamp with the before-the-bracket flaw (after spec-v1971 snippets, v1972 hub rows, v1973 example
values). `clampTitle()` in `lib/page-title.js` writes both the static page's `<title>` and the app's browser
tab, cut to 65 characters. A name whose bracket lists its parts lost all of them:

| tool | before | after |
|---|---|---|
| `partd-opioid-measures` | "Opioid Display Measures…" | "Opioid Display Measures (High Dosage, Multiple Providers, …)" |
| `ca-5150-hold-timeline` | "California 5150 Hold Timeline…" | "California 5150 Hold Timeline (WIC 5150, 5250, 5256, 5260, …)" |

`cutInsideBracket()` moved from `scripts/lib/tile-line.mjs` to `lib/brackets.js`, so the browser and the build
share one copy. `tile-line.mjs` re-exports it.

Left standing: names whose bracket only spells out the name, such as "pc-ASPECTS (Posterior Circulation Acute
Stroke Prognosis Early CT Score)", have no list to keep and still read "pc-ASPECTS…".

`scripts/check-page-copy.mjs`, which the build runs, required a cut title to end in "…" and be the start of the
name. It now also accepts the bracket form: what precedes " …)" must still be the start of the name.

## Proof

`test/unit/page-title.test.js`: a long name whose bracket is a list keeps the list in the title. It fails on the
previous clamp.
