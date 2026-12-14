// spec-v330: Nottingham Prognostic Index (NPI) for early invasive breast cancer. Combines
// tumor size, lymph-node stage, and histologic grade into a single prognostic score. The
// catalog carries many prognostic indices (CLL-IPI, FLIPI-2, MIPI, PPI, ...) and the
// gleason-grade-group tile but had no Nottingham Prognostic Index ("nottingham" was absent;
// the "NPI" tile is the billing National-Provider-Identifier validator). "nottingham
// prognostic index" / "breast cancer prognosis" routed to nothing.
//
// HIGH-STAKES: this reports the CITED PROGNOSTIC SCORE and group from the inputs, NOT a
// diagnosis or a treatment order (spec-v11 §5.3). The adjuvant-therapy decision stays with
// the multidisciplinary team.
//
// CRITERIA RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified across agreeing sources:
//   - Haybittle JL, Blamey RW, Elston CW, et al. A prognostic index in primary breast
//     cancer. Br J Cancer. 1982;45(3):361-366 (the original index).
//   - Galea MH, Blamey RW, Elston CE, Ellis IO. The Nottingham Prognostic Index in primary
//     breast cancer. Breast Cancer Res Treat. 1992;22(3):207-219 (the prognostic groups).
//
// NPI = (0.2 x tumor size in cm) + lymph-node stage + histologic grade.
//   Node stage : 1 = 0 nodes; 2 = 1-3 positive nodes; 3 = >= 4 positive nodes.
//   Grade      : 1 = grade I; 2 = grade II; 3 = grade III (Nottingham / Elston-Ellis).
// Prognostic groups: excellent <= 2.4 (~93% 5-yr survival), good > 2.4 to <= 3.4 (~85%),
//   moderate > 3.4 to <= 5.4 (~70%), poor > 5.4 (~50%).

