// spec-v191: four deterministic dermatology / urology severity & staging
// instruments. Every id was verified absent by a direct scan of app.js first
// (spec-v85 §6.2). None duplicates a live tile; v191 runs no AI and makes no
// runtime network call. These score, stage, and classify — they are not a
// biopsy, surgery, or prognosis order (spec-v11 §5.3).
//
//   scorten          - SCORTEN toxic-epidermal-necrolysis severity (0-7)
//   melanomaTStage   - AJCC 8th-edition melanoma T category (T element only)
//   piRads           - PI-RADS v2.1 prostate-MRI assessment category (1-5)
//   guysStoneScore   - Guy's stone score (PCNL complexity Grade I-IV)
//
// CRITERIA / STAGE BOUNDARIES / BANDS RE-FETCHED, NEVER RECALLED (spec-v97),
// each cross-verified across >= 2 independent sources at implementation:
//   - scorten (Bastuji-Garin S, et al, J Invest Dermatol 2000;115(2):149-153):
//     seven criteria each +1 — age >= 40, heart rate > 120, malignancy present,
//     body-surface-area detached > 10%, BUN > 28 mg/dL (urea > 10 mmol/L),
//     bicarbonate < 20 mEq/L, glucose > 252 mg/dL (> 14 mmol/L). Mortality by
//     score: 0-1 = 3.2%, 2 = 12.1%, 3 = 35.3%, 4 = 58.3%, >= 5 = 90%.
//   - melanomaTStage (Gershenwald JE, et al, CA Cancer J Clin 2017;67(6):472-492;
//     AJCC 8th ed Table 1): T1 <= 1.0 mm [T1a < 0.8 mm no ulceration; T1b < 0.8
//     mm with ulceration OR 0.8-1.0 mm any ulceration]; T2 > 1.0-2.0; T3 > 2.0-4.0;
//     T4 > 4.0; a = no ulceration, b = with ulceration for T2/T3/T4. Low bounds
//     strict-greater-than, high bounds inclusive; exactly 1.0 mm is T1.
//   - piRads (Turkbey B, et al, Eur Urol 2019;76(3):340-351; PI-RADS v2.1):
//     peripheral zone DWI is dominant, DWI 3 upgraded to category 4 if DCE
//     positive; transition zone T2W is dominant, T2W 2 upgraded to 3 if DWI >= 4,
//     T2W 3 upgraded to 4 only if DWI = 5.
//   - guysStoneScore (Thomas K, et al, Urology 2011;78(2):277-281): Grade I
//     (solitary mid/lower-pole or pelvic stone, simple anatomy; SFR ~81%),
//     Grade II (solitary upper-pole stone, or multiple stones with simple anatomy,
//     or a solitary stone with abnormal anatomy; ~72%), Grade III (multiple stones
//     with abnormal anatomy, or a calyceal-diverticulum stone, or a partial
//     staghorn; ~35%), Grade IV (staghorn calculus, or any stone with spina bifida
//     / spinal injury; ~29%).

import { gradeFault, r1 } from './num.js';
import { boundsAdvisory } from './bounds.js';

function pos(v, max = Infinity) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > max) return null;
  return n;
}
function nonneg(v, max = Infinity) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > max) return null;
  return n;
}
function truthy(v) { return v === true || v === 1 || v === '1' || v === 'true' || v === 'on' || v === 'yes'; }
function intIn(v, lo, hi) {
  if (v === null || v === undefined || v === '') return null;
  const n = Math.trunc(Number(v));
  if (!Number.isFinite(n) || n < lo || n > hi) return null;
  return n;
}

// --- 2.1 SCORTEN ------------------------------------------------------------
const SCORTEN_NOTE = 'SCORTEN severity-of-illness score for toxic epidermal necrolysis (Bastuji-Garin S, et al, J Invest Dermatol 2000;115(2):149-153). Seven criteria, each 1 point: age ≥ 40, heart rate > 120 bpm, associated malignancy, body surface area detached > 10%, BUN > 28 mg/dL (urea > 10 mmol/L), serum bicarbonate < 20 mEq/L, serum glucose > 252 mg/dL (> 14 mmol/L). Published in-hospital mortality by score: 0–1 ≈ 3.2%, 2 ≈ 12.1%, 3 ≈ 35.3%, 4 ≈ 58.3%, ≥ 5 ≈ 90%. Best calculated on day 1 and again on day 3. A severity score for the team, not a prognosis order.';
const SCORTEN_MORTALITY = ['3.2%', '3.2%', '12.1%', '35.3%', '58.3%', '90%', '90%', '90%'];

