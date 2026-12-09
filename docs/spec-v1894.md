# spec-v1894 — Correcting spec-v1893: one surface's field, two surfaces' rankings

> Status: **SHIPPED (2026-12-09)**: docs/spec-v1893.md said the audience "cannot change a single answer,
> anywhere." That is **false**, and this says what is true instead.

## What spec-v1893 got wrong, and how

It measured `mcp/catalog.js` and generalized to the whole system. The browser does not use that catalog.

| Surface | Tiles carrying `audiences` | The ±2 rubric |
|---|---|---|
| **Browser** (`app.js` `UTILITIES`, "Source of truth for routes, names, group, audiences") | **2,392 of 2,394** | **fully live** — 7 queries × 5 audiences, every audience moved every ranking |
| **Agent** (`mcp/catalog.js`, and `mcp/tools.js` passes the literal `'all'`) | **0 of 2,348** | inert twice over, by data and by call |

So the rubric was never dead. It is dead **on one surface**, which is a different and more interesting fact.

## The mechanism I reported was also wrong

spec-v1893 blamed a vocabulary disagreement: `DEFAULT_AUDIENCE = 'nurse'` against data knowing only
`patients`, `clinicians`, `billers`. That is **deliberate decoupling, and it works.** `app.js:4932` says so —
"chips and back-end audience tokens are decoupled" — and `CHIP_TO_AUDIENCE_HINT` maps `nurse → clinicians`
before the ranker sees anything.

It is load-bearing, which the measurement shows plainly. Passing the unmapped chip name straight through
would cost **375 results across 9 queries**, because `nurse` is claimed by no tile, so every tile takes the
same −2 and falls under `threshold: 3`:

| Query | as `all` | as raw `nurse` | as mapped `clinicians` |
|---|---|---|---|
| risk score | 405 | **51** | 405 |
| dose | 117 | 106 | 117 |
| claim | 9 | 5 | 6 |
| fluid | 9 | 6 | 9 |

A uniform penalty does not reorder — it **culls**, against a threshold. That is the part worth remembering.

## And the probe that started it had a hole

spec-v1893's finder reported 11 `Audiences:` tokens as "named nowhere in the repo", and I read that as a
spec naming a non-mechanism. They are **real data**: `front-desk`, `posting`, `facility-billing`,
`credentialing`, `nursing-icu`, `case-managers` are all live audience tags in `app.js`. The finder walked
`lib views mcp css scripts test public` — and **not `app.js`, at the repo root**, the largest source file
there is. A reach bug, not a question about prose. spec-v1893's conclusion (those were correct documents)
survives; its reasoning does not.

## What is pinned now

`test/unit/audience-surface-asymmetry.test.js` replaces the test that asserted the false invariant:

1. the browser table carries audiences and the agent catalog does not — so the asymmetry cannot drift away unnoticed;
2. the rubric **is** live on browser-shaped tiles, so going inert for readers would be a defect rather than a tidy-up;
3. every chip maps to a tag some tile actually claims — the decoupling held to its job, since an orphan chip culls results.

Whether agents *should* rank by audience is a product decision, and is not decided here.

## The lesson

Two surfaces read one shape, and I measured the one I could import. **Before a claim about "the system",
ask which surface was driven** — the sibling test, pointed at myself.

## Verification

20,421 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build. One test replaced; no
library file changed.
