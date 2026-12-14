// spec-v199: four deterministic myeloid-neoplasm & transplant prognostic
// instruments (Deep Subspecialty Quantitation program, spec-v199 §1.1). Every
// id was verified absent by a direct scan of app.js first (spec-v85 §6.2). None
// duplicates a live tile; v199 runs no AI and makes no runtime network call.
// These stratify prognosis — they are not transplant, conditioning,
// chemotherapy, or disposition orders (spec-v11 §5.3).
//
// The proposed fifth instrument (ELTS) was DROPPED at implementation: the
// spec-v85 §6.2 collision re-check found ELTS is already computed by the live
// `sokal-cml` tile (lib/hemonc-v94.js sokalCml, same 0.0025/0.0615/0.1052/0.4104
// coefficients and the same ≤1.5680 / ≤2.2185 bands), so a standalone tile would
// duplicate it. v199 therefore ships +4, not +5.
//
//   mipss70     - MIPSS70 (primary myelofibrosis, transplantation-age)
//   gipss       - GIPSS (genetically inspired prognostic scoring system, PMF)
//   mysecPm     - MYSEC-PM (myelofibrosis secondary to PV / ET)
//   hctCi       - Hematopoietic Cell Transplantation Comorbidity Index (Sorror)
//
// COEFFICIENTS / POINT WEIGHTS / RISK BANDS RE-FETCHED, NEVER RECALLED
// (spec-v97), each cross-verified across >= 2 independent open sources at
// implementation:
//   - MIPSS70 (base) point weights (Guglielmelli P, et al, J Clin Oncol
//     2018;36(4):310-318; Blood 2025;145(3):257 MPN scoring review): hemoglobin
//     <10 g/dL +1, leukocytes >25 ×10⁹/L +2, platelets <100 ×10⁹/L +2,
//     circulating blasts ≥2% +1, marrow fibrosis grade ≥2 +1, constitutional
//     symptoms +1, absence of CALR type-1/like +1, HMR category (≥1 HMR
//     mutation) +1, ≥2 HMR mutations +2 (CUMULATIVE with the HMR-category point,
//     so ≥2 HMR contributes 3; total range 0–12). Groups: low 0–1,
//     intermediate 2–4, high ≥5.
//   - GIPSS point weights (Tefferi A, et al, Leukemia 2018;32(7):1631-1642):
//     VHR karyotype +2 OR unfavorable karyotype +1 (mutually exclusive);
//     absence of CALR type-1/like +1; ASXL1 +1; SRSF2 +1; U2AF1Q157 +1. Total
//     range 0–6 (the spec-v199 draft's "0–8" was a drafting slip corrected here
//     under spec-v97). Groups: low 0, intermediate-1 1, intermediate-2 2,
//     high ≥3.
//   - MYSEC-PM (Passamonti F, et al, Leukemia 2017;31(12):2726-2731; Palandri
//     ScienceDirect validation): 0.15·age (per year, continuous) + hemoglobin
//     <11 g/dL +2 + circulating blasts ≥3% +2 + CALR-unmutated +2 + platelets
//     <150 ×10⁹/L +1 + constitutional symptoms +1. Groups: low <11,
//     intermediate-1 ≥11 to <14, intermediate-2 ≥14 to <16, high ≥16.
//   - HCT-CI (Sorror ML, et al, Blood 2005;106(8):2912-2919; MDCalc HCT-CI):
//     +1 arrhythmia, cardiac, IBD, diabetes, cerebrovascular, psychiatric,
//     obesity (BMI >35), infection; +1 mild hepatic; +2 rheumatologic, peptic
//     ulcer, moderate renal, moderate pulmonary; +3 prior solid tumor, heart-
//     valve disease, severe pulmonary, moderate/severe hepatic. (The spec-v199
//     draft's +1 for rheumatologic and peptic ulcer was a drafting slip — the
//     published Sorror grid weights both +2; corrected here under spec-v97.)
//     Groups: low 0, intermediate 1–2, high ≥3.

import { num, r2, gradeFault } from './num.js';

function inRange(v, lo, hi) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < lo || n > hi) return null;
  return n;
}
function bool(v) { return v === true || v === 1 || v === '1' || v === 'true' || v === 'on' || v === 'yes'; }

