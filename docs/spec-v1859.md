# spec-v1859 — A worked example that still quoted the old figure

> Status: **SHIPPED (2026-12-08)**: spec-v1851 grouped nine tools' five-figure quantities and left two worked
> examples quoting the ungrouped figure. The local chain passed; main went red in the browser sweep, 17 minutes
> later. `check-mcp-catalog` now asks the question the sweep asks, in 20 seconds.

## The defect

```
nac-dosing   expected: bag 1 15000 mg in 200 mL over 1 h ... (total 30000 mg)
             answer:   bag 1 15,000 mg in 200 mL over 1 h ... (total 30,000 mg)

cdi-severity expected: WBC 18000 cells/uL is at or above the 15,000 threshold
             answer:   WBC 18,000 cells/uL is at or above the 15,000 threshold
```

Both are spec-v1851's, and spec-v1851's own unit tests were updated. The worked example was not.

## Why the local chain passed

`check-mcp-catalog`'s example round-trip reads **the whole serialized answer**, and a wide quantity is held
there twice: once in the sentence and once as a number in a structured key. `nac-dosing` reports
`bags[0].mg === 15000` — correctly, because spec-v1851 kept structured output numeric — so the expected
"15000" went on matching after the sentence stopped saying it.

`test/integration/example-correctness.spec.js` compares the expected text with the **page**, where only the
sentence is, and it failed. That is the right question; it just costs a browser, four shards and 17 minutes.

## The check

For every worked example, the computed prose — `band`, `bandLabel`, `note`, `detail` and `notes` — is read on
its own, and a five-figure integer in `expected` must be written the way that prose writes it. If `expected`
says `15000` and the prose says `15,000`, or the other way round, the example is stale and the build fails:

```
nac-dosing: example expected "15000" but the answer writes "15,000"
```

A figure the prose does not hold in either form is left to the round-trip above, which already knows how to
match a number inside a structured key. So the new check only ever fires on a figure whose **grouping** has
drifted, which is a thing that cannot be ambiguous: both spellings cannot be current.

It found `cdi-severity` straight away, which the browser sweep had not reported.

## Verification

- `node scripts/check-mcp-catalog.mjs` is clean, and reintroducing `15000` into `lib/meta.js` reproduces the
  exact failure in about 20 seconds.
- The whole browser suite was run locally for this change: `npx playwright test --project=chromium` reports
  **462 passed**, including all four shards of the example sweep.

## And a one-command way to ask the page

`npm run test:examples` builds `dist/` and runs the four example shards on chromium in about nine minutes,
the same shape as `npm run test:mobile`. `release:check` still does not run a browser, which CONTRIBUTING
already says; this gives the sweep that matters most after a wording change a name you can type. The gate
above catches a figure whose **grouping** drifted in 20 seconds, but a change of **wording** is still only
visible on the page.
