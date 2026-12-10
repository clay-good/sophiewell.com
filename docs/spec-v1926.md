# spec-v1926 — A check kept out of the lint chain must say what it covered

> Status: **SHIPPED (2026-12-09)**. One watermark, one class gate, no catalog change (2,393).
> Generalizes [spec-v1925](spec-v1925.md) from the sweep that drifted to the rule that prevents it.

## The class, not the instance

Two checks in this repo answer questions that need the network, and neither belongs in
`npm run lint` — a publisher outage must not fail CI for a change that has nothing to do with it:

| sweep | asks | population |
|---|---|---|
| `check-citation-agreement.mjs` | does the link open the paper the citation names? | 1,677 resolvable links |
| `check-citation-links.mjs` | does the link resolve at all? | 2,824 links |

Keeping them out is right. The cost is that **nothing re-runs them**, and a sweep nobody re-runs
stops being a fact and becomes a memory. spec-v1925 found what that looks like: the agreement sweep
said *every link in the catalog now opens the paper its citation names*, which was true of the 1,627
links it saw, in a catalog that now holds 2,824. Nothing in the repo could tell the difference, and a
real misattribution was sitting in the gap.

Watermarking that one sweep fixed that one sweep. The second sweep had exactly the same hole, so the
rule is now a class rule.

## The rule

Any script whose own header declares it **not part of `npm run lint`** must export:

- `LAST_SWEEP` — an ISO date and a count of what it covered;
- `MAX_UNSWEPT` — how far the catalog may outgrow that before a re-run is due.

`test/unit/network-sweep-watermarks.test.js` finds those scripts by their own declaration rather than
by a hand-kept list, so a new sweep is caught the day it lands: it must be classified, watermarked,
and given a drift allowance. The liveness sweep's allowance is looser than the agreement sweep's
(150 against 85) because liveness decays on the publishers' schedule, not ours.

## What the failure means

Not that a link is wrong. **That nobody has asked lately.** Both messages say so, and both name the
command that answers it. A gate that reads as an accusation when it means "this is stale" is a gate
people learn to ignore.

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build, plus the liveness
sweep itself over all 2,824 links.