// --- 2.2 MIPSS70 ------------------------------------------------------------
const MIPSS70_NOTE = 'MIPSS70 (Guglielmelli P, et al, J Clin Oncol 2018;36(4):310-318): the transplantation-age prognostic model for primary myelofibrosis that adds molecular data to the clinical picture. Weights — anemia, blasts, fibrosis, constitutional symptoms, absence of CALR type-1/like, and HMR category each +1; leukocytosis and thrombocytopenia +2 each; ≥2 HMR mutations a further +2 (total 0–12). Groups: low 0–1, intermediate 2–4, high ≥5. A prognostic estimate, not a transplant order.';

export function mipss70(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const items = [
    ['Hemoglobin < 10 g/dL', bool(o.hb), 1],
    ['Leukocytes > 25 ×10⁹/L', bool(o.wbc), 2],
    ['Platelets < 100 ×10⁹/L', bool(o.plt), 2],
    ['Circulating blasts ≥ 2%', bool(o.blasts), 1],
    ['Bone-marrow fibrosis grade ≥ 2', bool(o.fibrosis), 1],
    ['Constitutional symptoms', bool(o.constitutional), 1],
    ['Absence of CALR type-1/like', bool(o.noCalr), 1],
  ];
  const hmr = o.hmr === 'one' ? 'one' : o.hmr === 'twoPlus' ? 'twoPlus' : 'none';
  let score = 0;
  const present = [];
  for (const [label, on, w] of items) { if (on) { score += w; present.push(`${label} (+${w})`); } }
  if (hmr === 'one') { score += 1; present.push('One HMR mutation (+1)'); }
  else if (hmr === 'twoPlus') { score += 3; present.push('≥ 2 HMR mutations (HMR category +1, ≥2 HMR +2 = +3)'); }
  score = num('MIPSS70', score, { min: 0, max: 12 });
  let group; let abnormal = true;
  if (score <= 1) { group = 'low-risk (0–1)'; abnormal = false; }
  else if (score <= 4) group = 'intermediate-risk (2–4)';
  else group = 'high-risk (≥ 5)';
  return {
    valid: true,
    score,
    abnormal,
    bandLabel: `MIPSS70 ${score}`,
    band: `MIPSS70 ${score} — ${group}.`,
    detail: present.length ? `Contributors: ${present.join('; ')}.` : 'No listed risk factors selected — score 0.',
    note: MIPSS70_NOTE,
  };
}

// --- 2.3 GIPSS --------------------------------------------------------------
const GIPSS_NOTE = 'GIPSS (Tefferi A, et al, Leukemia 2018;32(7):1631-1642): the mutation-and-karyotype-only companion to MIPSS70 for primary myelofibrosis. VHR karyotype +2 or unfavorable karyotype +1; absence of CALR type-1/like +1; ASXL1 +1; SRSF2 +1; U2AF1Q157 +1 (total 0–6). Groups: low 0, intermediate-1 1, intermediate-2 2, high ≥3. A prognostic estimate, not an order.';

export function gipss(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const karyo = o.karyotype === 'vhr' ? 'vhr' : o.karyotype === 'unfavorable' ? 'unfavorable' : 'favorable';
  let score = 0;
  const present = [];
  if (karyo === 'vhr') { score += 2; present.push('Very-high-risk karyotype (+2)'); }
  else if (karyo === 'unfavorable') { score += 1; present.push('Unfavorable karyotype (+1)'); }
  const items = [
    ['Absence of CALR type-1/like', bool(o.noCalr)],
    ['ASXL1 mutation', bool(o.asxl1)],
    ['SRSF2 mutation', bool(o.srsf2)],
    ['U2AF1 Q157 mutation', bool(o.u2af1)],
  ];
  for (const [label, on] of items) { if (on) { score += 1; present.push(`${label} (+1)`); } }
  score = num('GIPSS', score, { min: 0, max: 6 });
  let group; let abnormal = true;
  if (score === 0) { group = 'low risk (0)'; abnormal = false; }
  else if (score === 1) group = 'intermediate-1 risk (1)';
  else if (score === 2) group = 'intermediate-2 risk (2)';
  else group = 'high risk (≥ 3)';
  return {
    valid: true,
    score,
    abnormal,
    bandLabel: `GIPSS ${score}`,
    band: `GIPSS ${score} — ${group}.`,
    detail: present.length ? `Contributors: ${present.join('; ')}.` : 'Favorable karyotype, no listed lesion — score 0.',
    note: GIPSS_NOTE,
  };
}

