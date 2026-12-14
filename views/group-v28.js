// spec-v103 §2: renderers for the six cardiovascular-risk / atherogenic-lipid
// tiles (score2, score2-op, mesa-chd, framingham-cvd, reynolds-risk in Group G;
// non-hdl-remnant in Group E).
//
// Same input/render contract as the rest of the codebase: every input has a real
// <label for> (a11y-check passes), no innerHTML, no network, no storage. Each tile
// renders the spec-v50 §3 clinical posture note and frames its output as the cited
// model's risk / fraction -- none authors a statin-start, ezetimibe, PCSK9, or
// imaging order in Sophie's voice (spec-v11 §5.3). Each cross-links the existing
// ascvd / prevent / ldl-calc tiles so the clinician picks the right engine.

import { el, clear } from '../lib/dom.js';
import { segmentedFromSelect } from '../lib/components.js';
import * as M from '../lib/cvrisk-v103.js';
import { resultRow } from '../lib/result-copy.js';
import { BOUNDS } from '../lib/bounds.js';

// spec-v1227: one field, one range. spec-v1224 gave these five engines the
// `BOUNDS.sbp` envelope in the library, and the page then said two things about
// the same field in two live regions stacked above the answer -- the browser's
// own warning reading this `max` attribute ("outside the 60 to 250 this field
// accepts") and the refusal reading lib/bounds.js ("the plausible range for
// systolic blood pressure (20 to 300 mmHg)"). spec-v1198 settled which one wins:
// a view's ceilings ARE lib/bounds.js's. `test/integration/two-ranges-one-field.spec.js`
// is the probe that found it.
const SBP_FIELD = { min: BOUNDS.sbp.min, max: BOUNDS.sbp.max };

function field(label, id, opts = {}) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  const inp = el('input', { id, type: 'number', autocomplete: 'off' });
  inp.setAttribute('step', opts.step || '1');
  inp.setAttribute('inputmode', opts.step && opts.step !== '1' ? 'decimal' : 'numeric');
  if (opts.min != null) inp.setAttribute('min', String(opts.min));
  if (opts.max != null) inp.setAttribute('max', String(opts.max));
  if (opts.placeholder) inp.setAttribute('placeholder', opts.placeholder);
  wrap.appendChild(inp);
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
function checkField(label, id) {
  const wrap = el('p');
  const inp = el('input', { id, type: 'checkbox' });
  wrap.appendChild(inp);
  wrap.appendChild(el('label', { for: id, text: ' ' + label }));
  return wrap;
}
function out() { return el('div', { id: 'q-results', 'aria-live': 'polite' }); }
function optNum(id) {
  const n = document.getElementById(id);
  if (!n || String(n.value).trim() === '') return null;
  return Number(n.value);
}
function selVal(id) { return document.getElementById(id).value; }
function chk(id) { const n = document.getElementById(id); return n ? n.checked : false; }
function isMale(id) { return selVal(id) === '1'; }
function safe(o, fn) {
  clear(o);
  try { fn(); } catch (err) { o.appendChild(el('p', { class: 'muted', text: err.message })); }
}
function note(root, text) { if (text) root.appendChild(el('p', { class: 'muted', text })); }
function postureNote(root) {
  root.appendChild(el('p', { class: 'muted', text: 'Decision support, not a verdict. The 10-year risk, vascular age, and cholesterol fractions are the cited model’s, computed from the inputs you entered; they estimate, not guarantee, an outcome. These engines complement -- never replace -- the US Pooled-Cohort (ascvd) / PREVENT tools; the statin, ezetimibe, PCSK9, and imaging decisions stay with the clinician and guideline.' }));
}
const SEX_OPTS = [{ value: '1', text: 'Male' }, { value: '0', text: 'Female' }];
const REGION_OPTS = [
  { value: 'low', text: 'Low-risk region' },
  { value: 'moderate', text: 'Moderate-risk region' },
  { value: 'high', text: 'High-risk region' },
  { value: 'very-high', text: 'Very-high-risk region' },
];
function wire(ids, run) {
  for (const id of ids) {
    const n = document.getElementById(id);
    if (n) { n.addEventListener('input', run); n.addEventListener('change', run); }
  }
  run();
}

