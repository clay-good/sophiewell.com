// spec-v183 MCP wave 54: adapters for lib/clinical-v4.js - the delta-delta /
// osmolal-gap / Winters acid-base set, the shock-index and body-weight suites,
// FENa/FEUrea, maintenance fluids, the QTc suite, and the FIB-4 / APRI / ROX /
// VIS bedside indices. dom keys mirror views/group-e.js and views/group-v7.js.

import * as F from '../../lib/clinical-v4.js';
import * as C from '../../lib/clinical.js';
import { boundsAdvisory } from '../../lib/bounds.js';
import { obstetricShockBand } from '../../lib/shock-index-obstetric-v1558.js';

export default [
  {
    id: 'anion-gap-dd',
    summary: 'Anion gap with delta-delta analysis: AG (albumin-corrected when albumin given), delta-AG = AG - 12, delta-HCO3 = 24 - HCO3, and their ratio to detect a mixed acid-base disorder.',
    // The tile computes the (corrected) anion gap first, then feeds it into the
    // delta-delta; the wrapper composes the same two pure functions.
    compute: (a) => {
      const gap = C.anionGap({ sodium: a.sodium, chloride: a.chloride, bicarbonate: a.bicarbonate, albuminGdl: a.albuminGdl });
      if (gap == null) return null;
      const ag = gap.correctedAnionGap != null ? gap.correctedAnionGap : gap.anionGap;
      const dd = F.deltaDelta({ anionGap: ag, hco3: a.bicarbonate });
      return dd == null ? gap : { ...gap, ...dd };
    },
    fields: [
      { dom: 'na', arg: 'sodium', kind: 'number', required: true, label: 'Sodium', unit: 'mEq/L', bound: 'sodium' },
      { dom: 'cl', arg: 'chloride', kind: 'number', required: true, label: 'Chloride', unit: 'mEq/L', bound: 'chloride' },
      { dom: 'hco3', arg: 'bicarbonate', kind: 'number', required: true, label: 'HCO3', unit: 'mEq/L', bound: 'bicarbonate' },
      // spec-v1150: the albumin is the OPTIONAL correction term -- the summary
      // above says so, the page label says "Albumin (optional)", and the library
      // returns the uncorrected gap without it. Declared required, the agent
      // surface refused every call the browser answers.
      { dom: 'alb', arg: 'albuminGdl', kind: 'number', label: 'Albumin (optional; omit for the uncorrected gap)', unit: 'g/dL', bound: 'albumin' },
    ],
  },
  {
    id: 'osmolal-gap',
    summary: 'Osmolal gap = measured - calculated serum osmolality (2*Na + glucose/18 + BUN/2.8 + EtOH/3.7); >10 raises suspicion of toxic alcohols.',
    compute: F.osmolalGap,
    fields: [
      { dom: 'measured', arg: 'measuredOsm', kind: 'number', required: true, label: 'Measured serum osmolality', unit: 'mOsm/kg' },
      { dom: 'og-na', arg: 'sodium', kind: 'number', required: true, label: 'Sodium', unit: 'mEq/L', bound: 'sodium' },
      { dom: 'og-glu', arg: 'glucoseMgDl', kind: 'number', required: true, label: 'Glucose', unit: 'mg/dL', bound: 'glucose' },
      { dom: 'og-bun', arg: 'bunMgDl', kind: 'number', required: true, label: 'BUN', unit: 'mg/dL', bound: 'bun' },
      // spec-v1150: the label on the page reads "EtOH (mg/dL, optional)", and
      // spec-v1103 recorded that the ethanol stays optional -- the calculated
      // osmolality without it is the standard formula, and the ethanol term is an
      // addition for a known ingestion. Declared required, the agent surface was
      // refusing every call the browser answers.
      { dom: 'og-etoh', arg: 'etohMgDl', kind: 'number', label: 'EtOH (optional; omit unless an ethanol level is known)', unit: 'mg/dL' },
    ],
  },
  {
    id: 'winters',
    summary: 'Winters formula expected PaCO2 for metabolic acidosis = 1.5*HCO3 + 8 +/- 2; flags secondary respiratory disorder if measured PaCO2 given.',
    compute: F.wintersFormula,
    fields: [
      { dom: 'wf-hco3', arg: 'hco3', kind: 'number', required: true, label: 'HCO3', unit: 'mEq/L', bound: 'bicarbonate' },
      // spec-v1150: Winter's formula produces the EXPECTED PaCO2 from the
      // bicarbonate; the measured one is only for the comparison that names a
      // secondary disorder. The page label says "optional" and the library
      // returns the expected range without it.
      { dom: 'wf-paco2', arg: 'measuredPaco2', kind: 'number', label: 'Measured PaCO2 (optional; only for the compensation comparison)', unit: 'mmHg', bound: 'paCO2' },
    ],
  },
  {
    id: 'shock-index',
    summary: 'Perfusion panel: shock index (HR/SBP, concerning >= 0.9), modified shock index (HR/MAP), MAP, and pulse pressure from SBP/DBP/HR.',
    compute: (a) => {
      // spec-v1045: each output is computed only when its own inputs are present.
      // The libraries throw on a missing argument, so a panel that means to
      // return "whichever of these four I can" has to check first.
      const have = (...vs) => vs.every((v) => v !== null && v !== undefined && v !== '');
      const mapV = have(a.sbp, a.dbp) ? C.map({ sbp: a.sbp, dbp: a.dbp }) : null;
      const pulsePressure = have(a.sbp, a.dbp) ? F.pulsePressure({ sbp: a.sbp, dbp: a.dbp }) : null;
      const shockIndex = have(a.hr, a.sbp) ? F.shockIndex({ hr: a.hr, sbp: a.sbp }) : null;
      const modifiedShockIndex = have(a.hr, a.sbp, a.dbp)
        ? F.modifiedShockIndex({ hr: a.hr, sbp: a.sbp, dbp: a.dbp }) : null;
      if (mapV == null && shockIndex == null) return null;
      // spec-v1558: the obstetric-hemorrhage bands (El Ayadi 2016), only when asked for.
      const ob = a.bands === 'obstetric' && shockIndex != null ? obstetricShockBand(shockIndex) : null;
      return { map: mapV, pulsePressure, shockIndex, modifiedShockIndex, ...(ob ? { obstetricBand: ob.band } : {}) };
    },
    fields: [
      // spec-v1045: the systolic pressure is in all four outputs and stays
      // required. The diastolic gives the MAP, the pulse pressure and the
      // modified shock index; the heart rate gives the two shock indices. An
      // agent with a pressure and a pulse gets the shock index without having to
      // invent a diastolic.
      { dom: 'si-sbp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 'si-dbp', arg: 'dbp', kind: 'number', label: 'Diastolic BP', unit: 'mmHg', bound: 'dbp' },
      { dom: 'si-hr', arg: 'hr', kind: 'number', label: 'Heart rate', unit: 'bpm', bound: 'hr' },
      { dom: 'si-ob', arg: 'bands', kind: 'enum', label: 'Shock index bands', values: ['general', 'obstetric'] },
    ],
  },
  {
    id: 'bw-bsa-suite',
    summary: 'Body-weight panel: ideal body weight (Devine), adjusted body weight (IBW + 0.4 x excess, the rule on the tobramycin label), percent of ideal body weight, and BSA by Mosteller and Du Bois.',
    compute: (a) => {
      // spec-v2032: under 60 in the Devine weight is not defined; the body-surface areas still are.
      const short = a.heightInches != null && a.heightInches < F.DEVINE_MIN_IN && (a.sex === 'M' || a.sex === 'F');
      const ibw = short ? null : F.ibwDevine({ heightInches: a.heightInches, sex: a.sex });
      if (ibw == null && !short) return null;
      // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor. A blank weight stays allowed.
      { const f = a.actualKg == null ? null : boundsAdvisory('weightKg', a.actualKg); if (f) throw new RangeError(f); }
      const adjusted = short ? null : F.adjBW({ ibw, actualKg: a.actualKg });
      const heightCm = a.heightInches == null ? null : a.heightInches * 2.54;
      const bsaMosteller = heightCm == null ? null : C.bsaMosteller({ weightKg: a.actualKg, heightCm });
      const bsaDuBois = heightCm == null ? null : C.bsaDuBois({ weightKg: a.actualKg, heightCm });
      const percentOfIbw = a.actualKg == null || short ? null : Math.round((a.actualKg / ibw) * 100);
      return short
        ? { ibw, adjusted, percentOfIbw, bsaMosteller, bsaDuBois, note: F.DEVINE_SHORT }
        : { ibw, adjusted, percentOfIbw, bsaMosteller, bsaDuBois };
    },
    fields: [
      { dom: 'bw-hin', arg: 'heightInches', kind: 'number', required: true, label: 'Height', unit: 'inches', min: 17.71653544, max: 98.42519682 },
      { dom: 'bw-kg', arg: 'actualKg', kind: 'number', required: true, label: 'Actual weight', unit: 'kg', bound: 'weightKg' },
      { dom: 'bw-sex', arg: 'sex', kind: 'enum', values: ['M', 'F'], required: true, label: 'Sex' },
    ],
  },
  {
    id: 'fena-feurea',
    summary: 'Fractional excretion of sodium (FENa, %) and of urea (FEUrea, %) for AKI workup; FENa < 1% / FEUrea < 35% suggest a prerenal state.',
    compute: (a) => {
      const feNa = F.feNa({ urineNa: a.urineNa, plasmaNa: a.plasmaNa, urineCr: a.urineCr, plasmaCr: a.plasmaCr });
      const feUrea = F.feUrea({ urineUrea: a.urineUrea, plasmaUrea: a.plasmaUrea, urineCr: a.urineCr, plasmaCr: a.plasmaCr });
      return feNa == null && feUrea == null ? null : { feNaPct: feNa, feUreaPct: feUrea };
    },
    fields: [
      // spec-v1045: the two creatinines are in both fractions and stay required.
      // The sodium pair is FeNa's alone and the urea pair FeUrea's, and `compute`
      // already returns whichever fraction it can -- which matters here, because
      // FeUrea exists precisely for the patient who has had a diuretic and whose
      // FeNa is not interpretable.
      { dom: 'fn-una', arg: 'urineNa', kind: 'number', label: 'Urine sodium', unit: 'mEq/L' },
      { dom: 'fn-pna', arg: 'plasmaNa', kind: 'number', label: 'Plasma sodium', unit: 'mEq/L', bound: 'sodium' },
      { dom: 'fn-ucr', arg: 'urineCr', kind: 'number', required: true, label: 'Urine creatinine', unit: 'mg/dL', bound: 'urineCreatinine' },
      { dom: 'fn-pcr', arg: 'plasmaCr', kind: 'number', required: true, label: 'Plasma creatinine', unit: 'mg/dL', bound: 'scr' },
      { dom: 'fu-uu', arg: 'urineUrea', kind: 'number', label: 'Urine urea', unit: 'mg/dL' },
      { dom: 'fu-pu', arg: 'plasmaUrea', kind: 'number', label: 'Plasma urea (BUN)', unit: 'mg/dL', bound: 'bun' },
    ],
  },
  {
    id: 'maint-fluids',
    summary: 'Maintenance IV fluid rate by 4-2-1 rule (4 mL/kg/hr first 10 kg + 2 next 10 kg + 1 over 20 kg).',
    // Expose the per-tier breakdown alongside the total so the JSON shows the
    // 4-2-1 derivation the rendered tile prints.
    compute: (a) => {
      const mlPerHour = F.maintenanceFluids(a);
      if (mlPerHour == null) return null;
      const w = a.weightKg;
      const first10 = Math.min(w, 10) * 4;
      const next10 = Math.max(0, Math.min(w, 20) - 10) * 2;
      const above20 = Math.max(0, w - 20) * 1;
      return { mlPerHour, tiers: { first10kg: first10, next10kg: next10, above20kg: above20 } };
    },
    fields: [
      { dom: 'mf-w', arg: 'weightKg', kind: 'number', required: true, label: 'Weight', unit: 'kg', bound: 'weightKg' },
    ],
  },
  {
    id: 'fib4',
    summary: 'FIB-4 hepatic fibrosis index (Sterling 2006) = age*AST/(platelets*sqrt(ALT)). <1.45 low, >3.25 high risk of advanced fibrosis.',
    compute: F.fib4,
    fields: [
      { dom: 'fib4-age', concept: 'age', arg: 'ageYears', kind: 'number', required: true, label: 'Age', unit: 'years', bound: 'ageYears', exclusiveMin: true },
      { dom: 'fib4-ast', concept: 'ast', arg: 'ast', kind: 'number', required: true, label: 'AST', unit: 'U/L', bound: 'ast' },
      { dom: 'fib4-alt', concept: 'alt', arg: 'alt', kind: 'number', required: true, label: 'ALT', unit: 'U/L', bound: 'alt' },
      { dom: 'fib4-plt', concept: 'platelets', arg: 'plateletsK', kind: 'number', required: true, label: 'Platelets', unit: 'x10^9/L', bound: 'platelets', exclusiveMin: true },
    ],
  },
  {
    id: 'apri',
    summary: 'AST-to-platelet ratio index (Wai 2003) = (AST/AST-ULN)*100/platelets. Wai 2003 thresholds: significant fibrosis ruled out at 0.5 or below and ruled in above 1.5; cirrhosis ruled out at 1.0 or below and ruled in above 2.0; between them is indeterminate.',
    compute: F.apri,
    fields: [
      { dom: 'apri-ast', concept: 'ast', arg: 'ast', kind: 'number', required: true, label: 'AST', unit: 'U/L', bound: 'ast' },
      { dom: 'apri-uln', arg: 'astUln', kind: 'number', required: true, label: 'AST upper limit of normal', unit: 'U/L' },
      { dom: 'apri-plt', concept: 'platelets', arg: 'plateletsK', kind: 'number', required: true, label: 'Platelets', unit: 'x10^9/L', bound: 'platelets', exclusiveMin: true },
    ],
  },
  {
    id: 'rox',
    summary: 'ROX index (Roca 2019) = (SpO2/FiO2)/respiratory rate; predicts HFNC success. >=4.88 favorable.',
    compute: F.rox,
    fields: [
      { dom: 'rx-spo2', arg: 'spo2', kind: 'number', required: true, label: 'SpO2', unit: '%', min: 0, max: 100, exclusiveMin: true },
      { dom: 'rx-fio2', arg: 'fio2', kind: 'number', min: 0, max: 1, exclusiveMin: true, required: true, label: 'FiO2 (0-1)' },
      { dom: 'rx-rr', arg: 'rr', kind: 'number', required: true, label: 'Respiratory rate', unit: 'breaths/min', bound: 'rr' },
      // spec-v1154: spec-v1131 taught this to ask for the timepoint only in the
      // range where the timepoint decides -- the success cutoff is >= 4.88 at every
      // timepoint and a score under 2.85 is failure-predicting at every one, so the
      // hour matters only between them. Declared required, the agent surface refused
      // even the calls the hour cannot change.
      { dom: 'rx-hr', arg: 'hoursAfterStart', kind: 'enum', values: ['2', '6', '12'], label: 'Hours after HFNC start (needed only where the timepoint decides)' },
    ],
  },
  {
    id: 'vis',
    summary: 'Vasoactive-inotropic score (Gaies 2010) and inotrope score (Wernovsky 1995) from vasoactive drug doses.',
    compute: F.vis,
    fields: [
      { dom: 'vs-dop', arg: 'dopamine', kind: 'number', required: true, label: 'Dopamine', unit: 'mcg/kg/min' },
      { dom: 'vs-dob', arg: 'dobutamine', kind: 'number', required: true, label: 'Dobutamine', unit: 'mcg/kg/min' },
      { dom: 'vs-epi', arg: 'epinephrine', kind: 'number', required: true, label: 'Epinephrine', unit: 'mcg/kg/min' },
      { dom: 'vs-ne', arg: 'norepinephrine', kind: 'number', required: true, label: 'Norepinephrine', unit: 'mcg/kg/min' },
      { dom: 'vs-mil', arg: 'milrinone', kind: 'number', required: true, label: 'Milrinone', unit: 'mcg/kg/min' },
      { dom: 'vs-vaso', arg: 'vasopressin', kind: 'number', required: true, label: 'Vasopressin', unit: 'units/kg/min' },
    ],
  },
];
