# spec-v1887 — The clause no test had ever rendered

> Status: **SHIPPED (2026-12-09)**: a new finder, four disclosure clauses pinned, three judged open, and no
> library file changed.

## The question

An **appended clause** — `+ (cond ? ' …' : '')` — is how a sentence says what the figures do not cover, or
which cutoff is disputed. Twenty-odd went in between docs/spec-v1879.md and docs/spec-v1886.md.

A clause renders only when its condition fires, and **a worked example is clean by construction**, so the
published example never shows one. Every format and example gate is therefore blind to it: its wording, its
plurals and its interpolations are unverified until a test drives the condition. docs/spec-v1871.md found
exactly that — a clause of mine that had never rendered in any test.

Sixteen appended clauses carry prose a test could match. **Seven were rendered by no unit test.**

## What driving them found

Every one was driven, because a row is judged by driving it, never by reading it. **None was wrong** — this
is docs/spec-v1876.md's reading, a correct-but-unasserted branch — and each carries a distinction a reader
depends on, so four are now pinned:

| Pinned | The clause is the only notice that |
|---|---|
| `morse-falls` | the score is **exactly 45 or 50** — the only two scores the scale can reach inside "45 and over", where the VHA draws high while the published bands still read moderate |
| `vod-sos` | weight gain was **not measured**, which holds the case open: *"Not yet decidable"* against *"No definition met"* for `none` |
| `awol` | the illness rating is **unanswered** — it scores 0 like "not ill" and the band is the only thing that says which one happened |
| `diabetes-diagnosis` | one abnormal result is a **threshold met, not a diagnosis**: *"Meets a diabetes threshold, not yet confirmed"* against *"Diabetes"* |

Three are judged **OPEN**, which says this finder has not reached the clause — *not* that the clause is
unreachable. Each needs a combination of inputs that single-field variation does not produce.

## Two things the finder was wrong about first

**It mis-attributed clauses to `band`.** A fixed window read after each `band:` runs past the end of the
expression it meant to read, so `billing-v79.js`'s clause (on `verdict`) and `scoring-v4.js`'s (on `text`)
were both reported as band clauses. The finder no longer attributes a clause to a field at all: the claim
that no test renders its wording is true whichever sentence carries it, so the field is not part of the
claim.

**Its first draft reported 2,088 rows** over 1,357 "conditional band" sites — nearly every band in the repo,
because almost all are conditional. The appended shape is the selective one, and it finds 16.

A third correction belongs to the driving, not the finder: **blanking a field is not omitting it.** An
optional enum refuses `''` and accepts an absent key, so the two clauses reachable by omission looked
unreachable until the perturbation changed.

## Measured and not pursued

680 optional enum fields refuse a blank value while accepting an omitted one. That asymmetry produces **no
wrong answer** — the agent gets a refusal naming the allowed values, and `required: false` is already in the
schema it reads — so rewriting 680 messages would be churn, not hardening. Recorded here so it is not
re-measured.

## Verification

`scripts/probe-clause-no-test-renders.mjs`, gated in `test/unit/finder-ledgers.test.js` as the 50th governed
finder with `minJudged: 3`; four rows left that ledger by being pinned rather than judged, which is the end
state the gate is for. 20,408 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build. No
library file changed, so no example or displayed figure moves.
