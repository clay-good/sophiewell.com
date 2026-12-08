# spec-v1849 — An answer that hands back the data every other answer is built from

> Status: **SHIPPED (2026-12-08)**: fifteen returns across fourteen tools handed the caller a module-level
> constant rather than a copy of it. Each now returns a copy, and `probe-shared-array` — gated in
> `test/unit/finder-ledgers.test.js` — is what found them and keeps them fixed.

## The defect

A library keeps its reference data in a module-level constant: the compatible donors for a blood type, a
label's dose range, the four readings of an isolated anti-HBc. Returning it is one character shorter than
returning a copy, and it means the caller is holding the catalog's own data. Anything done to it is done to
every answer that tool gives afterwards, for as long as the process runs.

`blood-compat` is where that was already visible, because its sentence is built from the same array:

    const first = bloodCompat({ recipient: 'O-', product: 'prbc' });
    first.compatibleDonors.push('AB+');
    bloodCompat({ recipient: 'O-', product: 'prbc' }).text;
    // "PRBC compatibility for O- per AABB 33rd ed: O-, AB+. Emergency release: O-negative."

AB+ red cells for an O-negative recipient, in a sentence that cites AABB. Nothing in the catalog pushes onto
an answer today, but a view sorting a list in place to display it, or a test appending a row, is all it takes
— and the damage lands in a *different* answer, which is the hardest kind of defect to trace back.

| Tool | What it handed back |
|---|---|
| `blood-compat` | `compatibleDonors`, in both the red-cell and the plasma branch |
| `avpu-gcs` | `range`, the GCS span for the level |
| `digoxin-label-dose`, `lithium-level-check`, `fosphenytoin-load-rate`, `pn-amino-acid-order` | the label's dose `range` |
| `hbv-serology` | `possibilities`, the four readings of an isolated anti-HBc |
| `vanc-auc` | `guideline`, the sampling sentences |
| `doxy-pep` | `monitoring` |
| `npep-2025` | `steps` |
| `hamp-furcation` | `notes` |
| `tx-sa-forensic-exam-window` | `services` |
| `tx-maternal-level-reference` | `needs` |
| `tx-safe-harbor-decision-aid` | `oralItems` |

## The rule

Asked of every array an answer holds, at any depth:

    compute -> push a marker onto the array -> compute again -> is the marker still there?

A fresh array cannot carry the marker. Only one that outlives the call can. So the finder reports nothing
about how a library stores its data, only that the caller was handed the live copy. A frozen array is not
reported either: it cannot be corrupted, which is the other way to be safe.

## The finder was wrong once first

The first sweep drove each tool's worked example and reported 14 rows. All 14 were real, and fixing them took
the count to zero — which was the wrong answer. A library returns a *different* constant in a different
branch, and the worked example reaches only one of them. Driving each enum value in turn and each numeric
field at its bounds raised the arrays read from 1,378 to 19,699 and turned up the fifteenth: the plasma branch
of the same `bloodCompat` function whose red-cell branch I had just fixed.

    node scripts/probe-shared-array.mjs
    TOOLS=blood-compat node scripts/probe-shared-array.mjs
    node scripts/probe-shared-array.mjs --all     # the judged rows too, with their reasons

## Verification

`test/unit/shared-result-array.test.js` pushes onto a returned list and asserts the next answer is unchanged —
for `blood-compat` on both branches, including its sentence, and for the `range`, `possibilities` and
`labelRange` shapes. Answers were otherwise found to be pure: computing a worked example twice, and computing
it either side of a different input, returns the identical answer in all 2,348 tools.
