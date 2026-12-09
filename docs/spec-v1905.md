# spec-v1905 — The 414 tools no sweep could see

> Status: **SHIPPED (2026-12-09)**. Four stale statuses corrected — including spec-v96, built in June and
> still reading PROPOSED — and the blind spot that hid them closed.

## The blind spot

`scripts/lib/spec-ids.mjs` recognizes a tool named in a spec by the shape of the word:

```js
export const ID = /`([a-z][a-z0-9]*(?:-[a-z0-9]+){1,6})`/g;
```

It **requires a hyphen**. That is a sound guess when nothing else is known — a bare lowercase word in
backticks is far more often a field, a flag or a CSS property than a tool. But **414 of the catalog's 2,348
ids have no hyphen**: `ttkg`, `psi`, `hamd`, `madrs`, `chads2`, `score2`.

So a spec that names only those reads as naming **no tool at all**, and every sweep built on `ID` skips it
in silence — `check-spec-status.mjs`, spec-v1892's gate, and the one I added yesterday in spec-v1901. **28
non-SHIPPED specs** were invisible that way.

This is the repo's own standing lesson, and I walked into it twice: *"clean" is a claim about reach.* My
spec-v1901 measurement reported the unshipped tally fully accounted for. It was not. It could not see 28 of
the specs it was counting.

## What was hiding there

**`spec-v96` — psychiatry rating scales — read PROPOSED for six months after it shipped.** All six of its
tiles are live, landed by its own commit `f55a0e9d9`: `hamd`, `hama`, `madrs`, `mdq`, `ybocs`, `pcl5`. Not
one of the six has a hyphen.

It is also the spec most often cited as owner-gated, and that reading was wrong: its own licensing note says
all six instruments are public-domain or free to use. The gated names in it — MoCA, SLUMS, BDI-II — are
**deliberate exclusions**, and PANSS, YMRS and CAPS-5 are assigned to a **future spec**. Neither is
outstanding work here.

Three more kept `IMPLEMENTED` with every tool live and nothing outstanding, each landed by its own commit:

| spec | tool | commit |
|---|---|---|
| spec-v68 | `ttkg` threshold | `13963e48c` |
| spec-v69 | `digoxin` band | `4bbc1e6b0` |
| spec-v71 | `psi` Risk Class I | `b3335a51d` |

Those three the repo found itself, not I: widening spec-v1892's gate flagged them by name — *"marked
IMPLEMENTED, all tool(s) present, and names nothing outstanding"*.

## The fix

A new `namedTools(src, catalogIds)` in the shared lib. Where the catalog is to hand there is a better oracle
than the shape of a word: **whether it is an id**. A hyphen-free name counts only when a tool of exactly
that name exists, so this is precision rather than a loosening. Callers with no catalog keep using `ID`.

Both status gates now use it. `ID` itself is unchanged, because the guess it makes is still the right one
where membership cannot be checked.

## What I tried and reverted

Adding `PROPOSED` to spec-v1892's lesser-status list. It flagged nothing, and — tested by restoring
spec-v96's old status — **would not have caught spec-v96 either**: that spec contains the word "deferred",
about work it assigns to a future spec, and the gate reads any such word as pointing at something
outstanding. Telling "deferred by this spec" from "deferred to another" is prose judgment, which is what
cries wolf. So spec-v96's class was found by hand and stays found by hand.

## Verification

20,426 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build. No runtime code changed,
so the example sweep was not required. Tally: `IMPLEMENTED` 14 → 11, `PROPOSED` 19 → 18.
