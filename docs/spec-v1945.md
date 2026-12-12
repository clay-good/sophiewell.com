# spec-v1945 — one item, two answers

> Status: **SHIPPED**

spec-v1944 found `ckd-staging` letting a chosen albuminuria category silently override a measured UACR.
This spec looked for the same shape elsewhere: a field that says a value is unavailable, or stands in for
it, entered alongside the value itself.

| tile | the pair | what happened | now |
|---|---|---|---|
| `gap-ipf` | DLCO % predicted and "DLCO cannot be performed" | The 3-point cannot-perform term won over the measured value: DLCO 40% (1 point) scored 3, moving stage II to III. | Refused, naming both: "Clear one". |
| `geneva-original` (browser) | PaCO2 / PaO2 selects | Both opened on `normal` with no other way to say "not measured", so the browser could not express the gap spec-v1944 taught the lib to handle. | A `-- not measured --` option first. Blank asks before a low answer and is named in any other. Verified in the preview: blank gases ask, a high score says "Scored without a PaO2". |

## What was swept and judged

| sweep | driven | real |
|---|---|---|
| labels that say "use only if no X", "if no", "instead" (the ESR field of `asdas`, `periodontitis-stage-grade`, `osha-noise-dose`, …) | 5 tiles | 0: the measured value wins and the answer names it |
| a "cannot / not done / unknown" checkbox or select set over a filled example | 126 settings | 1 (`gap-ipf`); `who-umc-causality` already says the answers conflict, `nsofa` says why it scores no SpO2/FiO2 term |
| required selects that open on a value (131) | read | 0: the worked example fills every required field on load and the page has no clear control, so no reader sees the default |

Not built: a standing finder for this shape. Matching on label words found one defect in 126 rows, so it
would be a ledger of false positives.
