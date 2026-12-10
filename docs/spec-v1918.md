# spec-v1918 — All 123 read: what an "absent" spec id actually turns out to be

> Status: **SHIPPED (2026-12-09)**. No catalog change (2,393). Finishes
> [spec-v1917](spec-v1917.md) by reading every candidate it left open, and closes its ratchet from
> 55 to **0**.

## The answer

spec-v1917 proved 56 of 123 alias candidates by machine and left 55 for a human. All 55 are now read
and recorded with what the reading found. Of the 67 judged rows:

| what it turned out to be | n | examples |
|---|---|---|
| **an alias** of a live tile | 45 | `kfre-tangri` (Tangri wrote the live equation), `qtc-suite` (eleven specs say "suite" for one tile), `thi-25` (the standard 25-item inventory) |
| **an item or component** of a live tile, not a tile | 10 | `conut-chol`, `ipss-qol`, `mgap-gcs`, `rucam-course` |
| **a real absence** the prefix rule would have hidden | **8** | see below |
| **not a tile at all** | 4 | see below |

So two thirds were noise, and the useful part is the third that was not.

## The rule errs both ways

spec-v1915's duplicate came from reading an alias as a gap. The opposite error is just as available,
and this sweep found it three times — **acronym collisions**, where a shared stem makes two unrelated
instruments look like one tile:

- `ipss-m-mds` is the **molecular** prognostic score for myelodysplastic syndromes. The live `ipss`
  is the prostate symptom index. Nothing in common but four letters.
- `fda-ipledge-rems` is the FDA's isotretinoin **risk-management program**. The live `rems` is the
  Rapid Emergency Medicine Score.
- `urine-osm-gap` is the **urine osmolal gap**. The live `gap` is the GAP trauma score.

Three more are distinct publications rather than variants: `p-mods` is the pediatric MODS,
`score2-diabetes` is the separate 2023 model, and `westgard-multirule-three-level` extends a live
tile whose own name says "Two Levels". `digoxin-fab-dose` is the antidote, not the maintenance dose.
And `prior-auth-decoder` is a genuine proposal in spec-v24 §3.6.5, with its own citation, distinct
from the live checklist generator.

**Had the 123 been auto-resolved on the prefix rule, eight real absences would have been written off
as duplicates** — the same mistake as v1915, pointing the other way. This is why 55 waited for a read
instead of being resolved by the machine.

## Four of them were never tiles

The id extractor reads backticked tokens out of spec prose, and prose contains more than tool names:

- `fast-uri` — an **npm package**, pinned in a dependency manifest quoted by spec-v989.
- `gr-killip` and `ir-gcs` — **DOM field ids**, one of them inside a code example about on-screen ranges.
- `prior-auth-denial` — a **document-type value** in spec-v52's intake classifier list.

An honest footnote on [spec-v1917](spec-v1917.md)'s headline number: the 1,275 "absent ids" are
backticked tokens that look like tool ids, not 1,275 unbuilt tools. Four of the 123 closely-examined
rows were not tools at all, so the real figure is lower by some unmeasured margin.

## What is gated now

The ratchet in `test/unit/spec-id-alias.test.js` is **0**. Every candidate is accounted for, so a new
row means a spec has named a live tile by an id nobody has judged — the condition behind the
duplicate — and it fails until someone reads it and writes down which of the five kinds it is.

The probe also now prints `OFF-LIST` rows: a judgement it no longer reaches, which would otherwise
rot unseen (`mets-activity` has no live tile sharing a stem, so the near-miss rule never raises it).
If such an id ships, the row says `NOW LIVE -- drop this row` instead.

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build.
