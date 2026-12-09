# spec-v1867 — One row fewer, and no word about it

> Status: **SHIPPED (2026-12-08)**: spec-v1866 named this and left it. A record value written in a shape the
> reader could not read disappeared from the panel with nothing said; writing the test found that two such
> shapes were not disappearing at all, but being read as measurements.

## What it did

`readFhir` returned observations and nothing else, so `quantity()` returning null covered two different
facts: *the record states no measurement here* and *the record states one this reader cannot read*. The panel
showed one row fewer and said nothing, which is an answer from a reading that lost something.

Now `readFhir` returns `unreadable` beside the observations, `readRecords` sums it and keeps it per file, and
the panel adds one sentence under its notice when the count is not zero:

> 2 values in labs.json were written in a shape this tab could not read — a measurement that is not a number —
> so they are not in what follows.

## What the test found

`quantity` read `Number(q.value)`, and `Number` is obliging:

| `valueQuantity.value` | Before | After |
|---|---|---|
| `1.1`, `"1.2"` | read as 1.1, 1.2 | unchanged |
| `true` | **read as the measurement 1** | counted as unreadable |
| `[1.2]` | **read as the measurement 1.2** | counted as unreadable |
| `{ v: 1.2 }`, `"N/A"` | dropped silently | counted as unreadable |
| absent, `valueString` only | not a measurement | unchanged |

A boolean read as a lab value is worse than a lab value dropped. The rule for what a figure in a reader's
file may be is `asNumber`'s (docs/spec-v1866.md); `quantity` now calls it and counts what it refuses, because
a record of thousands of rows is still worth reading when one row is unreadable — which is the whole reason
this reader counts where the claims reader refuses.

## Verification

- `test/unit/record-readers.test.js`: the quoted number still reads; each of four unreadable shapes leaves the
  observation out **and** adds one to the count; a resource that states no quantity adds nothing; a panel
  component counts the same way.
- `test/integration/records.spec.js` passes on chromium (3 tests), so the panel still renders for a record
  with nothing unreadable in it.
