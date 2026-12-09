# spec-v1888 — The three I had not reached, and the one I had not seen

> Status: **SHIPPED (2026-12-09)**: the clause ledger is **empty**. All sixteen appended clauses are rendered
> by a test, and no library file changed.

## Finishing what spec-v1887 left open

docs/spec-v1887.md pinned four clauses and judged three **OPEN** — meaning the finder had not reached them,
not that they were unreachable. That distinction is only honest if someone goes and reaches them. All three
render, none was wrong, and all three carry a distinction worth a test:

| Clause | What it is the only notice of |
|---|---|
| `nhsn-vae` | **which** settings pair was not entered. Oxygenation qualifies on the FiO2 route **or** the PEEP route, so an unentered pair can only ever *add* an event — and "no ventilator-associated event" is a surveillance denominator that gets reported |
| `masld-criteria` | a criterion **left unassessed** is not one assessed and not met. The count can only rise, so any of the five would move the answer to MASLD, and the tool refuses to label rather than guess |
| `billing-v79` | splitting units across lines is the **remedy** for an MAI 1 claim-line edit and **futile** against an MAI 2 per-day ceiling. One action, opposite meanings |

Each was driven in every form it has, because the plurals are computed: `was`/`were` for one or two absent
settings, `has`/`have` for one or two unassessed criteria, and the clause absent once nothing is outstanding.

## The one I had not seen

With all seven pinned the finder reported an eighth — in a file I had just worked in. `masld-criteria-v837.js`
says the same thing **twice**, and I had pinned one of them:

- where nothing has been ruled in, it **refuses**: *"cryptogenic SLD means steatosis with NONE of the five
  cardiometabolic criteria, and 2 of them have not been assessed."*
- where a specific other cause **is** recorded, something has been ruled in, so it must not refuse — and the
  same fact goes in the band instead: *"Not assessed: … any one of them would also make this MASLD."*

One function, two clauses, and pinning the refusal left its sibling unrendered. That is docs/spec-v1883.md's
lesson arriving again from the other side: **when one module says a thing twice, a test for one half proves
nothing about the other.**

## Two things that only showed up at the end

**`band` is not the only sentence a reader reads.** These sixteen clauses live on `band`, `text`, `verdict`
and `missingNote`, and two are inside a **refusal message** rather than an answer. A sweep that reads `band`
alone — as my first driver did — reports a correct clause as unreachable.

**A gate can make a false finding out of another gate's rule.** `scripts/grep-check.mjs` forbids a literal
em-dash in source, so a test pinning a clause that contains one must write `—` — and a literal
substring search then never matches it. The finder reported a clause that *was* pinned. It now decodes
`\uXXXX` escapes in the test corpus before searching, which is what makes the two ends comparable. A finder
that cries wolf about a fixed row is worse than one that stays quiet.

## Verification

`scripts/probe-clause-no-test-renders.mjs` reports **0 of 16**, gated with `minJudged: 0` and an empty
ledger — the end state docs/spec-v1794.md describes, reached because the rows were fixed rather than
excused. 20,411 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build. No library file
changed, so no example or displayed figure moves.