export function scorten(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const age = nonneg(o.age, 130);
  const hr = pos(o.heartRate, 400);
  const bsa = nonneg(o.bsaDetached, 100);
  const bun = pos(o.bun, 400);
  const bicarb = pos(o.bicarbonate, 80);
  const glucose = pos(o.glucose, 2000);
  const malignancy = truthy(o.malignancy);
  // spec-v1406: an out-of-range value parsed to null and was asked for as if blank. Name the range instead.
  const rangeMsg = gradeFault([
    ['the age in years', o.age, 0, 130],
    ['the heart rate in bpm', o.heartRate, null, 400],
    ['the detached BSA in %', o.bsaDetached, 0, 100],
    ['the BUN in mg/dL', o.bun, null, 400],
    ['the bicarbonate in mEq/L', o.bicarbonate, null, 80],
    ['the glucose in mg/dL', o.glucose, null, 2000],
  ]);
  if (rangeMsg) return { valid: false, message: rangeMsg };
  // Every lab that is entered must be valid; a filled-but-invalid field blocks.
  const provided = [
    ['age', o.age, age], ['heartRate', o.heartRate, hr], ['bsaDetached', o.bsaDetached, bsa],
    ['bun', o.bun, bun], ['bicarbonate', o.bicarbonate, bicarb], ['glucose', o.glucose, glucose],
  ];
  for (const [, raw, parsed] of provided) {
    if (raw !== null && raw !== undefined && raw !== '' && parsed === null) {
      return { valid: false, note: SCORTEN_NOTE };
    }
  }
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = [['hr', hr], ['bun', bun], ['bicarbonate', bicarb]].map(([k, v]) => (v === null ? null : boundsAdvisory(k, v))).find(Boolean); if (f) return { valid: false, message: f }; }
  const hits = [];
  if (age !== null && age >= 40) hits.push('age ≥ 40');
  if (hr !== null && hr > 120) hits.push('heart rate > 120');
  if (malignancy) hits.push('malignancy');
  if (bsa !== null && bsa > 10) hits.push('BSA detached > 10%');
  if (bun !== null && bun > 28) hits.push('BUN > 28 mg/dL');
  if (bicarb !== null && bicarb < 20) hits.push('bicarbonate < 20 mEq/L');
  if (glucose !== null && glucose > 252) hits.push('glucose > 252 mg/dL');
  const score = hits.length;
  const mortality = SCORTEN_MORTALITY[score];
  const bandName = score <= 1 ? '0–1' : score >= 5 ? '≥ 5' : `${score}`;
  // spec-v1063: each of the six measurements adds a point or leaves the total
  // alone, so a total scored from some of them is a LOWER BOUND -- safe to rule
  // in, never to rule out. With the age, heart rate and BUN blank this returned
  // SCORTEN 2 and "mortality approximately 12.1%" where the complete set gave 3
  // and 35.3%, and nothing on screen said three of the seven had not been
  // entered. The malignancy box is a real answer either way and is not counted
  // here.
  const measured = [age, hr, bsa, bun, bicarb, glucose].filter((v) => v !== null).length;
  const partial = measured < 6;
  const partialText = partial
    ? ` Scored from ${measured} of the 6 measurements; the ones still blank can only raise it, so treat this as a floor rather than as the patient's SCORTEN.`
    : '';
  return {
    valid: true,
    score,
    mortality,
    measured,
    partial,
    abnormal: score >= 3,
    bandLabel: `SCORTEN ${score}`,
    band: `SCORTEN ${score} — predicted in-hospital mortality ≈ ${mortality} (band ${bandName}).${partialText}`,
    detail: hits.length ? `Criteria met: ${hits.join(', ')}.` : 'No criteria met; enter age, vitals, and labs. Best scored on day 1 and again on day 3.',
    note: SCORTEN_NOTE,
  };
}

// --- 2.2 AJCC melanoma T category -------------------------------------------
const MELANOMA_NOTE = 'AJCC 8th-edition melanoma T category (Gershenwald JE, et al, CA Cancer J Clin 2017;67(6):472-492). From Breslow thickness and ulceration: T1 ≤ 1.0 mm (T1a < 0.8 mm without ulceration; T1b < 0.8 mm with ulceration, or 0.8–1.0 mm with or without ulceration), T2 > 1.0–2.0, T3 > 2.0–4.0, T4 > 4.0, with suffix a = no ulceration, b = with ulceration for T2/T3/T4. This is the T element only, not the full TNM stage. A staging aid, not a prognosis order.';

