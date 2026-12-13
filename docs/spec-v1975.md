# spec-v1975 — a title keeps the words in a bracket that spells out the name

> Status: **SHIPPED**

spec-v1974 let a clamped title keep the first items of a bracketed list. Six names have a bracket with no list:
it spells out the name. Their titles still stopped before it, losing the words a search would use:

| before | after |
|---|---|
| "pc-ASPECTS…" | "pc-ASPECTS (Posterior Circulation Acute Stroke Prognosis Early …)" |
| "RIOSORD Opioid Overdose Risk Index…" | "RIOSORD Opioid Overdose Risk Index (Veterans and Commercial …)" |
| "Allen and Ferguson Classification…" | "Allen and Ferguson Classification (Subaxial Cervical Spine …)" |

When there is no list to cut at, `clampTitle()` now cuts at the last word inside the bracket and closes it. This
applies to titles only. A name is a short phrase, so a word cut reads fine there; descriptions and hub rows keep
the list-only rule. The shortest cut title went from 11 characters to 40. `check-page-copy.mjs` accepts any
" …)" ending whose text before it is still the start of the name.

## Proof

`test/unit/page-title.test.js`: pc-ASPECTS keeps its bracket words. It fails on the previous clamp.
