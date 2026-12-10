// spec-v209 §2: renderers for the advanced cardiology risk-equation & prognosis
// instruments — HCM Risk-SCD, CHARGE-AF, and the ARVC model. Group G.
// Shipped one tile at a time. (mecki is already live from spec-v202; seattle-hf
// is deferred — neither is rendered here.)
//
// Same input/render contract as the rest of the codebase: every input has a real
// <label for> (a11y-check passes), no innerHTML, no network, no storage. The
// survival/logistic engines are finite-guarded and risk-clamped to [0,100]% in
// lib/cardiology-risk-v209.js. Per the spec-v50 §3 posture note each tile defers
// the ICD / device / anticoagulation decision to the cardiologist,
// electrophysiologist, and patient (spec-v11 §5.3) — these estimate risk, they
// do not order.

import { el, clear } from '../lib/dom.js';
import * as M from '../lib/cardiology-risk-v209.js';
import { resultRow } from '../lib/result-copy.js';
import { segmentedFromSelect } from '../lib/components.js';

function field(label, id, attrs) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  wrap.appendChild(el('input', { id, ...attrs }));
  return wrap;
}
function num(label, id, attrs = {}) {
  return field(label, id, { type: 'number', step: 'any', inputmode: 'decimal', ...attrs });
}
function checkField(label, id) {
  const wrap = el('p');
  wrap.appendChild(el('input', { id, type: 'checkbox' }));
  wrap.appendChild(el('label', { for: id, text: ' ' + label }));
  return wrap;
}
function selectField(label, id, options) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  const sel = el('select', { id });
  for (const o of options) sel.appendChild(el('option', { value: o.value, text: o.text }));
  wrap.appendChild(sel);
  return wrap;
}

// Sex as a segmented control, same shape as views/group-e.js: the hidden
// <select> keeps the id and the male/female values, matching the MCP adapter's
// own `values` (spec-v1629), and it opens on NEITHER, because an
// unanswered sex has to refuse rather than score as female (spec-v1684).
function sexField(label, id) {
  const wrap = selectField(label, id, [
    { value: '', text: 'Select' },
    { value: 'male', text: 'Male' },
    { value: 'female', text: 'Female' },
  ]);
  segmentedFromSelect(wrap.querySelector('select'), { ariaLabel: label });
  return wrap;
}

function out() { return el('div', { id: 'q-results', 'aria-live': 'polite' }); }
function val(id) { const n = document.getElementById(id); return n ? n.value : ''; }
function chk(id) { const n = document.getElementById(id); return n ? n.checked : false; }
function safe(o, fn) { clear(o); try { fn(); } catch (err) { o.appendChild(el('p', { class: 'muted', text: err.message })); } }
function note(root, text) { if (text) root.appendChild(el('p', { class: 'muted', text })); }
function showInvalid(o, r) { note(o, r.message || 'Complete the remaining fields.'); }
function postureNote(root) {
  root.appendChild(el('p', { class: 'muted', text: 'Decision support, not a verdict. The estimate is the cited model’s, computed from the inputs you enter. The ICD, device, anticoagulation, and disposition decisions stay with the cardiologist, the electrophysiologist, and the patient.' }));
}
function wire(ids, run) {
  for (const id of ids) { const n = document.getElementById(id); if (n) { n.addEventListener('input', run); n.addEventListener('change', run); } }
  run();
}

