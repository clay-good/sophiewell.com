# spec-v1906 — The specs that name no tool

> Status: **SHIPPED (2026-12-09)**. Two more stale statuses corrected, and the last shape of yesterday's
> blind spot made countable instead of silent.

## Why there was more to find

spec-v1905 fixed the extractor: a backticked word now counts as a tool name when the catalog says it is one,
not when it has a hyphen in it. That recovered 414 ids and found four stale statuses.

It did not fix the deeper assumption. **Both status sweeps measure a spec by whether the tools it names
exist.** A spec that names *no tool* gives them nothing to measure, so it is skipped — and can hold a lesser
status forever. Re-measuring all 51 non-SHIPPED specs with the fixed extractor turned up three in that
shape, and two of them were done:

| spec | subject | status was | evidence it is finished |
|---|---|---|---|
| spec-v74 | "Skip to content" link in the SPA (WCAG 2.4.1) | IMPLEMENTED | `index.html` carries `<a class="skip-link" href="#main">`; `bindSkipLink()` is wired into `boot()` at `app.js:7048`. Landed `0c3dcd24f`. |
| spec-v84 | Offline shell precache | IMPLEMENTED | `scripts/build-precache.mjs` lists the favicons, `site.webmanifest` and `logo.png`. Landed `400d70f5e`. |

The third, `spec-v289`, is honest: its status says it is **gated by the spec-v285 golden set**, which is a
real outstanding dependency. `spec-v290` likewise still defers the full BM25 slice pending probe evidence.

I checked the other six zero-absent specs by hand rather than trusting the gate, and that was the right
call for the four I left alone — `spec-v278` (eight-organ variant), `spec-v279` (UISS metastatic branch),
`spec-v280` (peripheral-SpA criteria) and `spec-v281` (assay-unit reductions) each park a named branch of
their own scope.

## What is now countable

There is no honest automatic test for whether a tool-free spec is finished: the only evidence is its own
prose, and reading prose for that is exactly what makes a finder cry wolf — spec-v96 says "deferred" about
work it hands to a *future* spec, and a prose check clears it.

So the new test does the one thing that is honest: it keeps the unjudgeable set **small and known**. Two
specs are in it, each with a line saying what is outstanding and when it was last read. A third appearing is
a prompt to verify it by hand, not a defect in itself.

## Verification

20,426 unit tests (plus the new one), lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build. No
runtime code changed. Tally: `IMPLEMENTED` 11 → 9.

## The honest state of the tally

49 specs now hold a status below SHIPPED. Across spec-v1901, spec-v1905 and this one I found 10 stale ones
by progressively widening what a sweep could see — shape to membership, then tools to no tools. **I do not
claim the remainder is clean.** Every one I checked by hand this time was honest, and each of the three
widenings found what the previous pass had called settled.
