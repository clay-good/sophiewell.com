# spec-v1891 — What is left, in words something can read

> Status: **SHIPPED (2026-12-09)**: seven Status lines nothing could read, now readable; one normalization
> reverted because the value was load-bearing; and the vocabulary closed against the next drift.

## Why

"What is left?" is answered from one line per spec, and that line had drifted into prose. Across 931 specs
the Status field read `SHIPPED`, `PROPOSED`, `BUILT`, `IMPLEMENTED`, `ACCEPTED`, `DEFERRED` and `PARTIALLY
SHIPPED` — and then seven one-offs:

| Spec | It said |
|---|---|
| `spec-v1707` | `DONE (2026-11-07)` |
| `spec-v266` | `COMPLETED (2026-07-10).` |
| `spec-v63` | `COMPLETE — OA1 + Part B … all shipped.` |
| `spec-v62` | `Part B COMPLETE + Part C shipped; Part A depth pass landed` |
| `spec-v170` | `HALF REOPENED AND SHIPPED (2026-11-07), half still deferred.` |
| `spec-v264` | `TWO OF THREE SHIPPED (2026-11-07), the third still deferred.` |
| `spec-v150` | `IN PROGRESS (v151 SHIPPED …)` |

Nothing can read those, a person scanning the folder included.

**Flattening them was not the fix**, because the prose carries detail a keyword cannot — *half* reopened,
*two of three*, which part landed. Each kept every word and gained a keyword in front, so the first token is
readable and the sentence still says the rest.

Afterwards the whole folder answers in one table: **872 SHIPPED, 16 BUILT, 15 PROPOSED, 15 IMPLEMENTED, 6
PARTIALLY SHIPPED, 5 ACCEPTED, 2 DEFERRED, 1 IN PROGRESS.**

## The one I had to put back

`spec-v150` became `PARTIALLY SHIPPED`, and `npm run lint` failed:

> `spec-v150: has a row in OPEN, but this gate never reads it (the spec is marked shipped, or names no tool)`

`scripts/check-spec-status.mjs` audits **exactly** the specs marked `PROPOSED` or `IN PROGRESS`. Tidying that
value removed v150 from the gate's reach, while its row in the OPEN ledger stayed behind with nothing left to
read it. The value was reverted, and `IN PROGRESS` is in the vocabulary as the keyword it is.

**A status word can be load-bearing.** Normalizing a vocabulary has to start by asking what reads it — and
here the thing that reads it caught the change in one run, which is what it is for.

## What this deliberately does not do

It does not decide that `BUILT`, `IMPLEMENTED` or `ACCEPTED` mean `SHIPPED`. Those are 40 specs written by
other sessions; flattening them would be this session asserting something it has not checked. They stay in
the vocabulary as the distinct states they are.

It also does not reopen the licence-gated specs. Read today rather than taken on trust, `spec-v96` says
MoCA, SLUMS and BDI-II are "**excluded** for licensing and are not shipped"; `spec-v150` says the CAT, FIM
and SNOT-22 "cannot be reproduced" and ships the free alternatives instead; `spec-v208`'s survival
coefficients "are not published and cannot be reproduced"; `spec-v172` files the Rockwood CFS under
"Deliberate exclusions & licensing flags". Those are **recorded decisions, not unfinished work**, and the
status lines above now let anyone see that without reading five documents.

## Verification

20,417 unit tests, lint's 25 gates — `check-spec-status` among them, which is what caught the v150 change —
495 MCP tests, a11y, data:verify, sbom, build. Documentation and one test only; no library file changed.
