# spec-v1910 — The ledger was only checked on one side

> Status: **SHIPPED (2026-12-09)**. `docs/mcp-coverage.md` now records every tile this server does not
> carry, and a gate holds that side to the live set exactly — as the exposed side always was.

## The asymmetry

`docs/mcp-coverage.md` opens by calling itself "the honest coverage record", and `check-mcp-catalog.mjs`
asserts its **Exposed** list equals the live adapter registry exactly — no more, no less.

Nothing checked the other side. Unexposed tiles were recorded in prose, as and when someone remembered:

> Two tiles in these modules are intentionally left unexposed: `minute-ventilation` …
> One tile in this module stays unexposed and is recorded as such: `aldrete-padss`

That reads like a complete record. It named **12 of the 44**. The other 32 — every X12 reader, the hospital
bill checker, the claims-file reader, the price-transparency tools, the document generators — appeared
nowhere in it, by id or by name.

It matters because the server points agents at this file. An agent naming an unexposed tool in full gets a
`NOT_EXPOSED` refusal with the tool's own page **and** this ledger
(`test/mcp/mcp-not-exposed.test.js`). The page link kept its promise; the ledger link, for 32 of 44, led to
a document that never mentioned the tool.

## The fix

- A `## Not exposed` section listing all 44, by group, each with its id, name and page path.
- `parseLedgerExposed` generalized to `parseLedgerSection(text, heading)` and used for both sides.
- The gate now asserts the unexposed list equals the live unexposed set **exactly**, in both directions — a
  tile missing from the ledger fails, and a ledger row that is not an unexposed tile fails too. Proved by
  deleting one row: `ledger missing unexposed tile: x12-835-reader (add it under "## Not exposed")`.

This is the same shape as spec-v1908, one file over: a record that is measured on one side drifts on the
side nobody measures, and the drift gets filled in with whatever seemed true at the time.

## What I did not write down

I first tried to give each of the 32 a reason — "reads an uploaded file", "generates a document", "runs a
clock" — by scanning its renderer. The classifier put `x12-835-reader` and `itemized-bill-check` under
"other", and both plainly read uploaded files; one of them I had worked on earlier the same day. So I threw
it away rather than publish 32 guessed reasons into a file whose whole claim is honesty. The section states
what is mechanically true and verified: the tile exists, it has no adapter, and here is its page.

## Verification

Lint's 25 gates (this one clean: 2,348 adapters, ledger exact both ways), 20,427 unit tests, 495 MCP tests,
a11y, data:verify, sbom, build.
