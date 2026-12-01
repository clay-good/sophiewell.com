# spec-v1840 — The age ceiling the agent surface was hiding

> Status: **SHIPPED (2026-12-01)**: `dipss-mf`'s age field declares the range its library already
> enforces, so an agent reads the ceiling instead of learning it by being refused.
> `probe-undeclared-envelope` drops from 9 to 8.

## The gap

`probe-undeclared-envelope` (spec-v1822) finds a field whose library refuses outside a `lib/bounds.js`
envelope while the agent surface publishes no range at all. DIPSS for myelofibrosis was on its list: the
library enforces `age` in `(0, 130]` — a `gradeFault` on the `ageYears` envelope plus an explicit
`age > 130` guard — but the adapter field declared no `min`, `max`, or `bound`. An agent asking for a
DIPSS score with an age of 200 got a range sentence it had no way to anticipate, which is the page/agent
divergence spec-v1743 exists to stop. The page input for the same field already carried `min: 0, max: 130`.

## The note that was wrong

The finder had carried `dipss-mf` among nine it judged unresolvable, with the reason "the floor is
unanswerable and the ceiling moves with another input." Driving it showed the second half was untrue. The
ceiling is a flat `age > 130` that no other field moves, and the library answers **at** 130:

```
age=130  -> valid (DIPSS score)
age=131  -> refused: "Age must be greater than 0 and at most 130."
age=0    -> refused (the floor is exclusive)
```

So the field now declares `min: 0, exclusiveMin: true, max: 130`. The exclusive floor matches the
library's "greater than 0", and the inclusive ceiling matches an answered edge.

## Why it is honest

- `declared-cap-honest` — 130 is accepted at the worked example, so the declared ceiling is an edge the
  library answers at.
- `probe-adapter-only-bounds` — the library refuses 131, so it never answers past the declared ceiling.
- `probe-declared-cap-configs` — driven across every configuration the example computes in, no
  configuration answers past 130; the ceiling does not branch.

The eight that remain each still lack an answerable, every-configuration edge on either side — a unit
select that rescales the field, both edges leaving the output range the tool reports, or a dose table that
makes the bound branch-dependent. The finder's header records them and the reason each is left.

## The lesson, again

Assume nothing about an edge without driving it. spec-v1777 wrote it; this change is the second time the
finder's own notes had to be corrected by running the library rather than reading its shape.
