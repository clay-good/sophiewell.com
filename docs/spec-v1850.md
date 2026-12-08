# spec-v1850 — Copying a list leaves its rows shared

> Status: **SHIPPED (2026-12-08)**: twelve more returns across six tools handed back a live object rather than
> a copy. [spec-v1849](spec-v1849.md)'s finder could not see any of them, because it only pushed onto arrays.
> It now writes into every object as well, and is renamed `probe-shared-result` for the question it asks.

## What the array half missed

spec-v1849 asked whether an answer hands back the array every later answer is built from. Objects are the
same question, and `ridley-jopling` is the case that shows why one of them is not enough:

    bacterialIndexScale: BACTERIAL_INDEX_SCALE.slice(),

The array is a copy. Its seven rows are not — each is the live object — so setting a field on row 0 of one
answer changes what the next answer says that grade means. A finder that only pushes onto arrays reads a
`.slice()` as safe, which is exactly the reassurance that makes a half-asked question worse than none.

| Tool | What it handed back |
|---|---|
| `carpenter-coustan`, `iadpsg` | `cutoffs` — the thresholds the diagnosis was made against, on all three returns each |
| `ridley-jopling` | every row of `bacterialIndexScale`, on both returns |
| `ewgsop2` | `cutoffs`, the sex-specific grip and muscle-mass thresholds |
| `igcccg` | `survival`, the 1997 and 2021 five-year figures, on both the seminoma and nonseminoma returns |
| `nih-cpsi` | `subscaleMaxima` |

A GDM answer that reports the cutoff table it judged against is the clearest of these: change the fasting
cutoff on one answer and every later answer diagnoses against the changed one while still citing Carpenter
1982.

## The rule, restated

Asked of every array **and every object** an answer holds, at any depth:

    compute -> write a marker into it -> compute again -> is the marker still there?

The answer object itself is left out: every library here builds that fresh, and writing to it proves nothing.
Reading objects as well as arrays took the count from 19,699 to 36,833, and found all twelve.

    node scripts/probe-shared-result.mjs
    TOOLS=ridley-jopling node scripts/probe-shared-result.mjs

## Verification

`test/unit/shared-result.test.js` gains the two cases this spec is about: the GDM cutoff table, and row 0 of
`bacterialIndexScale` — the row inside an array that was already being copied.
