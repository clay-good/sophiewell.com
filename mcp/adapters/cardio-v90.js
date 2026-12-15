// spec-v183: adapters for the six lib/cardio-v90.js cardiology tiles. dom keys
// mirror views/group-v16.js and META.example.fields; arg names mirror the lib
// signatures. The yes/no selects pass their string value straight through (the
// lib coerces 'yes'); the Duke angina-index select maps to a number.

import * as C from '../../lib/cardio-v90.js';

const YESNO = ['no', 'yes'];

export default [
  {
    id: 'ecg-axis',
    summary: 'Mean frontal-plane QRS axis from net lead I and aVF deflections, with the quadrant interpretation.',
    compute: C.ecgAxis,
    fields: [
      { dom: 'ea-i', arg: 'leadI', kind: 'number', required: true, label: 'Net QRS deflection in lead I', unit: 'mm, signed' },
      { dom: 'ea-avf', arg: 'avf', kind: 'number', required: true, label: 'Net QRS deflection in lead aVF', unit: 'mm, signed' },
      { dom: 'ea-ii', arg: 'leadII', kind: 'number', label: 'Net QRS deflection in lead II (optional)', unit: 'mm, signed' },
    ],
  },
  {
    id: 'lvh-criteria',
    summary: 'ECG voltage criteria for left ventricular hypertrophy: Sokolow-Lyon (SV1 + max RV5/RV6), Cornell (SV3 + RaVL) and Peguero-Lo Presti (deepest S + SV4).',
    compute: C.lvhCriteria,
    // The Sokolow-Lyon 35 mm threshold is a documented constant the renderer
    // prints but the lib return does not carry; surface it so describe/compute
    // are self-describing (and the example round-trip is exact).
    formatResult: (raw) => ({ ...raw, sokolowThreshold: 35 }),
    fields: [
      { dom: 'lv-sv1', arg: 'sV1', kind: 'number', required: true, label: 'S wave in V1', unit: 'mm' },
      // spec-v1149: Sokolow-Lyon is SV1 + the LARGER of RV5 and RV6, so these two
      // are ALTERNATIVES, not two separate requirements -- the library has always
      // formed the sum from either. Declaring both required refused agent calls
      // carrying one of them, which the browser answers. Rule 27: optional one at
      // a time, required as a set, and the set is enforced by the library's own
      // "enter the precordial and limb-lead amplitudes" refusal when neither is
      // given.
      { dom: 'lv-rv5', arg: 'rV5', kind: 'number', label: 'R wave in V5 (RV5 or RV6; the criterion uses the larger)', unit: 'mm' },
      { dom: 'lv-rv6', arg: 'rV6', kind: 'number', label: 'R wave in V6 (RV5 or RV6; the criterion uses the larger)', unit: 'mm' },
      { dom: 'lv-sv3', arg: 'sV3', kind: 'number', required: true, label: 'S wave in V3', unit: 'mm' },
      { dom: 'lv-ravl', arg: 'rAVL', kind: 'number', required: true, label: 'R wave in aVL', unit: 'mm' },
      // spec-v1457: Peguero-Lo Presti, optional as a pair (the library asks for the other lead).
      { dom: 'lv-sd', arg: 'sD', kind: 'number', label: 'Deepest S wave in any lead (for Peguero-Lo Presti)', unit: 'mm' },
      { dom: 'lv-sv4', arg: 'sV4', kind: 'number', label: 'S wave in V4 (for Peguero-Lo Presti)', unit: 'mm' },
      { dom: 'lv-sex', arg: 'sex', kind: 'enum', values: ['male', 'female'], label: 'Sex (for the Cornell threshold)' },
    ],
  },
  {
    id: 'timi-stemi',
    summary: 'TIMI risk score for STEMI (Morrow 2000): an 8-variable point score mapped to the derivation-cohort 30-day mortality.',
    compute: C.timiStemi,
    fields: [
      { dom: 'ts-age', arg: 'age', kind: 'number', label: 'Age', unit: 'years', bound: 'ageYears' },
      { dom: 'ts-hist', arg: 'diabetesHtnAngina', kind: 'enum', values: YESNO, label: 'History of diabetes, hypertension, or angina' },
      { dom: 'ts-sbp', arg: 'sbpLow', kind: 'enum', values: YESNO, label: 'Systolic BP < 100 mmHg' },
      { dom: 'ts-hr', arg: 'hrHigh', kind: 'enum', values: YESNO, label: 'Heart rate > 100 bpm' },
      { dom: 'ts-killip', arg: 'killip24', kind: 'enum', values: YESNO, label: 'Killip class II-IV' },
      { dom: 'ts-weight', arg: 'weightLow', kind: 'enum', values: YESNO, label: 'Weight < 67 kg' },
      { dom: 'ts-ste', arg: 'anteriorSteLbbb', kind: 'enum', values: YESNO, label: 'Anterior ST-elevation or LBBB' },
      { dom: 'ts-time', arg: 'timeOver4h', kind: 'enum', values: YESNO, label: 'Time to treatment > 4 hours' },
    ],
  },
  {
    id: 'duke-treadmill',
    summary: 'Duke treadmill score (Mark 1987): exercise time, ST deviation, and angina index mapped to a risk band and cited 4-year survival (Mark 1991).',
    compute: C.dukeTreadmill,
    fields: [
      { dom: 'dt-time', arg: 'exerciseTime', kind: 'number', required: true, label: 'Exercise time (Bruce protocol)', unit: 'min' },
      { dom: 'dt-st', arg: 'stDeviation', kind: 'number', required: true, label: 'Maximal ST-segment deviation', unit: 'mm' },
      // spec-v1132: `Number('')` is 0, and 0 is "no angina" -- the level the library
      // now refuses to assume. An empty value must stay empty.
      { dom: 'dt-angina', arg: 'anginaIndex', kind: 'enum', values: ['0', '1', '2'], label: 'Exercise angina index (0 none, 1 non-limiting, 2 limiting)', to: (v) => (v === '' || v == null ? null : Number(v)) },
    ],
  },
  {
    id: 'cardiac-power-output',
    summary: 'Cardiac power output (Fincke 2004): (MAP x cardiac output) / 451 in watts, against the 0.6 W cardiogenic-shock threshold.',
    compute: C.cardiacPowerOutput,
    fields: [
      { dom: 'cp-map', arg: 'map', kind: 'number', required: true, label: 'Mean arterial pressure', unit: 'mmHg', min: 5, max: 300 },
      { dom: 'cp-co', arg: 'co', kind: 'number', required: true, label: 'Cardiac output', unit: 'L/min' },
    ],
  },
  {
    id: 'aortic-valve-area',
    summary: 'Aortic valve area by the continuity equation, with the dimensionless index and severity band (ASE/EACVI 2017).',
    compute: C.aorticValveArea,
    fields: [
      { dom: 'av-d', arg: 'lvotDiameter', kind: 'number', required: true, label: 'LVOT diameter', unit: 'cm' },
      { dom: 'av-lvti', arg: 'lvotVti', kind: 'number', required: true, label: 'LVOT VTI', unit: 'cm' },
      { dom: 'av-avti', arg: 'avVti', kind: 'number', required: true, label: 'Aortic-valve VTI', unit: 'cm' },
    ],
  },
  {
    id: 'qt-dispersion',
    summary: 'QT dispersion: the longest minus the shortest QT across the measurable leads of a 12-lead ECG, with the leads that set it. Only 100 ms or more is read (Malik 2000: the grossly abnormal range that may have practical value); below that, the measurement error (about 29 ms over 12 leads, Kors 1998) and the reported normal spread (10 to 71 ms) do not separate it from normal. Leads not measured are named and make the value a floor.',
    compute: C.qtDispersion,
    fields: C.QTD_LEADS.map((lead) => ({
      dom: `qtd-${lead.toLowerCase()}`, arg: `qt${lead}`, kind: 'number', label: `QT in lead ${lead}`, unit: 'ms', bound: 'qtMs',
    })),
  },
];
