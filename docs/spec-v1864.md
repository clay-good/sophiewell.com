# spec-v1864 — A refusal in the words of a stack trace, in the file readers

> Status: **SHIPPED (2026-12-08)**: `(eob.item || []).map(...)` guards against a field being **absent** and
> not at all against it being present with the wrong shape. Six shapes a reader's own file can have reached
> the answer as a TypeError message. There is now one rule, in words.

## What a reader saw

A CARIN EOB bundle, well formed except that one list holds a single object — which is what a hand-edited
export, or a converter that unwraps single-element arrays, produces:

```
contained is an object     -> refused: object is not iterable (cannot read property Symbol(Symbol.iterator))
entry is an object         -> refused: (one.entry || []).map is not a function
item is an object          -> refused: (eob.item || []).map is not a function
adjudication is a number   -> refused: (adjudications || []).filter is not a function
contained is a string      -> ANSWERED
```

This is spec-v1015's defect in the intake family: the refusals were right, the language was a stack trace.
The last line is worse than a bad sentence — a `contained` that is a string was silently ignored and the
file was read anyway, which is answering from a shape nobody read.

## The rule

```js
export function asList(value, what) {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) return value;
  const kind = typeof value === 'object' ? 'a single object' : `a ${typeof value}`;
  throw new TypeError(`This file's ${what} is ${kind}, not a list, so it was not read. An export writes a list `
    + 'there even when there is one entry; check the file was exported whole and not edited by hand.');
}
```

An absent list stays absent: `undefined` and `null` read as empty, because a file that omits a section has
omitted it. Anything else present and not a list is a file the tool cannot read, and it says so.

Now:

```
contained is an object  -> refused: This file's contained is a single object, not a list, so it was not read...
adjudication is a number-> refused: This file's adjudication is a number, not a list, so it was not read...
nothing wrong           -> answered
```

## Where it went

Only where a **reader's file** supplies the list, named as that file names it:

| Module | Fields |
|---|---|
| `lib/carin-eob-reader.js` | `coding`, `entry`, `adjudication` (x4), `total`, `item` (x2), `contained`, `identifier` |
| `lib/record-fhir.js` | `coding`, `entry`, `component` |
| `lib/tic-rate-lookup.js` | `npi` (x2), `negotiated_prices`, `provider_references`, `provider_groups`, `service_code`, `billing_code_modifier` |

Left alone, deliberately: `r.advisories`, `r.rows`, `record.observations`, `g.risks` and the rest read
structures this repo built itself a few lines earlier, where a wrong shape is a build error and a reader-facing
sentence would be the wrong answer to it.

## Verification

- `test/unit/carin-eob-reader.test.js` and `test/unit/record-readers.test.js` drive five and four broken
  shapes, assert the sentence names the field and its shape, assert it contains none of
  `is not a function` / `not iterable` / `Cannot read propert`, and assert the well-formed file still reads.
- 20,346 unit tests, 495 MCP tests, lint's 24 gates, a11y, data:verify, sbom and build all pass.
