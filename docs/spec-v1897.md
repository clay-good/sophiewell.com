# spec-v1897 — The receipt that did not travel with its number

> Status: **SHIPPED (2026-12-09)**: "Copy all" carried the word *Receipt* and left the provenance behind.
> Measured on a real tool: **917 characters before, 1,346 after.**

## The defect

`views/receipt.js` states the receipt's whole purpose in its own first line: it is there

> "What produced this result, so it can be shown to someone else and checked."

**"Copy all" is how a result gets shown to someone else**, and it was the one action that dropped it.

The getter took `res.innerText`, which is what is **rendered** — and a closed `<details>` renders only its
summary. The receipt block is `el('details', { class: 'receipt' })` with no `open` attribute, so the copy
carried the bare word "Receipt" and left behind:

- the dataset edition that produced the number,
- the tool id and build commit,
- the SHA-256 of every input file,
- the SHA-256 of the result.

Worse than silence: it copied the *word* "Receipt", which reads as though the provenance came along.

Confirmed in a real engine before anything was changed, on `#x12-835-reader` with the repository's own
fixture:

| | `innerText` (what was copied) | `textContent` |
|---|---|---|
| the result | present | present |
| the word "Receipt" | **present** | present |
| dataset edition / `Result SHA-256` | **absent** | present |

## The fix

The copy getter now appends the body of any **closed** `details.receipt` inside the results region. Measured
on that same tool: 917 → 1,346 characters, with `Tool x12-835-reader`, `build …` and `Result SHA-256` going
from absent to present.

Other collapsed blocks are deliberately left alone — "The values plotted", "The 28 codes and their default
strengths" are reference tables, not provenance. This is narrowly about a receipt travelling with the number
it vouches for.

## Why no unit test holds this

**jsdom does not implement `innerText`.** Outside a real engine the defect is invisible, which is a fair
guess at how it survived. `test/integration/copy-all-carries-receipt.spec.js` drives the real chromium copy
path: it asserts the receipt is closed (so `innerText` cannot see inside it), clicks the real button, and
reads the real clipboard.

Proved rather than assumed: with the fix removed, the test fails on `Expected substring: "Result SHA-256"`,
having received only the result text. `app.js` was restored and it passes in 1.8s.

## Verification

20,423 unit tests, lint's 25 gates — `check-design-system` now reads `app.js`, per docs/spec-v1895.md — 495
MCP tests, a11y, data:verify, sbom, build, the new spec on chromium, and `example-correctness.spec.js`
because `app.js` changed.
