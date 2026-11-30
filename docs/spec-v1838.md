# spec-v1838 — A price that was never set

> Status: **SHIPPED (2026-11-30)**: the weekly refresh reads the CMS negotiated-prices file again, and
> `partd-mfp-price-check` has the edition of November 25, 2026, with the 2028 prices. The catalog stays 2,390.

## Three changes, one visible failure

The November 29 refresh reported "no download link matched on the landing page." Two more changes were
behind it:

| What CMS changed | Before | From November 25 |
|---|---|---|
| File name | `...maximum-fair-price-data-file-20261102.zip` | `selected-drug-list-mfp-data-file.zip` |
| Dates | `01/01/2028` | `1/1/2028` |
| A drug deselected before its price was set | a 2028 start date and no price | no start date and no price |

Fixing only the link and the dates would have left rows with no start date to stop the run. Letting those
rows through would have made the tool throw for Xeljanz and Xolair, because it read the end of a last
period neither drug has.

- A missing start date is accepted **only** on a "Deselection Determination" row with no end date, 30-day
  price or per-unit price. On any other row it still stops the run.
- Such a drug keeps its rows and has no price period. By name or by NDC, the tool says it was deselected
  before a price was set, where it used to say the price was not yet published.

## The review

The row count moved 32% (556 to 736), so the refresh asked for a review. The two editions were compared:

- The 39 drugs and 406 NDCs are the same.
- No drug price differs on the five days compared: January 1, June 15 and December 31, 2026, and January 1
  and December 31, 2027. No NDC's unit price differs on June 15 of 2026 or 2027.
- The 180 added rows are 2028 inflation adjustments. Of the 95 rows that already started in 2028, 74 now
  have a price and 21 (Xeljanz and Xolair) lost their start date.
- No drug has overlapping periods, and no two rows share a key.

The table is now good through December 31, 2028. Farxiga, Januvia, Janumet, Ofev and Pomalyst have no
period after December 31, 2027.

## Tests that read the data

Two tests named facts the refresh rewrites: Biktarvy had no price, and the table ended in 2027. The end
date now comes from the file, and Biktarvy is checked against its published price. A new test asks about
every drug on three days and fails on an error or an empty value in the answer.

The file's new HCPCS dosage prices are not read. The tool answers with the 30-day and NDC unit prices.

## The golden reports

Every prior authorization golden report embeds the source ledger. Updating this source's row changed the
same two lines, its label and verified date, in all 46 reports. No finding changed.
