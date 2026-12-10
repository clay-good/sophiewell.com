# spec-v1938 — the arm that read the note always, and the arm that should not read it at all

> Status: **SHIPPED**

spec-v1937 taught `probe-omitted-item.mjs` and `probe-static-exemption.mjs` to read the top-level `note`
when it **moved**, and named `probe-omitted-field-decides.mjs` as the next finder to measure. It turned out
to be a different problem from the one expected, in both directions.

## It already read the note — unconditionally, in one arm

That probe has two arms. The **band arm** (sections 1–3) excludes `note`. The **numeric arm** (section 4,
"the number is the verdict") reads it, and reads it **always**: spec-v1143 added that because a tile with no
band and no flag has nowhere else for a reading to live, and recorded that it exempted four rows
(`drg-payment`, `sequestration-adjust`, and `era-balance`'s two adjustment groups).

So after spec-v1937 three finders disagreed about one string, and the odd one out was the permissive one —
an unconditional note read is the original spec-v1075 defect: a tile whose **static** prose happens to carry
a vocabulary word is excused without having said anything about *these* inputs. That is the exact thing this
file's own `texts()` comment asks for and the exact thing its numeric arm was not doing.

The arm is now gated on movement, like the siblings.

## The count did not move, so the change was proved by sabotage instead

Gating it changes nothing today: **0, 0, 108, 5** before and after. By this repo's own standard that is
not a recommendation — spec-v1935 refused a vocabulary word for exactly this reason. A tightening is the
safe direction, but "safe" is still a claim, so it was tested rather than asserted.

`mcp/adapters/unit-convert.js` got one static sentence, on the branch that always runs:

    out.note = 'SABOTAGE spec-v1938: a value was not entered somewhere in this static sentence.';

It names no field and changes with nothing. Then both versions of the probe ran against it:

| | section 4 | `peds-weight-conv` rows |
|---|---|---|
| unconditional note (before) | **3** across 3 calculators | **0** — silently excused |
| moved-note only (after) | **5** across 4 calculators | **2** — still reported |

One sentence took two real rows out of the report, and nobody would have seen the count change for a reason.
That is what the gate prevents, and it is now a measured property rather than an argument. The sabotage was
reverted; the adapter is untouched in this change.

## And the band arm must NOT read it, which was also only an assertion

The numeric arm's comment claims the exclusion "is right for the three sections above, which grade a band."
`osha-lead-airborne-pel-shift` made that look falsifiable — it *is* a banded tile whose note became the ask.

Measured: pushing a moved note into the band arm's strings exempts **zero** rows (sections stay 0, 0, 108).
A banded tile that discloses does it in the band; `osha-lead` is reported by the *other* probe, which has no
band arm to catch it. So the claim holds, and adding the read there would have been an exemption that
changes no count — an untested widening of the kind spec-v1935 declined. It is recorded as measured now, so
the next session does not have to re-derive it.

## What this chunk did not do

The two remaining scripts with the same unconditional exclusion, `probe-note-lost-in-a-branch.mjs` and
`probe-blank-as-zero.mjs`, are untouched. `probe-half-guarded.mjs` is also untouched. Each needs its own
drive, its own count, and — on this evidence — its own sabotage, because the interesting answer differed per
arm inside a single file.

## Checked

- Both arms measured separately, before and after, all four section counts each time.
- The sabotage A/B above, which is the only evidence this change is worth anything.
- The whole unit suite: 51 ledgers, nothing stale. A changed exemption rule is what strands a judged row,
  which is how spec-v1935 was caught, so the ledger gate is the check that matters here and not the counts.
- `probe-omitted-item` still 84 open / 20 judged, and `probe-static-exemption` still 939 exemptions with 0
  resting on text that was already there.
