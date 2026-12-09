# spec-v1912 — All 21, and a correction: they were already counting

> Status: **SHIPPED (2026-12-09)**. Every one of the 21 pinned-clean finders now asserts its reach.
> spec-v1911 said 12 of them printed no denominator. **One did.** The other 11 were already counting, in
> wording my grep did not match.

## The correction

spec-v1911 closed by naming 12 finders as printing no reach at all, and calling that the next slice. That
number was wrong, and wrong in the direction that flatters the finding: it made the repo look less careful
than it is. The real count is **one**.

My instrument failed three times in the same investigation, each time differently:

| What I measured with | What it missed |
|---|---|
| largest integer in the output | `probe-entered-asked-for` prints `999999` — a sentinel inside a *finding row*. Its real reach is 10,891 numeric fields. |
| `grep "^Reach:"` | `probe-impossible-reads-as-absent` appends its reach **mid-line**: `… disclose it. Reach: 2348 tiles, 519 numeric fields` |
| `grep "Reach:"` | `probe-impossible-changes-nothing` writes it **lowercase and parenthesised**: `(reach: 2348 tiles …, 3690 free numeric fields perturbed)`, and `probe-clause-no-test-renders` writes `appended clauses with prose a test could match: 16` |

Three sweeps, three different blind spots, all of them mine. The pattern this week has been finding gates
that could not see what they counted; this is the same failure in the thing I was using to look for it.

## Every one of the 21 now has a floor

Nine landed in spec-v1911. The other twelve are here — eleven by reading the number they already printed:

| finder | denominator | today | floor |
|---|---|---|---|
| `probe-entered-asked-for` | numeric fields with a worked example | 10,891 | 7,000 |
| `probe-impossible-changes-nothing` | free numeric fields perturbed | 3,690 | 2,500 |
| `probe-refusal-unrendered` | renderers read | 2,098 | 1,400 |
| `probe-message-promises` | tiles refusing an empty call | 2,056 | 1,400 |
| `probe-static-exemption` | calculators with a computing example | 2,348 | 2,000 |
| `probe-missing-list-reach` | tiles with an example and 3+ filled fields | 1,592 | 1,200 |
| `probe-identifier-in-refusal` | tools with a computable example | 1,377 | 900 |
| `probe-envelope-unbounded` | fields mapped to an envelope | 1,055 | 700 |
| `probe-impossible-reads-as-absent` | numeric fields whose omission is accepted | 519 | 350 |
| `probe-zero-in-a-pasted-line` | quantities over 1 driven at 0 and 1 | 245 | 170 |
| `probe-row-that-vanished` | rows duplicated | 179 | 120 |
| `probe-clause-no-test-renders` | appended clauses a test could match | 16 | 8 |

`probe-missing-list-reach` was the genuine gap: it reported how many tiles it **faulted** and never how many
it **looked at**. It now prints its reach on stderr, where the gate reads it and no findings parser can
mistake it for a row.

## Worth an owner's eye: one finder is clean over seven tiles

Adding that line exposed something its old output hid:

```
Reach: 1592 tile(s) with a worked example and 3+ filled fields, 7 of them refuse an empty call by naming inputs.
```

Of 1,592 tiles examined, **7** reach the population this finder actually tests. Its clean report is a claim
about those 7, not about the catalog. That is not a defect and I have not gated the inner number — it is
small enough that an ordinary copy edit to a refusal would move it, and a gate that cries wolf on copy edits
is worse than none. But a finder whose verdict covers 7 tiles is worth knowing about before anyone leans on
it, so it is written down here rather than left in the output of a probe nobody runs by hand.

## Verification

The finder suite: 50 tests, all passing, 21 of 21 finders carrying a reach floor. Plus lint's 25 gates,
20,427 unit tests, 495 MCP tests, a11y, data:verify, sbom, build.
