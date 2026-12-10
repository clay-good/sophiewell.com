# spec-v1922 — Two open specs were counting work that was already built

> Status: **SHIPPED (2026-12-09)**. Two ledger rows corrected, one new gate, no catalog change
> (2,393). The count of open specs is unchanged at 11, and both rows now say something true.

## What the name rule found when pointed at the open specs

[spec-v1919](spec-v1919.md) added a check that matches an absent spec id against live tile **names**,
because an id-to-id check cannot see a tool that shipped under a different name. It had never been
run against the eleven specs still below SHIPPED. Run there, it found two rows claiming work that
exists:

| spec | the row said | actually |
|---|---|---|
| `spec-v203` | `clinical-frailty-scale` (licensing review) and `garvan-fracture` | **`cfs` is live** — "Clinical Frailty Scale (CFS, Rockwood)", cited to Rockwood 2005 and the Dalhousie public CFS PDF. Only `garvan-fracture` is left, and it is spec-v97-blocked |
| `spec-v172` | "Ten of 69, every one held at §4 licensing review or on a proprietary item set" | **Eight.** `bates-jensen` is live as `bwat` and `clinical-frailty-scale` as `cfs` |

The remaining names were each re-checked: spec-v162's six parked tools are genuinely absent, and so
are spec-v172's other eight. Neither spec becomes shippable — v203's last item is blocked and v172's
eight are held on licensing — but a reader is no longer told that two built tools are outstanding.

Note what hid them. `clinical-frailty-scale` and `cfs` share no token; neither do `bates-jensen` and
`bwat`. Every id-level check in the repo was blind to both, and the same id sat in two different rows
with two different stale dispositions.

## The gate

`check-spec-status.mjs` verifies that every open spec **has** a row. It has never been able to check
whether a row is **true**, and that gap has now produced three findings in a week —
[v1913](spec-v1913.md) (two rows saying "nothing to build" while their specs sat open),
[v1915](spec-v1915.md) (a row of two that was right for an unrecorded reason), and this one.

`test/unit/spec-ledger-live.test.js` closes it: for every tool id a ledger row names, if that id
resolves to a live tile — by id **or** by name — the row must say so beside the name, within about a
hundred characters. "is LIVE as", "shipped", "shorthand", "cross-link". A row may absolutely mention
a live tile; it may not pass one off as pending.

Two details earned by testing the gate rather than assuming it:

- **It is restricted to real ids.** Prose is full of hyphenated words, and the first version flagged
  "cut-points" (name-matching a tile called "…Five-Star Cut Points") and "low-risk" (matching the
  BRUE lower-risk criteria). Neither is a tool. The check now considers only tokens the specs
  actually use as ids — live ids plus every id a spec names in backticks — and holds a short list of
  prose words that specs backtick anyway.

  That list is not optional, as this document proved: the first draft of this section wrote those two
  words **in backticks**, which put them into the id universe the gate builds from spec prose and
  re-created the exact failure the sentence was describing. A check that reads the docs can be broken
  by writing about it.
- **It was run against the defect.** Restoring spec-v203's old wording makes it fail with
  `names "clinical-frailty-scale", which is live as cfs ... with nothing beside it saying so`, and the
  corrected file passes. A gate that has never seen the bug it was written for is a guess.

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build.