// --- 2.4 MYSEC-PM -----------------------------------------------------------
const MYSEC_NOTE = 'MYSEC-PM (Passamonti F, et al, Leukemia 2017;31(12):2726-2731): the dedicated model for post-PV / post-ET (secondary) myelofibrosis, where DIPSS underperforms. Score = 0.15·age + hemoglobin <11 g/dL (+2) + circulating blasts ≥3% (+2) + CALR-unmutated (+2) + platelets <150 ×10⁹/L (+1) + constitutional symptoms (+1). Groups: low <11, intermediate-1 ≥11 to <14, intermediate-2 ≥14 to <16, high ≥16. A prognostic estimate, not an order.';

export function mysecPm(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const age = inRange(o.age, 12, 110);
  // spec-v1406: name the range of an entered value, rather than ask for it again.
  const rangeMsg = gradeFault([['the age in years', o.age, 12, 110]]);
  if (rangeMsg) return { valid: false, message: rangeMsg };
  if (age === null) return { valid: false, message: 'Enter the age (years).' };
  const items = [
    ['Hemoglobin < 11 g/dL', bool(o.hb), 2],
    ['Circulating blasts ≥ 3%', bool(o.blasts), 2],
    ['CALR-unmutated', bool(o.noCalr), 2],
    ['Platelets < 150 ×10⁹/L', bool(o.plt), 1],
    ['Constitutional symptoms', bool(o.constitutional), 1],
  ];
  let score = 0.15 * age;
  const present = [`Age ${age} × 0.15 = ${r2(0.15 * age)}`];
  for (const [label, on, w] of items) { if (on) { score += w; present.push(`${label} (+${w})`); } }
  score = r2(num('MYSEC-PM', score, { min: 0, max: 100 }));
  let group; let abnormal = true;
  if (score < 11) { group = 'low risk (< 11)'; abnormal = false; }
  else if (score < 14) group = 'intermediate-1 risk (≥ 11 to < 14)';
  else if (score < 16) group = 'intermediate-2 risk (≥ 14 to < 16)';
  else group = 'high risk (≥ 16)';
  return {
    valid: true,
    score,
    abnormal,
    bandLabel: `MYSEC-PM ${score}`,
    band: `MYSEC-PM ${score} — ${group}.`,
    detail: `${present.join('; ')} = ${score}.`,
    note: MYSEC_NOTE,
  };
}

// --- 2.5 HCT-CI -------------------------------------------------------------
const HCTCI_NOTE = 'HCT-CI (Sorror ML, et al, Blood 2005;106(8):2912-2919): the pre-transplant non-relapse-mortality risk estimate the transplant team weighs against disease risk before allogeneic HCT. +1 arrhythmia, cardiac, IBD, diabetes, cerebrovascular, psychiatric, obesity (BMI >35), infection, mild hepatic; +2 rheumatologic, peptic ulcer, moderate renal, moderate pulmonary; +3 prior solid tumor, heart-valve disease, severe pulmonary, moderate/severe hepatic. Groups: low 0, intermediate 1–2, high ≥3. A prognostic estimate, not a go/no-go transplant order.';

const HCTCI_ITEMS = [
  ['arrhythmia', 'Arrhythmia', 1],
  ['cardiac', 'Cardiac (CAD / CHF / MI / EF ≤ 50%)', 1],
  ['ibd', 'Inflammatory bowel disease', 1],
  ['diabetes', 'Diabetes (on treatment)', 1],
  ['cerebrovascular', 'Cerebrovascular disease', 1],
  ['psychiatric', 'Psychiatric disturbance', 1],
  ['obesity', 'Obesity (BMI > 35)', 1],
  ['infection', 'Infection (antibiotics past day 0)', 1],
  ['rheumatologic', 'Rheumatologic disease', 2],
  ['pepticUlcer', 'Peptic ulcer (needing treatment)', 2],
  ['renalModerate', 'Moderate renal (Cr > 2 mg/dL / dialysis / transplant)', 2],
  ['solidTumor', 'Prior solid tumor', 3],
  ['heartValve', 'Heart-valve disease', 3],
];

