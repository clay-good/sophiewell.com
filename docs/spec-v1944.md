# spec-v1944 — the omitted-item ledger reaches zero, and becomes a gate

> Status: **SHIPPED**

`scripts/probe-omitted-item.mjs` drops one answered field at a time from every worked example and reports
an answer that moved without asking for the value or saying it was missing. It has been a report since
spec-v1073 because it never reached zero. spec-v1942 brought it to 53 open rows by fixing the finder. This
spec read all 53.

## Two were defects

| tile | what a blank did | now |
|---|---|---|
| `geneva-original` | PaCO2 and PaO2 are enums; a blank fell through to the 0-point `normal` band. Up to **6 points** (PaCO2 +2, PaO2 +4), which spans low to high. | A blank gas is missing, as the heart rate already was (spec-v1064): the low band is withheld until it is entered, and every other band says "Scored without a PaO2, which can only raise it." `abgMissing` lists them. |
| `iv-phosphate-order-check` | No serum potassium: the band read "nothing above the label rows checked", while the potassium phosphates label limits the product to a potassium under 4. | Not a flag, since nothing was found over the label. The band adds "(serum potassium not entered, so the under-4 row is not checked)" and `potassiumAgainst` is `not entered`. Sodium phosphates is unchanged. |

The browser never hit the Geneva defect: its selects open on `normal`, a visible choice. An agent omits keys.

## Fifty are judged

Each was dropped, both readings were diffed field by field, and the reason is recorded in the finder's
`JUDGED`. By group:

| why the narrower answer is right | rows |
|---|---|
| discloses in words the vocabulary does not know ("no unit given; mg/dL assumed", `sokolowMissingLead`, Partial Mayo) | 8 |
| a real zero: a count or amount where blank is none, and the answer enumerates what it added | 15 |
| an optional extra: the answer stands, only the clause it fed goes | 11 |
| any-one-suffices, highest-of, or a band the item cannot cross: the verdict cannot change | 8 |
| blank is read as the cautious or default state, and the answer says so | 8 |

## Found on the way: two entries for one axis

A rough sweep of the optional selects that no worked example fills mostly re-found what
`test/unit/optional-select-not-defaulted.test.js` already gates. It also found `ckd-staging`, whose
albuminuria category ("use only if no UACR") silently won over an entered UACR: 340 mg/g with A1 chosen
answered "A1 (UACR < 30 mg/g)" beside `uacr: 340` and moved the KDIGO cell from very high to high. When
the two disagree the tile now refuses and names both. Its `ACCEPTED` row in that gate went stale with the
fix and was removed.

## The gate

It joins `test/unit/finder-ledgers.test.js`: an open row fails, a stale judgement fails, the judged floor
is 60 of 70. The judged floor, not the reach line, proves the drive ran: the reach line counts catalog
fields in its own loop and prints the same number either way (see `test/unit/omitted-item-ledger.test.js`).
Sabotage-tested both ways: deleting the `rox` reason failed with the row, and a bogus reason failed as
`STALE-LEDGER`.
