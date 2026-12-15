// spec-v183 MCP waves 54-55: adapters for the foundational core in
// lib/clinical.js - the Group E clinical-math tiles (BMI, BSA, MAP, anion gap,
// corrected Ca/Na, A-a gradient, eGFR / Cockcroft-Gault, pack-years, QTc, P/F
// ratio), the Group F drip-rate / weight-dose / concentration-rate math (wave
// 54), and the Group G bedside scoring core (GCS, APGAR, ABG interpretation,
// Wells PE / DVT, CHA2DS2-VASc, HAS-BLED, NIHSS; wave 55). dom keys mirror
// views/group-e.js, views/group-f.js, and views/group-g.js; unit-selector
// companions are omitted - each numeric input is documented in its canonical
// (default) unit.

import * as F from '../../lib/clinical.js';
import { DRUGS as CG_LABEL_DRUGS, crclForLabel } from '../../lib/crcl-label-weight-v1632.js';
import * as V4 from '../../lib/clinical-v4.js';
import { boundsAdvisory } from '../../lib/bounds.js';
import { gradeFault } from '../../lib/num.js';

export default [
  {
    id: 'unit-converter',
    summary: 'General healthcare unit converter: weight (kg/g/mg/lb/oz), volume (mL/L/fl_oz/cup), temperature (C/F/K), radioactivity (Bq/kBq/MBq/GBq/Ci/mCi/uCi), dose equivalent (Sv/mSv/rem/mrem) and absorbed dose (Gy/cGy/mGy/rad). The result echoes the inputs so the JSON is self-describing.',
    // The lib call is positional (convert(value, from, to, kind)), not a
    // named-object call; the wrapper maps the flat args onto that order.
    compute: (a) => {
      const converted = F.convert(a.value, a.from, a.to, a.kind);
      return converted == null ? null : { value: a.value, from: a.from, to: a.to, converted };
    },
    fields: [
      { dom: 'kind', arg: 'kind', kind: 'enum', values: ['weight', 'volume', 'temperature', 'activity', 'dose-equivalent', 'absorbed-dose'], required: true, label: 'Quantity kind' },
      { dom: 'val', arg: 'value', kind: 'number', required: true, label: 'Value to convert' },
      { dom: 'from', arg: 'from', kind: 'string', required: true, label: 'From unit (e.g. kg, mL, C, mCi, rem)' },
      { dom: 'to', arg: 'to', kind: 'string', required: true, label: 'To unit (e.g. lb, L, F, MBq, mSv)' },
    ],
  },
  {
    id: 'bmi',
    summary: 'Body mass index = weight(kg) / height(m)^2, with WHO category. Threshold: >=25 overweight, >=30 obese.',
    compute: F.bmi,
    fields: [
      { dom: 'w', concept: 'body-weight', arg: 'weightKg', kind: 'number', required: true, label: 'Weight', unit: 'kg', bound: 'weightKg' },
      // spec-v1801: the ceiling the library gained in the same spec. The floor stays the mathematical one
      // (0.01 m, since the height is squared in the denominator); the envelope's 0.45 is an advisory beside
      // the result, which is the choice spec-v53 made and this does not change.
      { dom: 'h', concept: 'body-height', arg: 'heightM', kind: 'number', required: true, label: 'Height', unit: 'm', min: 0.01, max: 2.5 },
    ],
  },
  {
    id: 'bsa',
    summary: 'Body surface area by both Du Bois (0.007184 x W^0.425 x H^0.725) and Mosteller (sqrt(W x H / 3600)) from weight (kg) and height (cm).',
    // The tile reports both formulas side by side; the wrapper composes the
    // two pure lib functions over the same argument object.
    compute: (a) => {
      const duBois = F.bsaDuBois(a);
      const mosteller = F.bsaMosteller(a);
      return duBois == null && mosteller == null ? null : { duBois, mosteller, unit: 'm^2' };
    },
    fields: [
      { dom: 'w', arg: 'weightKg', kind: 'number', required: true, label: 'Weight', unit: 'kg', bound: 'weightKg' },
      { dom: 'h', arg: 'heightCm', kind: 'number', required: true, label: 'Height', unit: 'cm', bound: 'heightM', boundScale: 100 },
    ],
  },
  {
    id: 'map',
    summary: 'Mean arterial pressure = (SBP + 2*DBP)/3.',
    compute: F.map,
    fields: [
      { dom: 's', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 'd', arg: 'dbp', kind: 'number', required: true, label: 'Diastolic BP', unit: 'mmHg', bound: 'dbp' },
    ],
  },
  {
    id: 'anion-gap',
    summary: 'Serum anion gap = Na - (Cl + HCO3), with optional albumin correction. Normal roughly 8-12 mEq/L.',
    compute: F.anionGap,
    fields: [
      { dom: 'na', concept: 'sodium', arg: 'sodium', kind: 'number', required: true, label: 'Sodium', unit: 'mEq/L', bound: 'sodium' },
      { dom: 'cl', concept: 'chloride', arg: 'chloride', kind: 'number', required: true, label: 'Chloride', unit: 'mEq/L', bound: 'chloride' },
      { dom: 'hco3', concept: 'bicarbonate', arg: 'bicarbonate', kind: 'number', required: true, label: 'Bicarbonate', unit: 'mEq/L', bound: 'bicarbonate' },
      // spec-v1150: the albumin is the OPTIONAL correction term -- the summary
      // above says so, the page label says "Albumin (optional)", and the library
      // returns the uncorrected gap without it. Declared required, the agent
      // surface refused every call the browser answers.
      { dom: 'alb', concept: 'albumin', arg: 'albuminGdl', kind: 'number', label: 'Albumin (optional; omit for the uncorrected gap)', unit: 'g/dL', bound: 'albumin' },
    ],
  },
  {
    id: 'corrected-calcium',
    summary: 'Albumin-corrected calcium = measured Ca + 0.8*(4.0 - albumin). Returns a single number (mg/dL).',
    compute: F.correctedCalcium,
    fields: [
      { dom: 'ca', concept: 'calcium', arg: 'measuredCa', kind: 'number', required: true, label: 'Measured calcium', unit: 'mg/dL', bound: 'calcium' },
      { dom: 'alb', concept: 'albumin', arg: 'albuminGdl', kind: 'number', required: true, label: 'Albumin', unit: 'g/dL', bound: 'albumin' },
    ],
  },
  {
    id: 'corrected-sodium',
    summary: 'Glucose-corrected sodium (hyperglycemia) by Katz 1973 (factor 1.6) and Hillier 1999 (factor 2.4). Returns naBy1_6 and naBy2_4.',
    // Echo the two correction factors so the JSON names which coefficient
    // produced each value.
    compute: (a) => {
      const r = F.correctedSodium(a);
      return r == null ? null : { ...r, katzFactor: 1.6, hillierFactor: 2.4 };
    },
    fields: [
      { dom: 'na', arg: 'measuredNa', kind: 'number', required: true, label: 'Measured sodium', unit: 'mEq/L', bound: 'sodium' },
      { dom: 'g', arg: 'glucose', kind: 'number', required: true, label: 'Glucose', unit: 'mg/dL', bound: 'glucose' },
    ],
  },
  {
    id: 'aa-gradient',
    summary: 'Alveolar-arterial oxygen gradient: PAO2 = FiO2*(760-47) - PaCO2/0.8, A-a = PAO2 - PaO2.',
    compute: F.aaGradient,
    fields: [
      { dom: 'fio2', arg: 'fio2', kind: 'number', min: 0.21, max: 1, required: true, label: 'FiO2 (0.21-1)' },
      { dom: 'paco2', arg: 'paco2', kind: 'number', required: true, label: 'PaCO2', unit: 'mmHg', bound: 'paCO2' },
      { dom: 'pao2', arg: 'pao2', kind: 'number', required: true, label: 'PaO2', unit: 'mmHg', bound: 'paO2' },
    ],
  },
  {
    id: 'egfr',
    summary: 'Estimated GFR by CKD-EPI 2021 race-free equation from creatinine, age, sex (mL/min/1.73m^2). With height and weight it also returns eGFR in mL/min (multiplied by BSA and divided by 1.73), the form FDA guidance (March 2024) says to use for drug dosing.',
    compute: (a) => {
      // spec-v1758: an envelope lib/bounds.js already declares; the field was blank in the worked example, so no finder had driven it.
      // An entered height or weight was only checked when the other came with it. Height is in cm; the envelope is in metres.
      for (const [key, v] of [['heightM', a.heightCm == null || a.heightCm === '' ? null : Number(a.heightCm) / 100], ['weightKg', a.weightKg == null || a.weightKg === '' ? null : Number(a.weightKg)]]) {
        const f = v == null ? null : boundsAdvisory(key, v); if (f) throw new RangeError(f);
      }
      const egfr = F.egfrCkdEpi2021(a);
      if (egfr == null) return null;
      const out = { egfr, unit: 'mL/min/1.73m^2' };
      const has = (v) => v !== null && v !== undefined && v !== '' && Number(v) > 0;
      if (has(a.heightCm) && has(a.weightKg)) {
        const d = F.deIndexEgfr({ egfr, heightCm: Number(a.heightCm), weightKg: Number(a.weightKg) });
        out.egfrMlMin = d.egfrMlMin; out.bsaM2 = d.bsa;
      }
      return out;
    },
    fields: [
      { dom: 'scr', concept: 'creatinine', arg: 'scr', kind: 'number', required: true, label: 'Serum creatinine', unit: 'mg/dL', bound: 'scr' },
      { dom: 'age', concept: 'age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', bound: 'ageYears' },
      { dom: 'sex', concept: 'sex', arg: 'sex', kind: 'enum', values: ['M', 'F'], required: true, label: 'Sex' },
      { dom: 'egfr-h', concept: 'body-height', arg: 'heightCm', kind: 'number', required: false, label: 'Height (optional; with weight gives eGFR in mL/min)', unit: 'cm' },
      { dom: 'egfr-w', concept: 'body-weight', arg: 'weightKg', kind: 'number', required: false, label: 'Weight (optional)', unit: 'kg' },
    ],
  },
  {
    id: 'cockcroft-gault',
    summary: 'Cockcroft-Gault creatinine clearance from age, weight, creatinine, sex (mL/min), on the weight as entered. With a height it returns the clearance on actual, ideal (Devine) and adjusted (0.4) weight, because drug labels differ on which weight to use, with what Winter 2012 found for each. The creatinine is never rounded up.',
    compute: (a) => {
      // spec-v1759: a negative height answered exactly as 0 (no height, so no ideal/adjusted rows) -- a sign
      // slip read as a blank. Refused by name; a blank height stays optional.
      { const f = gradeFault([['the height in cm', a.heightCm, 0, Infinity]]); if (f) throw new RangeError(f); }
      const hasHeight = a.heightCm !== null && a.heightCm !== undefined && a.heightCm !== '' && Number(a.heightCm) > 0;
      const hasDrug = a.drug !== null && a.drug !== undefined && String(a.drug).trim() !== '';
      if (!hasHeight && !hasDrug) return F.cockcroftGault(a);
      // spec-v1632 backfill 5: the weight the chosen drug's label names.
      if (!hasHeight) {
        const crcl = F.cockcroftGault(a);
        return { crcl, unit: 'mL/min', forLabel: crclForLabel({ drug: a.drug, byWeight: { actual: crcl }, weightKg: Number(a.weightKg) }) };
      }
      const w = F.cockcroftGaultByWeight({ ...a, heightCm: Number(a.heightCm) });
      const out = { crcl: w.actual, unit: 'mL/min', byWeight: { actual: w.actual, ideal: w.ideal, adjusted: w.adjusted }, idealKg: w.idealKg, adjustedKg: w.adjustedKg, note: w.note };
      if (Number(a.scr) < 1) out.creatinineNote = F.CG_LOW_SCR_NOTE;
      if (hasDrug) out.forLabel = crclForLabel({ drug: a.drug, byWeight: w, weightKg: Number(a.weightKg), heightCm: Number(a.heightCm) });
      return out;
    },
    fields: [
      { dom: 'age', concept: 'age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', bound: 'ageYears' },
      { dom: 'w', concept: 'body-weight', arg: 'weightKg', kind: 'number', required: true, label: 'Weight', unit: 'kg', bound: 'weightKg' },
      { dom: 'scr', concept: 'creatinine', arg: 'scr', kind: 'number', required: true, label: 'Serum creatinine', unit: 'mg/dL', bound: 'scr' },
      { dom: 'sex', concept: 'sex', arg: 'sex', kind: 'enum', values: ['M', 'F'], required: true, label: 'Sex' },
      { dom: 'cg-h', concept: 'body-height', arg: 'heightCm', kind: 'number', required: false, label: 'Height (optional; gives ideal- and adjusted-weight results)', unit: 'cm' },
      { dom: 'cg-drug', arg: 'drug', kind: 'enum', values: CG_LABEL_DRUGS.map((d) => d.value), required: false, label: 'For which drug\'s label (optional): returns the clearance on the weight that label names' },
    ],
  },
  {
    id: 'pack-years',
    summary: 'Cigarette pack-years = packs per day * years smoked.',
    compute: F.packYears,
    fields: [
      { dom: 'p', arg: 'packsPerDay', kind: 'number', required: true, label: 'Packs per day' },
      { dom: 'y', arg: 'years', kind: 'number', required: true, label: 'Years smoked' },
    ],
  },
  {
    id: 'qtc',
    summary: 'Corrected QT by Bazett, Fridericia, Framingham, and Hodges from QT interval and heart rate.',
    compute: F.qtc,
    fields: [
      { dom: 'qt', arg: 'qtMs', kind: 'number', required: true, label: 'QT interval', unit: 'ms', bound: 'qtMs' },
      { dom: 'hr', arg: 'hrBpm', kind: 'number', required: true, label: 'Heart rate', unit: 'bpm', bound: 'hr' },
    ],
  },
  {
    id: 'pf-ratio',
    summary: 'PaO2/FiO2 ratio with ARDS severity category (<=300 mild, <=200 moderate, <=100 severe).',
    compute: F.pfRatio,
    fields: [
      { dom: 'pao2', arg: 'pao2', kind: 'number', required: true, label: 'PaO2', unit: 'mmHg', bound: 'paO2' },
      { dom: 'fio2', arg: 'fio2', kind: 'number', min: 0.01, max: 1, required: true, label: 'FiO2 (0.01-1)' },
    ],
  },
  {
    id: 'corrected-ca-na',
    summary: 'Combined electrolyte-correction panel: albumin-corrected calcium plus glucose-corrected sodium (Katz factor 1.6 and Hillier factor 2.4).',
    compute: (a) => {
      // spec-v1045: each half is computed only when ITS OWN pair is present. The
      // library functions throw on a missing argument rather than returning null,
      // so the `== null` test below never described what actually happened -- and
      // with every field declared required, nothing reached it anyway. Errors
      // other than absence still propagate: this checks for a value that is not
      // there, it does not swallow a value that is wrong.
      const have = (...vs) => vs.every((v) => v !== null && v !== undefined && v !== '');
      const correctedCa = have(a.measuredCa, a.albuminGdl)
        ? F.correctedCalcium({ measuredCa: a.measuredCa, albuminGdl: a.albuminGdl }) : null;
      const correctedNa = have(a.measuredNa, a.glucose)
        ? F.correctedSodium({ measuredNa: a.measuredNa, glucose: a.glucose }) : null;
      return correctedCa == null && correctedNa == null ? null : { correctedCa, correctedNa };
    },
    // spec-v1045: none of the four is required on its own. This is two
    // independent corrections in one tile -- calcium needs the albumin, sodium
    // needs the glucose -- and `compute` above already returns whichever half it
    // can. Declaring all four required meant an agent holding a sodium and a
    // glucose was refused a corrected sodium the browser computes happily; when
    // neither pair is complete, compute returns null and the caller gets
    // INCOMPLETE.
    fields: [
      { dom: 'ca', arg: 'measuredCa', kind: 'number', label: 'Measured calcium', unit: 'mg/dL', bound: 'calcium' },
      { dom: 'cca-alb', arg: 'albuminGdl', kind: 'number', label: 'Albumin', unit: 'g/dL', bound: 'albumin' },
      { dom: 'csna-na', arg: 'measuredNa', kind: 'number', label: 'Measured sodium', unit: 'mEq/L', bound: 'sodium' },
      { dom: 'glu', arg: 'glucose', kind: 'number', label: 'Glucose', unit: 'mg/dL', bound: 'glucose' },
    ],
  },
  {
    id: 'aa-pf-suite',
    summary: 'Combined oxygenation panel: A-a gradient, the age-expected A-a gradient (age/4 + 4), and the PaO2/FiO2 ratio with ARDS category.',
    compute: (a) => {
      // spec-v1045: see corrected-ca-na. The A-a gradient needs the PaCO2; the
      // P/F ratio does not.
      const have = (...vs) => vs.every((v) => v !== null && v !== undefined && v !== '');
      // spec-v1406: the ageYears envelope lib/bounds.js declares; an age of 1300 gave an expected A-a of 329.
      const ageFault = boundsAdvisory('ageYears', a.age);
      if (ageFault) throw new RangeError(ageFault);
      const aa = have(a.fio2, a.paco2, a.pao2) ? F.aaGradient({ fio2: a.fio2, paco2: a.paco2, pao2: a.pao2 }) : null;
      const pf = have(a.pao2, a.fio2) ? F.pfRatio({ pao2: a.pao2, fio2: a.fio2 }) : null;
      if (aa == null && pf == null) return null;
      // The renderer computes the age-expected gradient inline as age/4 + 4.
      const expectedAaForAge = a.age == null ? null : a.age / 4 + 4;
      return { aaGradient: aa, expectedAaForAge, pfRatio: pf };
    },
    // spec-v1045: PaO2 and FiO2 feed both outputs and stay required. The PaCO2
    // is only in the A-a gradient and the age only in the age-expected value, so
    // an agent with a blood gas and no age still gets a P/F ratio.
    fields: [
      { dom: 'sf-fio2', arg: 'fio2', kind: 'number', min: 0.21, max: 1, required: true, label: 'FiO2 (0.21-1)' },
      { dom: 'sf-pao2', arg: 'pao2', kind: 'number', required: true, label: 'PaO2', unit: 'mmHg', bound: 'paO2' },
      { dom: 'sf-paco2', arg: 'paco2', kind: 'number', label: 'PaCO2', unit: 'mmHg', bound: 'paCO2' },
      { dom: 'sf-age', arg: 'age', kind: 'number', label: 'Age', unit: 'years', bound: 'ageYears' },
    ],
  },
  {
    id: 'egfr-suite',
    summary: 'Renal-function panel: CKD-EPI 2021 eGFR, MDRD eGFR, and Cockcroft-Gault creatinine clearance side by side. With height and weight it adds CKD-EPI in mL/min (x BSA / 1.73), the form FDA guidance (March 2024) says to use for drug dosing, and Cockcroft-Gault on ideal and adjusted weight.',
    compute: (a) => {
      // spec-v1045: Cockcroft-Gault is the only one of the three that needs a
      // weight, and it was holding the other two hostage.
      const have = (...vs) => vs.every((v) => v !== null && v !== undefined && v !== '');
      // spec-v1759: a negative height answered exactly as 0 (the mL/min and ideal/adjusted rows dropped) -- a
      // sign slip read as a blank. Refused by name; a blank height stays optional.
      { const f = gradeFault([['the height in cm', a.heightCm, 0, Infinity]]); if (f) throw new RangeError(f); }
      const ckdEpi2021 = F.egfrCkdEpi2021({ scr: a.scr, age: a.age, sex: a.sex });
      const mdrd = V4.egfrMdrd({ scr: a.scr, age: a.age, sex: a.sex });
      const cockcroftGault = have(a.weightKg)
        ? F.cockcroftGault({ age: a.age, weightKg: a.weightKg, scr: a.scr, sex: a.sex }) : null;
      if (ckdEpi2021 == null && mdrd == null && cockcroftGault == null) return null;
      const out = { ckdEpi2021, mdrd, cockcroftGault };
      // spec-v1641 row 23: CKD-EPI in mL/min when height and weight are both given.
      if (ckdEpi2021 != null && have(a.weightKg, a.heightCm) && Number(a.weightKg) > 0 && Number(a.heightCm) > 0) {
        out.ckdEpi2021MlMin = F.deIndexEgfr({ egfr: ckdEpi2021, heightCm: Number(a.heightCm), weightKg: Number(a.weightKg) }).egfrMlMin;
      }
      // spec-v1641 row 24: with a height, Cockcroft-Gault on ideal and adjusted weight too, as the
      // standalone cockcroft-gault tile gives it, since drug labels differ on the weight.
      if (cockcroftGault != null && have(a.heightCm) && Number(a.heightCm) > 0) {
        const w = F.cockcroftGaultByWeight({ age: a.age, weightKg: a.weightKg, heightCm: Number(a.heightCm), scr: a.scr, sex: a.sex });
        Object.assign(out, { cockcroftGaultIdeal: w.ideal, idealWeightKg: w.idealKg, cockcroftGaultAdjusted: w.adjusted, adjustedWeightKg: w.adjustedKg, weightNote: w.note });
      }
      return out;
    },
    fields: [
      { dom: 'es-scr', concept: 'creatinine', arg: 'scr', kind: 'number', required: true, label: 'Serum creatinine', unit: 'mg/dL', bound: 'scr' },
      { dom: 'es-age', concept: 'age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', bound: 'ageYears' },
      // spec-v1045: the label already says it -- the weight is Cockcroft-Gault's
      // alone, so requiring it withheld both eGFRs from an agent that had no
      // weight to give.
      { dom: 'es-w', concept: 'body-weight', arg: 'weightKg', kind: 'number', label: 'Weight (Cockcroft-Gault; with height, CKD-EPI in mL/min)', unit: 'kg', bound: 'weightKg' },
      { dom: 'es-h', concept: 'body-height', arg: 'heightCm', kind: 'number', label: 'Height (optional; with weight gives CKD-EPI in mL/min)', unit: 'cm' },
      { dom: 'es-sex', concept: 'sex', arg: 'sex', kind: 'enum', values: ['M', 'F'], required: true, label: 'Sex' },
    ],
  },
  {
    id: 'drip-rate',
    summary: 'IV drip rate arithmetic: rate (mL/hr) = volume x 60 / duration, drops/min = volume x drop factor / duration. Returns mlPerHr and gttsPerMin.',
    compute: F.dripRate,
    fields: [
      { dom: 'v', arg: 'volumeMl', kind: 'number', required: true, label: 'Volume', unit: 'mL' },
      { dom: 't', arg: 'durationMin', kind: 'number', required: true, label: 'Duration', unit: 'minutes', min: 0.001 },
      { dom: 'df', arg: 'dropFactor', kind: 'number', required: true, label: 'Drop factor', unit: 'gtts/mL', min: 1 },
    ],
  },
  {
    id: 'weight-dose',
    summary: 'Weight-based total dose: total = weight (kg) x per-kg dose. Standard formulary arithmetic; the dose-unit text is display-only.',
    compute: F.weightDose,
    fields: [
      { dom: 'w', arg: 'weightKg', kind: 'number', required: true, label: 'Weight', unit: 'kg', bound: 'weightKg' },
      { dom: 'd', arg: 'dosePerKg', kind: 'number', required: true, label: 'Dose per kg' },
      // spec-v1155: the unit is a display LABEL and no part of the arithmetic --
      // weight x dose per kg is the whole calculation. The page falls back to
      // "units" and prints it, so the reading says what it used.
      { dom: 'u', arg: 'unit', kind: 'string', label: 'Dose unit for the printed total (e.g. mg/kg; defaults to "units")' },
    ],
  },
  {
    id: 'conc-rate',
    summary: 'Converts an ordered drug dose (mcg/kg/min, mcg/min, mcg/hr, mg/min, mg/hr, units/hr, units/min) plus bag concentration (mg/mL, mcg/mL or units/mL) into a pump rate in mL/hr. A dose in units needs a bag in units/mL. Standard infusion math.',
    // Echo the dose / weight / concentration inputs (with the mg/mL -> mcg/mL
    // definitional restatement the tile prints) so the JSON is self-describing.
    compute: (a) => {
      const r = F.concentrationToRate(a);
      if (r == null) return null;
      const concentrationUgPerMl = a.concentrationValue == null ? null
        : a.concentrationUnit === 'mg/mL' ? a.concentrationValue * 1000
          : a.concentrationUnit === 'mcg/mL' ? a.concentrationValue : null;
      return { ...r, doseValue: a.doseValue, doseUnit: a.doseUnit, weightKg: a.weightKg, concentrationUgPerMl };
    },
    fields: [
      { dom: 'dv', arg: 'doseValue', kind: 'number', required: true, label: 'Dose value' },
      { dom: 'du', arg: 'doseUnit', kind: 'enum', values: ['mcg/kg/min', 'mcg/min', 'mcg/hr', 'mg/min', 'mg/hr', 'units/hr', 'units/min'], required: true, label: 'Dose unit' },
      { dom: 'w', arg: 'weightKg', kind: 'number', required: true, label: 'Patient weight (if dose per kg)', unit: 'kg' },
      { dom: 'cv', arg: 'concentrationValue', kind: 'number', required: true, label: 'Concentration value' },
      { dom: 'cu', arg: 'concentrationUnit', kind: 'enum', values: ['mg/mL', 'mcg/mL', 'units/mL'], required: true, label: 'Concentration unit' },
    ],
  },

  // --- wave 55: the Group G bedside scoring core (views/group-g.js) --------
  {
    id: 'gcs',
    summary: 'Glasgow Coma Scale: eye opening (1-4) + best verbal (1-5) + best motor (1-6); total 3-15 with severity band (>=13 mild, 9-12 moderate, <=8 severe).',
    compute: F.gcs,
    fields: [
      { dom: 'eye', arg: 'eye', kind: 'number', min: 1, max: 4, required: true, label: 'Eye opening (1-4)' },
      { dom: 'verbal', arg: 'verbal', kind: 'number', min: 1, max: 5, required: true, label: 'Best verbal response (1-5)' },
      { dom: 'motor', arg: 'motor', kind: 'number', min: 1, max: 6, required: true, label: 'Best motor response (1-6)' },
    ],
  },
  {
    id: 'apgar',
    summary: 'APGAR newborn assessment: appearance, pulse, grimace, activity, respiration each scored 0-2; total 0-10 (<4 severely depressed, 4-6 moderately depressed, >=7 normal).',
    compute: F.apgar,
    fields: [
      { dom: 'appearance', arg: 'appearance', kind: 'number', min: 0, max: 2, required: true, label: 'Appearance / color (0-2)' },
      { dom: 'pulse', arg: 'pulse', kind: 'number', min: 0, max: 2, required: true, label: 'Pulse (0-2)' },
      { dom: 'grimace', arg: 'grimace', kind: 'number', min: 0, max: 2, required: true, label: 'Grimace / reflex irritability (0-2)' },
      { dom: 'activity', arg: 'activity', kind: 'number', min: 0, max: 2, required: true, label: 'Activity / muscle tone (0-2)' },
      { dom: 'respiration', arg: 'respiration', kind: 'number', min: 0, max: 2, required: true, label: 'Respiration (0-2)' },
    ],
  },
  {
    id: 'abg',
    summary: 'Arterial blood gas interpretation: primary acid-base disorder from pH / PaCO2 / HCO3 with the expected-compensation note (Winter formula, Boston rules); optional PaO2 + FiO2 adds the A-a gradient and P/F ratio.',
    compute: F.abgInterpret,
    fields: [
      { dom: 'pH', arg: 'pH', kind: 'number', required: true, label: 'Arterial pH', min: 6, max: 8 },
      { dom: 'paco2', arg: 'paco2', kind: 'number', required: true, label: 'PaCO2', unit: 'mmHg', bound: 'paCO2' },
      { dom: 'hco3', arg: 'hco3', kind: 'number', required: true, label: 'HCO3', unit: 'mEq/L', bound: 'bicarbonate' },
      { dom: 'pao2', arg: 'pao2', kind: 'number', label: 'PaO2 (optional, enables oxygenation indices)', unit: 'mmHg' },
      { dom: 'fio2', arg: 'fio2', kind: 'number', min: 0, max: 1, label: 'FiO2 (0-1, optional, enables oxygenation indices)' },
    ],
  },
  {
    id: 'wells-pe',
    summary: 'Wells criteria for pulmonary embolism: clinical DVT signs (3), PE most likely (3), HR > 100 (1.5), immobilization/surgery (1.5), prior PE/DVT (1.5), hemoptysis (1), malignancy (1); three-tier probability (<2 low, 2-6 moderate, >6 high).',
    compute: F.wellsPe,
    fields: [
      { dom: 'clinicalDvtSigns', arg: 'clinicalDvtSigns', kind: 'bool', label: 'Clinical signs of DVT (3)' },
      { dom: 'peLikely', arg: 'peLikely', kind: 'bool', label: 'PE is most likely diagnosis (3)' },
      { dom: 'hrOver100', arg: 'hrOver100', kind: 'bool', label: 'Heart rate > 100 (1.5)' },
      { dom: 'immobilizationOrSurgery', arg: 'immobilizationOrSurgery', kind: 'bool', label: 'Immobilization or surgery in past 4 weeks (1.5)' },
      { dom: 'priorPeOrDvt', arg: 'priorPeOrDvt', kind: 'bool', label: 'Prior PE or DVT (1.5)' },
      { dom: 'hemoptysis', arg: 'hemoptysis', kind: 'bool', label: 'Hemoptysis (1)' },
      { dom: 'malignancy', arg: 'malignancy', kind: 'bool', label: 'Active malignancy (1)' },
    ],
  },
  {
    id: 'wells-dvt',
    summary: 'Wells criteria for deep vein thrombosis: nine 1-point findings (active cancer, paralysis, bedrest/surgery, vein tenderness, whole-leg swelling, calf > 3 cm, pitting edema, collateral veins, prior DVT) minus 2 if an alternative diagnosis is as likely; <1 low, 1-2 moderate, >=3 high.',
    compute: F.wellsDvt,
    fields: [
      { dom: 'activeCancer', arg: 'activeCancer', kind: 'bool', label: 'Active cancer (1)' },
      { dom: 'paralysis', arg: 'paralysis', kind: 'bool', label: 'Paralysis or recent leg immobilization (1)' },
      { dom: 'recentBedrest', arg: 'recentBedrest', kind: 'bool', label: 'Bedridden 3+ days or major surgery in 12 weeks (1)' },
      { dom: 'tendernessAlongVeins', arg: 'tendernessAlongVeins', kind: 'bool', label: 'Localized tenderness along deep vein system (1)' },
      { dom: 'entireLegSwollen', arg: 'entireLegSwollen', kind: 'bool', label: 'Entire leg swollen (1)' },
      { dom: 'calfSwellingGt3cm', arg: 'calfSwellingGt3cm', kind: 'bool', label: 'Calf swelling > 3 cm vs other leg (1)' },
      { dom: 'pittingEdema', arg: 'pittingEdema', kind: 'bool', label: 'Pitting edema confined to symptomatic leg (1)' },
      { dom: 'collateralVeins', arg: 'collateralVeins', kind: 'bool', label: 'Collateral superficial veins (1)' },
      { dom: 'priorDvt', arg: 'priorDvt', kind: 'bool', label: 'Previously documented DVT (1)' },
      { dom: 'alternativeDxAsLikely', arg: 'alternativeDxAsLikely', kind: 'bool', label: 'Alternative diagnosis as likely or more likely (-2)' },
    ],
  },
  {
    id: 'chads',
    summary: 'CHA2DS2-VASc atrial-fibrillation stroke-risk score: CHF (1), hypertension (1), age >= 75 (2), diabetes (1), prior stroke/TIA (2), vascular disease (1), age 65-74 (1), female sex (1); total 0-9. The result echoes the two doubled point weights (age >= 75 and prior stroke/TIA each score 2).',
    // Echo the two 2-point weights so the doubled criteria the score's own name
    // documents (the "2"s in CHA2DS2) appear in the JSON.
    compute: (a) => {
      const r = F.chadsVasc(a);
      return r == null ? null : { ...r, ageGte75Points: 2, strokeOrTiaPoints: 2 };
    },
    fields: [
      { dom: 'chf', arg: 'chf', kind: 'bool', label: 'Congestive heart failure (1)' },
      { dom: 'hypertension', arg: 'hypertension', kind: 'bool', label: 'Hypertension (1)' },
      { dom: 'ageGte75', arg: 'ageGte75', kind: 'bool', label: 'Age >= 75 (2)' },
      { dom: 'diabetes', arg: 'diabetes', kind: 'bool', label: 'Diabetes (1)' },
      { dom: 'strokeOrTia', arg: 'strokeOrTia', kind: 'bool', label: 'Prior stroke or TIA (2)' },
      { dom: 'vascularDisease', arg: 'vascularDisease', kind: 'bool', label: 'Vascular disease (1)' },
      { dom: 'ageGte65', arg: 'ageGte65', kind: 'bool', label: 'Age 65-74 (1)' },
      { dom: 'female', arg: 'female', kind: 'bool', label: 'Female sex (1)' },
    ],
  },
  {
    id: 'hasbled',
    summary: 'HAS-BLED bleeding-risk score on anticoagulation: hypertension, abnormal renal function, abnormal liver function, prior stroke, bleeding history, labile INR, age > 65, bleeding-predisposing drugs, alcohol >= 8 drinks/week (1 each); total 0-9 (0 low, 1-2 moderate, >=3 high).',
    compute: F.hasBled,
    fields: [
      { dom: 'hypertension', arg: 'hypertension', kind: 'bool', label: 'Hypertension (uncontrolled, SBP > 160) (1)' },
      { dom: 'abnormalRenal', arg: 'abnormalRenal', kind: 'bool', label: 'Abnormal renal function (1)' },
      { dom: 'abnormalLiver', arg: 'abnormalLiver', kind: 'bool', label: 'Abnormal liver function (1)' },
      { dom: 'stroke', arg: 'stroke', kind: 'bool', label: 'Prior stroke (1)' },
      { dom: 'bleedingHistory', arg: 'bleedingHistory', kind: 'bool', label: 'Bleeding history or predisposition (1)' },
      { dom: 'labileInr', arg: 'labileInr', kind: 'bool', label: 'Labile INR (1)' },
      { dom: 'ageGt65', arg: 'ageGt65', kind: 'bool', label: 'Age > 65 (1)' },
      { dom: 'drugs', arg: 'drugs', kind: 'bool', label: 'Drugs predisposing to bleeding, e.g. NSAIDs (1)' },
      { dom: 'alcohol', arg: 'alcohol', kind: 'bool', label: 'Alcohol >= 8 drinks/week (1)' },
    ],
  },
  {
    id: 'nihss',
    summary: 'NIH Stroke Scale: the 11 public-instrument items (LOC x3, gaze, visual fields, facial palsy, motor arm/leg as L+R sums, ataxia, sensory, language, dysarthria, extinction), each 0 to its item max; total 0-42 with severity band (0 none, 1-4 minor, 5-20 moderate, >=21 severe). Unscored items are treated as 0, matching the tile.',
    compute: F.nihss,
    fields: [
      { dom: '1a', arg: '1a', kind: 'number', min: 0, max: 3, label: '1a Level of consciousness (0-3)' },
      { dom: '1b', arg: '1b', kind: 'number', min: 0, max: 2, label: '1b LOC questions (0-2)' },
      { dom: '1c', arg: '1c', kind: 'number', min: 0, max: 2, label: '1c LOC commands (0-2)' },
      { dom: '2', arg: '2', kind: 'number', min: 0, max: 2, label: '2 Best gaze (0-2)' },
      { dom: '3', arg: '3', kind: 'number', min: 0, max: 3, label: '3 Visual fields (0-3)' },
      { dom: '4', arg: '4', kind: 'number', min: 0, max: 3, label: '4 Facial palsy (0-3)' },
      { dom: '5', arg: '5', kind: 'number', min: 0, max: 8, label: '5 Motor arm, sum of left + right (0-8)' },
      { dom: '6', arg: '6', kind: 'number', min: 0, max: 8, label: '6 Motor leg, sum of left + right (0-8)' },
      { dom: '7', arg: '7', kind: 'number', min: 0, max: 2, label: '7 Limb ataxia (0-2)' },
      { dom: '8', arg: '8', kind: 'number', min: 0, max: 2, label: '8 Sensory (0-2)' },
      { dom: '9', arg: '9', kind: 'number', min: 0, max: 3, label: '9 Best language (0-3)' },
      { dom: '10', arg: '10', kind: 'number', min: 0, max: 2, label: '10 Dysarthria (0-2)' },
      { dom: '11', arg: '11', kind: 'number', min: 0, max: 2, label: '11 Extinction and inattention (0-2)' },
    ],
  },

  // --- wave 80: Naegele's rule (views/group-e.js) -------------------------
  {
    id: 'due-date',
    summary: "Naegele's rule estimated due date: last menstrual period plus 280 days.",
    // The lib also reports a current gestational age computed against today's
    // date; that field is wall-clock dependent, so the adapter returns only the
    // deterministic due date (the gestational-age reading stays a browser-only
    // convenience).
    compute: (a) => {
      const r = F.naegele(a);
      return r == null ? null : { dueDate: r.dueDate };
    },
    fields: [
      { dom: 'lmp', arg: 'lmpIso', kind: 'string', required: true, label: 'Last menstrual period (ISO date, YYYY-MM-DD)' },
    ],
  },
];
