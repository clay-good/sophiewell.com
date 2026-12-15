// spec-v88 (third feature spec of the spec-v85 Advanced Clinical Calculators
// program): three deterministic high-acuity endocrine/oncology calculators.
//
//   dkaHhs             - ADA hyperglycemic-crisis classification (DKA vs HHS)
//                        and DKA mild/moderate/severe grading
//   calvertCarboplatin - Calvert-formula carboplatin dose with the FDA GFR cap
//   tlsCairoBishop     - Cairo-Bishop tumor-lysis-syndrome lab/clinical grading
//
// Pure functions only (spec-v29 §3 one-line test). Citations live inline in
// lib/meta.js; renderers in views/group-v14.js wire these to the home grid.
// Every function takes a single destructured object so the spec-v59 fuzz
// harness can drive each field through its adversarial matrix. Each division is
// guarded so no non-finite value reaches a returned string (spec-v59): a
// zero/blank denominator surfaces a `valid:false` fallback rather than an
// Infinity or NaN. r1/r2 come from lib/num.js (spec-v53 §4.1). None authors a
// management order in Sophie's voice (spec-v11 §5.3) - each surfaces the
// computation and the cited source's own classification / grade.

import { gradeFault, r1 } from './num.js';
import { BOUNDS, boundsAdvisory } from './bounds.js';

// Finite-or-null: any non-finite input (NaN/Infinity/''/undefined/null) is
// treated as "not provided" rather than throwing, so optional fields are safe.
const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
// Strictly-positive finite or null (a denominator we can divide by).
const pos = (v) => { const f = fin(v); return f != null && f > 0 ? f : null; };

