# spec-v1901 — When a status line outlives the work

> Status: **SHIPPED (2026-12-09)**. Two stale statuses corrected, and a gate so the next one is caught rather
> than noticed.

## What was wrong

`spec-v264` said **"two of three; the third still deferred"**. Its own body, three lines further down, said
the third shipped as `epts-score` on 2026-12-01. `spec-v170` said **"half still deferred"** when both halves
had shipped — and the two tiles its section 2 adds *are* that pair.

In both, the body was updated when the tool landed and the status line was not. So each document contradicted
itself on its own first screen, which is the line a reader goes by — and the line every tally of remaining
work counts.

Both are now SHIPPED, with the correction and its date recorded in place and the original deferral notes
kept, since those are the record of why the work waited.

## The measurement that found it

Every spec carrying a lesser status was checked against the catalog: the tools it names, against the tools
that exist. Two things had to be fixed before the numbers meant anything.

**Specs write shorthand.** `four-ts` shipped as `four-ts-hit`; `qtc-suite` as `tisdale-qtc`; `pg-sga` as
`sga-nutrition`. Taken literally, 10 charters looked short of tools that were there all along. Matching on a
hyphen boundary either way removed almost every apparent gap.

**The remainder were explained where I had not looked.** Of the charters that then still named a missing
tool, each accounted for it — `co-cn-antidote` by the `(I)` flag in spec-v85's own legend, and both of
spec-v1654's by prose saying they **duplicate** `fagan-post-test` and `sigma-metric`. spec-v100's three sit
in a planning table, a name-disambiguation note and a "companion" idea.

So the standing tally of 60-odd unshipped specs is not a backlog of unbuilt tools. It is program charters
whose items shipped under other ids, plus work gated on licences and owner decisions. Two statuses were
genuinely stale; that was the whole of it.

## The gate

`test/unit/spec-status-outlived-the-work.test.js` asks one narrow question: a spec still carrying a lesser
status, every tool it names already in the catalog, must not also claim in its body that the work shipped.

Narrow on purpose. It does not judge specs that name no tools, or that are still missing one — a lesser
status is exactly right there. And it does not read the prose of what remains: spec-v264's own stale line
said "still deferred", so trusting that wording would have cleared the very defect it came from. Presence in
the catalog is the only honest oracle.

It judges 4 specs and flags none. Restoring spec-v264's old line fails it by name.

**What it misses, written down rather than papered over:** spec-v170, the second defect, because its named
set includes `crib-ii` — a score it cites as a precedent rather than builds — so it reads as having an
outstanding tool and is skipped. That is the extractor's noise, and the reason this stayed narrow instead of
getting clever. The repo's record on clever predicates here is poor: three in this session reported correct
code as broken.

## Verification

20,424 unit tests (the new gate included), lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build.
No code changed, so the example sweep was not required.
