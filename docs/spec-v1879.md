# spec-v1879 — The blank a per-field sweep could not reach

> Status: **SHIPPED (2026-12-09)**: a new finder, one defect it found, and a queue of three it found that
> this spec does **not** fix. The probe is deliberately **not** gated at zero yet; see below.

## Why a new finder

`scripts/probe-blank-as-zero.mjs` (docs/spec-v1733.md) drives the blank-field question one field at a time,
through `mcp/fields.js`. It cannot reach these tools at all. A worklist, a household, a claims list and a
remittance take their whole input in **one** field — a textarea of many lines, each line holding many
comma-separated values — so blanking "the field" blanks everything, which every one of them refuses. The
values a reader actually mistypes are a level below what that probe can see:

```
C-100, medicare, 2026-08-01, 1200        <- blank the amount and the tool still answers
C-101, ma,       2026-08-20, 5400
```

docs/spec-v1878.md fixed three of these **by reading code**. This is the drive, so the next one is found by
running something. It blanks each quantity on each line of every worked example and compares the answer with
that example's own: refused is fine, an unchanged answer means the value does not move this example, and a
**changed** answer means the blank was read as a figure.

Reach: 47 pasted-list examples, 374 filled quantities blanked, 99 still answered.

It looks only at values that state a quantity — a figure, a date, a clock time. Blanking a label moves the
answer too, by leaving a row unnamed, and that is a question about names rather than arithmetic; of the 25
rows the first run printed, 16 were a blanked name and would have buried the rest.

## What it found and this spec fixes

**The medication regimen review tracker reassured a home about a resident nobody had assessed.** With one of
two admission dates not pasted:

| | Before | After |
|---|---|---|
| band label | *Every resident reviewed this month* | *1 of 2 residents reviewed this month* |
| band | *0 residents with a missed month; 0 open irregularity reports.* | the same, plus *1 row could not be read, so that resident is not counted here.* |

The notes have always listed the unreadable row — the module was careful about that. But the band and its
label are what a reader sees first, and they said everyone was fine. The band now carries the exclusion, the
way the claims reader's does (docs/spec-v1872.md). Nothing readable at all is still a refusal.

Worth recording: the *other* blank in the same line is read **correctly**. A resident with no date of last
review is treated as never reviewed, every month since admission counted as missed. One module, two
directions, and only one of them was wrong — which is the asymmetry docs/spec-v1872.md was found by.

## The queue this spec does not fix

Three tools remain, and the probe is left ungated so they stay visible:

| Tool | The blank | What it is read as |
|---|---|---|
| `apc-payment` | an APC relative weight | **0**, so the line pays nothing and the total understates Medicare's payment |
| `infusion-hierarchy` | a line's minutes | **0**, and the line still gets an infusion code, though the module reclassifies 1–15 minutes as an IV push |
| `chair-day-planner` | an appointment time | a placement that still schedules |

`infusion-hierarchy` needs care rather than a quick guard: `mcp/adapters/billing-v81.js` chooses 0 for a
blank **explicitly**, and `lib/billing-v81.js` reads an absent duration as 0 on purpose, because an IV push
has no infusion time. The defect is narrower than the probe can see — an *infusion* line with no duration —
and separating it from a push is its own change.

## Verification

`test/unit/ltc-mrr-tracker-v1638.test.js`: the whole list, one unreadable row, two unreadable rows, and
nothing readable. 20,377 unit tests in all, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build.
