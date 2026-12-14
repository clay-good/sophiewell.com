# spec-v1989 — the agent schema states the ages a fitted model accepts

> Status: **SHIPPED**

Six tools refuse an age outside the range their model was fitted on ("SCORE2 was fitted on ages 40 to 69;
…"), but their published input schemas still declared the physiologic 0 to 130 (CHARGE-AF: 18 to 120). An
agent reading `describe_calculator` was told an age was acceptable and then refused when it sent one.
spec-v1781 settled that a range a tool enforces belongs in its schema; the range-sentence finders did not see
these because the fitted-age refusal is worded differently.

| Tool | Declared before | Declared now |
|---|---|---|
| `score2` | 0 to 130 | 40 to 69 |
| `score2-op` | 0 to 130 | 70 to 130 |
| `mesa-chd` | 0 to 130 | 45 to 85 |
| `framingham-cvd` | 0 to 130 | 30 to 74 |
| `charge-af` | 18 to 120 | 46 to 94 |
| `cambridge-diabetes-risk` | 0 to 130 | 40 to 64 |

Each adapter reads the library's own exported range constant, so the two cannot drift. `score2-diabetes`
(spec-v1988) does the same. `reynolds-risk` is left as it is: its range depends on sex (women from 45, men
50 to under 80), which one schema range cannot say.

## Proof

`test/unit/fitted-age-declared.test.js` drives every declared numeric field in the registry at its declared
floor, ceiling and midpoint, starting from the worked example, and fails on any fitted-age refusal. On the
old CHARGE-AF declaration it fails with "declares 18-120, refuses 18 (ages 46 to 94)".
