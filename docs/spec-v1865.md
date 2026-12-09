# spec-v1865 — The gate for a list a reader's file supplies

> Status: **SHIPPED (2026-12-08)**: spec-v1864 fixed the sites by hand. `check-intake-lists.mjs` is why a new
> reader cannot put one back, and it found a fourth site while being written.

## The gate

`(eob.item || []).map(...)` protects against the field being **absent** and not at all against it being
present with the wrong shape (docs/spec-v1864.md). So the rule needs a keeper, and the keeper needs to know
which modules read a reader's file. It finds them the way they can be found:

- the module calls `JSON.parse`, or reads through `lib/json-stream.js`;
- or it is named: `record-ccda.js`, `record-apple.js`, `record-read.js` (readers whose parser is not JSON) and
  `schema-check.js` (walks a reader's parsed file against a schema this repo ships).

Fourteen modules. In any of them, `x.y || []` is either `asList`'s job or a **judged row** in `ALLOW` whose
reason says whose structure it is — the pattern `finder-ledgers` uses, including the gate's own checks that no
row has gone stale and no reason is too short to read.

Three rows are judged, and all three are this repo's own structures: `upload-intake.js:field.synonyms` (our
upload-column table), `schema-check.js:s.required` (the CMS schema we ship, not the file being checked),
`tic-file-check.js:r.advisories` (a result built a few lines earlier).

## The fourth site

Writing the gate found one spec-v1864 had missed, in `lib/carin-run.js`:

```js
try { const j = JSON.parse(t); return (j.resourceType === 'Bundle' ? (j.entry || []).map(...) : [j])... }
catch { return t; }
```

The `catch` is there for a file that is not JSON at all, which is read as NDJSON text. Dropping `asList`
inside it would have had the sentence swallowed and the raw bytes passed on, so the parse stays in the `try`
and the list is read outside it, where the refusal survives.

## Verified

- Clean at 14 reader modules and 3 judged rows; reintroducing `r.component || []` in `lib/record-fhir.js`
  fails it by file and line, with the `asList` call to write instead.
- In the lint chain and in CONTRIBUTING's gate table, which `check-gates-documented` required before lint
  would pass — a gate nobody can find is a gate nobody keeps.