export function hctCi(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  let score = 0;
  const present = [];
  for (const [key, label, w] of HCTCI_ITEMS) {
    if (bool(o[key])) { score += w; present.push(`${label} (+${w})`); }
  }
  // Hepatic and pulmonary are graded (mutually-exclusive severities) to avoid
  // double-counting the mild/moderate and severe rows.
  const hepatic = o.hepatic === 'mild' ? 'mild' : o.hepatic === 'severe' ? 'severe' : 'none';
  if (hepatic === 'mild') { score += 1; present.push('Mild hepatic (+1)'); }
  else if (hepatic === 'severe') { score += 3; present.push('Moderate/severe hepatic (+3)'); }
  const pulmonary = o.pulmonary === 'moderate' ? 'moderate' : o.pulmonary === 'severe' ? 'severe' : 'none';
  if (pulmonary === 'moderate') { score += 2; present.push('Moderate pulmonary (+2)'); }
  else if (pulmonary === 'severe') { score += 3; present.push('Severe pulmonary (+3)'); }
  score = num('HCT-CI', score, { min: 0, max: 29 });
  let group; let abnormal = true;
  if (score === 0) { group = 'low risk (0)'; abnormal = false; }
  else if (score <= 2) group = 'intermediate risk (1–2)';
  else group = 'high risk (≥ 3)';
  return {
    valid: true,
    score,
    abnormal,
    bandLabel: `HCT-CI ${score}`,
    band: `HCT-CI ${score} — ${group}.`,
    detail: present.length ? `Contributors: ${present.join('; ')}.` : 'No listed comorbidity selected — score 0.',
    note: HCTCI_NOTE,
  };
}

// --- spec-v1994: IPSS-M --------------------------------------------------------
//
// The Molecular International Prognostic Scoring System for MDS (Bernard E, et
// al, NEJM Evid 2022;1(7):EVIDoa2200008). Recorded as blocked because no open
// paper reprints the per-gene weights. The authors publish them in their own
// MIT-licensed reference implementation, the R package `ipssm`
// (github.com/papaemmelab/ipssm, R/IPSSMmain.R, R/IPSSMprocess.R, R/Nres.R),
// whose test suite pins three patients' best / mean / worst scores. This is a
// line-for-line translation, and test/unit/ipss-m-mds.test.js holds it to those.
//
// The model: each variable's deviation from the cohort mean, times its weight,
// summed and divided by ln 2 (a log2 hazard ratio against the average patient).
// A finding not tested is filled three ways, as the package does: with the
// cohort mean (the headline), with its best value and with its worst, so the
// reader sees how far the missing data could move the answer.
//
// R's NA logic is three-valued, and `which()` drops an NA condition. `T`, `F`
// and `U` below are 1, 0 and null, and `or3` / `and3` follow R's `|` / `&`.