export const renderers = {
  // ----- 2.1 hcm-risk-scd ----------------------------------------------------
  'hcm-risk-scd'(root) {
    note(root, 'HCM Risk-SCD (O\'Mahony 2014): the ESC-endorsed 5-year sudden-cardiac-death risk estimator for hypertrophic cardiomyopathy. 5-year SCD probability = 1 − 0.998^exp(PI) from seven predictors. ESC bands: < 4% low, 4–6% intermediate, ≥ 6% high — informing the ICD discussion. Validated for age ≥ 16 without prior arrest/sustained VT, wall thickness < 35 mm, or prior ICD.');
    root.appendChild(num('Age (years)', 'hcm-age', { max: 130, min: '16' }));
    root.appendChild(num('Maximal LV wall thickness (mm)', 'hcm-mwt', { min: '5', max: '35' }));
    root.appendChild(num('Left-atrial diameter (mm)', 'hcm-la', { min: '20' }));
    root.appendChild(num('Maximal (rest/Valsalva) LVOT gradient (mmHg)', 'hcm-lvot', { min: '0' }));
    root.appendChild(checkField('Family history of sudden cardiac death', 'hcm-fhx'));
    root.appendChild(checkField('Non-sustained VT on Holter', 'hcm-nsvt'));
    root.appendChild(checkField('Unexplained syncope', 'hcm-syncope'));
    const o = out(); root.appendChild(o);
    const ids = ['hcm-age', 'hcm-mwt', 'hcm-la', 'hcm-lvot', 'hcm-fhx', 'hcm-nsvt', 'hcm-syncope'];
    wire(ids, () => safe(o, () => {
      const r = M.hcmRiskScd({
        age: val('hcm-age'), wallThickness: val('hcm-mwt'), laDiameter: val('hcm-la'), lvotGradient: val('hcm-lvot'),
        fhxScd: chk('hcm-fhx'), nsvt: chk('hcm-nsvt'), syncope: chk('hcm-syncope'),
      });
      if (!r.valid) { showInvalid(o, r); return; }
      resultRow(o, [{ text: r.band, cls: r.abnormal ? 'warn' : null }, { label: 'HCM Risk-SCD', value: `${r.score}%` }]);
      note(o, r.detail); note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- 2.4 charge-af -------------------------------------------------------
  'arvc-risk'(root) {
    note(root, 'ARVC risk calculator (Cadrin-Tourigny 2022): the 5-year risk of a FIRST sustained '
      + 'ventricular arrhythmia in definite ARVC by 2010 Task Force Criteria, in patients with no prior '
      + 'sustained VA. Every predictor is taken at the time of diagnosis. The coefficients are the 2022 '
      + 'republication\'s \u2014 the 2019 original was retracted and republished.');
    root.appendChild(num('Age at diagnosis (years)', 'arvc-age', { min: '10', max: 100 }));
    root.appendChild(sexField('Sex', 'arvc-sex'));
    root.appendChild(num('PVCs on 24-hour Holter', 'arvc-pvc', { min: '1', max: 150000 }));
    root.appendChild(num('Anterior + inferior leads with T-wave inversion (0\u20139)', 'arvc-twi', { min: '0', max: 9 }));
    root.appendChild(num('Right-ventricular ejection fraction (%)', 'arvc-rvef', { min: '5', max: 80 }));
    root.appendChild(checkField('Cardiac syncope in the prior 6 months', 'arvc-syncope'));
    root.appendChild(checkField('Prior non-sustained VT (NSVT)', 'arvc-nsvt'));
    const o = out(); root.appendChild(o);
    const ids = ['arvc-age', 'arvc-sex', 'arvc-pvc', 'arvc-twi', 'arvc-rvef', 'arvc-syncope', 'arvc-nsvt'];
    wire(ids, () => safe(o, () => {
      const r = M.arvcRisk({
        age: val('arvc-age'), sex: val('arvc-sex'), pvc24h: val('arvc-pvc'),
        twiLeads: val('arvc-twi'), rvef: val('arvc-rvef'),
        syncope: chk('arvc-syncope'), nsvt: chk('arvc-nsvt'),
      });
      if (!r.valid) { showInvalid(o, r); return; }
      resultRow(o, [{ text: r.band, cls: 'warn' }, { label: '5-year VA risk', value: `${r.score}%` }]);
      note(o, r.detail); note(o, r.note);
    }));
    postureNote(root);
  },
  'charge-af'(root) {
    note(root, 'CHARGE-AF (Alonso 2013): a simple 5-year incident-atrial-fibrillation risk model from routine variables — age, race, height, weight, BP, smoking, antihypertensive use, diabetes, heart failure, and prior MI. Used to select patients for AF screening.');
    root.appendChild(num('Age (years)', 'charge-age', { max: 130, min: '18' }));
    root.appendChild(num('Height (cm)', 'charge-height', { min: '100' }));
    root.appendChild(num('Weight (kg)', 'charge-weight', { min: '20' }));
    root.appendChild(num('Systolic BP (mmHg)', 'charge-sbp', { max: 500, min: '20' }));
    root.appendChild(num('Diastolic BP (mmHg)', 'charge-dbp', { min: '5' }));
    root.appendChild(checkField('White race', 'charge-white'));
    root.appendChild(checkField('Current smoker', 'charge-smoker'));
    root.appendChild(checkField('Antihypertensive medication', 'charge-antihtn'));
    root.appendChild(checkField('Diabetes', 'charge-dm'));
    root.appendChild(checkField('Heart failure', 'charge-hf'));
    root.appendChild(checkField('Prior myocardial infarction', 'charge-mi'));
    const o = out(); root.appendChild(o);
    const ids = ['charge-age', 'charge-height', 'charge-weight', 'charge-sbp', 'charge-dbp', 'charge-white', 'charge-smoker', 'charge-antihtn', 'charge-dm', 'charge-hf', 'charge-mi'];
    wire(ids, () => safe(o, () => {
      const r = M.chargeAf({
        age: val('charge-age'), height: val('charge-height'), weight: val('charge-weight'), sbp: val('charge-sbp'), dbp: val('charge-dbp'),
        white: chk('charge-white'), smoker: chk('charge-smoker'), antiHtn: chk('charge-antihtn'), diabetes: chk('charge-dm'), heartFailure: chk('charge-hf'), mi: chk('charge-mi'),
      });
      if (!r.valid) { showInvalid(o, r); return; }
      resultRow(o, [{ text: r.band, cls: r.abnormal ? 'warn' : null }, { label: 'CHARGE-AF', value: `${r.score}%` }]);
      note(o, r.detail); note(o, r.note);
    }));
    postureNote(root);
  },
};
