// spec-v183 MCP wave 5: adapters for six lib/hepgi-v93.js hepatology / GI
// severity and disease-activity instruments. dom keys mirror views/group-v93.js
// and META.example.fields; arg names mirror the lib signatures. Truelove-Witts
// temperature is entered in degrees Celsius (the lib reads the canonical Celsius
// value directly); the yes/no clinical items are bools and the ordinal
// disease-activity grades are numbers.

import * as F from '../../lib/hepgi-v93.js';

export default [
  {
    id: 'nafld-fibrosis',
    summary: 'NAFLD Fibrosis Score (Angulo 2007): age, BMI, impaired fasting glucose / diabetes, AST/ALT ratio, platelets, and albumin; NFS < -1.455 excludes and > 0.676 indicates advanced (F3-F4) fibrosis.',
    compute: F.nafldFibrosis,
    fields: [
      { dom: 'nf-age', concept: 'age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', bound: 'ageYears' },
      { dom: 'nf-bmi', concept: 'bmi', arg: 'bmi', kind: 'number', required: true, label: 'Body mass index', unit: 'kg/m^2', bound: 'bmi' },
      { dom: 'nf-ifg', arg: 'ifgDm', kind: 'bool', label: 'Impaired fasting glucose or diabetes' },
      { dom: 'nf-ast', concept: 'ast', arg: 'ast', kind: 'number', required: true, label: 'AST', unit: 'U/L', bound: 'ast' },
      { dom: 'nf-alt', concept: 'alt', arg: 'alt', kind: 'number', required: true, label: 'ALT', unit: 'U/L', bound: 'alt' },
      { dom: 'nf-plt', concept: 'platelets', arg: 'platelets', kind: 'number', required: true, label: 'Platelet count', unit: 'x10^9/L', bound: 'platelets' },
      // spec-v1796: the envelope this field names was borrowed for its numbers; a serum albumin was bounded like a base excess.
      { dom: 'nf-alb', concept: 'albumin', arg: 'albumin', kind: 'number', required: true, label: 'Albumin', unit: 'g/dL', bound: 'albumin' },
    ],
  },
  {
    id: 'glasgow-imrie',
    summary: 'Modified Glasgow (Imrie) pancreatitis score: one point each for PaO2 < 60, age > 55, WBC > 15, calcium < 2, urea > 16, LDH > 600, albumin < 32, glucose > 10; a total >= 3 predicts severe pancreatitis.',
    compute: F.glasgowImrie,
    fields: [
      { dom: 'gi-pao2', arg: 'pao2', kind: 'number', required: true, label: 'PaO2', unit: 'mmHg', bound: 'paO2' },
      { dom: 'gi-age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', bound: 'ageYears' },
      { dom: 'gi-wbc', arg: 'wbc', kind: 'number', required: true, label: 'White blood cell count', unit: 'x10^9/L', bound: 'wbc' },
      { dom: 'gi-ca', arg: 'calcium', kind: 'number', required: true, label: 'Calcium', unit: 'mmol/L' },
      { dom: 'gi-urea', arg: 'urea', kind: 'number', required: true, label: 'Urea', unit: 'mmol/L' },
      { dom: 'gi-ldh', arg: 'ldh', kind: 'number', required: true, label: 'LDH', unit: 'U/L' },
      { dom: 'gi-alb', arg: 'albumin', kind: 'number', required: true, label: 'Albumin', unit: 'g/L' },
      { dom: 'gi-glu', arg: 'glucose', kind: 'number', required: true, label: 'Glucose', unit: 'mmol/L' },
    ],
  },
  {
    id: 'truelove-witts',
    summary: 'Truelove and Witts severity (1955) for ulcerative colitis: bloody stools per day plus the systemic criteria (temperature, heart rate, hemoglobin, ESR) classify mild / moderate / severe disease.',
    compute: F.trueloveWitts,
    fields: [
      { dom: 'tw-stools', arg: 'stools', kind: 'number', required: true, label: 'Bloody stools per day' },
      { dom: 'tw-bleed', arg: 'bleeding', kind: 'enum', values: ['none', 'present'], label: 'Visible rectal bleeding' },
      // spec-v1151: severe acute colitis is >= 6 bloody stools plus AT LEAST ONE
      // of these four, so they are ALTERNATIVES and not four requirements -- one
      // met is enough, and spec-v1066 already taught the library to disclose what
      // was not measured rather than read a blank as a criterion that is absent.
      // Declared required, the agent surface refused every call carrying a subset,
      // including the ones that already rule severe colitis IN. Rule 27: optional
      // one at a time, required as a set, and the set is enforced by the library's
      // own "cannot yet rule severe colitis out" footing.
      { dom: 'tw-temp', arg: 'temp', kind: 'number', label: 'Temperature (any one systemic criterion is enough for severe)', unit: 'degrees C', bound: 'temperature' },
      { dom: 'tw-hr', arg: 'heartRate', kind: 'number', label: 'Heart rate (any one systemic criterion is enough for severe)', unit: 'bpm', bound: 'hr' },
      { dom: 'tw-hgb', arg: 'hemoglobin', kind: 'number', label: 'Hemoglobin (any one systemic criterion is enough for severe)', unit: 'g/dL', bound: 'hemoglobin' },
      { dom: 'tw-esr', arg: 'esr', kind: 'number', label: 'ESR (any one systemic criterion is enough for severe)', unit: 'mm/hr', bound: 'esr' },
    ],
  },
  {
    id: 'harvey-bradshaw',
    summary: 'Harvey-Bradshaw Index for Crohn disease activity: general well-being (0-4), abdominal pain (0-3), liquid stools per day, abdominal mass (0-3), and complications; < 5 remission, 5-7 mild, 8-16 moderate, > 16 severe.',
    compute: F.harveyBradshaw,
    fields: [
      { dom: 'hb-wb', arg: 'wellbeing', kind: 'number', required: true, label: 'General well-being (0 very well - 4 terrible)', values: ['0', '1', '2', '3', '4'] },
      { dom: 'hb-pain', arg: 'pain', kind: 'number', required: true, label: 'Abdominal pain (0 none - 3 severe)', values: ['0', '1', '2', '3'] },
      { dom: 'hb-stools', arg: 'stools', kind: 'number', required: true, label: 'Liquid stools per day' },
      { dom: 'hb-mass', arg: 'mass', kind: 'number', required: true, label: 'Abdominal mass (0 none - 3 definite and tender)', values: ['0', '1', '2', '3'] },
      { dom: 'hb-cx', arg: 'complications', kind: 'number', required: true, label: 'Number of complications' },
    ],
  },
  {
    id: 'mayo-uc',
    summary: 'Mayo score for ulcerative colitis activity: stool frequency, rectal bleeding, physician global assessment, and endoscopy subscores (each 0-3); full score 0-12, partial (no endoscopy) 0-9.',
    compute: F.mayoUc,
    fields: [
      { dom: 'mu-sf', arg: 'stoolFreq', kind: 'number', required: true, label: 'Stool frequency subscore (0-3)', values: ['0', '1', '2', '3'] },
      { dom: 'mu-rb', arg: 'rectalBleeding', kind: 'number', required: true, label: 'Rectal bleeding subscore (0-3)', values: ['0', '1', '2', '3'] },
      { dom: 'mu-pg', arg: 'physicianGlobal', kind: 'number', required: true, label: 'Physician global assessment (0-3)', values: ['0', '1', '2', '3'] },
      { dom: 'mu-en', arg: 'endoscopy', kind: 'number', label: 'Endoscopy subscore (0-3, optional)', values: ['0', '1', '2', '3'] },
    ],
  },
  {
    id: 'milan-criteria',
    summary: 'Milan criteria (Mazzaferro 1996) for HCC liver-transplant eligibility: a single tumor <= 5 cm or up to three tumors each <= 3 cm, with no macrovascular invasion and no extrahepatic spread.',
    compute: F.milanCriteria,
    fields: [
      { dom: 'mc-n', arg: 'nodules', kind: 'number', required: true, label: 'Number of HCC nodules' },
      { dom: 'mc-size', arg: 'largestSize', kind: 'number', required: true, label: 'Largest tumor size', unit: 'cm' },
      { dom: 'mc-inv', arg: 'macrovascular', kind: 'bool', label: 'Macrovascular invasion' },
      { dom: 'mc-spread', arg: 'extrahepatic', kind: 'bool', label: 'Extrahepatic spread' },
    ],
  },
];
