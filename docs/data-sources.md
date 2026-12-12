# Data Sources

After the spec-v10 patient-artifact retirement and the spec-v29 nurse-
first prune, sophiewell.com bundles only the data a *calculator*
needs to do its math. The site is no longer a host of code books,
fee schedules, or static reference tables; the catalog that drove
the v1-v8 build-data pipeline was retired in spec-v29 wave 29-2
(see [docs/spec-v29.md §2](spec-v29.md)). This document lists the
data that still ships with the page.

Each surviving dataset folder under `data/` contains a
`manifest.json` (manifest v2, [spec-v1622](spec-v1622.md)) with
`dataset`, `sourceUrl`, `agency`, `status`, `cadence`, `recordCount`,
per-shard SHA-256 hashes, and the fields that say what the data is:

| Field | Meaning |
|---|---|
| `coverage` | `sample` (hand-written example rows), `subset` (a deliberately partial reference table) or `full` (a whole fetched file) |
| `coverageNote` | what the sample or subset holds |
| `sourceEdition` | the publisher's edition label, or `unversioned` |
| `curatedAt` | the date a person last changed the records (hand-written data) |
| `fetchedAt` | the date a builder downloaded the source (fetched data only) |
| `contentChangedAt` | the date the records last changed |
| `expiresOn` | when the data lapses; a curated table lapses two years after `curatedAt` |
| `recordsSha256` | hash of the data files, so an unchanged run writes nothing |

Nothing is fetched yet: every dataset is a `sample` or a `subset`. The
page stamp under bundled data comes from `stampText()` in `lib/data.js`
("Curated from ... Checked by a person May 5, 2026."), and no live tool
reads a `sample` or an expired dataset (`test/unit/data-freshness.test.js`).
`npm run data:freshness` prints every dataset and dated constant with
its status. [freshness.md](freshness.md) is the committed copy, which every
weekly refresh pull request rewrites. The verifier (`scripts/verify-integrity.mjs`) checks every
manifest and shard hash on `npm run test` and `npm run release:check`.

## Clinical reference data

`data/clinical/formulas.json` carries the citation register for the
formulas in `lib/clinical.js`, `lib/scoring-v4.js`,
`lib/medication-v4.js`, and the v17-v29 wave additions. The
computations themselves are code, not data; the JSON exists so the
Source / Reference region of each tile can show the citation inline.

`data/clinical/manifest.json` declares `status:
public-formulas-and-original-notes` and lists `formulas.json` as
the only bundled file. The four single-class reference tables
that used to live in this folder (`pediatric-vitals.json`,
`beers.json`, `asa-status.json`, `mallampati.json`) were retired
with their tiles in spec-v29 wave 29-2 §2.5.

