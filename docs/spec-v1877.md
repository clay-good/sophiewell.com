# spec-v1877 — One rule, written twice, in two places

> Status: **SHIPPED (2026-12-09)**: a receipt stated a coinsurance rate the read had silently dropped. Also
> a second case of the same shape, in unit conversion, which measured safe and is now held that way.

## The rate the receipt claimed and the read never used

`lib/carin-run.js` parsed the plan's coinsurance rate with one rule for the read and a different one for the
receipt:

```js
const pct = options.coinsurancePct === '' || options.coinsurancePct == null ? null : Number(options.coinsurancePct);
const result = readEob(text, { coinsurancePct: Number.isFinite(pct) && pct >= 0 && pct <= 100 ? pct : null });
// ...
{ coinsurancePct: result.valid ? (Number.isFinite(pct) ? pct : null) : null }
```

The read required a percentage from 0 to 100. The receipt required only a finite number. So a reader who
typed **150** into "Your plan's coinsurance, percent" — a number input with `min="0" max="100"`, which
browsers do not clamp — got a read that **checked no line against anything** and a receipt stating a
coinsurance of 150%. Nothing on screen said the figure had been dropped. The same for -5.

The rate's rule now lives once, in the reader that composes the band, and the reader reports the figure it
applied, so the receipt cannot state one the read did not:

| Entered | Used | What the band adds |
|---|---|---|
| blank, or nothing | none | nothing: a rate not entered is not a fault |
| `20`, `0`, `100`, `20.5` | that figure | nothing |
| `150`, `-5` | none | *Your plan's coinsurance was entered as 150, which is not a percentage from 0 to 100, so no line was checked against it.* |
| `abc`, `{}`, `true` | none | the same sentence, naming what arrived |

The file is still read: the rate is an extra, not the file. Every claim comes back either way.

`true` is worth its own line. `Number(true)` is 1, so the first draft of this fix read a boolean as a
coinsurance of 1% — the trap docs/spec-v1868.md closed for lab values. The rate now goes through `asNumber`,
which is the repo's one rule for *is this a figure at all*, instead of a third hand-rolled parser.

## The second case: two directions of one conversion

`lib/record-units.js` converts a value between a concept's unit and a field's unit, in both directions, and
the two directions do not agree about what to do with a unit the concept does not list:

| | Reading a value **out of a record** (`toConcept`) | Writing one **into a field** (`toField`) |
|---|---|---|
| the unit is the concept's | taken as it is | taken as it is |
| the unit is in `acceptUnits` | multiplied by the listed factor | divided by the listed factor |
| anything else | **`null` — the value is dropped** | falls back to `query-fill`'s `convertUnit` |

So a concept in kilograms that forgot to list pounds would **reject a record's pounds on the way in** while
still writing pounds out: the value simply absent from the panel, in a unit the tool can plainly convert.

No concept has that gap. All 27 were driven against the twelve pairs `convertUnit` knows, and every unit it
could convert from is already in that concept's `acceptUnits`. That is the only reason the asymmetry is safe,
and it is safe by what the data happens to say rather than by anything that checks — so the sweep is now a
test, held at zero. A concept added in kilograms without a pounds row fails the suite instead of quietly
dropping a reader's weight.

## The fallback, which no fixture had reached

`convertUnit` holds mass, length and temperature only — the pairs where the factor does not depend on what is
being measured. It has **no molar pairs**, so it can never turn a creatinine in mg/dL into µmol/L with a
glucose's factor; an unlisted pair returns `null`, and the field is left empty rather than filled wrong. That
is asserted now too, including on a concept with no `acceptUnits` at all, which is the shape that reaches the
fallback.

Branch coverage of `record-units.js` went from 70.83% to 84.00%, and its lines to 100%.

## Verification

`test/unit/carin-eob-reader.test.js`: every rate shape, the band's sentence, the receipt recording only what
was applied, and the claim count unchanged either way. Two tests in `test/unit/record-concepts.test.js`.
20,371 unit tests in all, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build, and
`accept-files.spec.js` on chromium (55 passed).
