# spec-v1892 — Is a lesser status drift, or precision?

> Status: **SHIPPED (2026-12-09)**: 40 specs stood at `BUILT`, `IMPLEMENTED` or `ACCEPTED` rather than
> `SHIPPED`. Measured rather than guessed: three were finished, four are keeping a careful word, and the rest
> cannot be judged by id extraction at all. The distinction is now an invariant.

## What was actually there

docs/spec-v1891.md declined to flatten those 40 statuses, because deciding they meant `SHIPPED` would have
been asserting something unchecked. Checking it is a different thing from guessing, so this ran
`check-spec-status.mjs`'s own audit over them. **Seven** specs have every tool they name in the catalog:

| Spec | Status | What the body says |
|---|---|---|
| `spec-v279` | BUILT | "**UISS metastatic branch parked**" — a clean ≥ 2-source reproduction was not available |
| `spec-v278` | BUILT | "the eight-organ research variant is deferred to a later slice" |
| `spec-v280` | BUILT | "the peripheral-SpA criteria are deferred to a later slice" |
| `spec-v281` | BUILT | dose reductions deferred; assay units assumed |
| `spec-v291` | BUILT | nothing outstanding |
| `spec-v293` | BUILT | nothing outstanding |
| `spec-v70` | IMPLEMENTED | nothing outstanding |

So the answer is **precision, mostly**. Four of the seven are parked under the ≥ 2-source rule of
`spec-v97` — parked, not approximated — and for those `BUILT` is the exact word, with `SHIPPED` an
overclaim. The three that defer nothing were marked `SHIPPED` **on evidence**.

## The invariant

A spec that has everything it names and admits to nothing outstanding should say `SHIPPED`; one that keeps a
lesser word has to say what is still out. `test/unit/spec-built-is-exact.test.js`.

It fires **only where the measurement can be trusted** — where every id the spec names resolves to a tool.
The other ~33 are infrastructure specs, and their backticked tokens are CSS properties, ARIA attributes, DOM
field ids and CI gate names: `prefers-color-scheme`, `script-src`, `check-catalog-truth`, `bw-hin`. An id
extractor cannot tell those from a tool, so they fall out of the test on their own. That is this gate's
reach, stated plainly rather than left as a silent zero — and it is why the gate was **not** simply widened
to all three statuses, which would have reported ~33 correct documents.

## Two things the repo made me do properly

**The shared rule.** The test needs the same answer as the gate to "is this token a tool id?", and a second
copy of that judgement would drift. The two constants moved to `scripts/lib/spec-ids.mjs`, imported by both.

**Why they could not just be exported from the gate.** Importing them from `check-spec-status.mjs` worked,
and ran the gate as a side effect — which is fine until it fails, because it ends in `process.exit(1)`. A
unit test importing it would have died with it, opaquely, taking the other 20,417 tests along.

## The gate moves

Proved before it was trusted: strip the parked-branch admission out of `spec-v279` or `spec-v280` and the
predicate flags it; leave it in and it does not. Reach is asserted at 4 judged specs.

## Verification

20,418 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build. Documentation, one test,
one extracted module and the gate's import; no library file changed.
