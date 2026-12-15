# spec-v2013 — billing and operations audit: dollar, deadline and unit defects

> Status: **SHIPPED**

An audit of the billing, coding, insurance and operations tools against the CMS manuals, eCFR, statutes and
Federal Register text in force on 2026-12-15. It found 11 defects, all fixed with unit tests.

**Audited in depth:** rvu-payment, mppr, bilateral-pay, multi-surgeon-pay, sequestration-adjust, critical-care-time,
prolonged-services, therapy-units, anesthesia-units, em-mdm-2023, split-shared, ndc-hcpcs-units, drug-wastage,
infusion-hierarchy, mue-check, global-period, asp-payment, part-b-drug-coinsurance, medicare-cost-share,
drg-payment, apc-payment, timely-filing, appeal-deadline, overpayment-60day, pa-turnaround, partb-late-penalty,
partd-late-penalty, parta-premium, cobra-clock, premium-tax-credit, employer-coverage-affordability, fpl-percent,
hospice-aggregate-cap, snf-qualifying-stay, hospice-period-clock, ccm-time-units, em-time.

## Defects fixed

| Tool | What was wrong | Source that settles it | Fix |
|---|---|---|---|
| bilateral-pay | Indicator 0 read "not payable" with no amount; indicators 4 to 8 were treated as 0 | RVU27A file layout, "Bilateral Surgery" (pos. 117); Pub. 100-04 Ch. 12 §40.7.C.3 | Indicator 0 pays both sides at 100% of one fee; 4 to 8 are refused |
| multi-surgeon-pay | Assistant indicator read with the co/team meaning: 1 (statutory, never paid) showed "payable with documentation", 0 showed "not payable"; modifier AS paid 16% | RVU27A layout, "Assistant at Surgery" (pos. 118); Ch. 12 §20.4.3, §110.2, §120.1 (AS = 85% of 16% = 13.6%) | Role-aware indicator reading; new `npp-assistant` role at 13.6% |
| partb-late-penalty | Printed the unrounded total ($263.77) | 42 U.S.C. 1395r(c); Medicare.gov example $243.48 billed as $243.50 | Total rounded to the nearest 10 cents |
| timely-filing | Medicare limit was 365 days, a day short whenever the year ahead holds Feb 29 (2027-06-15 read 2028-06-14) | 42 CFR 424.44(a)(1); Pub. 100-04 Ch. 1 §70.1 (Feb 29 due Feb 28) | Same date a year later, Feb 29 to Feb 28 |
| infusion-hierarchy | Hydration marked concurrent was coded 96361 | Medicare NCCI Policy Manual 2027, Ch. XI §B.6 | Role "not separately reportable", no code |
| drg-payment | The whole base was multiplied by the wage index | 42 CFR 412.64(h): labor share 62% (index ≤ 1) or 66.0% (FY 2026 and FY 2027 Tables 1A/1B, FR Docs. 2025-14681, 2026-15833 at 91 FR 49810); capital by index^0.6848, 412.316(a) | Labor-share and GAF math |
| apc-payment | Same: whole rate times the wage index | CY 2027 OPPS final rule, 91 FR 70337, §II.H Steps 1-5 (60% labor-related) | 60/40 split |
| cobra-clock | Disability note said coverage runs to "the later of" 29 months or the no-longer-disabled date | 26 CFR 54.4980B-7 Q&A-1(a)(6): the earlier, never before month 18 | Note corrected |
| em-time | Named only 99417; Medicare takes G2212 | CMS MLN006764 (May 2026), Table 3: G2212 from 89 / 69 minutes | Medicare units shown beside 99417 |
| anesthesia-units | Formula and citation summed modifying units into the Medicare fee | Pub. 100-04 Ch. 12 §50.A: "base and time units" only | Note when modifying units are entered; label and citation corrected |
| em-mdm-2023 | Office note said "Moderate-to-high MDM" at every level and used the word "tile" | Its own level | Names the level reached |

Proof: new or updated tests in `test/unit/billing-v78`, `enrollment-v1507`, `ops-v63`, `batch-tools`,
`billing-v81`, `billing-v83`, `clinical-v5` and `billing-v80`. Three old expectations were wrong by the
sources above and were changed: bilateral indicator 0 as not payable, assistant indicator 0 as not payable,
and a 1.2 wage index scaling the whole DRG base. The batch timely-filing row now reads "one calendar year"
instead of a day count.

## Unverified (no change made)

- **prolonged-services, inpatient G0316 floors (105 / 80 minutes).** MLN006764 (May 2026) Table 4 lists
  "90 minutes" for 99223 and "65 minutes" for 99233, but its text also asks for "at least 15 minutes beyond the
  total time shown." The lib cites 87 FR 69596-97 for 105 and 80. The two readings disagree, so this needs the
  final rule re-read before any change.
- **parta-premium late increase rounding.** 42 U.S.C. 1395i-2(d)(2) rounds the base premium to whole dollars;
  no source read says how the 10% increase is rounded ($56.50 on $565).
- **infusion-hierarchy, hydration of 30 minutes or less** and **concurrent chemotherapy.** The 31-minute floor
  for 96360 is CPT text, which is not openly published.
- **premium-tax-credit** uses the unrounded poverty percentage; Form 8962 truncates it to a whole percent.
  Both are defensible readings of 26 CFR 1.36B-3(g)(1).
- **appeal-deadline** picks the amount in controversy by the deadline's year, not the filing year. ALJ is
  $200 both years; court differs ($1,960 vs $2,000).
