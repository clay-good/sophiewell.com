# spec-v1991 — one sentence list again, and what it found

> Status: **SHIPPED**

spec-v1794 made `scripts/lib/range-sentence.mjs` the one list of sentences that mean "that value is out of
range", because two copies had drifted. `test/unit/declared-cap-honest.test.js` kept a third copy, which is
how spec-v1990 found 53 fields its copy could not see. This release removes the copy and teaches the shared
list the shapes it was missing.

## The shared list

| Added | A real sentence it now reads |
|---|---|
| a number after "greater than" / "less than" | "Age, LDH, ULN, and WBC must each be greater than 0." |
| "must (each) be above" a number | "The dilution factor per step must be above 1." |
| "must be positive", "(all positive)" | "platelets K must be positive" |
| a model's fitted population | "SCORE2 was fitted on ages 40 to 69; …", "POSPOM was derived in patients aged 18 years or older; …" |

"greater than" used to match with no number after it, so "Total protein must be greater than albumin", a
comparison between two fields, read as a range. It now needs the number. "AQP4-IgG status must be positive,
negative or unknown" lists a select's answers and is not read as a range. Each case is a fixture in
`test/unit/range-sentence.test.js`.

## What the four finders that read it found

| Tool | Field | Was | Now |
|---|---|---|---|
| `pospom` | age | `exclusiveMin` at 0, added by spec-v1990, which was the wrong fix: the model starts at 18 | declares 18 |
| `reynolds-risk` | age | 0 to 130 | 45 to 130, the lowest either sex accepts (men are refused below 50, which one range cannot say) |
| `fagan-post-test` | likelihood ratio | nothing declared | above 0 and at most 1,000,000 |

The likelihood ratio also had the wrong refusal. Past its 1,000,000 cap it said "Enter a likelihood ratio
greater than 0", as if the field were blank. An entered value now gets the range it has to be in.

The finder that gates this kind of refusal (`probe-entered-asked-for`, an entered value answered with the
blank field's "Enter …" sentence) drove only ±999,999, one short of Fagan's cap. It now also drives a
billion; run against the old library it reports the Fagan row, and against the fixed one it reports 0.

One judged row from spec-v1990 is dropped: the rectal artesunate weight's refusal is a dosing rule ("none
above 20 kg for a child under 6"), not a range sentence, and the stricter list correctly does not read it as
one.

## Proof

`probe-envelope-inside`, `probe-borrowed-envelope`, `probe-undeclared-envelope` and `probe-undeclared-cap` all
report 0. `declared-cap-honest`, `fitted-age-declared` and `range-sentence` pass, and `fagan-post-test` has a
test for the cap's refusal.