function toNum(v) {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

const NOTE = 'Nottingham Prognostic Index (NPI; Haybittle 1982 / Galea 1992) for early invasive breast cancer. NPI = (0.2 x tumor size in cm) + lymph-node stage + histologic grade. Node stage: 1 = 0 nodes, 2 = 1-3 positive, 3 = >= 4 positive. Grade: 1/2/3 (Nottingham / Elston-Ellis). Prognostic groups: excellent <= 2.4 (~93% 5-year survival), good > 2.4 to <= 3.4 (~85%), moderate > 3.4 to <= 5.4 (~70%), poor > 5.4 (~50%). This reports the cited prognostic score and group computed from the pathology entered, not a diagnosis or a treatment order; the adjuvant-therapy decision stays with the multidisciplinary team.';

// input:
//   size: number, tumor size in cm
//   nodeStage: 1 | 2 | 3
//   grade: 1 | 2 | 3
import { dpSafe } from './cut-display.js';
import { gradeFault } from './num.js';

export function nottinghamNpi(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const size = toNum(o.size);
  const node = toNum(o.nodeStage);
  const grade = toNum(o.grade);

  // spec-v1806: a NEGATIVE or out-of-range value read as blank -- the local `pos`/`nonneg` returns the

  // same null -- so the reader who typed one was told to enter it. The range comes first now.

  {

    const f1806 = gradeFault([['tumor size', o.size, 0, Infinity]]);

    if (f1806) return { valid: false, message: f1806 };

  }

  if (size === null || Number.isNaN(size) || size < 0) {
    return { valid: false, message: 'Enter the tumor size in cm (e.g. 2.5).' };
  }
  if (![1, 2, 3].includes(node)) {
    return { valid: false, message: 'Select the lymph-node stage (1 = 0 nodes, 2 = 1-3, 3 = >= 4).' };
  }
  if (![1, 2, 3].includes(grade)) {
    return { valid: false, message: 'Select the histologic grade (1, 2, or 3).' };
  }

  const raw = 0.2 * size + node + grade;
  // Grouped on the score itself (12 significant digits absorb float noise: size 7 gives 3.4000000000000004) and
  // printed at the digits that keep it on its side of 2.4, 3.4 and 5.4 (2.404 is not "2.4, excellent").
  const exact = Number(raw.toPrecision(12));
  const npi = dpSafe(exact, [2.4, 3.4, 5.4], 2);

  let group, survival;
  if (exact <= 2.4) { group = 'excellent'; survival = '~93% 5-year survival'; }
  else if (exact <= 3.4) { group = 'good'; survival = '~85% 5-year survival'; }
  else if (exact <= 5.4) { group = 'moderate'; survival = '~70% 5-year survival'; }
  else { group = 'poor'; survival = '~50% 5-year survival'; }

  const bandRange = group === 'excellent' ? '<= 2.4'
    : group === 'good' ? '> 2.4 to <= 3.4'
    : group === 'moderate' ? '> 3.4 to <= 5.4'
    : '> 5.4';

  return {
    valid: true,
    npi,
    group,
    size,
    nodeStage: node,
    grade,
    abnormal: exact > 3.4,
    bandLabel: `NPI ${npi} (${group})`,
    band: `Nottingham Prognostic Index ${npi} — ${group} prognosis (${bandRange}; ${survival}).`,
    note: NOTE,
  };
}

// ----- spec-v1998: NCI Breast Cancer Risk Assessment Tool (Gail model) ----------------------
// Gail MH, Brinton LA, Byar DP, et al. J Natl Cancer Inst. 1989;81(24):1879-1886, with the
// race-specific models NCI now runs (CARE for Black women, SFBCS for Hispanic women, AABCS
// for Asian American women). Constants: lib/gail-bcrat-data.js. The recode, relative-risk
// and absolute-risk steps follow the BCRA R package line by line; every case in
// test/unit/gail-bcrat.test.js was checked against NCI's own calculator.
import { GAIL_RACES, GAIL_AVG_LAMBDA1, GAIL_AVG_LAMBDA2 } from './gail-bcrat-data.js';

export const GAIL_RACE_VALUES = ['white', 'black', 'hispanic-us', 'hispanic-foreign', 'chinese', 'japanese', 'filipino', 'hawaiian', 'pacific-islander', 'other-asian', 'american-indian', 'unknown'];
const RACE_ROW = {
  white: 'white', black: 'black', 'hispanic-us': 'hispanicUS', 'hispanic-foreign': 'hispanicForeign',
  chinese: 'chinese', japanese: 'japanese', filipino: 'filipino', hawaiian: 'hawaiian',
  'pacific-islander': 'pacificIslander', 'other-asian': 'otherAsian', 'american-indian': 'other', unknown: 'other',
};
const ASIAN = new Set(['chinese', 'japanese', 'filipino', 'hawaiian', 'pacific-islander', 'other-asian']);
export const GAIL_MENARCHE_VALUES = ['under-12', '12-13', '14-plus', 'unknown'];
export const GAIL_FIRST_BIRTH_VALUES = ['under-20', '20-24', '25-29', '30-plus', 'none', 'unknown'];
export const GAIL_RELATIVES_VALUES = ['0', '1', '2-plus', 'unknown'];
export const GAIL_BIOPSY_VALUES = ['no', 'yes', 'unknown'];
export const GAIL_BIOPSY_COUNT_VALUES = ['1', '2-plus'];
export const GAIL_YNU_VALUES = ['no', 'yes', 'unknown'];

// Absolute risk (%) of invasive breast cancer from age t1 to t2 (BCRA absolute.risk).
function gailAbsRisk(t1, t2, lambda1, lambda2, arRr) {
  let risk = 0;
  let cum = 0;
  for (let age = t1; age < t2; age += 1) {
    const i = Math.floor((age - 20) / 5);
    const h = arRr(age) * lambda1[i];
    const lj = h + lambda2[i];
    risk += (h / lj) * Math.exp(-cum) * (1 - Math.exp(-lj));
    cum += lj;
  }
  return 100 * risk;
}

export function gailBcrat(input = {}) {
  const fail = (band) => ({ valid: false, band });
  const age = Number(input.age);
  if (input.age === undefined || input.age === null || String(input.age).trim() === '' || !Number.isFinite(age)) {
    return fail('Enter the woman\'s current age (35 to 85).');
  }
  if (age < 35 || age > 85) return fail('Age must be between 35 and 85: the NCI tool projects risk only for women in that range.');
  if (!Number.isInteger(age)) return fail('Enter her age in whole years, as the NCI tool asks it.');
  const pick = (key, values, ask) => {
    const v = input[key];
    if (v === undefined || v === null || v === '') return { ask };
    if (!values.includes(String(v))) return { bad: `${ask.replace(/^Choose /, 'Choose a listed ')}` };
    return { v: String(v) };
  };
  const hist = pick('priorBreastCancer', ['no', 'yes'], 'Choose whether she has had breast cancer, DCIS, LCIS or chest radiation therapy.');
  const gene = pick('geneticRisk', GAIL_YNU_VALUES, 'Choose whether she carries a BRCA1/BRCA2 mutation or a hereditary syndrome linked to breast cancer.');
  const race = pick('race', GAIL_RACE_VALUES, 'Choose her race or ethnicity.');
  const bx = pick('biopsy', GAIL_BIOPSY_VALUES, 'Choose whether she has ever had a breast biopsy.');
  const men = pick('menarche', GAIL_MENARCHE_VALUES, 'Choose her age at her first menstrual period.');
  const fb = pick('firstBirth', GAIL_FIRST_BIRTH_VALUES, 'Choose her age at her first live birth.');
  const rel = pick('relatives', GAIL_RELATIVES_VALUES, 'Choose how many first-degree relatives have had breast cancer.');
  for (const f of [hist, gene, race, bx, men, fb, rel]) if (f.ask || f.bad) return fail(f.bad || f.ask);
  if (hist.v === 'yes') return fail('The model does not apply: it cannot project risk for a woman who has had breast cancer, DCIS, LCIS or chest radiation therapy.');
  if (gene.v === 'yes') return fail('The model does not apply to a woman with a BRCA1/BRCA2 mutation or a hereditary breast-cancer syndrome; other models suit her.');
  let nb = 0;
  let rHyp = 1;
  if (bx.v === 'yes') {
    const cnt = pick('biopsyCount', GAIL_BIOPSY_COUNT_VALUES, 'Choose how many breast biopsies she has had.');
    const ah = pick('atypia', GAIL_YNU_VALUES, 'Choose whether any biopsy showed atypical hyperplasia.');
    if (cnt.ask || cnt.bad) return fail(cnt.bad || cnt.ask);
    if (ah.ask || ah.bad) return fail(ah.bad || ah.ask);
    nb = cnt.v === '1' ? 1 : 2;
    rHyp = { no: 0.93, yes: 1.82, unknown: 1 }[ah.v];
  }
  const r = race.v;
  const isBlack = r === 'black';
  const isHisp = r === 'hispanic-us' || r === 'hispanic-foreign';
  let am = { 'under-12': 2, '12-13': 1, '14-plus': 0, unknown: 0 }[men.v];
  let af = { 'under-20': 0, '20-24': 1, '25-29': 2, '30-plus': 3, none: 2, unknown: 0 }[fb.v];
  let nr = { 0: 0, 1: 1, '2-plus': 2, unknown: 0 }[rel.v];
  if (isBlack) { af = 0; if (am === 2) am = 1; }
  if (isHisp) {
    if (nb === 2) nb = 1;
    if (r === 'hispanic-us') am = 0;
    if (fb.v !== 'none' && af === 2) af = 1;
    if (af === 3) af = 2;
    if (nr === 2) nr = 1;
  }
  if (ASIAN.has(r) && nr === 2) nr = 1;
  const row = GAIL_RACES[RACE_ROW[r]];
  const b = row.beta;
  const lp1 = nb * b[0] + am * b[1] + af * b[2] + nr * b[3] + af * nr * b[5] + Math.log(rHyp);
  const lp2 = lp1 + nb * b[4];
  const rr1 = Math.exp(lp1);
  const rr2 = Math.exp(lp2);
  const arRr = (a) => (a < 50 ? row.oneMinusAR[0] * rr1 : row.oneMinusAR[1] * rr2);
  const avgL1 = (r === 'white' || RACE_ROW[r] === 'other') ? GAIL_AVG_LAMBDA1 : row.lambda1;
  const avgL2 = (r === 'white' || RACE_ROW[r] === 'other') ? GAIL_AVG_LAMBDA2 : row.lambda2;
  const r1 = (x) => Math.round(x * 10) / 10;
  const fiveYear = r1(gailAbsRisk(age, age + 5, row.lambda1, row.lambda2, arRr));
  const fiveYearAvg = r1(gailAbsRisk(age, age + 5, avgL1, avgL2, () => 1));
  const lifetime = r1(gailAbsRisk(age, 90, row.lambda1, row.lambda2, arRr));
  const lifetimeAvg = r1(gailAbsRisk(age, 90, avgL1, avgL2, () => 1));
  const unknown = [];
  if (gene.v === 'unknown') unknown.push('genetic risk');
  if (bx.v === 'unknown') unknown.push('biopsy history');
  if (bx.v === 'yes' && input.atypia === 'unknown') unknown.push('atypical hyperplasia');
  if (men.v === 'unknown') unknown.push('age at first period');
  if (fb.v === 'unknown') unknown.push('age at first birth');
  if (rel.v === 'unknown') unknown.push('relatives with breast cancer');
  if (r === 'unknown') unknown.push('race or ethnicity');
  const f = (x) => x.toFixed(1);
  const cmp = (p, a) => (p > a ? 'above' : p < a ? 'below' : 'equal to');
  const band = `5-year risk of invasive breast cancer ${f(fiveYear)}% (${cmp(fiveYear, fiveYearAvg)} the ${f(fiveYearAvg)}% average for her age and race/ethnicity); lifetime risk to age 90 ${f(lifetime)}% (average ${f(lifetimeAvg)}%).`
    + (unknown.length ? ` Entered as unknown: ${unknown.join(', ')}; the model reads ${unknown.length === 1 ? 'it' : 'each'} as NCI does${unknown.includes('genetic risk') ? ', and a mutation would make the model not apply' : ''}.` : '');
  return {
    valid: true, fiveYear, fiveYearAvg, lifetime, lifetimeAvg, unknown, band,
    note: 'NCI Breast Cancer Risk Assessment Tool (Gail model; CARE for Black women, SFBCS for Hispanic women, AABCS for Asian American women). It projects invasive breast cancer only, for women aged 35 and over with no history of breast cancer, DCIS, LCIS or chest radiation and no known BRCA mutation or hereditary syndrome.',
  };
}