// --- 2.1 dkaHhs - ADA hyperglycemic-crisis classification & DKA grading ------
// The ADA hyperglycemic-crisis criteria classify the crisis from glucose, pH,
// bicarbonate, ketones, effective serum osmolality, anion gap, and mental
// status; DKA is graded mild/moderate/severe on the worst of the pH, bicarbonate
// and mental-status rows of that table (spec-v1069). This
// assembles math the catalog already ships (anion gap, effective osmolality)
// into the bedside classification. Glucose, pH, and HCO3 are required to
// classify; a partial input surfaces the complete-the-fields fallback rather
// than a misleading verdict. None of the cutoffs is computed - they are the
// published ADA thresholds, quoted.
export function dkaHhs({
  glucose, ph, bicarbonate, betaHydroxybutyrate, mental, sodium, chloride,
} = {}) {
  const g = pos(glucose);
  const phV = pos(ph);
  const hco3 = fin(bicarbonate);
  // spec-v1723: an entered value outside the range read as blank and was asked for again.
  const fault = gradeFault([['the glucose', glucose, null, Infinity], ['the pH', ph, null, Infinity]]);
  if (fault) return { valid: false, band: fault, note: 'The value was not classified.' };
  // spec-v1740: a negative beta-hydroxybutyrate was read as no ketosis and answered "criteria not met"; refused now.
  const ketoneFault = gradeFault([['the beta-hydroxybutyrate', betaHydroxybutyrate, 0, Infinity]]);
  if (ketoneFault) return { valid: false, band: ketoneFault, note: 'The value was not classified.' };
  if (g == null || phV == null || hco3 == null) {
    return {
      valid: false,
      band: 'Enter glucose, pH, and bicarbonate to classify the crisis.',
      note: 'The DKA/HHS classification needs at least the plasma glucose, the arterial or venous pH, and the serum bicarbonate.',
    };
  }
  const na = fin(sodium);
  const cl = fin(chloride);
  const bohb = fin(betaHydroxybutyrate);

  // spec-v1228: every ADA criterion here is a threshold comparison, and past a
  // threshold the size of the number stops mattering -- which is exactly where
  // an entry error hides. A glucose of 20000 mg/dL read "Mixed DKA/HHS picture
  // ... with hyperosmolality"; a pH of 80 and a bicarbonate of 600 each read
  // "Criteria for a complete DKA or HHS classification are not met", which is
  // the reassuring direction. The check runs after the missing-value branch
  // above (spec-v1207) and skips a value that was not entered, so a blank field
  // is still asked for rather than called out of range.
  for (const [key, v] of [['glucose', g], ['pH', phV], ['bicarbonate', hco3], ['sodium', na], ['chloride', cl]]) {
    if (v == null) continue;
    const fault = boundsAdvisory(key, v);
    if (fault) return { valid: false, band: fault, note: 'Envelope from lib/bounds.js; the value was not classified.' };
  }

  // Effective serum osmolality = 2·Na + glucose/18 (mOsm/kg); BUN is excluded
  // from the *effective* form. Anion gap = Na − Cl − HCO3. Both render only
  // when their inputs are present (spec-v59: no compute from a missing field).
  const effOsm = na != null ? 2 * na + g / 18 : null;
  const anionGap = na != null && cl != null ? na - cl - hco3 : null;

  // ADA criteria. Ketosis is confirmed only when beta-hydroxybutyrate is
  // provided (>= 3.0 mmol/L is significant ketonemia); without it the ketosis
  // criterion is unknown and a strict DKA classification is withheld.
  // spec-v2011: the 2024 ADA/EASD consensus this tile cites lowered the glucose criterion "from >13.9 mmol/l
  // (250 mg/dl) to either a glucose value of >=11.1 mmol/l (200 mg/dl) or a prior history of diabetes"
  // (Diabetologia 2024;67:1455-1479, Section 3), and its Table 2 reads the acidosis as "pH >7.25 to <7.30 or
  // bicarbonate 15-18". The tile required >= 250 AND both, so a ketoacidosis at a glucose of 230 (SGLT2
  // inhibitors) or with a bicarbonate of 14 at a pH of 7.31 read "criteria not met".
  const hyperglycemia = g >= 200;
  const acidosis = phV < 7.30 || hco3 < 18;
  const ketosisKnown = bohb != null;
  const ketosis = ketosisKnown && bohb >= 3.0;
  const hyperosmolar = effOsm != null && g > 600 && effOsm > 320;

  const dkaCore = hyperglycemia && acidosis && ketosis;
  // HHS: marked hyperglycemia + hyperosmolality, pH and HCO3 above the DKA
  // range, and minimal ketosis.
  const hhsCore = hyperosmolar && phV > 7.30 && hco3 > 18 && !ketosis;

  // DKA severity (ADA table): take the more severe of the rows when they
  // disagree.
  //
  // spec-v1069: mental status is one of those rows, and it was being collected
  // and thrown away. Both surfaces ask for it -- the browser with a three-option
  // picker, the agent surface with the same enum -- and the value reached this
  // function as an argument that nothing read, so "Stupor / coma" graded a
  // patient exactly as "Alert" did. The severity table runs Alert (mild),
  // Alert/drowsy (moderate), Stupor/coma (severe).
  //
  // Alert appears in the mild AND the moderate row, so it cannot raise the grade
  // and cannot lower one the chemistry has already earned: it scores 0 and the
  // max() leaves it alone. Only drowsy and stupor/coma carry a grade of their
  // own, which is the conservative half of the table and the only half that is
  // unambiguous.
  const phGrade = phV < 7.00 ? 3 : (phV < 7.25 ? 2 : (phV <= 7.30 ? 1 : 0));
  const hco3Grade = hco3 < 10 ? 3 : (hco3 < 15 ? 2 : (hco3 <= 18 ? 1 : 0));
  const mentalKey = String(mental == null ? '' : mental).trim().toLowerCase();
  const mentalGrade = mentalKey === 'stupor' ? 3 : (mentalKey === 'drowsy' ? 2 : 0);
  const sev = Math.max(phGrade, hco3Grade, mentalGrade);
  const gradeName = sev === 3 ? 'severe' : (sev === 2 ? 'moderate' : 'mild');

  let classification; let band; let grade = null;
  if (dkaCore && hyperosmolar) {
    classification = 'mixed';
    grade = gradeName;
    band = `Mixed DKA/HHS picture: diabetic ketoacidosis (${gradeName}) with hyperosmolality (effective osmolality over 320 mOsm/kg).`;
  } else if (dkaCore) {
    classification = 'DKA';
    grade = gradeName;
    band = `Diabetic ketoacidosis (DKA), ${gradeName} grade (ADA).`;
  } else if (hhsCore && !ketosisKnown) {
    // spec-v1099: MINIMAL KETOSIS IS ONE OF THE HHS CRITERIA, and this branch
    // asserted it from a ketone measurement nobody took. The branch below
    // already refuses for exactly this reason when no classification is
    // reached; the HHS path did not, so one tile guarded one of its two exits.
    //
    // It matters more here than as a wording slip: the alternative to HHS on
    // these numbers is a MIXED DKA/HHS picture, which the branch above names
    // and which is managed differently. Ketones are what separate them.
    classification = 'none';
    band = 'Marked hyperglycemia and hyperosmolality are present, but HHS also requires minimal ketosis and no beta-hydroxybutyrate or urine ketone grade was entered. '
      + 'Enter one: with significant ketosis these same values are a mixed DKA/HHS picture, which is managed differently.';
  } else if (hhsCore) {
    classification = 'HHS';
    band = 'Hyperosmolar hyperglycemic state (HHS): marked hyperglycemia and hyperosmolality with minimal ketosis and a pH above the DKA range.';
  } else if (acidosis && ketosis) {
    // spec-v2011: the 2024 consensus also counts a prior history of diabetes "irrespective of the presenting
    // glucose value" (euglycemic DKA). The tile does not ask for that history, so it says what would decide it.
    classification = 'none';
    band = `Ketosis and acidosis meet the DKA criteria, but the glucose is under 200 mg/dL. In a person with known diabetes this is DKA (euglycemic DKA) under the 2024 consensus; check the history.`;
  } else {
    classification = 'none';
    band = ketosisKnown
      ? 'Criteria for a complete DKA or HHS classification are not met by these values; the criterion grid shows which thresholds are present.'
      : 'Enter beta-hydroxybutyrate (or a urine ketone grade) to confirm the ketosis criterion; absolute thresholds are shown in the grid.';
  }

  return {
    valid: true,
    classification,
    grade,
    band,
    anionGap: anionGap == null ? null : r1(anionGap),
    effOsm: effOsm == null ? null : Math.round(effOsm),
    criteria: {
      hyperglycemia,
      acidosis,
      ketosis: ketosisKnown ? ketosis : null,
      hyperosmolar,
    },
    note: 'DKA needs all three: glucose 200 mg/dL or more (or known diabetes), beta-hydroxybutyrate 3.0 mmol/L or more, and pH under 7.30 or bicarbonate under 18 (2024 ADA/EASD consensus). Effective serum osmolality = 2 × Na + glucose/18; anion gap = Na − Cl − HCO3. Grading cutoffs are the ADA table (mild pH 7.25–7.30 / HCO3 15–18; moderate pH 7.00–7.24 / HCO3 10–14; severe pH < 7.00 / HCO3 < 10), and the grade is the worst row that applies. Mental status is a row of that table too: drowsy reads as at least moderate and stupor or coma as severe, whatever the chemistry shows. Alert sits in both the mild and the moderate row, so it never lowers a grade the chemistry has earned. Classification only; the insulin, fluid, and potassium orders stay with the clinician and protocol.',
  };
}

