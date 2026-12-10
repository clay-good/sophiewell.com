# spec-v1915 — Four engines blocked, a duplicate I built and reverted, and a band nobody sourced

> Status: **SHIPPED (2026-12-09)**. No catalog change (2,393). Corrects
> [spec-v1913](spec-v1913.md)'s reading of three specs as unblocked, and fixes a live tile that
> credited its frailty bands to a paper which publishes none.

## The three "unblocked" engines are blocked, and now say so

spec-v1913 reported that `advance-cvd`, `ukpds-risk` and `garvan-fracture` carry no blocker, because
nothing in their spec text says *held*, *parked* or *licensed*. [spec-v1914](spec-v1914.md) found the
flaw in that method — a blocker lives in the lib, not the spec. This closes it by measuring.

No original is in PMC (checked by DOI). Beyond that I searched the open-access full text for a paper
that **restates** each model, since a validation or cost-effectiveness study often reprints an
equation:

| engine | what the open corpus holds |
|---|---|
| UKPDS Risk Engine | 132 open-access papers name it; those that go near an equation report C-statistics and AUCs. None reprints the coefficients. |
| ADVANCE | **zero** hits for the model stated with a linear predictor. |
| Garvan | 89 open-access papers discuss it; the external validations compare AUCs against FRAX and never print the model. |

They cite the models, validate them, and use the authors' own online calculators. The equations stay
in the paywalled originals, so [spec-v97](spec-v97.md)'s bar is unmet — the same deferral the repo
already took for `seattle-hf`. All four now carry the blocker **and the search that establishes it**,
in the ledger rows and in `lib/cvrisk-engines-v202.js`'s header, so the next sweep does not re-dig
them.

## I built a duplicate of a live tile

spec-v203 names four ids the catalog does not carry while its ledger row lists two. I read the gap as
under-reporting, found the Edmonton Frail Scale's original is open access, and built
`edmonton-frail`.

**It already exists, as `edmonton-frail-scale`.** `edmonton-frail` is this spec's shorthand for the
live tile, exactly as `mecki-score` is for `mecki` — and `mets-activity`, the fourth name, is a
cross-link. The row was right. My sweep was wrong, and the row needed no widening at all; it now
records why both names will keep showing up.

The cause is worth writing down because it was avoidable: my absence check printed its matches
`.slice(0, 6)`, and the live tile sorted past the cut. **I concluded "absent" from a list I had
truncated myself** — the fourth measurement this week that reported a clean result because it could
not see the thing it was looking for.

Two gates caught it within one test run: the duplicate-tile finder (spec-v1642) flagged
`edmonton-frail|edmonton-frail-scale` as an unruled pair, and the search tests found the new tile was
not the top hit for its own name — because the original was. The whole build is reverted.

## What the duplicate turned up: a band with no source

Writing it meant reading Rolfson 2006 (open access, PMC5955195) line by line, and the live tile
credits its bands to that paper:

```
// Bands (Rolfson 2006): 0-5 not frail; 6-7 apparently vulnerable; ...
```

**The 2006 paper publishes no category cut-points.** It gives the eleven items, the 0-17 range and
the direction — "the maximum score is 17 and represents the highest level of frailty" — and the words
*vulnerable*, *mild frailty* and *severe frailty* never appear in it.

Three splits are in print, each with open-access support. Taking the upper edge of "apparently
vulnerable" as the tell:

| vulnerable at | sources |
|---|---|
| 4–5 | PMC13546642, which calls it "the official EFS categorization"; PMC13489408; consistent with PMC13130539 (non-frail 0-5, frail 6-17) |
| 5–6 | PMC13315697, PMC12344337 |
| 6–7 | PMC8971038 — the split this tile uses |

So **the numbers are left exactly as they were.** They are one sourced convention of three, and
re-cutting a live frailty threshold on a 2-to-1 count of papers would be a coin flip presented as a
correction — the rule that parked `balad-2` at [spec-v1907](spec-v1907.md). What was wrong was the
attribution, and that is what changed: the tile now says the 2006 paper publishes no cut-points, that
the later literature disagrees, and that the total carries more weight than the band label. Two tests
hold it — one on the disclosure, one pinning all nine band edges so a later edit cannot quietly
re-cut them while the disclosure still reads true.

A tile may be exactly as accurate as its source and still tell the reader something false about where
its edges came from.

## Verification

Lint's 25 gates, the full unit suite including two new tests on the live tile, MCP tests, a11y,
data:verify, sbom and build.
