# spec-v1872 — A claim the payer voided, counted and added up

> Status: **SHIPPED (2026-12-09)**: an `ExplanationOfBenefit` marked `cancelled`, `entered-in-error` or
> `draft` was counted in the claim total, summed into the year's dollars, and written to the CSV, exactly as
> an active claim. `record-fhir` has skipped `entered-in-error` and `cancelled` since it was written.

## The sibling test again

Two readers in this repo take a FHIR file from the same person. One has always had:

```js
const SKIP = new Set(['entered-in-error', 'cancelled']);
```

The other read every `ExplanationOfBenefit` in the file and asked nothing about its status. Measured on the
published CARIN fixtures, which are all `active`:

| The file | Before | After |
|---|---|---|
| as published | 10 claims, 2019 billed 820000 | unchanged |
| one claim `cancelled` | **10 claims**, 2019 billed **820000** | 9 claims, 2019 billed 555000, *"Left out: 1 claim the payer marked cancelled."* |
| one `draft`, one `entered-in-error` | **10 claims** | 8 claims, and both said |
| every claim `cancelled` | *"The file holds no ExplanationOfBenefit (claim) resources."* | *"Every claim in the file was left out: 10 claims the payer marked cancelled. Ask the plan for the claims that replaced them."* |
| one claim with **no** status | 10 claims | 10 claims |

The fourth row is the one worth pausing on: the old refusal was not merely unhelpful, it was **false**. The
file held ten claims. It still refuses — there is nothing to total — but it now says what it found.

A claim with no status at all is read. FHIR requires `status`, so a file without it is non-conformant, and the
claim it describes is presumably real and one the reader expects to see. The same judgement as reading a
quoted number (docs/spec-v1866.md).

## Said, not just dropped

`readClaims` already returned a `skipped` count that nothing reports, and that is right: it counts resources
that are not claims at all — a `Patient`, a `Coverage` — which were never meant to be in the total. A voided
claim is a different fact: it **was** a claim, and the reader is told it was left out, which status it
carried, and how many. The rule from docs/spec-v1867.md: absent and excluded are different facts, and the
reader is told which.

## Verification

`test/unit/carin-eob-reader.test.js` drives each of the three statuses on a fixture claim and asserts the
count drops by one, the year's billed total falls, the band ends with the sentence naming the status, and one
fewer row reaches what the CSV is built from; then that a file of nothing but voided claims refuses in the
new words, and that a claim with no status is still read. (Three fixture claims share one identifier, so the
row assertion counts rows carrying it rather than looking for its absence.)

20,355 unit tests, lint's 25 gates, and `accept-files.spec.js` on chromium — 55 passed.