// --- 2.2 calvertCarboplatin - Calvert dose with the FDA GFR cap -------------
// Dose (mg) = target AUC × (GFR + 25) (Calvert 1989). When GFR is estimated
// from IDMS-measured serum creatinine the FDA says to consider capping the dose:
// maximum dose = target AUC x 150, a GFR estimate capped at 125 mL/min (FDA,
// "Carboplatin dosing", October 8, 2010; the carboplatin label itself carries
// no cap -- spec-v1641 row 14). The cap is applied (when
// on) BEFORE the dose, and the substitution is reported so the user can never
// silently receive the uncapped (overdosing) result. A blank/zero AUC or GFR
// surfaces a fallback, never a dose computed from NaN.
export function calvertCarboplatin({ targetAuc, gfr, capGfr = true } = {}) {
  // spec-v1237: no envelope on the GFR, deliberately. Calvert takes an ABSOLUTE
  // GFR in mL/min and BOUNDS.eGFR is an INDEXED estimate in mL/min/1.73m^2 --
  // the same-looking number in a different quantity, which is spec-v1205's rule
  // at its narrowest. `capGfr` already applies the Calvert-Chatelut ceiling the
  // dose calculation needs.
  const auc = pos(targetAuc);
  const gfrV = pos(gfr);
  // spec-v1806: a NEGATIVE or out-of-range value read as blank -- the local `pos`/`nonneg` returns the
  // same null -- so the reader who typed one was told to enter it. The range comes first now.
  {
    const f1806 = gradeFault([['target auc', targetAuc, 0, Infinity], ['gfr', gfr, 0, Infinity]]);
    if (f1806) return { valid: false, band: f1806, message: f1806 };
  }
  if (auc == null || gfrV == null) {
    return {
      valid: false,
      band: 'Enter a target AUC and a GFR greater than 0.',
      note: 'The Calvert dose needs a target AUC (typically 4–6 mg/mL·min) and a glomerular filtration rate (mL/min).',
    };
  }
  // spec-v1406: the cap above is for a plausible GFR; a GFR of 2000 is an entry
  // error, not a value to cap. Ceiling from BOUNDS.eGFR, worded in this field's mL/min.
  if (gfrV > BOUNDS.eGFR.max) {
    const msg = `A GFR of ${gfrV} mL/min is above ~${BOUNDS.eGFR.max}, beyond a plausible filtration rate; verify the value entered.`;
    return { valid: false, band: msg, message: msg, note: 'The Calvert dose needs a target AUC (typically 4–6 mg/mL·min) and a glomerular filtration rate (mL/min).' };
  }
  const cap = capGfr !== false && capGfr !== 'off';
  const wasCapped = cap && gfrV > 125;
  const gfrUsed = wasCapped ? 125 : gfrV;
  const dose = auc * (gfrUsed + 25);
  return {
    valid: true,
    dose: Math.round(dose),
    auc: r1(auc),
    gfrUsed,
    gfrEntered: r1(gfrV),
    wasCapped,
    band: wasCapped
      ? `Estimated GFR ${r1(gfrV)} mL/min capped at 125 mL/min (FDA, October 2010): dose computed from the capped value to avoid overdosing.`
      : 'GFR used as entered (no cap applied).',
    note: 'Dose = target AUC × (GFR + 25). When GFR is estimated from creatinine measured by the IDMS method, FDA recommends considering a cap on the dose: the maximum uses a GFR estimate capped at 125 mL/min, and no higher estimated GFR should be used (FDA, Carboplatin dosing, October 8, 2010). The carboplatin label carries no cap; a measured GFR is dosed as measured. The cap is on by default and the substitution is shown above. The carboplatin label says that in the Calvert studies GFR was measured by 51Cr-EDTA clearance, and that a target AUC of 4 to 6 mg/mL·min with single-agent carboplatin "appears to provide the most appropriate dose range in previously treated patients" (label read October 11, 2026). Confirm against your institutional protocol and an independent dose check before administration.',
  };
}

