# spec-v2024 — house vocabulary out of every reader-facing string

> Status: **SHIPPED**

`docs/design.md` §8 keeps "tile", "catalog" and spec numbers out of reader-facing copy, and
`scripts/check-tile-copy.mjs` was the gate for it. The gate only read lines in `views/` that called
`note(`, `postureNote(` or `introNote(`. Everything else got past it: a view's `el('p', { text })`, a lib's
`note:`, an adapter's `summary:` (the lede of every `/tools/<id>/` page), a PA rule's `citation:` and an
`aria-label`.

## What a reader met

141 strings in 120 files:

| Where | Strings | Example before |
|---|---|---|
| views/ | 21 | "the tile takes your read of the imaging" (the shared posture line in 12 views); "Packet exceeds 200 MB ceiling (spec-v52 §4.3)" |
| lib/ notes and refusals | 81 | "SLIC, also in this catalog, ..."; "Enter the coded Revised Trauma Score -- the live iss-rts tile computes it." |
| lib/meta.js | 3 | "this tile applies none." |
| lib/pa/rules.js | 5 | "populated to ~5,000 high-volume pairs by a later wave"; "No bundled Aetna precertification list at wave 52-7a" |
| mcp/adapters/ summaries | 30 | "`hscore-hlh` in this catalog returns ..." |
| app.js | 1 | `aria-label="Removed tile"` |

## The fix

Each string was rewritten in place, and only the house words changed: "this tile" became "this tool", "in this
catalog" became "on this site", "the RSBI tile" became "the RSBI calculator", and a tool named by its id
became its name ("the live iss-rts tile" is now "the Injury Severity Score + Revised Trauma Score calculator
on this site"). Spec numbers, "per §5.3" and "a later wave" were dropped. No number, cutoff or band changed.

One string carried a hedge as well: the Part D prompt-pay note said "(42 CFR 423.505(b)(20), as the spec
read it; not re-read at build)". The clause was re-read in eCFR (Title 42, version of 2026-12-01, §423.505(b)(20):
long-term care pharmacies "must have not less than 30 days, nor more than 90 days, to submit ... claims").
The note matches it, so the note now cites the section without the hedge.

The PA golden reports (`test/fixtures/pa-lint/expected/`) were re-seeded, because those five citations appear
in them. The search corpus was regenerated, because it reads the adapter summaries.

## The gate

`check-tile-copy` now has `findHouseVocab`. It reads every string literal in `views/`, `lib/`,
`mcp/adapters/` and `app.js` with a small tokenizer (`scripts/lib/js-strings.mjs`), so it skips comments and
regex literals. It flags tile/tiles/catalog, a spec number, "the spec", "a later wave", "at build" and "this
repository". It skips a string with no whitespace (an id or a key) and a ledger's `_comment`. Word guards keep
it off `tool-tile`, `.tile`, `catalog.js`, `percentile` and `catalogue`. `Tile` with a capital T, the surname
in AO/Tile, is left alone.

`mcp/tools.js` and `mcp/server.js` are left out of the scan. Their wording ("catalog tiles exposed as MCP
tools", `get_catalog_manifest`) belongs to the agent protocol, and agents are the only readers.

## Proof

`test/unit/tile-copy-gate.test.js` adds two tests. The first plants seven strings in the shapes that got past
the old gate, and all of them are caught. The second feeds the gate strings that must not be flagged: comments,
class names, paths, a regex, the AO/Tile surname, "percentile", "sens/spec", a bare key and a `_comment`. When
`views/group-v144.js` is put back to its old text, the gate fails. `npm run lint` exits 0.

## Unverified

None.
