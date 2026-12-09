# spec-v1900 — Fill the form in, then copy the answer

> Status: **SHIPPED (2026-12-09)**. Generalizes docs/spec-v1899.md, which fixed this for one tool and said
> the broader fix was a decision left open. It is now made, on measurement rather than on the guess.

## What a reader hit

Type into a field, then press the copy button beside the answer. Nothing happens. Press again and it copies.

spec-v1899 found this on `itemized-bill-check` and fixed it there, noting the idiom that carries it appears
**1,121** times across `views/` and declining to change all of them blind. That was the right call about the
codemod and the wrong place to stop: the question of **how many tools actually have the defect** was
answerable, and had not been asked.

## The measurement

Across a sample of 36 tools spread through the catalog, driving a real browser and intercepting
`clipboard.writeText` — so that "copied nothing" could not be mistaken for "never clicked":

| | tools | first click copied |
|---|---|---|
| with a copy button **and** a text field | 10 | **0** |
| the same 10, with nothing typed first | 10 | **10** |

Not one tool survived its reader editing a field first. Untouched, every one worked. The defect needs the
most ordinary order there is — fill the form in, then copy the answer — which is why it was never a bug
report about a broken button, only a button that "sometimes" needed two presses.

The instrument was validated before it was believed, because spec-v1899's wrong cause came from trusting an
unvalidated negative. Both arms were run on the same tools in the same session: an all-zero column means
nothing until its all-ten counterpart proves the probe can see a success.

## Why this is safe to fix centrally

The recompute being destroyed is **redundant**. **935** views bind `input` to `run` as well as `change`, so
typing has already recomputed on every keystroke and the figures on screen are current. The `change` that
fires at mousedown would rebuild identical output — and destroy the button mid-press to do it.

That matters for correctness, not just cost: it means deferring that recompute cannot cause a stale number
to be copied, which would be a far worse defect than the one being fixed. Had `input` *not* been bound, the
honest fix would have had to recompute first and copy second.

## The fix

One function in `app.js`, installed once at boot. While a press is in progress on a button inside the
result, a capture-phase listener on the document keeps the `change` from reaching the view — capture runs
before the field's own listener — and re-dispatches it after the click has been delivered. Nothing is
suppressed outside that window, and a view that recomputes only on `change` still gets its event.

No codemod, no change to when tools recompute, and the 1,121 bindings are untouched.

## Verification

`test/integration/first-click-is-not-spent-on-a-recompute.spec.js` drives `recist`, `midas` and
`ipass-handoff`: it types, clicks **once**, and asserts both that exactly one clipboard write happened and
that the held-back recompute still arrived. Removing the one line that installs the fix fails it with "the
copy handler never ran on the first click". After the fix, the 36-tool sweep reports **10 of 10** copying on
the first press.

Full chain: 20,423 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build, 79 e2e tests
across the file, input, copy and receipt suites most exposed to a document-level listener, and
`example-correctness.spec.js` (5 shards, 9.1m) because `app.js` changed.