const IPSSM_BETA = {
  HB1: -0.171, TRANSF_PLT100: -0.222, BLAST5: 0.352, CYTOVEC: 0.287,
  TP53multi: 1.18, FLT3: 0.798, MLL_PTD: 0.798, SF3B1_5q: 0.504, NPM1: 0.43,
  RUNX1: 0.423, NRAS: 0.417, ETV6: 0.391, IDH2: 0.379, CBL: 0.295, EZH2: 0.27,
  U2AF1: 0.247, SRSF2: 0.239, DNMT3A: 0.221, ASXL1: 0.213, KRAS: 0.202,
  SF3B1_alpha: -0.0794, nRes2: 0.231,
};
const IPSSM_MEAN = {
  HB1: 9.87, TRANSF_PLT100: 1.41, BLAST5: 0.922, CYTOVEC: 1.39,
  TP53multi: 0.071, FLT3: 0.0108, MLL_PTD: 0.0247, SF3B1_5q: 0.0166, NPM1: 0.0112,
  RUNX1: 0.126, NRAS: 0.0362, ETV6: 0.0216, IDH2: 0.0429, CBL: 0.0473, EZH2: 0.0588,
  U2AF1: 0.0866, SRSF2: 0.158, DNMT3A: 0.161, ASXL1: 0.252, KRAS: 0.0271,
  SF3B1_alpha: 0.186, nRes2: 0.388,
};
const IPSSM_NREF = 0.388;
// The 12 residual genes entered as counts; BCOR, BCORL1 and STAG2 are residual
// genes too, but SF3B1_alpha reads them one by one, so they have their own fields.
export const IPSSM_RESIDUAL_COUNTED = ['CEBPA', 'ETNK1', 'GATA2', 'GNB1', 'IDH1', 'NF1', 'PHF6', 'PPM1D', 'PRPF8', 'PTPN11', 'SETBP1', 'WT1'];
// The genes asked one by one, in the order the authors' calculator lists them.
export const IPSSM_GENES = [
  ['mllPtd', 'MLL_PTD', 'MLL (KMT2A) partial tandem duplication'], ['flt3', 'FLT3', 'FLT3 mutation (ITD or TKD)'],
  ['asxl1', 'ASXL1', 'ASXL1 mutation'], ['cbl', 'CBL', 'CBL mutation'], ['dnmt3a', 'DNMT3A', 'DNMT3A mutation'], ['etv6', 'ETV6', 'ETV6 mutation'],
  ['ezh2', 'EZH2', 'EZH2 mutation'], ['idh2', 'IDH2', 'IDH2 mutation'], ['kras', 'KRAS', 'KRAS mutation'], ['npm1', 'NPM1', 'NPM1 mutation'],
  ['nras', 'NRAS', 'NRAS mutation'], ['runx1', 'RUNX1', 'RUNX1 mutation'], ['sf3b1', 'SF3B1', 'SF3B1 mutation'], ['srsf2', 'SRSF2', 'SRSF2 mutation'],
  ['u2af1', 'U2AF1', 'U2AF1 mutation'], ['bcor', 'BCOR', 'BCOR mutation'], ['bcorl1', 'BCORL1', 'BCORL1 mutation'], ['stag2', 'STAG2', 'STAG2 mutation'],
];
export const IPSSM_FLAG_VALUES = ['no', 'yes', 'unknown'];
export const IPSSM_CYTO = ['very-good', 'good', 'intermediate', 'poor', 'very-poor'];
export const IPSSM_TP53 = ['0', '1', '2+', 'unknown'];
export const IPSSM_RANGES = { hb: [4, 20], plt: [0, 2000], blasts: [0, 20], vaf: [0, 100] };
const IPSSM_CATS = ['Very Low', 'Low', 'Moderate Low', 'Moderate High', 'High', 'Very High'];
const IPSSM_CUTS = [-1.5, -0.5, 0, 0.5, 1.5];

const or3 = (...xs) => (xs.some((x) => x === 1) ? 1 : xs.some((x) => x === null) ? null : 0);
const and3 = (...xs) => (xs.some((x) => x === 0) ? 0 : xs.some((x) => x === null) ? null : 1);
const eq = (x, v) => (x === null ? null : x === v ? 1 : 0);
const tri = (v, yes, no) => (v === yes ? 1 : v === no ? 0 : null);
const blankOf = (v) => v === null || v === undefined || String(v).trim() === '';

function ipssmCategory(score) {
  let i = 0;
  while (i < IPSSM_CUTS.length && score > IPSSM_CUTS[i]) i += 1;
  return IPSSM_CATS[i];
}

const IPSSM_NOTE = 'IPSS-M (Bernard E, et al, NEJM Evid 2022;1(7):EVIDoa2200008), computed with the weights and missing-data rules of the authors\' own reference code (the MIT-licensed R package ipssm). The score is a log2 hazard ratio against the average MDS patient in the model\'s cohort, for leukemia-free survival. A finding not tested is filled with the cohort mean for the headline score, and with its best and worst values for the range beside it. Categories: Very Low ≤ −1.5, Low ≤ −0.5, Moderate Low ≤ 0, Moderate High ≤ 0.5, High ≤ 1.5, Very High above. A prognosis, not a treatment or transplant order.';

