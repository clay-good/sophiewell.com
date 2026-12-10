# spec-v1928 — "Validated on MIT-BIH" is a claim about a run

> Status: **SHIPPED (2026-12-09)**. One validation record, one gate, no catalog change (2,393).
> The same question as [spec-v1926](spec-v1926.md), asked of a correctness claim instead of a link.

## The claim

`qrs-detect-trace` tells the reader, in its citation, that its beat detector is *validated on the
MIT-BIH Arrhythmia Database*. Behind that sentence is `scripts/validate-qrs-mitdb.mjs`, which runs
the detector over every record and requires at least 99% sensitivity and 99% positive predictivity on
the non-paced ones. It passed at spec-v1706: **99.79% and 99.08%** (TP 100,524, FN 209, FP 933).

That script cannot run in CI. The database is 100 MB and is not in the repository, so the claim rests
on a run from 2026-11-07 — and `lib/qrs-detect-trace-v1706.js` has been edited **five times since**
(spec-v1715, v1806, v1809, v1811, v1830). Nothing checked whether the sentence still held.

## Reading the diffs was the cheap way to find out

It does hold. All five changes are **input validation**:

| spec | change |
|---|---|
| v1715 | rejects a sample beyond ±1,000,000, because the filters feed back on their own output and one overflow would turn the rest of the trace to NaN |
| v1806 | a sampling-rate range fault, so a negative rate is not read as blank |
| v1809 | the same guard again, in a second place |
| v1811 | that duplicate removed |
| v1830 | the range narrowed to the 100–10,000 Hz the tile's own sentence states |

The Pan-Tompkins filters, thresholds and search-back are untouched, so the recorded figures still
describe the code that ships. Worth establishing by diff rather than by assumption — and worth
establishing *before* downloading 100 MB to re-answer a question five diffs could answer.

## From here it is a ratchet

`LAST_VALIDATION` records the figures, their date, and the **sha256 of the detector they describe**.
`test/unit/qrs-validation-current.test.js` fails the moment that file changes, naming the two honest
ways out: re-run the script against a local copy of the database and record the new figures, or read
the diff, satisfy yourself it cannot move a detection, and re-stamp the hash saying so. It also
checks that the recorded percentages are the ones the recorded counts produce, so the record cannot
drift into prose.

## The way this claim could have rotted without anyone touching it

The detector refuses a sampling rate outside its declared range, and **MIT-BIH is sampled at 360 Hz**.
A later tightening of that range — the kind of thing five of this autumn's sweeps did to other
libraries — would reject every record in the database and make the validation unrunnable, without
touching anything a reader would call the validation. So the test feeds the detector a 360 Hz trace
and insists it is accepted and that beats are found. A sine wave will not do: it is refused for not
being an ECG, which would prove nothing about the rate, so the trace carries narrow spikes.

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build. The hash ratchet
was run against a one-line change to the detector and failed as intended.
