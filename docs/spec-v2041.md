# spec-v2041 — wave 4 audit: orthopedics, infectious disease, oncology, radiology, rheumatology and dermatology

> Status: **SHIPPED**

## Audited in depth (31)

clabsi-lcbi, mcgeer-criteria, eortc-msg-ifd, ca-valley-fever-test-prompt, snakebite-syndrome,
ninja-nephrotoxin-exposure, gerontonet-adr-risk, dips-interaction, liverpool-adr-causality, badri-adr-risk,
sedative-load, genant-vertebral-fracture, osi-onychomycosis, peritoneal-cancer-index, completeness-cytoreduction,
mrecist, powers-ratio, lateral-center-edge-angle, blackburne-peel, cpak, lenke-scoliosis, bethesda, amsterdam-ii,
igg4-rd-2020, sartorius-hs, fabq, bctq, disability-rating-scale, geissler-carpal, mases-enthesitis, mmt8-myositis.

The bands of 70 more classification tiles (fracture, AVN, spine, shoulder, hand, neuroradiology) were read against
their sources, and every PubMed and DOI citation link in the slice was resolved (Europe PMC, Crossref).

## Defects fixed

| Tool | What was wrong | Source that settles it | Test |
|---|---|---|---|
| clabsi-lcbi | An infant's chills or hypotension was ignored, so two commensal cultures with infant hypotension read "Not an LCBI". An infant's apnea or bradycardia was labeled LCBI 2. | NHSN Patient Safety Component Manual ch. 4 (January 2026), Table 1, pp. 4-6 to 4-7: LCBI 2 "Patient of any age" (fever, chills, hypotension); LCBI 3 "Patient ≤ 1 year" (fever, hypothermia, apnea, bradycardia). | `clabsi-lcbi.test.js` (the old infant expectation was wrong by this source and was replaced) |
| genant-vertebral-fracture | Graded on the raw loss but printed rounded: 25.04% read "25% height loss, moderate"; 19.96% read "20%, no fracture (< 20%)". | Genant 1993 grades (20-25, 25-40, over 40), as restated in PMC reviews. Now printed with `dpSafe`. | `radmeasure-v253.test.js` |
| osi-onychomycosis | Area 0% plus a dermatophytoma scored "OSI 10/35, moderate", while its own note said area 0 gives 0. | Carney 2011 (Arch Dermatol): area 0 means no involvement (clinically cured). The pair is now refused ("Choose an area of involvement above 0% ..."). | `osi-onychomycosis.test.js` |
| bethesda, amsterdam-ii | Readers saw internal keys: "Criteria met: underFifty, oneFirstDegreeUnderFifty" and "Unmet: firstDegree". | Copy defect (house vocabulary). Both now print the criterion's words. | `bethesda.test.js`, `amsterdam-ii.test.js` |
| mcgeer-criteria | The skin sub-criterion read "tenderness" and omitted "or pain". A code comment gave the repeated-oral fever cutoff as 37.3 °C. | Stone 2012 (PMC3538836): Table 6 A.2 "Tenderness or pain at the affected site"; Table 2 "> 37.2°C (99°F)". | `mcgeer-criteria.test.js` |
| geissler-carpal | The grade I band read "Radiocarpal ligament attenuation". Geissler grades the interosseous (SL/LT) ligament as seen from the radiocarpal joint. | Geissler 1996 (JBJS Am 78:357), as the tile's own lib already states it. | `geissler-carpal.test.js` |
| lichtman-kienbock, tscherne-closed | The PubMed links opened unrelated papers. 908721 is a 1977 tendon-adhesion paper, and 7090126 is a 1982 hearing paper. | Europe PMC: Lichtman 1977 JBJS Am 59:899 is PMID 908720. Tscherne and Oestern 1982 Unfallheilkunde 85:111 is PMID 7090085. | `spec-v2041-citation-links.test.js` |

## Unverified (unchanged)

- **zabramski:** type I is printed as "hyperintense on T1 and T2". Two secondary summaries give T2 as "hypo or hyperintense". The 1994 original was not reachable (paywalled), so it was not changed.
- **genant-vertebral-fracture:** exactly 20% is graded 1 here. Some reviews put 20% in grade 0 ("20% or less"); the sources disagree.
- **lenke-scoliosis:** whether types 5 and 6 always carry lumbar modifier C was not checked against Lenke 2001.
- **Citation links:** six PubMed links could not be resolved because Europe PMC returned errors (ao-spine-subaxial, herbert-scaphoid, lenke-scoliosis, fabq, bctq, bess-balance-error).
