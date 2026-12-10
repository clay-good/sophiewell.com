# spec-v1919 — Three of the eight were already built

> Status: **SHIPPED (2026-12-09)**. No catalog change (2,393). **Corrects
> [spec-v1918](spec-v1918.md), pushed an hour earlier**, which reported eight real absences. Five are
> real. Two are live under names the check could not see, and one was never a tile.

## What happened

spec-v1918 closed with eight ids judged "a real absence the prefix rule would have hidden", and I
started the first build: `digoxin-fab-dose`. The source cleared [spec-v97](spec-v97.md) — an
open-access consensus in *European Journal of Emergency Medicine* that prints the dose as `serum
digoxin concentration × weight (kg) × 0.005`, rounded up to the next 40 mg vial, with the
life-threatening arms in its Table 2.

Then the full scan of `app.js` — the one [spec-v1915](spec-v1915.md) taught me to run without a
`.slice()` — returned **`digifab-dosing`**, a live tile named "Digoxin Immune Fab (DigiFab) Dosing",
with fields for mode, level, weight, amount and timing. The tile I was about to build.

| id | spec-v1918 said | actually |
|---|---|---|
| `digoxin-fab-dose` | real absence | **live** as `digifab-dosing` |
| `urine-osm-gap` | real absence, acronym collision with the GAP trauma score | **live** as `urine-osmolal-gap` |
| `fda-ipledge-rems` | real absence, acronym collision | **never a tile** — spec-v1511 calls it a ledger row |
| `ipss-m-mds`, `p-mods`, `score2-diabetes`, `westgard-multirule-three-level`, `prior-auth-decoder` | real absence | real absence, confirmed against live names |

## Why the check missed them

`digoxin-fab-dose` and `digifab-dosing` share no hyphenated token. Neither do `urine-osm-gap` and
`urine-osmolal-gap`. The probe compared **ids to ids**, so to it they were unrelated — and I wrote
that limitation into [spec-v1917](spec-v1917.md) myself: *"a tile proposed under a wholly different
name than the one it shipped under is still invisible here."* One chunk later I published a count
that depended on the blindness I had just documented.

The missing question was the one a person would ask: **does any live tile's NAME say this?** So the
probe now asks it. Every word of the absent id must start a word of some live tile's name, compared
on a light stem — because `"dosing".startsWith("dose")` is false, and that single detail is what hid
DigiFab. The stem costs **3 extra rows out of 165**, measured rather than assumed.

It is a hint, not a proof, and it is never auto-resolved: `drug-list` matches "NIOSH Hazardous Drug
List Lookup" on two generic words. **Auto-resolving these would re-make spec-v1918's error in the
other direction**, writing off real gaps as duplicates.

```
$ node scripts/probe-spec-id-alias.mjs --id=digoxin-fab-dose
NAME-MATCH  digoxin-fab-dose  maybe digifab-dosing ("Digoxin Immune Fab (DigiFab) Dosing")
            every word of the id starts a word of that live name -- READ IT BEFORE BUILDING
```

`--id=` now prints the name evidence **even when a written judgement already exists**, because a
judgement can be wrong. Three of mine were.

## The five that stand

`ipss-m-mds` (the molecular MDS score; the live tiles are `ipss-r-mds` and `wpss-mds`), `p-mods` (the
pediatric MODS; the live ones are `mods` and `pelod2`), `score2-diabetes`, `westgard-multirule-three-level`,
and `prior-auth-decoder` — a spec-v24 §3.6.5 proposal with a CMS citation, where the live PA tiles
cover deadlines, metrics and X12 responses but not a plain-language status decoder. Each was
re-checked against live tile names, not just ids.

## Verification

Two new tests pin both missed ids and ratchet the name rule's reach; lint's 25 gates, the full unit
suite, MCP tests, a11y, data:verify, sbom and build. The probe found no live tile for the five, by
both rules.
