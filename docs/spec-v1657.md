# spec-v1657 — Unit and facility operations arithmetic

> Status: **SHIPPED (2026-10-19)**: eleven tools; the twelfth, `ed-throughput-measures`, shipped December 8, 2026
> once the owner accepted the AMA CPT license for the manual download (below).

The build of the [unit-operations-metrics](../openspec/changes/unit-operations-metrics/proposal.md) change
proposed in [spec-v1654](spec-v1654.md). The CMS numbers were read on October 19, 2026 in the *Nursing Home
Five-Star Quality Rating System: Technical Users' Guide*, September 2026 (PDF sha256 `5b071101…a41239c`), and
the *Hospital Provider Cost Report Data Dictionary* (updated March 2024).

## What shipped

| Tool | What it answers | Source |
|---|---|---|
| `nursing-hppd` | Nursing hours per patient day, by category, skill mix, hours over or under a target | identity |
| `pbj-hours-per-resident-day` | Reported hours per resident day by the PBJ method, the six exclusions, the four-day RN exception | Five-Star guide, Staffing Domain |
| `pbj-case-mix-adjusted-hours` | Reported ÷ case-mix × national average | Five-Star guide, Case-Mix Adjustment |
| `nursing-home-staffing-star` | Points for the six measures, rescaling, the star, the one-star exceptions | Five-Star guide, Table 3 and Table A2 |
| `staff-turnover-rate` | Turnover, vacancy, and CMS's spells-ended-in-a-90-day-gap measure | identity; Five-Star guide |
| `fte-from-hours` | FTEs from period hours, or by the cost report's sample weeks ÷ 160 or ÷ 80 | cost report data dictionary |
| `bed-occupancy-alos` | Occupancy, average daily census, length of stay, bed turnover, with a bed change | cost report data dictionary |
| `overtime-agency-share` | Overtime and agency shares, and the premium over regular pay | identity |
| `unit-budget-variance` | Flexible budget, spending, volume and total variances | identity |
| `case-mix-index` | CMI from pasted MS-DRG weights | identity |
| `staffing-grid` | Staff per shift for each census at a target HPPD | identity |
| `ed-throughput-measures` | OP-18 median arrival-to-departure minutes, overall and by its three strata, from pasted visits; OP-22 left without being seen | OQR Specifications Manual v20.0 |

## The gates, as read

| Gate | Answer |
|---|---|
| 1.1 The Five-Star guide | Still the September 2026 edition. Table A2 and Table 3 match the design row for row. The exclusion list has **six** criteria: the design had four and missed "total nurse staffing ... is zero", over all days and over weekends. |
| 1.2 The FTE basis | The cost report data dictionary defines "FTE - Employees on Payroll" by sample weeks: hours in the first week of each quarter ÷ 160, or of the first and seventh months ÷ 80. That method ships beside the period method. |
| 1.3 IPPS Table 5 | Not bundled. The design allowed pasted weights, so `case-mix-index` takes them and says which table they come from. |
| 1.4 OQR manual (OP-18, OP-22) | Read December 8, 2026: the ED-Throughput set v20.0 (encounters 2027; SHA-256 `f8aa363d…`) and the data dictionary (`cc164bef…`), after the owner accepted the CPT license. Tool 11 shipped. |

## What changed from the proposal

- **The six exclusions, not four**, as above.
- **The star asks why a turnover measure is missing.** A blank turnover is not assumed: "not reported" (fewer
  than five eligible nurses, no eligible administrator) rescales, "missing or erroneous data" gets the lowest
  points, as the guide separates them.
- **The case-mix tool takes one staff type at a time**, chosen on the page, rather than three at once.
- **The budget tool has no search phrases.** Every phrase tried took the word "budget" or "flexible" from an older
  tool; it is found by its name.

## Specified, not built

### 11. `ed-throughput-measures` — ED Throughput: Median Arrival-to-Departure and Left Without Being Seen (CMS OP-18, OP-22)

**Built December 8, 2026** from the Hospital OQR Specifications Manual v20.0 (encounters January 1 to December
31, 2027), read after the owner accepted the AMA's CPT license for the download. The page is a single-page
application whose files come from a five-minute signed address, which is why a script got only its shell before.

- **OP-18 population.** Discharged ED visits with an ED E/M code on the manual's OP Table 1.0; the reader applies the
  table before pasting. No CPT code or descriptor is reproduced.
- **The algorithm, as the narrative states it.** Discharge code missing: rejected. Codes 6 (expired), 7 (left
  against medical advice) and 8 (not documented or UTD): excluded. Arrival or departure UTD: not computable.
  Departure before arrival: rejected. The value is ED departure date and time minus encounter date and arrival
  time, in minutes; arrival is the earliest documented arrival time.
- **The strata.** OP-18a every counted visit; OP-18c a principal diagnosis on OP Table 7.01 (the reader marks it);
  OP-18d discharge code 4a or 4d only (4b and 4c are not transfers here); OP-18b neither.
- **The median.** The manual reports a median and does not say how an even count is split; the tool averages the
  two middle times and says so.
- **OP-22.** Left without being evaluated by a physician/APN/PA ÷ presented (signed in to be evaluated for
  emergency services), with the manual's rule that a resident, intern or supervised credentialed provider counts
  as seen. More who left than presented is refused.

## Proof

- `test/unit/ed-throughput-measures-v1657.test.js`: the even-count median, every stratum (4b is not a transfer, a
  visit can be both psychiatric and transfer), codes 6 to 8, UTD, rejected cases, malformed lines and OP-22's order.
- `test/unit/unit-operations-v1657.test.js`: every Table A2 boundary row, every Table 3 star boundary, the
  rescaling arithmetic (260 × 380 ÷ 330 = 299), lowest points not rescaled, all six exclusions, the four-day RN
  exception, the 160 and 80 divisors, a mid-period bed change, and the flexible budget split.
- `test/unit/fuzz-tools.test.js` runs all eleven modules; `test/mcp/mcp-search-relevance.test.js` has one probe per tool.
