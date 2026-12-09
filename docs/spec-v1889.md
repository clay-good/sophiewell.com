# spec-v1889 — The criterion that was dropped, and the verdict that flipped to satisfied

> Status: **SHIPPED (2026-12-09)**: two real defects fixed in the prior-authorization pair, one of them a
> verdict flip in the worst direction, plus a gate over delimited row intake.

## The question

docs/spec-v1882.md through docs/spec-v1884.md made the headline **say** that rows were left out. They never
checked the next thing a reader needs, which is **why** — a count with no explanation is a dead end, because
nothing tells them which row to go and fix.

Driven over every tool whose worked example holds a pasted list, with one unreadable row inserted.

## What the sweep found

**The delimited-row tools were clean.** All seven that accept an unreadable row disclose it, and they do it
in four different idioms: a band clause, a notes line, an `excluded` array reading *"line 2 (zzz): a time is
missing"*, and a `leftOutReasons` table the browser renders. One asymmetry was worth closing:
`claims-pct-medicare` grouped its reasons and threw the **line numbers** away, while its own view column has
always been headed "Lines" and held a count. Every sibling names the line. It now does too.

**The prose pair was not clean.** `pa-criteria-checklist` reads criteria out of a pasted policy, and a
criterion written

```
2 Trial of a biologic [not documented]
(2) Trial of a biologic [not documented]
```

matched neither `2.` nor `2)`, so it was dropped **in silence**. The logic was then evaluated over what was
left, and the answer went from **not satisfied** to **SATISFIED** — with a criterion the payer requires
sitting there marked *not documented*. That is the worst direction this tool can fail in.

`payer-policy-diff` shares `parseCriteria`, so it shared the gap: a criterion numbered `(5)` was read as
prose, and a criterion **removed** between two policy versions went unreported, understating the diff.

## The fix, and why it is two fixes

Loosening the number pattern is not the whole answer: `\d+` with no required punctuation would read *"2026
was the first year"* as item 2026.

- **A paren is unambiguous**, so `(5)` is now read. The letter branch had always allowed its optional paren;
  the digit branch had not. Punctuation stays required. This fixes both tools.
- **A bare number cannot be told from prose**, so for the checklist the *marker* decides: **a line carrying
  a status marker is a criterion**, whatever its numbering. It is named, it is listed as not read, and
  `satisfied` becomes `null` — the value the tool already uses for a logic it cannot decide — because a
  verdict must not rest on an incomplete list.

Prose is still prose: a header carries no marker and is ignored exactly as before.

## The gate, and the three predicates that were wrong first

`test/unit/list-intake.test.js` now drives every **delimited-row** tool and asserts the property — something
a reader can see refers to the row that did not make it — never a wording. Each earlier predicate failed in
the same direction, reporting tools that were doing it right:

| Predicate | Why it cried wolf |
|---|---|
| a string-only walk | `leftOutReasons` is an array of **objects** |
| count and reason in one string | a reason names only the cause (*"no billing code"*); the count beside it already says what it counts |
| a count-and-noun sentence | `excluded` entries read *"line 2 (zzz): a time is missing"* and carry no count |

The gate is deliberately scoped to delimited intake. Holding the two prose tools to it reported them for
correctly ignoring a prose line — their contract is a different one, fixed above on its own terms.

## Verification

20,415 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build, and
`example-correctness.spec.js` on chromium, since `lib/` and `views/` both changed.