// spec-v2001/v2002: the 21 GBD regions of WHO's 2019 charts, shared by both WHO tiles.
const WHO_REGION_OPTS = [
  { value: '', text: 'Not selected' },
  { value: 'andean_latin_america', text: 'Andean Latin America (Bolivia, Ecuador, Peru)' },
  { value: 'australasia', text: 'Australasia (Australia, New Zealand)' },
  { value: 'caribbean', text: 'Caribbean' },
  { value: 'central_asia', text: 'Central Asia' },
  { value: 'central_europe', text: 'Central Europe' },
  { value: 'central_latin_america', text: 'Central Latin America (incl. Mexico, Colombia)' },
  { value: 'central_subsaharan_africa', text: 'Central sub-Saharan Africa' },
  { value: 'east_asia', text: 'East Asia (China, DPR Korea, Taiwan)' },
  { value: 'eastern_europe', text: 'Eastern Europe (incl. Russia, Ukraine)' },
  { value: 'eastern_subsaharan_africa', text: 'Eastern sub-Saharan Africa' },
  { value: 'high_income_asia_pacific', text: 'High-income Asia Pacific (Japan, Korea, Singapore, Brunei)' },
  { value: 'high_income_north_america', text: 'High-income North America (USA, Canada)' },
  { value: 'north_africa_middle_east', text: 'North Africa and Middle East' },
  { value: 'oceania', text: 'Oceania (Pacific islands)' },
  { value: 'south_asia', text: 'South Asia (India, Pakistan, Bangladesh, Nepal, Bhutan)' },
  { value: 'southeast_asia', text: 'Southeast Asia' },
  { value: 'southern_latin_america', text: 'Southern Latin America (Argentina, Chile, Uruguay)' },
  { value: 'southern_subsaharan_africa', text: 'Southern sub-Saharan Africa' },
  { value: 'tropical_latin_america', text: 'Tropical Latin America (Brazil, Paraguay)' },
  { value: 'western_europe', text: 'Western Europe' },
  { value: 'western_subsaharan_africa', text: 'Western sub-Saharan Africa' },
];

