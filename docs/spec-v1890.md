# spec-v1890 — Does a tool accept what it tells the reader to enter?

> Status: **SHIPPED (2026-12-09)**: one stale refusal fixed — drift my own docs/spec-v1889.md change created
> — and the question behind it gated over 14,529 declared values.

## The drift I made yesterday

docs/spec-v1889.md taught `parseCriteria` to read `(1)`. Its refusal message was not told:

> No numbered or bulleted items were found; keep the policy's own numbering **(1., a., i., or bullets)** at
> the start of each item.

That list was already short of the parser before I touched it — `1)`, `a)` and `(a)` have always been read —
and my change widened the gap. **A refusal that enumerates what it accepts is a claim about the parser**, and
this one understated it, so a reader with a policy numbered `1)` was told to renumber a policy the tool would
have read. The message now names every form that works, and says why a bare number does not.

## The question behind it, asked two ways

**The wrong way first.** Read the refusal messages, pull out the values each one names, drive them. 12,298
values driven, 353 reported, then 19 after one correction — and **every one of them a tokenizing artefact**:

| What it reported | What was actually there |
|---|---|
| `"0"` refused | the period inside `0.9-saline` ended the match |
| `"3-4"` refused | the period inside `3-4.5h` |
| `"2026-03-02"` and `"62"` refused | one example row, *"such as 2026-03-02, 62"*, split on its comma |
| `"cular"` refused | the tail of a compound word |
| `kf-mode: "8"` refused | *"The 8-variable model also needs albumin"* — the value was **accepted**, and the tool asked for the next thing it needs |

That last row is the one worth keeping: **a refusal naming a different field is acceptance.** A sweep that
counts it as rejection will report every tool that asks for what it needs.

**The right way.** The values are already in the field's own metadata, so there is nothing to parse. Every
value an enum field declares is driven and must not be refused *for that field*: **4,128 fields, 14,529
values, 0 refused.**

## Why this is not already covered

`test/mcp/mcp-fuzz.test.js` drives every declared value, but `assertSafe` asks only that the tool not crash
and that a refusal carry a message — it tolerates `valid: false` by design, because its subject is safety.
That a declared value is *accepted* is a stronger claim, and nothing asserted it.

A declared value is a promise to whoever reads the field: an agent picks from `values:`, and the browser
builds its select from the same list. If one is then refused, the reader did exactly what they were told and
got nothing.

## The gate moves

A gate that cannot fail gates nothing, so it was proved: adding one value no tool takes to a field's declared
list makes the predicate report it. Reach is asserted too — 4,128 fields and 14,529 values — because a zero
over a sweep that has quietly stopped reaching anything is worse than no zero at all.

## Verification

20,416 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build, and
`example-correctness.spec.js` on chromium since `lib/` changed.