// --- 2.3 tlsCairoBishop - Cairo-Bishop tumor-lysis-syndrome grading ----------
// Laboratory TLS requires >= 2 metabolic abnormalities (uric acid, potassium,
// phosphate, calcium) within the window (3 days before to 7 days after
// cytotoxic therapy); each criterion is met by its absolute threshold OR, when
// a baseline is supplied, a >= 25% change in the adverse direction. Clinical
// TLS adds an end-organ criterion (creatinine >= 1.5× ULN, cardiac arrhythmia/
// sudden death, or seizure) and carries the Cairo-Bishop grade (0–V), assigned
// as the maximum manifestation grade. The corrected-calcium criterion reuses
// the catalog's albumin correction (Ca + 0.8·(4 − albumin)).
export function tlsCairoBishop({
  uricAcid, uricBaseline, potassium, potassiumBaseline,
  phosphate, phosphateBaseline, calcium, calciumBaseline, albumin,
  pediatric = false, creatinine, creatinineUln, arrhythmia, seizure,
} = {}) {
  const ua = fin(uricAcid);
  const k = fin(potassium);
  const phos = fin(phosphate);
  const ca = fin(calcium);
  // spec-v1740: a negative uric acid was read as below the 8 mg/dL criterion (not met); refused now.
  // spec-v1759: a negative uric acid BASELINE answered exactly as 0 (no baseline, so no 25% rise test); refused too.
  const uaFault = gradeFault([['the uric acid', uricAcid, 0, Infinity], ['the uric acid baseline', uricBaseline, 0, Infinity]]);
  if (uaFault) return { valid: false, band: uaFault, note: 'The value was not classified.' };
  if (ua == null && k == null && phos == null && ca == null) {
    return {
      valid: false,
      band: 'Enter at least the metabolic labs (uric acid, potassium, phosphate, calcium) to apply the Cairo-Bishop definition.',
      note: 'Laboratory TLS is defined on the four metabolic values; enter the ones available.',
    };
  }

  // A criterion is met by its absolute threshold OR, when a baseline is given,
  // a >= 25% change in the adverse direction (rise for uric/K/phos, fall for
  // calcium). `usedBaseline` records whether any percent-change branch fired.
  // spec-v1228: as for dkaHhs above -- Cairo-Bishop is four threshold
  // comparisons plus an end-organ criterion, so a potassium of 100 mmol/L met
  // the potassium criterion and read "Clinical tumor lysis syndrome (grade II)",
  // and a creatinine of 250 mg/dL supplied the end-organ half. Blanks are
  // skipped: every lab here is optional by design, and the function already
  // says which ones it read.
  for (const [key, v] of [['potassium', k], ['calcium', ca], ['phosphate', phos],
    ['scr', fin(creatinine)], ['scr', fin(creatinineUln)], ['albumin', fin(albumin)]]) {
    if (v == null) continue;
    const fault = boundsAdvisory(key, v);
    if (fault) return { valid: false, band: fault, note: 'Envelope from lib/bounds.js; the value was not classified.' };
  }
  // spec-v1758: an envelope lib/bounds.js already declares; the field was blank in the worked example, so no finder had driven it.
  { const f = [['potassium', fin(potassiumBaseline)], ['phosphate', fin(phosphateBaseline)], ['calcium', fin(calciumBaseline)]].map(([key, v]) => boundsAdvisory(key, v)).find(Boolean); if (f) return { valid: false, band: f, note: 'Envelope from lib/bounds.js; the value was not classified.' }; }
  const phosThreshold = pediatric ? 6.5 : 4.5;
  const alb = fin(albumin);
  const correctedCa = ca == null ? null : (alb != null ? ca + 0.8 * (4 - alb) : ca);

  const roseBy25 = (v, base) => {
    const b = pos(base);
    return v != null && b != null && (v - b) / b >= 0.25;
  };
  const fellBy25 = (v, base) => {
    const b = pos(base);
    return v != null && b != null && (b - v) / b >= 0.25;
  };

  const uaBase = roseBy25(ua, uricBaseline);
  const kBase = roseBy25(k, potassiumBaseline);
  const phosBase = roseBy25(phos, phosphateBaseline);
  const caBase = fellBy25(correctedCa, calciumBaseline);
  const usedBaseline = uaBase || kBase || phosBase || caBase;

  const uaMet = (ua != null && ua >= 8) || uaBase;
  const kMet = (k != null && k >= 6) || kBase;
  const phosMet = (phos != null && phos >= phosThreshold) || phosBase;
  const caMet = (correctedCa != null && correctedCa <= 7) || caBase;

  const metCount = [uaMet, kMet, phosMet, caMet].filter(Boolean).length;
  const labTls = metCount >= 2;

  // spec-v1163: the BAND already says "Not entered: potassium, phosphate" when a
  // lab is missing, and the per-criterion rows underneath it said "not met" for
  // the same lab -- one screen contradicting itself, and a "not met" for a lab
  // nobody ran is a fabricated observation (rule 11). `null` distinguishes the
  // three states the reader needs: met, not met, and not measured. A criterion
  // reached through the 25%-rise baseline counts as assessed.
  const assessed = {
    ua: ua != null || uaBase,
    k: k != null || kBase,
    phos: phos != null || phosBase,
    ca: correctedCa != null || caBase,
  };
  const tri = (met, seen) => (seen ? met : null);

  // End-organ (clinical) criteria. Creatinine ratio drives the renal grade; the
  // arrhythmia/seizure selects carry the Cairo-Bishop severity (0–V).
  const cr = pos(creatinine);
  const uln = pos(creatinineUln);
  const crRatio = cr != null && uln != null ? cr / uln : null;
  // spec-v1696: the END-ORGAN half needed the same three states the metabolic half
  // got in spec-v1163. `renalCriterion` was a bare boolean, so a creatinine nobody
  // drew read as a renal criterion NOT MET -- a fabricated observation on the agent
  // surface, where `criteria.renalCriterion: false` is all an agent sees. And the
  // band said "no end-organ (clinical) criterion entered" whether they were entered
  // or not, so a clinician who entered a normal creatinine and selected no
  // arrhythmia and no seizure was told nothing had been entered.
  const renalAssessed = crRatio != null;
  const renalCriterion = renalAssessed && crRatio >= 1.5;
  // Renal grade: 1.5×ULN is grade I; >1.5–3× is II; >3–6× is III; >6× is IV.
  let renalGrade = 0;
  if (crRatio != null && crRatio >= 1.5) {
    if (Math.abs(crRatio - 1.5) < 1e-9) renalGrade = 1;
    else if (crRatio <= 3) renalGrade = 2;
    else if (crRatio <= 6) renalGrade = 3;
    else renalGrade = 4;
  }
  // The browser's selects always carry a value ('none' is a real answer), but neither
  // select is required on the agent surface, so an omitted one must not read as 'none'.
  const ARR_GRADES = { none: 0, present: 3, 'life-threatening': 4, 'sudden-death': 5 };
  const SZ_GRADES = { none: 0, single: 2, 'poorly-controlled': 3, prolonged: 4 };
  const arrAssessed = Object.prototype.hasOwnProperty.call(ARR_GRADES, arrhythmia);
  const szAssessed = Object.prototype.hasOwnProperty.call(SZ_GRADES, seizure);
  const arrGrade = arrAssessed ? ARR_GRADES[arrhythmia] : 0;
  const szGrade = szAssessed ? SZ_GRADES[seizure] : 0;
  const clinicalCriterion = renalCriterion || arrGrade > 0 || szGrade > 0;
  const endOrganUnassessed = [
    renalAssessed ? null : 'the creatinine with its upper limit of normal',
    arrAssessed ? null : 'the arrhythmia finding',
    szAssessed ? null : 'the seizure finding',
  ].filter(Boolean);
  const endOrganNegative = [
    renalAssessed && !renalCriterion ? `creatinine ${r1(crRatio)}x ULN` : null,
    arrAssessed && arrGrade === 0 ? 'no arrhythmia' : null,
    szAssessed && szGrade === 0 ? 'no seizure' : null,
  ].filter(Boolean);

  const clinicalTls = labTls && clinicalCriterion;
  const grade = clinicalTls ? Math.max(renalGrade, arrGrade, szGrade, 1) : 0;
  const gradeRoman = ['0', 'I', 'II', 'III', 'IV', 'V'][grade];

  let band;
  if (clinicalTls) {
    band = `Clinical tumor lysis syndrome (Cairo-Bishop grade ${gradeRoman}): laboratory TLS plus an end-organ criterion.`;
    // spec-v1814: the grade is the HIGHEST of the three end-organ criteria, so one that was never entered
    // can only raise it -- this reads grade III with an arrhythmia present and the creatinine undrawn,
    // where a creatinine above 6x ULN is grade IV. The sentence the laboratory-TLS branch below has
    // carried since spec-v1696 was missing from the branch that announces the grade.
    if (endOrganUnassessed.length) {
      const un = endOrganUnassessed.join(' and ');
      band += ` ${un[0].toUpperCase()}${un.slice(1)} ${endOrganUnassessed.length > 1 ? 'were' : 'was'}`
        + ' not entered, and the grade is the highest of the end-organ criteria, so it can only rise.';
    }
  } else if (labTls) {
    // Three readings, not one: nothing end-organ looked at, some looked at, or all
    // looked at and negative. Only the last of those rules clinical TLS out.
    const head = 'Laboratory tumor lysis syndrome: 2 or more metabolic criteria met.';
    if (endOrganUnassessed.length === 3) {
      band = `${head} No end-organ criterion has been entered, so clinical TLS is not ruled out: enter ${endOrganUnassessed.join(', ')}.`;
    } else if (endOrganUnassessed.length) {
      band = `${head} The end-organ criteria entered are negative (${endOrganNegative.join(', ')}), but ${endOrganUnassessed.join(' and ')} ${endOrganUnassessed.length > 1 ? 'were' : 'was'} not entered, so clinical TLS is not ruled out.`;
    } else {
      band = `${head} All three end-organ criteria were entered and none is met (${endOrganNegative.join(', ')}), so this is laboratory and not clinical TLS.`;
    }
  } else {
    // spec-v1066: this tile invites partial entry ("enter the ones available"),
    // so "not met" has to say how much was looked at. Two of the four criteria
    // are all it takes, and a lab nobody ran can still be one of them -- so a
    // count taken over three values must not read as a count over four.
    const unrun = [];
    if (ua == null) unrun.push('uric acid');
    if (k == null) unrun.push('potassium');
    if (phos == null) unrun.push('phosphate');
    if (ca == null) unrun.push('calcium');
    band = unrun.length
      ? `Laboratory TLS is not met by what has been entered (${metCount} of ${4 - unrun.length} criteria assessed; 2 are required). Not entered: ${unrun.join(', ')} -- any of these can meet a criterion, so this does not rule laboratory TLS out.`
      : `Criteria for laboratory TLS are not met (${metCount} of the 4 metabolic criteria present; 2 are required).`;
  }

  return {
    valid: true,
    labTls,
    clinicalTls,
    metCount,
    grade,
    gradeRoman,
    crRatio: crRatio == null ? null : r1(crRatio),
    usedBaseline,
    criteria: {
      uaMet: tri(uaMet, assessed.ua),
      kMet: tri(kMet, assessed.k),
      phosMet: tri(phosMet, assessed.phos),
      caMet: tri(caMet, assessed.ca),
      renalCriterion: tri(renalCriterion, renalAssessed),
    },
    // What was looked at on the end-organ half, so a surface can say "not entered"
    // rather than printing a verdict for a value nobody supplied.
    endOrganAssessed: { renal: renalAssessed, arrhythmia: arrAssessed, seizure: szAssessed },
    // The booleans the arithmetic used, kept separate from what the reader is
    // shown, so nothing downstream has to re-derive "met" from a tri-state.
    criteriaMet: { uaMet, kMet, phosMet, caMet, renalCriterion },
    criteriaAssessed: assessed,
    correctedCa: correctedCa == null ? null : r1(correctedCa),
    band,
    note: `Laboratory TLS: ≥ 2 of uric acid ≥ 8, potassium ≥ 6, phosphate ≥ ${phosThreshold} (${pediatric ? 'pediatric' : 'adult'}), corrected calcium ≤ 7 mg/dL — each by the absolute threshold or, when a baseline is given, a 25% change. Assumed window: 3 days before to 7 days after cytotoxic therapy. ${usedBaseline ? 'A 25%-change criterion was applied against an entered baseline. ' : 'No baseline entered, so only the absolute thresholds were applied. '}The risk tier and prophylaxis choice stay with the clinician and protocol.`,
  };
}
