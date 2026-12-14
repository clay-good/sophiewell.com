// spec-v183 MCP wave 31: adapters for the cardiology risk engines in
// lib/cardiology-risk-v209.js — the HCM Risk-SCD 5-year sudden-cardiac-death
// model, the CHARGE-AF 5-year incident-atrial-fibrillation model, and
// (spec-v1914) the ARVC ventricular-arrhythmia model. dom keys
// mirror views/group-v209.js; every clinical flag is a boolean and the
// remaining inputs are plain numeric measurements.

import * as F from '../../lib/cardiology-risk-v209.js';

export default [
  {
    id: 'hcm-risk-scd',
    summary: 'HCM Risk-SCD (O’Mahony 2014): the ESC 5-year sudden-cardiac-death model for hypertrophic cardiomyopathy from age, maximal LV wall thickness, left-atrial diameter, LVOT gradient, family history of SCD, non-sustained VT, and unexplained syncope.',
    compute: F.hcmRiskScd,
    fields: [
      { dom: 'hcm-age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', min: 16, max: 120 },
      { dom: 'hcm-mwt', arg: 'wallThickness', kind: 'number', required: true, label: 'Maximal LV wall thickness', unit: 'mm', min: 5, max: 35 },
      { dom: 'hcm-la', arg: 'laDiameter', kind: 'number', required: true, label: 'Left-atrial diameter', unit: 'mm', min: 20, max: 80 },
      { dom: 'hcm-lvot', arg: 'lvotGradient', kind: 'number', required: true, label: 'Maximal (rest/Valsalva) LVOT gradient', unit: 'mmHg', max: 300 },
      { dom: 'hcm-fhx', arg: 'fhxScd', kind: 'bool', required: false, label: 'Family history of sudden cardiac death' },
      { dom: 'hcm-nsvt', arg: 'nsvt', kind: 'bool', required: false, label: 'Non-sustained VT on Holter' },
      { dom: 'hcm-syncope', arg: 'syncope', kind: 'bool', required: false, label: 'Unexplained syncope' },
    ],
  },
  {
    id: 'charge-af',
    summary: 'CHARGE-AF (Alonso 2013): a 5-year incident-atrial-fibrillation risk model from age, height, weight, blood pressure, race, smoking, antihypertensive use, diabetes, heart failure, and prior MI; ≥ 5% is often used to select for AF screening.',
    compute: F.chargeAf,
    fields: [
      { dom: 'charge-age', arg: 'age', kind: 'number', required: true, label: 'Age', unit: 'years', min: F.CHARGE_AF_AGES.min, max: F.CHARGE_AF_AGES.max },
      { dom: 'charge-height', arg: 'height', kind: 'number', required: true, label: 'Height', unit: 'cm', min: 100, max: 250 },
      { dom: 'charge-weight', arg: 'weight', kind: 'number', required: true, label: 'Weight', unit: 'kg', min: 20, max: 400 },
      { dom: 'charge-sbp', arg: 'sbp', kind: 'number', required: true, label: 'Systolic BP', unit: 'mmHg', bound: 'sbp' },
      { dom: 'charge-dbp', arg: 'dbp', kind: 'number', required: true, label: 'Diastolic BP', unit: 'mmHg', bound: 'dbp' },
      { dom: 'charge-white', arg: 'white', kind: 'bool', required: false, label: 'White race' },
      { dom: 'charge-smoker', arg: 'smoker', kind: 'bool', required: false, label: 'Current smoker' },
      { dom: 'charge-antihtn', arg: 'antiHtn', kind: 'bool', required: false, label: 'Antihypertensive medication' },
      { dom: 'charge-dm', arg: 'diabetes', kind: 'bool', required: false, label: 'Diabetes' },
      { dom: 'charge-hf', arg: 'heartFailure', kind: 'bool', required: false, label: 'Heart failure' },
      { dom: 'charge-mi', arg: 'mi', kind: 'bool', required: false, label: 'Prior myocardial infarction' },
    ],
  },
  {
    id: 'arvc-risk',
    summary: 'ARVC risk calculator (Cadrin-Tourigny 2022 republication): the risk of a first sustained ventricular arrhythmia within five years in definite ARVC. Developed in patients meeting the 2010 Task Force Criteria with no prior sustained VA, from age at diagnosis, sex, recent cardiac syncope, prior NSVT, the 24-hour PVC count, the number of anterior and inferior leads with T-wave inversion, and RVEF. Informs a primary-prevention ICD discussion; it does not indicate or order a device. The source endorses no implantation threshold, so none is applied.',
    compute: F.arvcRisk,
    fields: [
      { dom: 'arvc-age', arg: 'age', kind: 'number', required: true, label: 'Age at diagnosis', unit: 'years', min: 10, max: 100 },
      { dom: 'arvc-sex', arg: 'sex', kind: 'enum', values: ['male', 'female'], required: true, label: 'Sex' },
      { dom: 'arvc-pvc', arg: 'pvc24h', kind: 'number', required: true, label: 'PVCs on 24-hour Holter', unit: 'beats/24 h', min: 1, max: 150000 },
      { dom: 'arvc-twi', arg: 'twiLeads', kind: 'number', required: true, label: 'Anterior + inferior leads with T-wave inversion', min: 0, max: 9 },
      { dom: 'arvc-rvef', arg: 'rvef', kind: 'number', required: true, label: 'Right-ventricular ejection fraction', unit: '%', min: 5, max: 80 },
      { dom: 'arvc-syncope', arg: 'syncope', kind: 'bool', required: false, label: 'Cardiac syncope in the prior 6 months' },
      { dom: 'arvc-nsvt', arg: 'nsvt', kind: 'bool', required: false, label: 'Prior non-sustained VT (NSVT)' },
    ],
  },
];
