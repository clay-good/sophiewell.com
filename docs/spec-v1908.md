# spec-v1908 — The gate measured the wrong catalog, so someone invented a tool

> Status: **SHIPPED (2026-12-09)**. The status gate now measures against every tile the site ships, not
> only the MCP-exposed ones; a fabricated working name is gone, and two more stale statuses with it.

## The find

`co-cn-antidote` was the last unresolved name on the "missing exactly one tool" list. Three places in the
repo said different things about it:

| Where | Claim |
|---|---|
| `scripts/check-spec-status.mjs` ledger | "it shipped as `cyanide-antidote-dose`" |
| spec-v86's own prose | the catalog ships it |
| the gate's measurement | missing |

The tile is real. It is declared at `app.js:1399` (*CO / Cyanide / Smoke-Inhalation Antidotes*), rendered at
`views/group-i.js:422`, and backed by `lib/cyanide-antidote-dose-v1636.js` with its own unit test.

**The gate was measuring against the wrong set.** `REGISTRY` holds the tools exposed over MCP — 2,348 of the
site's 2,392 tiles. The other 44 are reachable pages carrying a deliberate exposure waiver, and a spec
naming one of them read here as naming a tool that does not exist.

**And the false gap got papered over rather than investigated.** `SHIPPED_AS` mapped `co-cn-antidote` to
`cyanide-antidote-dose` — a name that is not a tile at all, but the **lib file** behind the tile. No tile has
ever carried it. Two ledger rows then stated as fact that the tool "shipped as" that name, and because the
gate only checks that a row *exists*, never that it is *true*, it passed for months.

## What changed

- The gate resolves against every tile, `REGISTRY` plus `UNEXPOSED`. A spec is a claim about what the site
  ships, so that is what to measure.
- The invented mapping is deleted.
- **A `SHIPPED_AS` target must be a real tile.** A mapping that points at nothing is either wrong or has
  outlived a rename, and either way it excuses a gap instead of explaining one. Proved by inserting a dead
  mapping: `SHIPPED_AS maps probe-dead -> a-tool-that-does-not-exist, which is not a tile.`
- With the right set, the gate reported the consequence itself: *"the ledger says work is left, but every
  tool it names is in the catalog"* for **spec-v85** and **spec-v86**. Both are corrected to SHIPPED and
  their obsolete ledger rows removed. spec-v86's remaining "deferred" line is about other antidotes, out of
  scope there.

## I re-checked my own week against the right set

Everything I corrected in spec-v1905 through spec-v1907 was measured against the 2,348, so I re-ran it
against all 2,392. `hamd`, `ttkg`, `psi`, `digoxin` and `king-score` are present as claimed, and `balad-2`,
`lithium-maintenance` and `pg-sga` are genuinely absent from the full set — so spec-v1907's hold stands and
nothing shipped on a bad measurement.

The 26 renderers I found with no `REGISTRY` entry are all in the 44 waived tiles. There is no orphan.

## Verification

Lint's 25 gates (including this one, now clean at 13 open specs with 13 rows), 20,427 unit tests, 495 MCP
tests, a11y, data:verify, sbom, build.
