# spec-v1909 — The same defect, in my own gate

> Status: **SHIPPED (2026-12-09)**. The two status gates added this week now measure against every tile the
> site ships. One more stale status, found by the gate rather than by me.

## Why there was one more

spec-v1908 found that `scripts/check-spec-status.mjs` measured a spec's tools against `REGISTRY` — the
2,348 exposed over MCP — while the site ships 2,392, the other 44 being reachable pages with an exposure
waiver.

**Both gates I added this week had the same defect**, because both resolved tools through
`allCalculators()`, which returns the exposed set. The consequence differs from spec-v1908's and is quieter:
there, a waived tile was reported *missing*; here, a spec naming one fails the "every tool present" test, so
the sweep **skips it entirely** — and a skipped spec can hold a lesser status indefinitely. The sweep stays
green while judging less.

Fixing the set moved the count from 4 specs judged to 5, and the new one was an offender:

```
spec-v77.md: marked ACCEPTED, all 34 tool(s) present, and names nothing outstanding
```

`spec-v77` is the Billing & Coding charter. Its own status line says the charter was realized, all 34 tiles
it scopes are live — `modifier-x-selector` at `app.js:1053` is the waived one that hid it — and it names
nothing outstanding. Corrected to SHIPPED.

## The pattern this closes

Four times this week a sweep reported clean while unable to see part of what it counted:

| Found in | What the sweep could not see | Stale statuses behind it |
|---|---|---|
| spec-v1905 | tool ids with no hyphen (414 of them) | 4 |
| spec-v1906 | specs naming no tool at all | 2 |
| spec-v1908 | the 44 tiles not exposed over MCP | 2 |
| spec-v1909 | the same 44, in my own two gates | 1 |

Each pass found what the previous one had called settled. The common shape is not a bug in a regex or a
wrong constant — it is that **"clean" is a claim about reach, and a sweep never reports its own blind
spot.**

**Correction to my own claim, same day.** I first wrote here that the gates' reach floors would have made
this visible. They would not. Both assert `judged >= 4`, and the count is back to 4 now that spec-v77 is
SHIPPED and so no longer a lesser-status spec — correcting an offender *shrinks* this set, so the floor
cannot be pinned tight enough to catch a one-step loss of reach. It catches a collapse, not a drift. Nothing
automatic would have caught any of these four; each came from doubting a sweep that said clean.

## Verification

Lint's 25 gates, 20,427 unit tests, 495 MCP tests, a11y, data:verify, sbom, build. No runtime code changed.
