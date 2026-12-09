# spec-v1907 — BALAD-2: the coefficients were never the problem

> Status: **SHIPPED (2026-12-09)**. `balad-2` transcribed from its primary source, found to be
> self-contradictory, and held with the evidence recorded. spec-v212's status corrected.

## What I set out to do

After spec-v1906 the non-SHIPPED list was down to 49, so I went looking for the first genuinely *buildable*
thing in it rather than another status to correct. Measured with the fixed extractor, 13 specs are missing
exactly one named tool. Most of those names turned out not to be tools at all — `check-catalog-truth` and
`check-citations` are scripts, `plain-language-search` is a program, `modifier-x-selector` a component, and
`ps-bili` is a sub-score of `psofa`, written in spec-v62 as "`psofa` (`ps-bili`)".

Two were real, and one of those was already answered: `lithium-maintenance` is held under spec-v1862,
because the Cooper nomogram's table is on no readable page and a readable replication found most patients
dosed by it missed therapeutic levels. Whether to print a dose from it is the owner's call.

That left **`balad-2`**, whose spec said only that its coefficients are "transcribed verbatim at
implementation" — no blocker claimed. So I went and transcribed them.

## What the source gives

The primary source is open access (PMC3992496, *Br J Cancer* 2014;110:2090-2098), and it states the model
in full:

```
xb = 0.02*(AFP_c - 2.57) + 0.012*(AFP-L3 - 14.19) + 0.19*(ln(DCP) - 1.93)
     + 0.17*(sqrt(bilirubin umol/l) - 4.50) - 0.09*(albumin g/l - 35.11)
```

AFP capped at 50,000 units; AFP and DCP modelled per 1,000 units. Cut-points: `xb > 0.24` (class 1),
`0.24` to `> -0.91` (2), `-0.91` to `> -1.74` (3), `<= -1.74` (4).

**The coefficients were never the problem.** The problem is that the paper's two halves disagree about which
direction is worse:

| What the paper says | Implication |
|---|---|
| Every marker but albumin raises risk; albumin helps | A sicker patient scores a **higher** `xb` |
| Coefficient signs: bilirubin, AFP, AFP-L3, DCP positive; albumin negative | Agrees — sicker is higher |
| Cut-points put `xb > 0.24` in **class 1** | Class 1 is the **highest** band |
| Table 2: class 1 median survival 7.1 years, class 4 0.8 years | Class 1 is the **best** prognosis |

So the highest-scoring patients are both the sickest and the longest-surviving. Both cannot hold. The group
sizes — 172 / 483 / 425 / 191 of 1,271 — fit the stated 15th/50th/85th-percentile split read from either
end, so they do not break the tie either.

## Why it stays parked

Building it means picking which half of the paper to disbelieve, and picking wrong produces a tile that
tells the sickest patient they are in the best prognostic group. Under [spec-v97](spec-v97.md) that is
parked, not approximated.

No second open source can settle it. A full-text search for `BALAD-2d` across open-access literature
returns **exactly one paper — the original**, and the model's main later application (Berhane 2016,
*Clin Gastroenterol Hepatol* 14:875-886.e6) has no PMC copy. Resolving this needs that paper or the
authors, which makes it an owner decision rather than pending effort — the same disposition
`lithium-maintenance` already has.

The value of the trip is that the next session does not repeat it: the coefficients are now written down,
and so is the reason they are not enough.

## A status change I made and reverted

I first re-marked spec-v212 PARTIALLY SHIPPED, since every tile in it but `balad-2` has shipped. The repo's
own gate rejected it: `scripts/check-spec-status.mjs` reads only PROPOSED and IN PROGRESS specs, and v212
has a row in that gate's OPEN ledger, so marking it shipped in any form would have **hidden the held tile
from the gate that tracks it**. A more accurate-sounding status would have made the repo blind to the thing
this spec exists to record.

So the status stays PROPOSED, and says why in its own text. What changed instead is the ledger row, which
followed spec-v166's pattern — that one already carries its hold reason, while v212's said only
`'balad-2.'`. It now carries the contradiction, the two sources, and the owner-decision disposition, which
is what the gate's failure message asks for.

## Verification

Both status gates, lint's 25 gates, the unit suite. No runtime code changed — nothing was built, which is
the finding.
