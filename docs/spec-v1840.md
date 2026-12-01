# spec-v1840 — The envelopes the agent surface was hiding

> Status: **SHIPPED (2026-12-01)**: `dipss-mf`'s age and `chatelut-carboplatin`'s measured GFR declare the
> ranges their libraries already enforce, so an agent reads the edge instead of learning it by being
> refused. `probe-undeclared-envelope` drops from 9 to 7.

## The gap

`probe-undeclared-envelope` (spec-v1822) finds a field whose library refuses outside a `lib/bounds.js`
envelope while the agent surface publishes no range at all. An agent then gets a range sentence it had no
way to anticipate — the page/agent divergence spec-v1743 exists to stop. The finder had judged its last
nine rows unresolvable, each with a one-line reason. This change drove all eight that were still reported
and found that two of the reasons were wrong.

## dipss-mf | dp-age

Carried as "the floor is unanswerable and the ceiling moves with another input." The second half was
untrue. The DIPSS age ceiling is a flat `age > 130` that no other field moves, and the library answers
**at** 130:

```
age=130  -> valid (DIPSS score)
age=131  -> refused: "Age must be greater than 0 and at most 130."
age=0    -> refused (the floor is exclusive)
```

The field now declares `min: 0, exclusiveMin: true, max: 130`. The page input already carried `min 0` /
`max 130`; only the agent surface did not.

## chatelut-carboplatin | chc-gfr

Bucketed with the dose-table rows as branch-dependent. It is not. The measured GFR is an optional override
bounded directly — `inputFault([['the GFR', o.gfr, 5, 250, 'mL/min']])` — a static, unit-free `[5, 250]`
that no sex or creatinine-unit configuration moves. The mg/dL configuration refuses only because the
worked example's creatinine reads out of range there, which is a different field, and the gates skip a
configuration whose example does not compute. The field now declares `min: 5, max: 250`.

## Why both are honest

- `declared-cap-honest` — each edge (130; 5 and 250) is accepted at the worked example.
- `probe-adapter-only-bounds` — the library refuses just past each edge, so it never answers past the
  declared bound.
- `probe-declared-cap-configs` — driven across every configuration the example computes in, none answers
  past the declared bound; neither ceiling branches.

## The seven that remain

Each was driven, not taken on its note, and each genuinely lacks an answerable, every-configuration edge:
a unit select that rescales the field (`gmi`, `isaric-4c` urea, `digoxin` weight, `otc-child-label-dose`
weight), both edges leaving the output range the tool reports (`deurenberg` body fat), a per-regimen dose
table where a fixed-dose product accepts any weight (`iv-iron-course`), or a fixed-activity protocol that
drops the weight bound (`pediatric-administered-activity`). The finder's header records them and the
reason each is left.

## The lesson, again

Assume nothing about an edge without driving it. spec-v1777 wrote it; two of this finder's own notes had
to be corrected by running the library rather than reading its shape.
