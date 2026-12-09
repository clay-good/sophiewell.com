# spec-v1880 — The queue spec-v1879 left, and the gate

> Status: **SHIPPED (2026-12-09)**: two of the three were defects and are fixed; the third was not a defect
> and is judged. `scripts/probe-blank-list-field.mjs` now reports **zero** and is held there by
> `test/unit/finder-ledgers.test.js`.

## 1. An APC line whose weight had not pasted paid nothing

`apcPayment` has always refused a weight that is not a number — *"line 1 weight must be a number."* Both
parses of the pasted list, `mcp/adapters/billing-v83.js` and `views/group-b.js`, turned a blank into
`Number('')` before the library could see it, and that is **0**. An APC relative weight of 0 pays nothing, so
the line was priced at $0 and the claim's total understated what Medicare pays, in silence.

The blank is now passed on as absent, and the library's own refusal does the work. A weight the reader
*states* as 0 is still a figure and still read: the line pays nothing, and the other lines stop being
discounted against it. A packaged line (status `N`) pays nothing whatever its weight, which is why the
refusal belongs on the weight and not there.

## 2. An infusion with no duration was still coded as an infusion

`lib/billing-v81.js` read an absent duration as 0 **on purpose**: an IV push has no infusion time. That is
right for a push and wrong for an infusion, because the code and its per-hour add-ons are chosen from the
minutes — and this same function reclassifies an infusion of 1 to 15 minutes as a push. So a line with **no**
duration was the one case with the least evidence of being an infusion, and the only one that kept the
infusion code:

| The line | Before | After |
|---|---|---|
| `therapeutic-infusion, 60` | 96367 | unchanged |
| `therapeutic-infusion,` (blank) | **96367, 0 minutes** | refused: *administration 2 minutes must be a number.* |
| `therapeutic-push` (no minutes) | 96375, 0 minutes | unchanged — a push has no infusion time |
| `therapeutic-infusion, 10` | reclassified to 96375 | unchanged |

**Named, not fixed:** an infusion that *states* 0 minutes is still coded 96367. That is the same nonsense one
step along — a quantity entered rather than absent — and it is what the `minutes > 0` guard in the
reclassification lets through. It belongs to a sweep this repo has not run: the cap and envelope work of
docs/spec-v1777.md onward covered **calculator fields** through `mcp/fields.js`, which cannot see a value
inside a pasted line any more than the blank-field probe could. A "zero inside a pasted line" probe is the
sequel to docs/spec-v1879.md's.

## 3. The chair planner was right

The fifth value on an appointment line is a **preferred earliest start**, and a blank is no preference. The
schedule is identical either way; what changes is a note about a preference that is no longer there to miss.
Judged in the probe's ledger with that reason, alongside the two `ltc-mrr-tracker` rows where a missing date
is already read the safe way.

## The gate

With the queue empty the probe is held at zero, with three judged rows, by `test/unit/finder-ledgers.test.js`
— the 48th finder it governs. A new pasted-list tool that reads a blank quantity as a figure now fails the
suite.

## Verification

`test/unit/billing-v83.test.js` and `billing-v81.test.js`: the absent weight by line, a stated 0 still read,
a packaged line, each infusion kind refused without a duration, both push kinds unaffected, and the 1–15
minute reclassification unchanged. 20,380 unit tests in all, lint's 25 gates, 495 MCP tests, a11y,
data:verify, sbom, build, and the finder-ledger gate.
