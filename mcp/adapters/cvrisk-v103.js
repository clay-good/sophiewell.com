// spec-v183 MCP wave 5: adapters for the six lib/cvrisk-v103.js cardiovascular-
// risk engines. dom keys mirror views/group-v103.js and META.example.fields; arg
// names mirror the lib signatures. Sex is a boolean male flag ('1'/'0' in the
// example; the lib's onFlag maps it to 'male'/'female'); region / race / unit are
// enums; the continuous risk-factor labs and vitals are numbers.

import * as F from '../../lib/cvrisk-v103.js';

const REGIONS = ['low', 'moderate', 'high', 'very-high'];

export default [
  {
    id: 'score2',
    summary: 'SCORE2 (ESC 2021): the European 10-year fatal + non-fatal CVD risk for apparently-healthy adults 40-69, calibrated to one of four risk regions, from age, sex, smoking, systolic BP, and total / HDL cholesterol (mmol/L).',
    compute: F.score2,
    fields: [
      { dom: 's2-age', concept: 'age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', min: F.SCORE2_AGES.min, max: F.SCORE2_AGES.max },
      { dom: 's2-sex', arg: 'male', kind: 'bool', label: 'Male sex' },
      { dom: 's2-smoke', arg: 'smoker', kind: 'bool', label: 'Current smoker' },
      { dom: 's2-sbp', concept: 'systolic-bp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 's2-tc', concept: 'total-cholesterol', arg: 'totalChol', kind: 'number', required: true, label: 'Total cholesterol', unit: 'mmol/L' },
      { dom: 's2-hdl', concept: 'hdl-cholesterol', arg: 'hdl', kind: 'number', required: true, label: 'HDL cholesterol', unit: 'mmol/L' },
      { dom: 's2-region', arg: 'region', kind: 'enum', values: REGIONS, required: true, label: 'Calibration risk region' },
    ],
  },
  {
    id: 'score2-op',
    summary: 'SCORE2-OP (ESC 2021): the older-persons 10-year fatal + non-fatal CVD risk for adults >= 70, region-calibrated, from age, sex, smoking, diabetes, systolic BP, and total / HDL cholesterol (mmol/L).',
    compute: F.score2Op,
    fields: [
      { dom: 'op-age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', min: F.SCORE2OP_AGES.min, bound: 'ageYears' },
      { dom: 'op-sex', arg: 'male', kind: 'bool', label: 'Male sex' },
      { dom: 'op-smoke', arg: 'smoker', kind: 'bool', label: 'Current smoker' },
      { dom: 'op-dm', arg: 'diabetes', kind: 'bool', label: 'Diabetes mellitus' },
      { dom: 'op-sbp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 'op-tc', arg: 'totalChol', kind: 'number', required: true, label: 'Total cholesterol', unit: 'mmol/L' },
      { dom: 'op-hdl', arg: 'hdl', kind: 'number', required: true, label: 'HDL cholesterol', unit: 'mmol/L' },
      { dom: 'op-region', arg: 'region', kind: 'enum', values: REGIONS, required: true, label: 'Calibration risk region' },
    ],
  },
  {
    id: 'score2-diabetes',
    summary: 'SCORE2-Diabetes (ESC 2023): the European 10-year fatal + non-fatal CVD risk for adults 40-69 with type 2 diabetes, region-calibrated, from SCORE2\'s factors plus age at diagnosis, HbA1c (mmol/mol), and eGFR.',
    compute: F.score2Diabetes,
    fields: [
      { dom: 's2d-age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', min: F.SCORE2DM_AGES.min, max: F.SCORE2DM_AGES.max },
      { dom: 's2d-sex', arg: 'male', kind: 'bool', label: 'Male sex' },
      { dom: 's2d-dx', arg: 'ageAtDiagnosis', kind: 'number', required: true, label: 'Age at type 2 diabetes diagnosis', unit: 'years', min: 0, max: 130 },
      { dom: 's2d-smoke', arg: 'smoker', kind: 'bool', label: 'Current smoker' },
      { dom: 's2d-sbp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 's2d-tc', arg: 'totalChol', kind: 'number', required: true, label: 'Total cholesterol', unit: 'mmol/L', min: 0, exclusiveMin: true, max: 20 },
      { dom: 's2d-hdl', arg: 'hdl', kind: 'number', required: true, label: 'HDL cholesterol', unit: 'mmol/L', min: 0, max: 5 },
      { dom: 's2d-a1c', arg: 'hba1c', kind: 'number', required: true, label: 'HbA1c', unit: 'mmol/mol', min: 20, max: 200 },
      { dom: 's2d-egfr', arg: 'egfr', kind: 'number', required: true, label: 'eGFR', unit: 'mL/min/1.73m2', min: 0, exclusiveMin: true, max: 200 },
      { dom: 's2d-region', arg: 'region', kind: 'enum', values: REGIONS, required: true, label: 'Calibration risk region' },
    ],
  },
  {
    id: 'mesa-chd',
    summary: 'MESA 10-year CHD risk (McClelland 2015): the Multi-Ethnic Study of Atherosclerosis engine, with and without the coronary artery calcium (Agatston) score, from age, sex, race/ethnicity, lipids, BP, diabetes, smoking, family history, and lipid/BP medication.',
    compute: F.mesaChd,
    fields: [
      { dom: 'mesa-age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', min: F.MESA_AGES.min, max: F.MESA_AGES.max },
      { dom: 'mesa-sex', arg: 'male', kind: 'bool', label: 'Male sex' },
      { dom: 'mesa-race', arg: 'race', kind: 'enum', values: ['white', 'chinese', 'black', 'hispanic'], required: true, label: 'Race / ethnicity' },
      { dom: 'mesa-tc', arg: 'totalChol', kind: 'number', required: true, label: 'Total cholesterol', unit: 'mg/dL', bound: 'cholesterol' },
      { dom: 'mesa-hdl', arg: 'hdl', kind: 'number', required: true, label: 'HDL cholesterol', unit: 'mg/dL' },
      { dom: 'mesa-sbp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 'mesa-cac', arg: 'cac', kind: 'number', label: 'Coronary artery calcium (Agatston, optional)' },
      { dom: 'mesa-dm', arg: 'diabetes', kind: 'bool', label: 'Diabetes mellitus' },
      { dom: 'mesa-smoke', arg: 'smoker', kind: 'bool', label: 'Current smoker' },
      { dom: 'mesa-lipid', arg: 'lipidMed', kind: 'bool', label: 'On lipid-lowering medication' },
      { dom: 'mesa-bp', arg: 'bpMed', kind: 'bool', label: 'On blood-pressure medication' },
      { dom: 'mesa-fh', arg: 'familyHx', kind: 'bool', label: 'Family history of heart attack' },
    ],
  },
  {
    id: 'framingham-cvd',
    summary: "Framingham general CVD risk (D'Agostino 2008): 10-year risk of a first cardiovascular event and the implied vascular age, from age, sex, total / HDL cholesterol, systolic BP (treated or not), smoking, and diabetes.",
    compute: F.framinghamCvd,
    fields: [
      { dom: 'fr-age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', min: F.FRAMINGHAM_AGES.min, max: F.FRAMINGHAM_AGES.max },
      { dom: 'fr-sex', arg: 'male', kind: 'bool', label: 'Male sex' },
      { dom: 'fr-tc', arg: 'totalChol', kind: 'number', required: true, label: 'Total cholesterol', unit: 'mg/dL', bound: 'cholesterol' },
      { dom: 'fr-hdl', arg: 'hdl', kind: 'number', required: true, label: 'HDL cholesterol', unit: 'mg/dL' },
      { dom: 'fr-sbp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 'fr-bp', arg: 'bpTreated', kind: 'bool', label: 'On antihypertensive treatment' },
      { dom: 'fr-smoke', arg: 'smoker', kind: 'bool', label: 'Current smoker' },
      { dom: 'fr-dm', arg: 'diabetes', kind: 'bool', label: 'Diabetes mellitus' },
    ],
  },
  {
    id: 'reynolds-risk',
    summary: 'Reynolds Risk Score (Ridker 2007/2008): 10-year cardiovascular risk adding high-sensitivity CRP and family history of premature MI to age, sex, BP, lipids, and smoking (with HbA1c for diabetic women).',
    compute: F.reynoldsRisk,
    fields: [
      // spec-v1992: the range depends on sex, which one schema range cannot say, so the description says it.
      { dom: 'rr-age', arg: 'age', kind: 'number', required: true, label: `Age (women ${F.REYNOLDS_AGES.female.min} and over; men ${F.REYNOLDS_AGES.male.min} to under ${F.REYNOLDS_AGES.male.below})`, unit: 'years', min: F.REYNOLDS_AGES.female.min, bound: 'ageYears' },
      { dom: 'rr-sex', arg: 'male', kind: 'bool', label: 'Male sex' },
      { dom: 'rr-sbp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 'rr-tc', arg: 'totalChol', kind: 'number', required: true, label: 'Total cholesterol', unit: 'mg/dL', bound: 'cholesterol' },
      { dom: 'rr-hdl', arg: 'hdl', kind: 'number', required: true, label: 'HDL cholesterol', unit: 'mg/dL' },
      { dom: 'rr-crp', arg: 'hsCrp', kind: 'number', required: true, label: 'High-sensitivity CRP', unit: 'mg/L', bound: 'crp' },
      { dom: 'rr-smoke', arg: 'smoker', kind: 'bool', label: 'Current smoker' },
      { dom: 'rr-fh', arg: 'familyHx', kind: 'bool', label: 'Family history of premature MI' },
      { dom: 'rr-dm', arg: 'diabetic', kind: 'bool', label: 'Diabetes mellitus' },
      { dom: 'rr-a1c', arg: 'hba1c', kind: 'number', label: 'HbA1c (optional, diabetic women)', unit: '%' },
    ],
  },
  {
    id: 'non-hdl-remnant',
    summary: 'Non-HDL and remnant cholesterol: non-HDL = total - HDL (against the 130 mg/dL guideline target) and remnant = non-HDL - LDL, in mg/dL or mmol/L.',
    compute: F.nonHdlRemnant,
    fields: [
      { dom: 'nh-unit', arg: 'unit', kind: 'enum', values: ['mg', 'mmol'], label: 'Cholesterol unit' },
      { dom: 'nh-tc', arg: 'totalChol', kind: 'number', required: true, label: 'Total cholesterol', max: 5000 },
      { dom: 'nh-hdl', arg: 'hdl', kind: 'number', required: true, label: 'HDL cholesterol' },
      { dom: 'nh-ldl', arg: 'ldl', kind: 'number', label: 'LDL cholesterol (optional, for remnant)' },
    ],
  },
  {
    id: 'hisayama-ascvd',
    summary: 'Hisayama ASCVD score (Honda 2022, J Atheroscler Thromb; Japanese adults 40-84 without CVD): 10-year risk of a first coronary heart disease or atherothrombotic brain infarction from the published point score (sex, systolic BP, diabetes, HDL, LDL or non-HDL cholesterol, proteinuria, smoking, regular exercise, age) and its formula 1 - 0.9696^exp(points x 0.144 - 2.4767). Bands: low < 2%, middle 2% to < 10%, high >= 10%. Cholesterol in mg/dL.',
    compute: F.hisayamaAscvd,
    fields: [
      { dom: 'his-age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', min: F.HISAYAMA_AGES.min, max: F.HISAYAMA_AGES.max },
      { dom: 'his-sex', arg: 'male', kind: 'enum', values: ['1', '0'], required: true, label: 'Sex (1 = male, 0 = female)' },
      { dom: 'his-sbp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 'his-hdl', arg: 'hdl', kind: 'number', required: true, label: 'HDL cholesterol', unit: 'mg/dL', min: 0, max: 200 },
      { dom: 'his-lipid-type', arg: 'lipidType', kind: 'enum', values: F.HISAYAMA_LIPID_TYPES, required: true, label: 'Cholesterol entered as' },
      { dom: 'his-chol', arg: 'chol', kind: 'number', required: true, label: 'LDL or non-HDL cholesterol', unit: 'mg/dL', bound: 'cholesterol' },
      { dom: 'his-dm', arg: 'diabetes', kind: 'enum', values: ['no', 'yes'], required: true, label: 'Diabetes' },
      { dom: 'his-prot', arg: 'proteinuria', kind: 'enum', values: ['no', 'yes'], required: true, label: 'Proteinuria' },
      { dom: 'his-smoke', arg: 'smoker', kind: 'enum', values: ['no', 'yes'], required: true, label: 'Current smoker' },
      { dom: 'his-ex', arg: 'exercise', kind: 'enum', values: ['no', 'yes'], required: true, label: 'Regular exercise' },
    ],
  },
  {
    id: 'who-cvd-risk',
    summary: 'WHO cardiovascular disease risk, laboratory-based model (Kaptoge 2019, Lancet Glob Health; the 2020 HEARTS charts): 10-year risk of fatal or non-fatal myocardial infarction or stroke from age, sex, systolic BP, total cholesterol (mmol/L), smoking and diabetes, recalibrated to one of 21 GBD world regions (2017). Ages 40-80. Risk levels <5%, 5-<10%, 10-<20%, 20-<30%, >=30%.',
    compute: F.whoCvdRisk,
    fields: [
      { dom: 'whocvd-region', arg: 'region', kind: 'enum', values: F.WHO_CVD_REGIONS, required: true, label: 'World region' },
      { dom: 'whocvd-age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', min: F.WHO_CVD_AGES.min, max: F.WHO_CVD_AGES.max },
      { dom: 'whocvd-sex', arg: 'male', kind: 'enum', values: ['1', '0'], required: true, label: 'Sex (1 = male, 0 = female)' },
      { dom: 'whocvd-sbp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 'whocvd-tc', arg: 'totalChol', kind: 'number', required: true, label: 'Total cholesterol', unit: 'mmol/L', min: 0, exclusiveMin: true, max: 130 },
      { dom: 'whocvd-smoke', arg: 'smoker', kind: 'enum', values: ['no', 'yes'], required: true, label: 'Current smoker' },
      { dom: 'whocvd-dm', arg: 'diabetes', kind: 'enum', values: ['no', 'yes'], required: true, label: 'Diabetes' },
    ],
  },
  {
    id: 'who-cvd-risk-nonlab',
    summary: 'WHO cardiovascular disease risk, non-laboratory-based model, for settings without a cholesterol test (Kaptoge 2019, Lancet Glob Health; the 2020 HEARTS charts). 10-year risk of fatal or non-fatal myocardial infarction or stroke from age, sex, systolic BP, body-mass index and smoking, recalibrated to one of 21 GBD world regions (2017). Ages 40-80. Risk levels <5%, 5-<10%, 10-<20%, 20-<30%, >=30%.',
    compute: F.whoCvdRiskNonLab,
    fields: [
      { dom: 'whonl-region', arg: 'region', kind: 'enum', values: F.WHO_CVD_REGIONS, required: true, label: 'World region' },
      { dom: 'whonl-age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', min: F.WHO_CVD_AGES.min, max: F.WHO_CVD_AGES.max },
      { dom: 'whonl-sex', arg: 'male', kind: 'enum', values: ['1', '0'], required: true, label: 'Sex (1 = male, 0 = female)' },
      { dom: 'whonl-sbp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 'whonl-bmi', arg: 'bmi', kind: 'number', required: true, label: 'Body-mass index', unit: 'kg/m^2', bound: 'bmi' },
      { dom: 'whonl-smoke', arg: 'smoker', kind: 'enum', values: ['no', 'yes'], required: true, label: 'Current smoker' },
    ],
  },
];
