# spec-v1884 — The row that vanished

> Status: **SHIPPED (2026-12-09)**: the question the last two finders could not ask, and the one defect it
> found. `scripts/probe-row-that-vanished.mjs` reports **zero** and is held there by
> `test/unit/finder-ledgers.test.js`.

## The blind spot both earlier finders share

docs/spec-v1882.md and docs/spec-v1883.md ask the same question from opposite ends — the notes say a row was
left out, does the band? — and **both need the note to exist.** A module that drops a row and says nothing at
all, in the band or the notes, is invisible to both. That is the worse defect of the two, and finding it needs
a question that does not start from the module's own words.

So this one starts from the input. Every row of a worked example is duplicated in turn:

| The answer | What it means |
|---|---|
| refused | the duplicate was caught — nothing to report |
| **different** | the row was used: a bigger total, another line, a changed rate |
| **identical** | the row went in and nothing came of it — a finding, unless the answer says why |

A duplicated row is the one perturbation that cannot be mistaken for bad input: it is a row the tool already
accepted, pasted twice. If the answer does not move and nothing says a row was a repeat, the reader has no
way to tell their paste was not all read. Reach: 47 examples, 179 rows duplicated, 128 of which moved the
answer — and one that did not.

## The one it found

`ypll` — years of potential life lost — takes a life table and lists each age group's arithmetic:

```
0-4: 125 deaths × (65 − 2.5) = 7,812.5.
5-14: 316 deaths × (65 − 10) = 17,380.
...
55-64: 2,611 deaths × (65 − 60) = 13,055.
                                              <- and nothing for 65-120: 15,277 deaths
```

Seven lines for eight groups. The missing one is **15,277 deaths, the largest group on the page**, and
dropping it is *correct*: YPLL to age 65 counts only the years lost before 65, so a death at 65 or later
contributes none. The module's closing note has always said so, and the band says *"to age 65"* and *"under
age 65"*.

What it did not say is that **a row the reader pasted had hit that rule.** With `65` mistyped as `6` the same
table produces a wildly different answer, and the silence gave no way to tell a group the end point excluded
from a row that had not parsed. The group now gets a line of its own, like every group before it:

```
65-120: 15,277 deaths at or after age 65, not counted toward YPLL.
```

The figure is unchanged at 117,033 years. This is a line, not arithmetic.

The sibling test settles this one too, and from inside the same function: the module's **other** branch, for
a list of individual ages rather than groups, already accounts for its own excluded deaths — *"N of M deaths
were before age 65."* Only the grouped branch was silent.

## Verification

`test/unit/public-health-v1659.test.js`: eight groups pasted and eight lines, the figure unchanged, no group
past the end point saying nothing, and two past it each named. 20,398 unit tests, lint's 25 gates, 495 MCP
tests, a11y, data:verify, sbom, build, the finder-ledger gate, and `example-correctness.spec.js` on chromium
(5 shards, 9.1m) because this adds a line to a displayed example.
