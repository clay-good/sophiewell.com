# spec-v1837 — A review date is a question, not a date to move

> Status: **SHIPPED (2026-11-30)**: the scheduled CI run had been red since November 27 on two dated
> claims. Both were re-read against their sources, with the next one due. One of the three had changed.
> The catalog stays 2,390.

## What was read

| Claim | Source read on November 30, 2026 | Result |
|---|---|---|
| `dscsa-small-dispenser-check`: staff counted "as of November 27, 2026" | FDA's exemptions page (current as of August 26, 2026) | Unchanged. FDA fixes the count on that day, so it is judged in `probe-dated-claims` |
| `nurse-staffing-ratio-check`: 22 CCR 71215.1, due November 28 | CDPH's readoption notice, finding of emergency and text; OAL's table of emergency actions | Readopted. The 1:6 and 1:5 ratios are unchanged |
| `ny-maid-timeline`: "regulations proposed, not final," due December 1 | State Register, June 3 and October 28, 2026; PHL 2899-e and 2899-f | **Out of date.** The rule was adopted without changes, effective October 28 |

Moving the New York date without reading would have kept a wrong status on record.

## New York

Once every step is documented, the tool states two duties from 10 NYCRR 1008.1: the "MAID" designation and
five-day notation on the prescription (d), and the attending's electronic report within five days of
issuing it (b). The notation also applies when the attending confirms death may come sooner, since (d)
covers "all prescriptions issued."

- The note applies to prescriptions written **on or after October 28, 2026**. The tool accepts earlier
  dates, and its worked example is one.
- It computes no report date, because the rule does not say how the five days are counted.

## California

- OAL lists file 2026-1109-02EEFP as approved November 17, 2026. CDPH proposed November 28 as the effective
  date, but no page read confirms the actual effective or end date. The tool prints neither and still says
  to check that the rule is in force.
- A readoption lasts at most 180 days. Counted from the approval, the earlier of the two dates, that ends
  **May 15, 2027**.
- The row also cites a New York rule, so its next review is January 2, 2027, like the other New York rows.
  Its review after that is May 15.

## Not read

The Department of Health's FAQ, the source of the tool's 30-day expiry, refused the fetch. Its row keeps
September 19 as the FAQ's read date. 22 CCR 70217 and 10 NYCRR 405.22 were not re-read either, so neither
tool's printed "verified" date moved.

## A warning before the date

A review date gave no sign until it failed the build, and **39 rows** fall due on January 2, 2027.
`check-citations` now lists the state-law rows due in the next 45 days, grouped by date. The list never
fails the check.
