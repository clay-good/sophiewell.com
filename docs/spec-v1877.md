# spec-v1877 — Two directions of one conversion, written differently

> Status: **SHIPPED (2026-12-09)**: the asymmetry is safe today, and now something holds it that way.

## The asymmetry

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

Two tests in `test/unit/record-concepts.test.js`. 20,370 unit tests in all, lint's 25 gates.
