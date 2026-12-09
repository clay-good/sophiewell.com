# spec-v1898 — The other copy button, and a click that is thrown away

> Status: **SHIPPED (2026-12-09)**: the sibling of docs/spec-v1897.md is fixed.
>
> **CORRECTED BY docs/spec-v1899.md.** The second defect below is now FIXED, and the cause named here was
> WRONG: the blur-time `change` *is* the trigger. The runs that seemed to rule it out asserted on the
> `Copied ✓` label, which undoes itself after 1.5s and is lost when the node is replaced — the label was
> failing, not the copy. The section below is kept as written, since what it got wrong is the point.

## Fixed: the second copy path could not carry a receipt

docs/spec-v1897.md fixed the universal "Copy all", which scrapes the results region. There is another copy
path, and it fails the same promise for a different reason.

`lib/result-copy.js` builds a clean `Label: Value Units` payload from the **items** it was handed —
`formatCopyAll(copyItems)`. A receipt rendered beside it could never be in that payload **by construction**,
not by accident. And `resultRow` calls `appendCopyRow`, so every tool using it gets that button:
`itemized-bill-check` renders one "Copy results" **and** one closed `details.receipt`.

So a reader copying a bill check to send to a billing office got the findings without the dataset edition,
the build or the result hash that back them. The payload now appends the body of any closed
`details.receipt` in the same region, read from the DOM at click time because the view appends the receipt
after this row is built.

**Proved both ways:** with the fix, `test/integration/copy-results-carries-receipt.spec.js` passes in 2.2s;
without it, the payload is `"2 lines totaling $2,445.00; 2 lines worth asking about…"` and the test fails on
`Expected substring: "Result SHA-256"`.

### A trap in `copyButton` worth knowing

`lib/clipboard.js` calls its value getter **outside** its own `try`:

```js
const v = typeof value === 'function' ? value() : value;   // line 58
try { ok = await copyText(v); } catch { ok = false; }       // line 60
```

Anything thrown in a getter therefore kills the click in silence — no copy, no label change, no
announcement. The new getter assumes nothing about what the view passed it and returns the plain payload on
any failure.

## Recorded, not fixed: the first click on a results button is thrown away

*(Superseded: fixed in spec-v1899. The diagnosis below is wrong where it rules out blur.)*

Measured on `itemized-bill-check`, with the clipboard write intercepted so "copied nothing" cannot be
confused with "never ran":

| | writes recorded |
|---|---|
| after click 1 | **0** |
| after click 2 | **1** |

What is established:

- the button node is **replaced** by the first click — tag it, click once, and the tag is gone with its
  handler never having fired;
- the region is otherwise **still**: a `MutationObserver` saw **0** childList changes over 2s with no
  interaction, and the tag survived;
- the native `change` a text input fires **on blur** is *not* the cause: blurring first and waiting 300ms
  does not help;
- the second click works, every time.

**Why it is not fixed here.** The obvious suspect is the house idiom — `addEventListener('change', run)`,
of which views carry **1,121** — where a recompute replaces the results DOM. But the blur test rules that
out as the trigger for this click, and the real cause is not yet in hand. Guessing at a fix across 1,121
bindings, or changing when every tool recomputes, is not a surgical change and is not this session's call to
make. The honest deliverable is the reproduction, which is now written down with its evidence.

The shipped test works with it rather than around it: it clicks until the intercepted write appears, which is
a bounded wait on the code's own signal, and still fails if the button never works at all.

## Verification

20,423 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build, the new spec on chromium,
and `example-correctness.spec.js` because `lib/` changed.