Note (spec-v54 §3 #7 reconciliation): the retired `beers.json`
was the standalone Beers reference *table*. The live `beers-check`
deprescribing tile is a different artifact — it carries the AGS
2023 Beers content **embedded in `lib/medication-v4.js`** (the
`beersCheck` export), not in a JSON shard. Its citation is inline
in `META['beers-check']` with `citationAccessed`, and it has a row
in `docs/citation-staleness.md`. So "the `beers.json` shard was
retired" and "the `beers-check` tile ships current Beers data" are
both true and not in conflict.

## Field Medicine datasets

The Group I (Field Medicine) datasets introduced in spec-v3 survive
where the bundled data drives a calculation rather than a static
card. The static cards (adult / pediatric arrest references, defib
energy lookup, AHA CPR wallet, NIOSH Pocket Guide, DOT ERG, TCCC
wound-packing card, hypothermia / heat-illness staging tables,
toxidromes table) were retired in spec-v29 wave 29-2 §2.3.

### CDC Field Triage Guidelines

- Source URL: https://www.cdc.gov/mmwr/volumes/71/rr/rr7102a1.htm
- Publishing agency: Centers for Disease Control and Prevention
- Status: Public domain
- Cadence: As published
- Shard layout: `data/field-triage/guidelines.json` plus
  `data/field-triage/manifest.json`. The 4-step decision tree is
  encoded as plain JSON; original prose summaries by the project
  author.

### START / JumpSTART MCI Triage Algorithms

- Source URL: https://www.start-triage.com/ ; CHOC Children's Hospital
  JumpSTART materials.
- Publishing agency: Newport Beach Fire Department / Hoag Hospital
  (START); CHOC Children's Hospital (JumpSTART).
- Status: Public-domain MCI triage algorithms.
- Shard layout: `data/mci-triage/algorithms.json` plus
  `data/mci-triage/manifest.json`.

### FDA Prehospital Drug Labeling subset

- Source URL: https://dailymed.nlm.nih.gov/dailymed/
- Publishing agency: FDA (DailyMed)
- Status: Public domain
- Cadence: As needed (manual review)
- Shard layout: `data/prehospital-meds/meds.json` plus
  `data/prehospital-meds/manifest.json`. Twenty-two standard
  prehospital medications with adult dose, pediatric dose, route,
  and notes.

### EMS PCR run-type checklists

- Source: project-author original templated checklists.
- Publishing agency: sophiewell.com (Clay Good).
- Status: MIT-licensed original content.
- Shard layout: `data/workflow/ems-runtypes.json` (no manifest;
  loaded directly by the EMS Documentation Helper view per
  spec-v3 §5.1).

## Public-health decision trees

These datasets back the surviving Group J public-health calculators
(tetanus prophylaxis, rabies PEP, bloodborne pathogen exposure, TB
test interpretation, STI screening intervals).

| Dataset | Source | Agency | Status |
|---|---|---|---|
| `data/tetanus/` | ACIP & CDC tetanus guidance | CDC | Public domain |
| `data/rabies-pep/` | ACIP rabies PEP guidance | CDC | Public domain |
| `data/bbp-exposure/` | CDC bloodborne-pathogen exposure guidance | CDC | Public domain |
| `data/tb-tst-igra/` | CDC TB testing interpretation | CDC | Public domain |
| `data/sti-screening/` | CDC STI screening intervals | CDC | Public domain |

Each folder ships a single JSON shard plus its `manifest.json`.

## Medication & infusion datasets

The Group F medication calculators that consume a bundled table do
so through small per-tile shards. None of these are static lookups;
each one is read by a calculator that computes a dose, rate, or
ratio from user input.

| Dataset | Drives | Source / status |
|---|---|---|
| `data/benzo-equiv/benzo.json` | Benzodiazepine Equivalence (Ashton) | Ashton manual; numeric facts with attribution |
| `data/steroid-equiv/steroid.json` | Steroid Equivalence Converter | Standard pharmacology references (MIT-licensed original numeric tables) |
| `data/mme-factors/mme.json` | Opioid MME (CDC 2022) | CDC public-domain conversion factors |
| `data/tpn-rules/tpn.json` | TPN Macronutrient Calculator | FDA labels (DailyMed): energy per gram from the Clinimix label, energy and fat per mL from each lipid emulsion's label; each row carries its set id and version, under the weekly label watch |
| `data/vasopressor-doses/vasopressors.json` | Vasopressor Dose-to-Rate + VIS | Standard ICU references; numeric facts with attribution |
| `lib/niosh-hazardous-drugs-2024.js` | NIOSH Hazardous Drug List Lookup | NIOSH List of Hazardous Drugs in Healthcare Settings, 2024 (Publication 2025-103), public domain; Tables 1 and 2 and the removed drugs, without the AHFS column; the publication page is under the weekly page watch |

### FDA labels a tool reads (the label watch)

A number read from one section of one FDA label is watched, not fetched.
`scripts/data/label-editions.json` lists every such label: its DailyMed set
id, the version and published date it was read at, the tools that read it,
and a SHA-256 of the normalized text of each section they use.
`scripts/data/watch-dailymed.mjs` runs in the weekly data refresh. A new
version whose watched sections read the same moves the row forward without a
person; a changed section, or a set id that left DailyMed, marks the row
superseded and holds the refresh pull request for a re-read. A label is the
application holder's or a manufacturer's, never a repackager's
(`scripts/data/label-repackagers.json`). The same state ships to the browser
as `lib/label-editions.js`, and a tool that reads a label figure through
`lib/label-row.js` withholds it once the row is superseded or has gone 12
months without a renewal. The rules are
[spec-v1628](spec-v1628.md) section 1; the maintainer steps are in
[operations.md](operations.md).

## Workflow templates

`data/workflow/` carries the templated-question banks for the
workflow generators (appointment prep, prior-auth, specialty-visit
questions, EMS run-type checklists). Files are project-author
original content, MIT-licensed.

## Pre-rendered per-tile copy

`data/tool-copy/` carries the hand-authored lede + intro markdown
<!-- catalog-truth:historical -->
for the 139 tiles that have bespoke pre-rendered copy on their
`/tools/<id>/` page (see `scripts/build-tool-pages.mjs`, which
reports this as "N with hand-authored copy"). Each file is
project-author original content. The "139" here is the count of
tiles whose id matches a `data/tool-copy/<id>.json` and therefore
renders that copy — not the catalog total, which is why the line
carries the escape that exempts it from the blunt catalog-count
rule. That escape used to be the whole story, and the sentence
read 122 against a live 124; `check-catalog-truth.mjs` now holds
it to the real number instead. It still grows independently as
more per-tile prose is written. Every file maps 1:1 to a
current tile: `check-catalog-truth.mjs` fails CI if copy lingers
for a tile removed in the v29 prune (`REMOVED_V29_IDS`), so the
directory cannot re-accumulate the 57 orphaned files that the v29
deletions had left behind.

## Fetched federal datasets

Since [spec-v1621](spec-v1621.md) these come from the publisher's own files,
fetched by `node scripts/data/run.mjs` (one builder per dataset under
`scripts/data/builders/`), checked against bounds and per-edition canaries,
and written with `coverage: 'full'`, `fetchedAt`, `sourceEdition` and
`sourceSha256`.

| Folder | Source | Edition today | Size |
|---|---|---|---|
| `data/mpfs/` | CMS PFS relative value file (PPRRVU nonQPP, GPCIs, both conversion factors); AMA descriptors dropped | RVU27A | 19,696 codes, 109 localities |
| `data/drg/` | IPPS Table 5 (correction notice when published), with next year's table as `upcoming.json` until it takes effect | FY2027 | 768 MS-DRGs |
| `data/mue/` | NCCI medically unlikely edits: practitioner, outpatient hospital and DME tables, one record per code; codes only | 2027 Q1 | 15,412 codes |
| `data/nadac/` | NADAC, the latest week from the data.medicaid.gov datastore API, sharded by labeler | 2026-12-09 weekly | 30,136 NDCs |
| `data/asp/` | Medicare Part B drug payment limits, the section 508 CSV of the newest quarterly ZIP; descriptors dropped, `period.json` holds the quarter's dates | 2026 Q4 | 918 codes |
| `data/asp-ndc/` | The ASP NDC-HCPCS crosswalk of the same quarter, one record per 11-digit NDC with each code it bills under (dosage, package size and billable units); descriptors dropped | 2026 Q4 | 7,221 NDCs |
| `data/orange-book/` | FDA Orange Book data files, `products.txt` of the monthly ZIP: one record per marketed (Rx or OTC) product with ingredient, dosage form and route, strength, trade name, applicant, application and product number, TE code, RLD and RS flags; discontinued products dropped; `names.json` maps trade names and ingredients to shards. No NDCs | 2026-12 (products.txt of 2026-12-11) | 25,761 products |
| `data/purple-book/` | FDA Purple Book monthly data download, the full listing of licensed biological products: names, license type, strength, form, route, presentation and reference product; discontinued products dropped | 2026-10 | 1,749 products |
| `data/pas-profiles/` | HL7 Da Vinci Prior Authorization Support implementation guide, pinned at 2.2.1 (CC0), from packages.fhir.org: StructureDefinition snapshots reduced to cardinality, types, fixed and pattern values, slicing and required bindings; `valuesets.json` holds the guide's listable value sets | hl7.fhir.us.davinci-pas 2.2.1 (2026-03-27) | 81 definitions |
| `data/uspstf/` | The USPSTF "A and B Recommendations" page: topic, population, description verbatim (the USPSTF terms require it), grade, release month and link, joined with age, sex, pregnancy and risk curated in `scripts/data/uspstf-populations.json`; a new or reworded row stops the refresh for review | A and B list read 2026-12-12 (latest release 2025-06) | 54 recommendations |
| `data/poverty-guidelines/` | HHS poverty guidelines from the ASPE poverty-guidelines API, 2025 to the newest published year: one person's guideline and the step for each additional person, per region (48 states and DC, Alaska, Hawaii), read at household sizes 1, 2, 8 and 9 with each answer's echoed year, state and size checked (an invalid request silently answers 2026, contiguous US, size 1). `guidelines.js` carries the same table as a module the income calculators import | 2026 | 6 year-region rows |
| `data/mfp-negotiated-prices/` | CMS "Selected Drug List and Negotiated Prices" data file: every row kept (the file is a dated history of added, inflation-updated and deselected NDCs), one per NDC-11 and price period, with the 30-day price, the NDC-9 per-unit price, HCPCS code and type of update. `drugs.js` carries the per-drug price periods `partd-mfp-price-check` imports | file of 2026-11-25 | 736 NDC rows, 39 drugs |
| `data/aca-ful/` | CMS "ACA Federal Upper Limits" from the data.medicaid.gov datastore API (dataset ce4cf49b-a21b-5a53-bbc3-509414940847): the newest month only, one record per 11-digit NDC with its product group, package size and A-rating, sharded by labeler; `groups.json` holds each product group's ingredient, strength, form, route, unit, weighted average of AMPs, limit per unit and the over-175% flag | 2026-11 monthly | 19,630 NDCs, 1,538 product groups |
| `data/fda-ddi-examples/` | FDA's examples of drugs that interact with CYP enzymes and transporter systems (public domain): Table 1, chosen by its first header cell and its eleven column names, each drug's inhibitor, inducer and substrate cells with footnote markers kept apart, the 21 footnotes and FDA's not-comprehensive sentence. One drug on two rows (aprepitant) is merged; combination rows keep their components. The check date is the fetch plus 14 days, renewed by every successful fetch ([spec-v1701](spec-v1701.md)) | content current as of 2026-05-29 | 244 drugs |
| `data/cpic/` | The CPIC database through its API (CC0 1.0; the one fetched source that is not federal, admitted in [spec-v1628](spec-v1628.md) §3): allele function, diplotype-to-phenotype rules, recommendations with their texts stored once in `strings.json` and each row's own SHA-256 of its text (so the dose side table of [spec-v1640](spec-v1640.md) can tell whether a sentence has been reworded), guidelines and gene-drug pairs; PharmGKB's two columns are not kept. The check date is the fetch plus 14 days, renewed by every successful fetch | change log of 2026-12-09 | 4,368 rows |
| `data/mcd-articles/` | Medicare Coverage Database current billing and coding articles that list codes: code groups, covered and non-covered ICD-10-CM groups, group paragraphs as plain text, and the states their contractors serve; one shard per article plus `index.json`; descriptions dropped | 2026-12-07 weekly | 1,089 articles |

## Open data

[spec-v1605](spec-v1605.md): the datasets curated for the public-utility tools are listed as
downloads at [/open-data/](https://sophiewell.com/open-data/), built by `scripts/build-open-data.mjs`.
A fetched dataset is offered as the files the tools read, so the download is the bundled dataset
byte for byte; a builder with `changelogKey` (today `uspstf`) also keeps `changelog.json` beside its
manifest, one entry per refresh that moved a record (added, removed, changed keys), newest first.
The preventive code map (`lib/preventive-codes.js`, a dated route-B constant read from the CMS chart
MLN006559) is written to `/open-data/preventive-codes.json`, one row per code with its source URL and
read date.

`data/pa-metrics/` is the curated prior authorization metrics table: one row per report a payer posted
under CMS-0057-F, with its figures as posted, the report's URL and the date it was read, hand-curated in
`scripts/data/pa-metrics.json` and built by `scripts/build-data.mjs` (`coverage: 'subset'`). The first
edition (read October 7, 2026) holds 618 calendar-2025 reports from 32 payers: 356 Medicare Advantage
reports (the six largest insurers, UnitedHealthcare, Aetna, Humana, Kaiser Permanente, Centene and Elevance, plus
Molina, Devoted, SCAN, Alignment, EmblemHealth, Highmark, Independence, Excellus, Univera, Blue Shield of California and regional plans),
157 Medicaid managed care, 19 CHIP and 79 Marketplace issuer reports. A rate posted as a whole percent is checked
to the nearest whole percent (`ratePrecision`). A rate a payer's own counts contradict is carried as posted and kept out of the summary. A program needs reports from three payers before it gets a
market summary. `scripts/build-pa-metrics-market.mjs` checks every
row (a source URL and read date; a stated rate reproduces from its counts; no rate over zero requests) and
writes `lib/pa-metrics-market.js`, the per-metric median and middle half that `pa-metrics-compare` reads.

## Health record concepts

`data/concepts/concepts.json` ([spec-v1624](spec-v1624.md)) maps the coded
values a downloaded health record carries -- LOINC codes, and HealthKit type
identifiers for Apple Health -- to the concepts calculator fields are tagged
with (`concept` on an MCP adapter field, `c` in `data/fields/`), with the unit
each concept is kept in, the units it converts from, and a recency window. It
ships code numbers and our own short names, never LOINC long names, with the
LOINC notice in its manifest. A curated subset; the records panel
(`views/record-panel.js`) is its only reader.

## The ICD-10-CM sample (not consumed at runtime)

`data/icd10cm/` is a hand-written sample (18 codes); `data/drg/` was one
(8 DRGs) until it was fetched. Until [spec-v1622](spec-v1622.md) the live `icd10-validate` and
`drg-payment` tiles (and `rvu-payment`, from the old `mpfs/` sample)
filled inputs or printed notes from them, as if they were the code set and
IPPS Table 5. A sample cannot answer about a reader's code, so those reads
were removed; the tiles take the values from the reader, and `rvu-payment`
defaults to the dated CY2026 conversion factor in `lib/billing-v78.js`.

## Synonyms

`data/synonyms.json` carries the hand-curated phrase → tile map
that drives the hero search (spec-v7 §3.2). It is consumed by
`lib/synonyms.js` at boot. Project-author original, MIT-licensed.

## Retired tiles, and what happened to their data

The spec-v29 wave 29-2 nurse-first prune and the spec-v10 clinical pivot retired
a large set of tiles. **Retiring a tile did not delete its dataset.** Of the
forty data folders those waves named, twelve are gone, three were never retired
at all, and twenty-five are still on disk — still produced by
`scripts/build-data.mjs`, still hashed into a manifest, still verified by
`npm run data:verify`, still copied into `dist/`, and still re-stamped by the
weekly refresh. This section used to list all forty together as "retired", which
is why nobody noticed. Three more folders in the same state —
`hcpcs-modifiers/`, `pos-codes/` and `revenue-codes/`, the pieces the old
`crosswalks/` dataset was split into — were named in no list at all, and the
coverage check below is what found them.

`test/unit/retired-datasets.test.js` holds the lists to the tree: a folder
listed as deleted must not exist, a folder listed as still-built must exist
**and must be unreachable**, a folder a tile can actually load must not be on
that list, and every folder under `data/` must be accounted for by one list, by
a tile that reads it, or by the build-time set.

**Deleted — the folder is gone (10):**
`coverage/` (LCD / NCD), `enforcement/` (OIG exclusions, Medicare opt-out),
`hospital-prices/`, `ihs-eligibility/`, `medicaid-state/`,
`ncci/`, `npi/`, `state-rights/`, `tricare-plans/`, `va-eligibility/`.
(The MUE and NADAC folders came back in [spec-v1621](spec-v1621.md), fetched from CMS.)

**Tile retired, data still built and shipped (30):**
`aha-reference/`, `apc/`, `cms-1500-fields/`, `cpr-aha-numeric/`,
`cpt-summaries/`, `crosswalks/`, `dot-erg/`, `drg/`, `environmental/`,
`eob-glossary/`, `hcpcs/`, `hcpcs-modifiers/`, `icd10-pcs/`, `icd10cm/`,
`iv-to-po/`, `lab-ranges-adult/`, `lab-ranges-peds/`, `ndc/`,
`niosh-pg/`, `no-surprises/`, `nubc-special-codes/`, `pos-codes/`,
`revenue-codes/`, `rxnorm/`, `tccc/`, `therapeutic-drug-levels/`, `tob-codes/`,
`tox-levels/`, `toxidromes/`, `ub04-fields/`. Together they are 60.6 KB.

**All thirty are unreachable, and that is now checked rather than
asserted.** A dataset reaches the browser one of two ways: a `loadFile` /
`loadShard` / `loadAllShards` / `loadManifest` call in `app.js`, `lib/` or
`views/`, or a `META[id].source.dataset` declaration. None of these has either.
Every apparent mention of one of them in `app.js` is its *tile* id inside a
`REMOVED_V29_IDS` tombstone list, which is what made a grep-based answer
misleading the first time this was measured.

`mpfs/`, `icd10cm/` and `drg/` left this list in spec-v998, when the
reachability check found live tiles loading them, and came back in spec-v1622,
when those loads were removed (see above). `mpfs/` left it again on October 2, 2026:
`tic-rate-lookup` loads its GPCIs, conversion factor and the shards for the codes asked about.

**Keeping the thirty is a deliberate decision** (2026-09-02), not an
oversight: they are seeds a future tile can be built against, and several are
CMS code sets a billing tile would want. The cost is recorded so the decision
can be revisited with the numbers in hand: 60.6 KB in the bundle and thirty
manifests through `npm run data:verify` on every run. (The weekly refresh no
longer re-stamps them: since spec-v1622 an unchanged dataset writes nothing.)

Some individual files inside surviving folders were removed with their tiles:
`data/clinical/lab-ranges.json`, `data/clinical/ismp-high-alert.json`,
`data/clinical/beers.json`, `data/clinical/pediatric-vitals.json`,
`data/clinical/asa-status.json` and `data/clinical/mallampati.json`.

Every retirement is recorded in `CHANGELOG.md` under the appropriate spec-v29
wave 29-2 entry.

## Manifests

Each bundled dataset folder contains a `manifest.json` with the
fields listed in the header above. The runtime verifier
(`scripts/verify-integrity.mjs`) walks `data/` and re-hashes every
shard against its manifest entry on every `npm run test`.