export function ipssmMds(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const R = IPSSM_RANGES;
  if (blankOf(o.hb) || blankOf(o.plt) || blankOf(o.blasts) || !IPSSM_CYTO.includes(o.cyto)) {
    return { valid: false, band: 'Enter hemoglobin, platelets and bone-marrow blasts, and choose the IPSS-R cytogenetic risk group.', note: IPSSM_NOTE };
  }
  const fault = gradeFault([
    ['hemoglobin in g/dL', o.hb, R.hb[0], R.hb[1]],
    ['platelet count in ×10⁹/L', o.plt, R.plt[0], R.plt[1]],
    ['bone-marrow blast percentage', o.blasts, R.blasts[0], R.blasts[1]],
    ['TP53 variant allele frequency in %', o.tp53Vaf, R.vaf[0], R.vaf[1]],
    ['number of the 12 other residual genes mutated', o.residualMutated, 0, 12, true],
    ['number of the 12 other residual genes not tested', o.residualNotTested, 0, 12, true],
  ]);
  if (fault) return { valid: false, band: fault, note: IPSSM_NOTE };
  if (blankOf(o.residualMutated) || blankOf(o.residualNotTested)) {
    return { valid: false, band: `Enter how many of the 12 other residual genes (${IPSSM_RESIDUAL_COUNTED.join(', ')}) were mutated, and how many were not tested: 0 and 12 if none were sequenced.`, note: IPSSM_NOTE };
  }
  const hb = Number(o.hb); const plt = Number(o.plt); const blasts = Number(o.blasts);
  if (![hb, plt, blasts].every(Number.isFinite)) {
    return { valid: false, band: 'Enter hemoglobin, platelets and bone-marrow blasts as numbers.', note: IPSSM_NOTE };
  }
  const resMut = Number(o.residualMutated);
  const resNt = Number(o.residualNotTested);
  if (!Number.isFinite(resMut) || !Number.isFinite(resNt) || resMut + resNt > 12) {
    return { valid: false, band: 'The 12 other residual genes counted as mutated and as not tested add to more than 12. Check the counts entered.', note: IPSSM_NOTE };
  }

  const g = {};
  for (const [arg, key] of IPSSM_GENES) g[key] = tri(o[arg], 'yes', 'no');
  const del5q = tri(o.del5q, 'yes', 'no');
  const del7q = tri(o.del7q, 'yes', 'no');
  const complex = tri(o.complex, 'yes', 'no');
  const del17p = tri(o.del17p, 'yes', 'no');

  // SF3B1_5q: three assignments in order, as R/IPSSMprocess.R makes them.
  let sf3b1_5q = null;
  if (eq(g.SF3B1, 0) === 1) sf3b1_5q = 0;
  if (or3(eq(del5q, 0), eq(del7q, 1), eq(complex, 1)) === 1) sf3b1_5q = 0;
  if (and3(eq(g.SF3B1, 1), eq(del5q, 1), eq(del7q, 0), eq(complex, 0)) === 1) sf3b1_5q = 1;
  let sf3b1Alpha = null;
  if (eq(g.SF3B1, 0) === 1) sf3b1Alpha = 0;
  if (or3(eq(sf3b1_5q, 1), eq(g.SRSF2, 1), eq(g.STAG2, 1), eq(g.BCOR, 1), eq(g.BCORL1, 1), eq(g.RUNX1, 1), eq(g.NRAS, 1)) === 1) sf3b1Alpha = 0;
  if (and3(eq(g.SF3B1, 1), eq(sf3b1_5q, 0), eq(g.SRSF2, 0), eq(g.STAG2, 0), eq(g.BCOR, 0), eq(g.BCORL1, 0), eq(g.RUNX1, 0), eq(g.NRAS, 0)) === 1) sf3b1Alpha = 1;

  // TP53multi: LOH is inferred from a VAF above 55% or a 17p deletion.
  const tp53 = IPSSM_TP53.includes(o.tp53) && o.tp53 !== 'unknown' ? o.tp53 : null;
  const vaf = blankOf(o.tp53Vaf) ? null : Number(o.tp53Vaf) / 100;
  let loh = tri(o.tp53Loh, 'yes', 'no');
  if (or3(vaf === null ? null : vaf > 0.55 ? 1 : 0, eq(del17p, 1)) === 1) loh = 1;
  let tp53multi = null;
  if (tp53 === '0' || (tp53 === '1' && loh === 0)) tp53multi = 0;
  if (tp53 === '2+' || ((tp53 === '1' || tp53 === '2+') && loh === 1)) tp53multi = 1;

  const x = {
    HB1: hb,
    TRANSF_PLT100: Math.min(plt, 250) / 100,
    BLAST5: blasts / 5,
    CYTOVEC: IPSSM_CYTO.indexOf(o.cyto),
    TP53multi: tp53multi, SF3B1_5q: sf3b1_5q, SF3B1_alpha: sf3b1Alpha,
  };
  for (const k of ['FLT3', 'MLL_PTD', 'NPM1', 'RUNX1', 'NRAS', 'ETV6', 'IDH2', 'CBL', 'EZH2', 'U2AF1', 'SRSF2', 'DNMT3A', 'ASXL1', 'KRAS']) x[k] = g[k];

  // R/Nres.R: min(Nres, 2) over the 15 residual genes, with the missing ones.
  const named = [g.BCOR, g.BCORL1, g.STAG2];
  const Ns = named.filter((v) => v === 1).length + resMut;
  const M = named.filter((v) => v === null).length + resNt;
  const S = 15 - M;
  const nres = {
    mean: Math.min(Ns, 2) + Math.max(((2 - Ns) / 2) * (M / (S + M)) * IPSSM_NREF, 0),
    best: Math.min(Ns, 2),
    worst: Math.min(Ns + M, 2),
  };
  const BEST = { TP53multi: 0, SF3B1_5q: 0, SF3B1_alpha: 1 };
  const WORST = { TP53multi: 1, SF3B1_5q: 1, SF3B1_alpha: 0 };
  // Name each finding whose absence left a model variable unknown, so the
  // reader sees WHICH tests the range is waiting on, not only how many.
  const GENE_LABEL = Object.fromEntries(IPSSM_GENES.map(([, key, label]) => [key, label.replace(/ mutation.*$/, '')]));
  const missing = [];
  const add = (label) => { if (!missing.includes(label)) missing.push(label); };
  for (const k of Object.keys(x)) if (x[k] === null && GENE_LABEL[k]) add(GENE_LABEL[k]);
  if (x.TP53multi === null) {
    if (tp53 === null) add('TP53 mutations');
    else add('TP53 loss of heterozygosity');
  }
  if (x.SF3B1_5q === null) {
    if (g.SF3B1 === null) add('SF3B1');
    if (del5q === null) add('deletion 5q');
    if (del7q === null) add('deletion 7q');
    if (complex === null) add('complex karyotype');
  }
  if (x.SF3B1_alpha === null) {
    for (const k of ['SF3B1', 'SRSF2', 'STAG2', 'BCOR', 'BCORL1', 'RUNX1', 'NRAS']) if (g[k] === null) add(GENE_LABEL[k]);
  }
  if (Ns < 2) {
    for (const k of ['BCOR', 'BCORL1', 'STAG2']) if (g[k] === null) add(GENE_LABEL[k]);
    if (resNt > 0) add(`${resNt} of the 12 other residual genes`);
  }
  const scoreOf = (scenario) => {
    let s = 0;
    for (const k of Object.keys(IPSSM_BETA)) {
      let v = k === 'nRes2' ? nres[scenario] : x[k];
      if (v === null) v = scenario === 'mean' ? IPSSM_MEAN[k] : (scenario === 'best' ? (k in BEST ? BEST[k] : 0) : (k in WORST ? WORST[k] : 1));
      s += ((v - IPSSM_MEAN[k]) * IPSSM_BETA[k]) / Math.LN2;
    }
    return Math.round(s * 100) / 100 + 0;
  };
  const mean = scoreOf('mean'); const best = scoreOf('best'); const worst = scoreOf('worst');
  const cat = ipssmCategory(mean);
  const fmt2 = (v) => v.toFixed(2).replace('-', '−');
  const ranged = best !== worst;
  return {
    valid: true,
    score: mean, best, worst,
    category: cat, bestCategory: ipssmCategory(best), worstCategory: ipssmCategory(worst),
    abnormal: mean > 0,
    bandLabel: 'IPSS-M risk score',
    band: `IPSS-M risk score ${fmt2(mean)}: ${cat}.`,
    missing,
    range: missing.length
      ? `Not tested or not known: ${missing.join(', ')}. The score fills each with the cohort mean`
        + (ranged ? `; at their best and worst it could run from ${fmt2(best)} (${ipssmCategory(best)}) to ${fmt2(worst)} (${ipssmCategory(worst)}).` : ', and here they cannot move it.')
      : null,
    note: IPSSM_NOTE,
  };
}