export function melanomaTStage(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const mm = pos(o.breslow, 100);
  // spec-v1806: a NEGATIVE or out-of-range value read as blank -- the local `pos`/`nonneg` returns the
  // same null -- so the reader who typed one was told to enter it. The range comes first now.
  // spec-v1830: the ceiling the reader above already applies (`pos(o.breslow, 100)`) and the sentence
  // below already states. A thickness of 999999 mm fell through to the sentence an empty box gets. The
  // floor stays with `pos`, which refuses 0 -- the sentence says "greater than 0" and gradeFault has no
  // exclusive-floor element.
  {
    const f1806 = gradeFault([['breslow thickness in mm', o.breslow, 0, 100]]);
    if (f1806) return { valid: false, message: f1806, note: MELANOMA_NOTE };
  }
  if (mm === null) return { valid: false, message: 'Enter the Breslow thickness in mm (greater than 0, at most 100).', note: MELANOMA_NOTE };
  const ulcer = truthy(o.ulceration);
  const suffix = ulcer ? 'b' : 'a';
  // spec-v2017: AJCC 8th edition records thickness to the nearest 0.1 mm and categorizes the rounded
  // value: "melanomas measured to be anywhere in the range from 0.75 mm to 0.84 mm are reported as
  // 0.8 mm in thickness [and hence T1b]" (Gershenwald 2017, Table 1, PMC5978683). The raw value was
  // categorized, so 0.75 mm without ulceration read "T1a -- Breslow 0.8 mm", and 1.04 mm read T2a.
  const thick = r1(mm);
  let t;
  if (thick <= 1.0) {
    // T1: the a/b split turns on 0.8 mm and ulceration, not the generic suffix.
    if (thick < 0.8 && !ulcer) t = 'T1a';
    else t = 'T1b'; // < 0.8 with ulceration, or 0.8-1.0 with or without ulceration
  } else if (thick <= 2.0) t = `T2${suffix}`;
  else if (thick <= 4.0) t = `T3${suffix}`;
  else t = `T4${suffix}`;
  return {
    valid: true,
    tCategory: t,
    breslow: thick,
    abnormal: !t.startsWith('T1'),
    bandLabel: t,
    band: `${t} — Breslow ${thick} mm, ${ulcer ? 'with' : 'no'} ulceration.`,
    detail: `The T element only (AJCC 8th ed), from the thickness rounded to the nearest 0.1 mm as AJCC records it. Nodal (N) and metastatic (M) categories are staged separately.`,
    note: MELANOMA_NOTE,
  };
}

// --- 2.3 PI-RADS v2.1 -------------------------------------------------------
const PIRADS_NOTE = 'PI-RADS v2.1 prostate-MRI assessment category (Turkbey B, et al, Eur Urol 2019;76(3):340-351). Peripheral zone: DWI/ADC is the dominant sequence; a DWI score of 3 is upgraded to category 4 when DCE is positive. Transition zone: T2W is dominant; a T2W score of 2 is upgraded to category 3 when DWI ≥ 4, and a T2W score of 3 is upgraded to category 4 only when DWI = 5. A higher category carries a higher likelihood of clinically significant cancer (1 very low → 5 very high); biopsy is usually considered from category ≥ 3, more strongly ≥ 4. A reporting category, not a biopsy order.';
const PIRADS_LIKELIHOOD = { 1: 'very low', 2: 'low', 3: 'intermediate (equivocal)', 4: 'high', 5: 'very high' };

