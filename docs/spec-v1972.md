# spec-v1972 — hub and topic rows keep a bracketed list too

> Status: **SHIPPED**

spec-v1971 fixed search snippets that a clamp had cut down to the text before a bracket. The one-line rows on
the audience (`/for/…`) and topic pages are clamped the same way, with the same flaw:

| row | before | after |
|---|---|---|
| Specialty-Visit Question Generator | "Pick a specialty…" | "Pick a specialty (cardiology, oncology, orthopedics, gastroenterology, dermatology, neurology, OB/GYN, …)" |
| GOLD ABE Assessment | "GOLD ABE assessment tool…" | "…(GOLD 2025 Report; the 2023 refinement that replaced the ABCD grid, …)" |

The cut-between-items step now lives in `scripts/lib/tile-line.mjs` as `cutInsideBracket()`, which both the row
clamp and the description clamp call. It applies only when the cut before the bracket would leave less than
60% of the room, and only when the bracket has a comma of its own past that point.

Left standing: PUQE-24's row reads "The PUQE-24…". The bracket after its name expands the acronym, and its one
comma falls too early to cut at. A longer row would come from the summary, not the clamp.

## Proof

`test/unit/tile-line.test.js`: a row whose substance is in brackets keeps the list and closes the bracket. It
fails on the previous clamp.