export const renderers = {
  // ----- 2.1 score2 ------------------------------------------------------
  score2(root) {
    root.appendChild(field(`Age (years, ${M.SCORE2_AGES.min}-${M.SCORE2_AGES.max})`, 's2-age', { min: M.SCORE2_AGES.min, max: M.SCORE2_AGES.max, placeholder: '50' }));
    root.appendChild(selectField('Sex', 's2-sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#s2-sex'));
    root.appendChild(checkField('Current smoker', 's2-smoke'));
    root.appendChild(field('Systolic BP (mmHg)', 's2-sbp', { ...SBP_FIELD, placeholder: '140' }));
    root.appendChild(field('Total cholesterol (mmol/L)', 's2-tc', { min: 1, max: 20, step: '0.1', placeholder: '5.5' }));
    root.appendChild(field('HDL cholesterol (mmol/L)', 's2-hdl', { min: 0.2, max: 5, step: '0.1', placeholder: '1.3' }));
    root.appendChild(selectField('European risk region', 's2-region', REGION_OPTS));
    const o = out(); root.appendChild(o);
    const ids = ['s2-age', 's2-sex', 's2-smoke', 's2-sbp', 's2-tc', 's2-hdl', 's2-region'];
    wire(ids, () => safe(o, () => {
      const r = M.score2({
        age: optNum('s2-age'), male: isMale('s2-sex'), smoker: chk('s2-smoke'),
        sbp: optNum('s2-sbp'), totalChol: optNum('s2-tc'), hdl: optNum('s2-hdl'), region: selVal('s2-region'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band, cls: r.category === 'very-high' ? 'warn' : null },
        { label: '10-year CVD risk', value: `${r.risk}%` },
        { label: 'ESC category', value: r.category },
      ]);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- 2.2 score2-op ---------------------------------------------------
  'score2-op'(root) {
    root.appendChild(field(`Age (years, ${M.SCORE2OP_AGES.min} and over)`, 'op-age', { min: BOUNDS.ageYears.min, max: BOUNDS.ageYears.max, placeholder: '75' }));
    root.appendChild(selectField('Sex', 'op-sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#op-sex'));
    root.appendChild(checkField('Current smoker', 'op-smoke'));
    root.appendChild(checkField('Diabetes', 'op-dm'));
    root.appendChild(field('Systolic BP (mmHg)', 'op-sbp', { ...SBP_FIELD, placeholder: '150' }));
    root.appendChild(field('Total cholesterol (mmol/L)', 'op-tc', { min: 1, max: 20, step: '0.1', placeholder: '5.5' }));
    root.appendChild(field('HDL cholesterol (mmol/L)', 'op-hdl', { min: 0.2, max: 5, step: '0.1', placeholder: '1.4' }));
    root.appendChild(selectField('European risk region', 'op-region', REGION_OPTS));
    const o = out(); root.appendChild(o);
    const ids = ['op-age', 'op-sex', 'op-smoke', 'op-dm', 'op-sbp', 'op-tc', 'op-hdl', 'op-region'];
    wire(ids, () => safe(o, () => {
      const r = M.score2Op({
        age: optNum('op-age'), male: isMale('op-sex'), smoker: chk('op-smoke'), diabetes: chk('op-dm'),
        sbp: optNum('op-sbp'), totalChol: optNum('op-tc'), hdl: optNum('op-hdl'), region: selVal('op-region'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band, cls: r.category === 'very-high' ? 'warn' : null },
        { label: '10-year CVD risk', value: `${r.risk}%` },
        { label: 'ESC category', value: r.category },
      ]);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- spec-v1988 score2-diabetes ---------------------------------------
  'score2-diabetes'(root) {
    root.appendChild(field(`Age (years, ${M.SCORE2DM_AGES.min}-${M.SCORE2DM_AGES.max})`, 's2d-age', { min: M.SCORE2DM_AGES.min, max: M.SCORE2DM_AGES.max, placeholder: '60' }));
    root.appendChild(selectField('Sex', 's2d-sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#s2d-sex'));
    root.appendChild(field('Age at type 2 diabetes diagnosis (years)', 's2d-dx', { min: BOUNDS.ageYears.min, max: M.SCORE2DM_AGES.max, placeholder: '50' }));
    root.appendChild(checkField('Current smoker', 's2d-smoke'));
    root.appendChild(field('Systolic BP (mmHg)', 's2d-sbp', { ...SBP_FIELD, placeholder: '140' }));
    root.appendChild(field('Total cholesterol (mmol/L)', 's2d-tc', { min: 1, max: 20, step: '0.1', placeholder: '5.5' }));
    root.appendChild(field('HDL cholesterol (mmol/L)', 's2d-hdl', { min: 0.2, max: 5, step: '0.1', placeholder: '1.3' }));
    root.appendChild(field('HbA1c (mmol/mol, IFCC)', 's2d-a1c', { min: 20, max: 200, placeholder: '70' }));
    root.appendChild(field('eGFR (mL/min/1.73 m², CKD-EPI)', 's2d-egfr', { min: 1, max: BOUNDS.eGFR.max, placeholder: '60' }));
    root.appendChild(selectField('European risk region', 's2d-region', REGION_OPTS));
    const o = out(); root.appendChild(o);
    const ids = ['s2d-age', 's2d-sex', 's2d-dx', 's2d-smoke', 's2d-sbp', 's2d-tc', 's2d-hdl', 's2d-a1c', 's2d-egfr', 's2d-region'];
    wire(ids, () => safe(o, () => {
      const r = M.score2Diabetes({
        age: optNum('s2d-age'), male: isMale('s2d-sex'), ageAtDiagnosis: optNum('s2d-dx'), smoker: chk('s2d-smoke'),
        sbp: optNum('s2d-sbp'), totalChol: optNum('s2d-tc'), hdl: optNum('s2d-hdl'),
        hba1c: optNum('s2d-a1c'), egfr: optNum('s2d-egfr'), region: selVal('s2d-region'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band },
        { label: '10-year CVD risk', value: `${r.risk}%` },
      ]);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- 2.3 mesa-chd ----------------------------------------------------
  'mesa-chd'(root) {
    root.appendChild(field(`Age (years, ${M.MESA_AGES.min}-${M.MESA_AGES.max})`, 'mesa-age', { min: M.MESA_AGES.min, max: M.MESA_AGES.max, placeholder: '60' }));
    root.appendChild(selectField('Sex', 'mesa-sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#mesa-sex'));
    root.appendChild(selectField('Race / ethnicity', 'mesa-race', [
      { value: 'white', text: 'White (reference)' },
      { value: 'chinese', text: 'Chinese-American' },
      { value: 'black', text: 'African-American' },
      { value: 'hispanic', text: 'Hispanic' },
    ]));
    root.appendChild(field('Total cholesterol (mg/dL)', 'mesa-tc', { min: 50, max: 600, placeholder: '200' }));
    root.appendChild(field('HDL cholesterol (mg/dL)', 'mesa-hdl', { min: 5, max: 200, placeholder: '50' }));
    root.appendChild(field('Systolic BP (mmHg)', 'mesa-sbp', { ...SBP_FIELD, placeholder: '125' }));
    root.appendChild(field('Agatston CAC score (optional)', 'mesa-cac', { min: 0, max: 10000, placeholder: '100' }));
    root.appendChild(checkField('Diabetes', 'mesa-dm'));
    root.appendChild(checkField('Current smoker', 'mesa-smoke'));
    root.appendChild(checkField('On lipid-lowering medication', 'mesa-lipid'));
    root.appendChild(checkField('On antihypertensive medication', 'mesa-bp'));
    root.appendChild(checkField('Family history of heart attack', 'mesa-fh'));
    const o = out(); root.appendChild(o);
    const ids = ['mesa-age', 'mesa-sex', 'mesa-race', 'mesa-tc', 'mesa-hdl', 'mesa-sbp', 'mesa-cac', 'mesa-dm', 'mesa-smoke', 'mesa-lipid', 'mesa-bp', 'mesa-fh'];
    wire(ids, () => safe(o, () => {
      const r = M.mesaChd({
        age: optNum('mesa-age'), male: isMale('mesa-sex'), race: selVal('mesa-race'),
        totalChol: optNum('mesa-tc'), hdl: optNum('mesa-hdl'), sbp: optNum('mesa-sbp'), cac: optNum('mesa-cac'),
        diabetes: chk('mesa-dm'), smoker: chk('mesa-smoke'), lipidMed: chk('mesa-lipid'), bpMed: chk('mesa-bp'), familyHx: chk('mesa-fh'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      const rows = [
        { text: r.band, cls: (r.riskWithCac != null ? r.riskWithCac : r.riskNoCac) >= 20 ? 'warn' : null },
        { label: '10-year CHD risk (without CAC)', value: `${r.riskNoCac}%` },
      ];
      if (r.riskWithCac != null) rows.push({ label: '10-year CHD risk (with CAC)', value: `${r.riskWithCac}%` });
      resultRow(o, rows);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- 2.4 framingham-cvd ----------------------------------------------
  'framingham-cvd'(root) {
    root.appendChild(field(`Age (years, ${M.FRAMINGHAM_AGES.min}-${M.FRAMINGHAM_AGES.max})`, 'fr-age', { min: M.FRAMINGHAM_AGES.min, max: M.FRAMINGHAM_AGES.max, placeholder: '55' }));
    root.appendChild(selectField('Sex', 'fr-sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#fr-sex'));
    root.appendChild(field('Total cholesterol (mg/dL)', 'fr-tc', { min: 50, max: 600, placeholder: '213' }));
    root.appendChild(field('HDL cholesterol (mg/dL)', 'fr-hdl', { min: 5, max: 200, placeholder: '50' }));
    root.appendChild(field('Systolic BP (mmHg)', 'fr-sbp', { ...SBP_FIELD, placeholder: '120' }));
    root.appendChild(checkField('On antihypertensive medication', 'fr-bp'));
    root.appendChild(checkField('Current smoker', 'fr-smoke'));
    root.appendChild(checkField('Diabetes', 'fr-dm'));
    const o = out(); root.appendChild(o);
    const ids = ['fr-age', 'fr-sex', 'fr-tc', 'fr-hdl', 'fr-sbp', 'fr-bp', 'fr-smoke', 'fr-dm'];
    wire(ids, () => safe(o, () => {
      const r = M.framinghamCvd({
        age: optNum('fr-age'), male: isMale('fr-sex'), totalChol: optNum('fr-tc'), hdl: optNum('fr-hdl'),
        sbp: optNum('fr-sbp'), bpTreated: chk('fr-bp'), smoker: chk('fr-smoke'), diabetes: chk('fr-dm'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band, cls: r.risk >= 20 ? 'warn' : null },
        { label: '10-year general-CVD risk', value: `${r.risk}%` },
        { label: 'Vascular age', value: r.vascularAge != null ? `${r.vascularAge} years` : '--' },
      ]);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- 2.5 reynolds-risk -----------------------------------------------
  'reynolds-risk'(root) {
    root.appendChild(field(`Age (years, ${M.REYNOLDS_AGES.female.min} and over in women, ${M.REYNOLDS_AGES.male.min} to under ${M.REYNOLDS_AGES.male.below} in men)`, 'rr-age', { min: BOUNDS.ageYears.min, max: BOUNDS.ageYears.max, placeholder: '55' }));
    root.appendChild(selectField('Sex', 'rr-sex', SEX_OPTS));
    root.appendChild(field('Systolic BP (mmHg)', 'rr-sbp', { ...SBP_FIELD, placeholder: '125' }));
    root.appendChild(field('Total cholesterol (mg/dL)', 'rr-tc', { min: 50, max: 600, placeholder: '200' }));
    root.appendChild(field('HDL cholesterol (mg/dL)', 'rr-hdl', { min: 5, max: 200, placeholder: '50' }));
    root.appendChild(field('hsCRP (mg/L)', 'rr-crp', { min: 0.01, max: 100, step: '0.1', placeholder: '2.0' }));
    root.appendChild(checkField('Current smoker', 'rr-smoke'));
    root.appendChild(checkField('Parent with MI before age 60', 'rr-fh'));
    root.appendChild(checkField('Diabetic', 'rr-dm'));
    root.appendChild(field('HbA1c (%, women if diabetic)', 'rr-a1c', { min: 0, max: 25, step: '0.1', placeholder: '7.0' }));
    const o = out(); root.appendChild(o);
    const ids = ['rr-age', 'rr-sex', 'rr-sbp', 'rr-tc', 'rr-hdl', 'rr-crp', 'rr-smoke', 'rr-fh', 'rr-dm', 'rr-a1c'];
    wire(ids, () => safe(o, () => {
      const r = M.reynoldsRisk({
        age: optNum('rr-age'), male: isMale('rr-sex'), sbp: optNum('rr-sbp'), totalChol: optNum('rr-tc'),
        hdl: optNum('rr-hdl'), hsCrp: optNum('rr-crp'), smoker: chk('rr-smoke'), familyHx: chk('rr-fh'),
        diabetic: chk('rr-dm'), hba1c: optNum('rr-a1c'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band, cls: r.risk >= 20 ? 'warn' : null },
        { label: '10-year cardiovascular risk', value: `${r.risk}%` },
      ]);
      if (r.diabeticManNote) note(o, r.diabeticManNote);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- 2.6 non-hdl-remnant ---------------------------------------------
  'non-hdl-remnant'(root) {
    root.appendChild(selectField('Units', 'nh-unit', [
      { value: 'mg', text: 'mg/dL' },
      { value: 'mmol', text: 'mmol/L' },
    ]));
    root.appendChild(field('Total cholesterol', 'nh-tc', { min: 0, max: 1000, step: '0.1', placeholder: '200' }));
    root.appendChild(field('HDL cholesterol', 'nh-hdl', { min: 0, max: 500, step: '0.1', placeholder: '50' }));
    root.appendChild(field('LDL cholesterol (optional, for remnant)', 'nh-ldl', { min: 0, max: 1000, step: '0.1', placeholder: '120' }));
    const o = out(); root.appendChild(o);
    const ids = ['nh-unit', 'nh-tc', 'nh-hdl', 'nh-ldl'];
    wire(ids, () => safe(o, () => {
      const r = M.nonHdlRemnant({
        totalChol: optNum('nh-tc'), hdl: optNum('nh-hdl'), ldl: optNum('nh-ldl'), unit: selVal('nh-unit'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      const rows = [
        { text: r.band, cls: r.implausible || r.nonHdl >= r.target ? 'warn' : null },
        { label: 'Non-HDL cholesterol', value: `${r.nonHdl} ${r.unit}` },
      ];
      if (r.remnant != null && !r.implausible) rows.push({ label: 'Remnant cholesterol', value: `${r.remnant} ${r.unit}` });
      resultRow(o, rows);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- spec-v2000 hisayama-ascvd ----------------------------------------
  'hisayama-ascvd'(root) {
    const YN = [{ value: '', text: 'Not selected' }, { value: 'no', text: 'No' }, { value: 'yes', text: 'Yes' }];
    root.appendChild(field(`Age (years, ${M.HISAYAMA_AGES.min}-${M.HISAYAMA_AGES.max})`, 'his-age', { min: M.HISAYAMA_AGES.min, max: M.HISAYAMA_AGES.max, placeholder: '65' }));
    root.appendChild(selectField('Sex', 'his-sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#his-sex'));
    root.appendChild(field('Systolic BP (mmHg)', 'his-sbp', { ...SBP_FIELD, placeholder: '135' }));
    root.appendChild(field('HDL cholesterol (mg/dL)', 'his-hdl', { min: 5, max: 200, placeholder: '50' }));
    root.appendChild(selectField('Cholesterol entered as', 'his-lipid-type', [
      { value: 'ldl', text: 'LDL cholesterol' },
      { value: 'non-hdl', text: 'Non-HDL cholesterol' },
    ]));
    root.appendChild(field('LDL or non-HDL cholesterol (mg/dL)', 'his-chol', { min: 1, max: 600, placeholder: '130' }));
    root.appendChild(selectField('Diabetes', 'his-dm', YN));
    root.appendChild(selectField('Proteinuria (dipstick 1+ or more)', 'his-prot', YN));
    root.appendChild(selectField('Current smoker', 'his-smoke', YN));
    root.appendChild(selectField('Regular exercise', 'his-ex', YN));
    const o = out(); root.appendChild(o);
    const ids = ['his-age', 'his-sex', 'his-sbp', 'his-hdl', 'his-lipid-type', 'his-chol', 'his-dm', 'his-prot', 'his-smoke', 'his-ex'];
    wire(ids, () => safe(o, () => {
      const r = M.hisayamaAscvd({
        age: optNum('his-age'), male: selVal('his-sex'), sbp: optNum('his-sbp'), hdl: optNum('his-hdl'),
        lipidType: selVal('his-lipid-type'), chol: optNum('his-chol'), diabetes: selVal('his-dm'),
        proteinuria: selVal('his-prot'), smoker: selVal('his-smoke'), exercise: selVal('his-ex'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band, cls: r.abnormal ? 'warn' : null },
        { label: '10-year ASCVD risk', value: `${r.risk}%` },
        { label: 'Total points', value: `${r.total}` },
      ]);
      note(o, r.detail);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- spec-v2001 who-cvd-risk ------------------------------------------
  'who-cvd-risk'(root) {
    const YN = [{ value: '', text: 'Not selected' }, { value: 'no', text: 'No' }, { value: 'yes', text: 'Yes' }];
    root.appendChild(selectField('World region', 'whocvd-region', WHO_REGION_OPTS));
    root.appendChild(field(`Age (years, ${M.WHO_CVD_AGES.min}-${M.WHO_CVD_AGES.max})`, 'whocvd-age', { min: M.WHO_CVD_AGES.min, max: M.WHO_CVD_AGES.max, placeholder: '60' }));
    root.appendChild(selectField('Sex', 'whocvd-sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#whocvd-sex'));
    root.appendChild(field('Systolic BP (mmHg)', 'whocvd-sbp', { ...SBP_FIELD, placeholder: '140' }));
    root.appendChild(field('Total cholesterol (mmol/L)', 'whocvd-tc', { min: 0, max: 130, step: '0.1', placeholder: '5.0' }));
    root.appendChild(selectField('Current smoker', 'whocvd-smoke', YN));
    root.appendChild(selectField('Diabetes', 'whocvd-dm', YN));
    const o = out(); root.appendChild(o);
    const ids = ['whocvd-region', 'whocvd-age', 'whocvd-sex', 'whocvd-sbp', 'whocvd-tc', 'whocvd-smoke', 'whocvd-dm'];
    wire(ids, () => safe(o, () => {
      const r = M.whoCvdRisk({
        region: selVal('whocvd-region'), age: optNum('whocvd-age'), male: selVal('whocvd-sex'), sbp: optNum('whocvd-sbp'),
        totalChol: optNum('whocvd-tc'), smoker: selVal('whocvd-smoke'), diabetes: selVal('whocvd-dm'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band, cls: r.abnormal ? 'warn' : null },
        { label: '10-year CVD risk', value: `${r.risk}%` },
      ]);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- spec-v2002 who-cvd-risk-nonlab -----------------------------------
  'who-cvd-risk-nonlab'(root) {
    const YN = [{ value: '', text: 'Not selected' }, { value: 'no', text: 'No' }, { value: 'yes', text: 'Yes' }];
    root.appendChild(selectField('World region', 'whonl-region', WHO_REGION_OPTS));
    root.appendChild(field(`Age (years, ${M.WHO_CVD_AGES.min}-${M.WHO_CVD_AGES.max})`, 'whonl-age', { min: M.WHO_CVD_AGES.min, max: M.WHO_CVD_AGES.max, placeholder: '60' }));
    root.appendChild(selectField('Sex', 'whonl-sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#whonl-sex'));
    root.appendChild(field('Systolic BP (mmHg)', 'whonl-sbp', { ...SBP_FIELD, placeholder: '140' }));
    root.appendChild(field('Body-mass index (kg/m²)', 'whonl-bmi', { min: BOUNDS.bmi.min, max: BOUNDS.bmi.max, step: '0.1', placeholder: '25' }));
    root.appendChild(selectField('Current smoker', 'whonl-smoke', YN));
    const o = out(); root.appendChild(o);
    const ids = ['whonl-region', 'whonl-age', 'whonl-sex', 'whonl-sbp', 'whonl-bmi', 'whonl-smoke'];
    wire(ids, () => safe(o, () => {
      const r = M.whoCvdRiskNonLab({
        region: selVal('whonl-region'), age: optNum('whonl-age'), male: selVal('whonl-sex'), sbp: optNum('whonl-sbp'),
        bmi: optNum('whonl-bmi'), smoker: selVal('whonl-smoke'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band, cls: r.abnormal ? 'warn' : null },
        { label: '10-year CVD risk', value: `${r.risk}%` },
      ]);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- spec-v2003 va-women-cvd ------------------------------------------
  'va-women-cvd'(root) {
    const YN = [{ value: '', text: 'Not selected' }, { value: 'no', text: 'No' }, { value: 'yes', text: 'Yes' }];
    root.appendChild(selectField('Race/ethnicity', 'vaw-race', [
      { value: '', text: 'Not selected' }, { value: 'white', text: 'Non-Hispanic White' },
      { value: 'black', text: 'Black' }, { value: 'hispanic', text: 'Hispanic' },
    ]));
    root.appendChild(field(`Age (years, ${M.VA_WOMEN_AGES.min}-${M.VA_WOMEN_AGES.max})`, 'vaw-age', { min: M.VA_WOMEN_AGES.min, max: M.VA_WOMEN_AGES.max, placeholder: '50' }));
    root.appendChild(field('Total cholesterol (mg/dL)', 'vaw-tc', { min: BOUNDS.cholesterol.min, max: BOUNDS.cholesterol.max, placeholder: '200' }));
    root.appendChild(field('HDL cholesterol (mg/dL)', 'vaw-hdl', { min: 0, max: 200, placeholder: '50' }));
    root.appendChild(field('Systolic BP (mmHg)', 'vaw-sbp', { ...SBP_FIELD, placeholder: '120' }));
    root.appendChild(selectField('On blood-pressure medication', 'vaw-bptx', YN));
    root.appendChild(selectField('Current smoker', 'vaw-smoke', YN));
    root.appendChild(selectField('Diabetes', 'vaw-dm', YN));
    root.appendChild(selectField('Major depression (episode or diagnosis)', 'vaw-dep', YN));
    const o = out(); root.appendChild(o);
    const ids = ['vaw-race', 'vaw-age', 'vaw-tc', 'vaw-hdl', 'vaw-sbp', 'vaw-bptx', 'vaw-smoke', 'vaw-dm', 'vaw-dep'];
    wire(ids, () => safe(o, () => {
      const r = M.vaWomenCvd({
        race: selVal('vaw-race'), age: optNum('vaw-age'), totalChol: optNum('vaw-tc'), hdl: optNum('vaw-hdl'), sbp: optNum('vaw-sbp'),
        bpTreated: selVal('vaw-bptx'), smoker: selVal('vaw-smoke'), diabetes: selVal('vaw-dm'), depression: selVal('vaw-dep'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band },
        { label: '10-year CVD risk', value: `${r.risk}%` },
      ]);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- spec-v2004 smart2 ------------------------------------------------
  'smart2'(root) {
    const YN = [{ value: '', text: 'Not selected' }, { value: 'no', text: 'No' }, { value: 'yes', text: 'Yes' }];
    root.appendChild(selectField('Risk region', 'sm2-region', [
      { value: '', text: 'Not selected' },
      { value: 'europe_low', text: 'Europe, low risk (e.g. France, Spain, Netherlands, UK)' },
      { value: 'europe_moderate', text: 'Europe, moderate risk (e.g. Germany, Italy, Sweden)' },
      { value: 'europe_high', text: 'Europe, high risk (e.g. Poland, Czechia, Hungary, Turkey)' },
      { value: 'europe_very_high', text: 'Europe, very high risk (e.g. Russia, Ukraine, Romania, Egypt)' },
      { value: 'north_america', text: 'North America' },
      { value: 'latin_america', text: 'Latin America' },
      { value: 'asia', text: 'Asia (outside Japan)' },
      { value: 'japan', text: 'Japan' },
      { value: 'australia', text: 'Australia' },
    ]));
    root.appendChild(field(`Age (years, ${M.SMART2_AGES.min}-${M.SMART2_AGES.max})`, 'sm2-age', { min: M.SMART2_AGES.min, max: M.SMART2_AGES.max, placeholder: '65' }));
    root.appendChild(selectField('Sex', 'sm2-sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#sm2-sex'));
    root.appendChild(selectField('Coronary artery disease', 'sm2-cad', YN));
    root.appendChild(selectField('Cerebrovascular disease', 'sm2-cevd', YN));
    root.appendChild(selectField('Peripheral artery disease', 'sm2-pad', YN));
    root.appendChild(selectField('Abdominal aortic aneurysm', 'sm2-aaa', YN));
    root.appendChild(field('Years since the first of these diagnoses', 'sm2-years', { min: 0, max: M.SMART2_AGES.max, step: '0.5', placeholder: '5' }));
    root.appendChild(selectField('Current smoker', 'sm2-smoke', YN));
    root.appendChild(selectField('Diabetes', 'sm2-dm', YN));
    root.appendChild(field('Systolic BP (mmHg)', 'sm2-sbp', { ...SBP_FIELD, placeholder: '140' }));
    root.appendChild(field('Non-HDL cholesterol (mmol/L)', 'sm2-nonhdl', { min: 0, max: 130, step: '0.1', placeholder: '3.0' }));
    root.appendChild(field('eGFR (mL/min/1.73 m²)', 'sm2-egfr', { min: 0, max: 200, placeholder: '80' }));
    root.appendChild(field('hsCRP (mg/L)', 'sm2-crp', { min: 0, max: BOUNDS.crp.max, step: '0.1', placeholder: '2' }));
    root.appendChild(selectField('On an antiplatelet or anticoagulant', 'sm2-at', YN));
    const o = out(); root.appendChild(o);
    const ids = ['sm2-region', 'sm2-age', 'sm2-sex', 'sm2-cad', 'sm2-cevd', 'sm2-pad', 'sm2-aaa', 'sm2-years', 'sm2-smoke', 'sm2-dm', 'sm2-sbp', 'sm2-nonhdl', 'sm2-egfr', 'sm2-crp', 'sm2-at'];
    wire(ids, () => safe(o, () => {
      const r = M.smart2Risk({
        region: selVal('sm2-region'), age: optNum('sm2-age'), male: selVal('sm2-sex'), cad: selVal('sm2-cad'), cevd: selVal('sm2-cevd'),
        pad: selVal('sm2-pad'), aaa: selVal('sm2-aaa'), years: optNum('sm2-years'), smoker: selVal('sm2-smoke'), diabetes: selVal('sm2-dm'),
        sbp: optNum('sm2-sbp'), nonHdl: optNum('sm2-nonhdl'), egfr: optNum('sm2-egfr'), crp: optNum('sm2-crp'), antithrombotic: selVal('sm2-at'),
      });
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band },
        { label: '10-year recurrent-event risk', value: `${r.risk}%` },
      ]);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- spec-v2005 globorisk ---------------------------------------------
  // The country rates and means (lib/globorisk-data.js, ~430 KB) load only when this tool opens.
  'globorisk'(root) {
    const YN = [{ value: '', text: 'Not selected' }, { value: 'no', text: 'No' }, { value: 'yes', text: 'Yes' }];
    root.appendChild(selectField('Country', 'glob-country', [{ value: '', text: 'Not selected' }, ...M.GLOBORISK_COUNTRIES.map(([value, text]) => ({ value, text }))]));
    root.appendChild(field(`Age (years, ${M.GLOBORISK_AGES.min}-${M.GLOBORISK_AGES.max})`, 'glob-age', { min: M.GLOBORISK_AGES.min, max: M.GLOBORISK_AGES.max, placeholder: '55' }));
    root.appendChild(selectField('Sex', 'glob-sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#glob-sex'));
    root.appendChild(field('Systolic BP (mmHg)', 'glob-sbp', { ...SBP_FIELD, placeholder: '140' }));
    root.appendChild(field('Total cholesterol (mmol/L)', 'glob-tc', { min: 0, max: 130, step: '0.1', placeholder: '5.0' }));
    root.appendChild(selectField('Current smoker', 'glob-smoke', YN));
    root.appendChild(selectField('Diabetes', 'glob-dm', YN));
    const o = out(); root.appendChild(o);
    let data = null;
    const ids = ['glob-country', 'glob-age', 'glob-sex', 'glob-sbp', 'glob-tc', 'glob-smoke', 'glob-dm'];
    const run = () => safe(o, () => {
      const r = M.globoriskRisk({
        country: selVal('glob-country'), age: optNum('glob-age'), male: selVal('glob-sex'), sbp: optNum('glob-sbp'),
        totalChol: optNum('glob-tc'), smoker: selVal('glob-smoke'), diabetes: selVal('glob-dm'),
      }, data);
      if (!r.valid) { o.appendChild(el('p', { class: 'muted', text: r.band })); return; }
      resultRow(o, [
        { text: r.band, cls: r.abnormal ? 'warn' : null },
        { label: '10-year CVD risk', value: `${r.risk}%` },
      ]);
      note(o, r.note);
    });
    wire(ids, run);
    import('../lib/globorisk-data.js').then((m) => { data = m.GLOBORISK_LAB; run(); })
      .catch(() => { clear(o); o.appendChild(el('p', { class: 'muted', text: 'The country data could not be loaded. Check the connection and reload the page.' })); });
    postureNote(root);
  },
};