export function piRads(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const zone = o.zone === 'transition' ? 'transition' : o.zone === 'peripheral' ? 'peripheral' : null;
  if (!zone) return { valid: false, message: 'Choose the zone: peripheral or transition.', note: PIRADS_NOTE };
  // spec-v1759: a half step in the T2W score was scored (intIn truncated 3.5 to 3); each sequence score is a whole 1-5.
  { const f = gradeFault([['the DWI/ADC score', o.dwi, 1, 5, true], ['the T2W score', o.t2w, 1, 5, true]]);
    if (f) return { valid: false, message: f, note: PIRADS_NOTE }; }
  let category;
  let driver;
  // spec-v1126: in both zones a second sequence exists only to UPGRADE the
  // category, and an unstated one simply did not upgrade -- so the reading came
  // out at the lower category with nothing said. The upgrades are what separate
  // equivocal from likely, which is the difference between watching and biopsying.
  //
  // The guard is scoped to where the missing sequence could actually change the
  // category, which is a short list in each zone (rule 12's corollary, and the
  // narrowing spec-v1119 and spec-v1122 both had to make).
  let couldUpgrade = null;
  if (zone === 'peripheral') {
    const dwi = intIn(o.dwi, 1, 5);
    if (dwi === null) return { valid: false, message: 'Enter the DWI/ADC score, a whole number from 1 to 5.', note: PIRADS_NOTE };
    const dceStated = o.dce !== undefined && o.dce !== null && o.dce !== '';
    const dcePos = o.dce === 'positive' || truthy(o.dce);
    category = dwi;
    driver = `DWI/ADC ${dwi}`;
    if (dwi === 3 && dcePos) { category = 4; driver = 'DWI/ADC 3 upgraded by positive DCE'; }
    // DCE upgrades only a DWI of 3, so that is the only category it can move.
    else if (dwi === 3 && !dceStated) couldUpgrade = 'the dynamic contrast enhancement, which upgrades a DWI of 3 to category 4 when positive';
  } else {
    const t2w = intIn(o.t2w, 1, 5);
    if (t2w === null) return { valid: false, message: 'Enter the T2W score, a whole number from 1 to 5.', note: PIRADS_NOTE };
    const dwi = intIn(o.dwi, 1, 5);
    category = t2w;
    driver = `T2W ${t2w}`;
    if (t2w === 2 && dwi !== null && dwi >= 4) { category = 3; driver = 'T2W 2 upgraded by DWI ≥ 4'; }
    else if (t2w === 3 && dwi === 5) { category = 4; driver = 'T2W 3 upgraded by DWI = 5'; }
    // DWI upgrades a T2W of 2 (at DWI >= 4) or 3 (at DWI = 5), and nothing else.
    else if (dwi === null && (t2w === 2 || t2w === 3)) {
      couldUpgrade = t2w === 2
        ? 'the DWI/ADC score, which upgrades a T2W of 2 to category 3 when it is 4 or 5'
        : 'the DWI/ADC score, which upgrades a T2W of 3 to category 4 when it is 5';
    }
  }
  const likelihood = PIRADS_LIKELIHOOD[category];
  return {
    valid: true,
    category,
    zone,
    abnormal: category >= 3,
    couldUpgrade,
    bandLabel: couldUpgrade ? `PI-RADS at least ${category}` : `PI-RADS ${category}`,
    band: couldUpgrade
      ? `PI-RADS at least ${category} — ${likelihood} likelihood of clinically significant cancer `
        + `(${zone} zone, ${driver}). Not entered: ${couldUpgrade}.`
      : `PI-RADS ${category} — ${likelihood} likelihood of clinically significant cancer (${zone} zone, ${driver}).`,
    detail: `Biopsy is usually considered from category ≥ 3 (equivocal), more strongly ≥ 4. A reporting category, not a biopsy order.`,
    note: PIRADS_NOTE,
  };
}

// --- 2.4 Guy's stone score --------------------------------------------------
const GUYS_NOTE = "Guy's stone score grading percutaneous-nephrolithotomy (PCNL) complexity (Thomas K, et al, Urology 2011;78(2):277-281). Grade I: a solitary stone in the mid/lower pole or renal pelvis with simple anatomy. Grade II: a solitary upper-pole stone, or multiple stones in a patient with simple anatomy, or a solitary stone in a patient with abnormal anatomy. Grade III: multiple stones in a patient with abnormal anatomy, or a stone in a calyceal diverticulum, or a partial staghorn. Grade IV: a staghorn calculus, or any stone in a patient with spina bifida or a spinal injury. It grades complexity — a complement to the S.T.O.N.E. nephrolithometry score — not a procedure order.";
const GUYS_GRADES = {
  1: { grade: 'Grade I', sfr: '~81%', desc: 'solitary mid/lower-pole or pelvic stone, simple anatomy' },
  2: { grade: 'Grade II', sfr: '~72%', desc: 'solitary upper-pole stone, or multiple stones (simple anatomy), or a solitary stone with abnormal anatomy' },
  3: { grade: 'Grade III', sfr: '~35%', desc: 'multiple stones with abnormal anatomy, or a calyceal-diverticulum stone, or a partial staghorn' },
  4: { grade: 'Grade IV', sfr: '~29%', desc: 'staghorn calculus, or any stone with spina bifida / spinal injury' },
};

export function guysStoneScore(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const g = intIn(o.grade, 1, 4);
  if (g === null) return { valid: false, message: 'Choose the Guy\'s stone score grade, 1 to 4.', note: GUYS_NOTE };
  const info = GUYS_GRADES[g];
  return {
    valid: true,
    grade: g,
    gradeLabel: info.grade,
    sfr: info.sfr,
    abnormal: g >= 3,
    bandLabel: info.grade,
    band: `Guy's stone score ${info.grade} — expected stone-free rate ${info.sfr} (${info.desc}).`,
    detail: 'Grades PCNL complexity; a complement to the S.T.O.N.E. nephrolithometry score. Higher grade predicts a lower stone-free rate.',
    note: GUYS_NOTE,
  };
}
