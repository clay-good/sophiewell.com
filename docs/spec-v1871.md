# spec-v1871 — The sentence nobody had seen on a page

> Status: **SHIPPED (2026-12-09)**: spec-v1867 added a sentence to the record panel and tested the count
> behind it. Nothing tested that a reader is ever shown it.

## The gap in my own work

`readFhir` counts a value it could not read, `readRecords` sums it per file, and `views/record-panel.js`
prints a sentence when the count is not zero. Unit tests covered the first two. The e2e spec dropped
`fhir-labs.json` and `ccd-labs.xml`, in both of which **every** value reads — so the branch that renders the
sentence had never run anywhere.

`test/fixtures/records/fhir-unreadable-value.json` is `fhir-labs.json` plus one hemoglobin whose
`valueQuantity.value` is an object instead of a number, which is what a converter that wraps a quantity
produces. Fifteen of its sixteen values still read, so the panel still fills its tools, and the page now says:

> 1 value in fhir-unreadable-value.json was written in a shape this tab could not read — a measurement that is
> not a number — so it is not in what follows.

Two tests: that sentence on the page, naming the file, with the eGFR still answering 58 beneath it; and the
clean fixture saying nothing about unreadable values, so the sentence cannot creep in where there is nothing
to report.

## Two clean negatives, recorded so they are not run again

Both are written into `probe-impossible-dates.mjs` as a comment, with their numbers:

| The question | The measurement | What it means |
|---|---|---|
| An impossible date accepted in a **branch** the example does not visit (the spec-v1858 crossing, 5,964 probes) | 231 answer, and all 231 give the **same answer the branch gives with its own valid date**, byte for byte | In those branches the field is never read. A date is refused exactly when it is read, which is the behaviour to keep. |
| A date field set to a single space | 82 of 238 answer; every one is **optional**, and every one is identical to the same field left blank | The whitespace-as-blank rule holds across every date field. |

The second is worth the line it takes: `Number('')` is `0` and `' '.trim()` is `''`, and this repo has been
bitten by both (docs/spec-v1868.md was `Number(null)` read as a body weight). Here the rule holds everywhere.

## Verification

`test/integration/records.spec.js` on chromium: 5 passed. Plus lint's 25 gates, 20,354 unit tests, 495 MCP
tests, a11y, data:verify, sbom and build.
