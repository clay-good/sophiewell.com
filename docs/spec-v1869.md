# spec-v1869 — A date nobody could read, treated as the most recent date there is

> Status: **SHIPPED (2026-12-09)**: a creatinine whose `effectiveDateTime` was an object beat a real result
> from eight days earlier and filled the tool with the wrong figure.

## The chain

`record-fhir`'s `when()` read `.slice(0, 10)` of whatever was in the date field, so:

| `effectiveDateTime` | The date it produced |
|---|---|
| `{ start: '2026-01-02' }` | `'[object Ob'` |
| `'not recorded'` | `'not record'` |
| `'20260102'` (basic form) | `'20260102'` |
| `'2026-13-45'` | `'2026-13-45'` |

Then `record-pick` sent each of those through three tests, and each one passed:

```js
const ageDays = (now - new Date(`${o.at}T00:00:00Z`)) / DAY;   // NaN
if (ageDays > MAX_AGE_DAYS) ...   // NaN > 1826 is false: not too old
if (ageDays < -1) ...             // NaN < -1 is false: not in the future
list.sort((a, b) => (a.at < b.at ? 1 : ...));                  // strings
```

`'['` is 0x5B and `'n'` is 0x6E, both above `'2'` at 0x32, so a date made of garbage sorted **above every
real date** and won the pick. Measured, before the fix:

```
BEFORE: picked 9.9 dated [object Ob      (against 1.1 dated 2026-12-01, with today 2026-12-09)
AFTER:  picked 1.1 dated 2026-12-01      notChosen: 9.9@[object Ob: Its date could not be read.
```

## Two changes

- `record-pick` rejects an observation whose date fails `ymdFault` — the house rule for a date string, already
  in `lib/num.js` — with a reason the panel shows. Nothing is dropped silently.
- `record-fhir`'s `when()` returns a date or nothing. A basic-form `20260102` **is** read, through
  `hl7Date` — record-ccda's, so both readers share the one conversion — for the reason a quoted number is read
  (docs/spec-v1866.md): it is unambiguous, and the export that writes it is the kind of export a reader has.
  An impossible day, a year outside 1900–2100, an object and a sentence are all no date at all.

## Verification

`test/unit/record-readers.test.js`: five unreadable dates each leave the real result chosen **and** appear in
`notChosen` with the reason; a real date still wins on recency; the reader turns ISO and basic-form dates into
the same day and everything else into nothing. 20,353 unit tests, lint's 25 gates.
