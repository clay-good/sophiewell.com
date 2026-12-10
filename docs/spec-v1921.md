# spec-v1921 — A dead end, recorded: the live catalog does not need my cruder rule

> Status: **SHIPPED (2026-12-09)**. One test, no new gate, no catalog change (2,393). The useful
> result is negative, and the reason is worth leaving behind so nobody re-runs the experiment.

## The idea, and why it failed

[spec-v1919](spec-v1919.md) added a rule that matches an absent spec id against live tile **names**,
on a light stem. The obvious next thought: point it at the live catalog itself. If it can see that
`digoxin-fab-dose` means `digifab-dosing`, maybe it can see two live tiles that are the same tile.

It cannot, usefully. Over all 2,393 live tiles it flags **71 name-overlap pairs**, and
`find-duplicate-tiles` has already ruled on 27 of them. Of the 44 it has not, every one examined is
either a legitimate sibling — `sample-size-proportion` / `sample-size-two-groups`,
`myeloma-r-iss` / `myeloma-r2-iss`, `akin-aki` / `kdigo-aki`, `baux-score` / `revised-baux` — or
plain noise.

The existing gate is simply better at this job: **169 candidate pairs, 185 ruled, 0 unread**, with a
scorer tuned over many waves and a ruling for every pair it raises. Shipping a second, cruder
duplicate finder would add 44 rows of judgement work and no signal. **So nothing was shipped**, and
this section is here so the next sweep spends its time elsewhere.

## What the dead end did turn up

Three of the 44 pairs were "Berg Balance Scale (BBS)" matched against `bed-eqd2`,
`bed-occupancy-alos` and `ddd-rate` — tiles whose only shared feature is the word **Bed**.

The cause is in the stem: `/(ing|ed|es|s)$/` turns **"bed" into "b"**, and a one-letter stem prefix-matches
every word beginning with b. The same regex turns "aged" into "ag".

The shipped rule is not affected — it guards with `a.length >= 3 && b.length >= 3`, which makes
`bed`/`berg` and `aged`/`agency` false while keeping `dose`/`dosing` true, and its 119 matches contain
no artifact of this kind. The exploratory script omitted the guard, which is how the shape became
visible at all.

But that guard was **load-bearing and untested**. Removing it in a tidy-up would leave every pinned
case passing while the noise returned silently — the quietest kind of regression. It is now pinned by
an invariant over the probe's **output**, not its source: every word of a matched id must share a
stem of at least three characters with some word of the live name it was matched to. The test holds
however the rule is rewritten.

## Verification

Seven tests in `test/unit/spec-id-alias.test.js`, lint's 25 gates, the full unit suite, MCP tests,
a11y, data:verify, sbom and build.
