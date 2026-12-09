# spec-v1870 — Which day did it decide the date was?

> Status: **SHIPPED (2026-12-09)**: `01/02/2026` is January 2 here and 1 February to most of the world. One
> tool read it, acted on it, and never said which day it had chosen. Its sibling always had.

## The one real finding

`lib/pa/date.js` accepts three shapes on purpose — `YYYY-M-D`, `M/D/YYYY` read **month-first**, and
`June 14, 2026` — because 44 modules take dates from US notices and statutes written that way. That is a
decision, not an accident, and it is the right one for this catalog.

What it costs is a reader who enters `01/02/2026` meaning 1 February. Driving every date field in the
catalog through that shape found seven tools that accept it. Five of the seven name the day they read:

> Exclude from work through January 23, 2026: 21 days after the cough began (**day 0 is January 2, 2026**).

`hcp-exposure-clock` did not. It answered *"Exclude from work from January 7, 2026 (day 5 after the first
exposure) through March 24, 2026"* — a window starting a month early, with nothing in it to check against
what the reader meant. Its sibling `hcp-illness-return-date`, written in the same spec for the same page,
had the sentence from the start. It now says, first of its notes:

> Read from a first exposure on March 1, 2026 and a last on March 3, 2026.

The seventh, `medicare-ffs-pa-required`, gave the same answer for both dates — an innocent collapse, not a
defect: that code was already on the WISeR list on both days, and the tool prints the day in its own
messages.

## What was measured and dropped

The obvious generalization — *does an answer always name the date it read?* — was measured across the
catalog: **172 of 198** date probes never name it. That is a norm, not a defect family. These are clock tools
whose answer **is** a derived date ("the deadline is March 16"), and restating the input would be noise. The
question only bites where the input itself is ambiguous, which is the `M/D/YYYY` shape and nothing else. No
finder was built for it.

## The probe got wider

`probe-impossible-dates` asked only about days that do not exist (30 February, month 13, the year 1850). It
now also sends a date in another shape altogether — `2026/01/02`, `20260102`, `not a date` — because a date
field reached from an agent or a prefilled link takes whatever string arrives, and `.slice(0, 10)` of a string
that is not a date is what made a record's date read as `'[object Ob'` (docs/spec-v1869.md).

**0 of 1,437** probes answer, up from 1,437 probes against 714 before, and the ledger gates it at zero.

Two shapes are deliberately not in the list, both documented in the probe: `01/02/2026` and `2026-1-2`, which
`lib/pa/date.js` reads on purpose; and `2026-01-02-T09:00`, which `erisa-claim-clock` slices to ten characters
and reads as January 2 — the only day it could mean. **A field is not a file**: `record-fhir` reads a
basic-form `20260102` from an export that writes dates that way, while a field whose stated shape is
`YYYY-MM-DD`, filled by a date picker in a browser, refuses it.

## Verification

`test/unit/infection-prevention-v1655.test.js` pins the sentence for two dates, for a single exposure, and
for the slashed shape, and that the CDC citation is still the last note. 20,354 unit tests, lint's 25 gates,
and `npm run test:examples` (5 shards, chromium, 9.1 minutes) for the new line on a tool's page.
