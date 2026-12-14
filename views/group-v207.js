// spec-v207 §2: renderers for the resuscitation, cardiac-arrest & trauma-death
// prognosis instruments — TOR rule, REMS, CART, CAHP, and CRASH-2. Group G.
// Shipped one tile at a time.
//
// Same input/render contract as the rest of the codebase: every input has a real
// <label for> (a11y-check passes), no innerHTML, no network, no storage. Per the
// spec-v50 §3 posture note each tile defers the termination / rapid-response /
// transfusion / care-limitation decision to the clinician and the patient
// (spec-v11 §5.3) — these prognosticate and stratify, they do not order.

import { el, clear } from '../lib/dom.js';
import * as M from '../lib/resus-trauma-v207.js';
import { resultRow } from '../lib/result-copy.js';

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
function selectField(label, id, options) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  const sel = el('select', { id });
  for (const opt of options) sel.appendChild(el('option', { value: opt.value, text: opt.text }));
  wrap.appendChild(sel);
  return wrap;
}
function checkField(label, id) {
  const wrap = el('p');
  wrap.appendChild(el('input', { id, type: 'checkbox' }));
  wrap.appendChild(el('label', { for: id, text: ' ' + label }));
  return wrap;
}
function out() { return el('div', { id: 'q-results', 'aria-live': 'polite' }); }
function val(id) { const n = document.getElementById(id); return n ? n.value : ''; }
function chk(id) { const n = document.getElementById(id); return n ? n.checked : false; }
function safe(o, fn) { clear(o); try { fn(); } catch (err) { o.appendChild(el('p', { class: 'muted', text: err.message })); } }
function note(root, text) { if (text) root.appendChild(el('p', { class: 'muted', text })); }
function showInvalid(o, r) { note(o, r.message || 'Complete the remaining fields.'); }
function postureNote(root) {
  root.appendChild(el('p', { class: 'muted', text: 'Decision support, not a verdict. The result is the cited source’s, computed from the inputs you enter. The termination, rapid-response, transfusion, and care-limitation decisions stay with the clinician and the patient.' }));
}
function wire(ids, run) {
  for (const id of ids) { const n = document.getElementById(id); if (n) { n.addEventListener('input', run); n.addEventListener('change', run); } }
  run();
}

export const renderers = {
  // ----- 2.3 tor-rule --------------------------------------------------------
  'tor-rule'(root) {
    note(root, 'Termination-of-Resuscitation rules (Morrison 2006/2007): field decision support for non-traumatic adult OHCA. BLS TOR needs all three absent (EMS-witnessed, ROSC before transport, shock delivered); ALS TOR adds two (bystander-witnessed, bystander CPR). Never a mandate to stop.');
    root.appendChild(selectField('Rule', 'tor-rule', [
      { value: 'bls', text: 'BLS TOR (3 criteria)' },
      { value: 'als', text: 'ALS TOR (5 criteria)' },
    ]));
    root.appendChild(checkField('Arrest witnessed by EMS', 'tor-ems'));
    root.appendChild(checkField('ROSC before transport', 'tor-rosc'));
    root.appendChild(checkField('Shock delivered', 'tor-shock'));
    root.appendChild(checkField('Arrest witnessed by a bystander (ALS only)', 'tor-bwit'));
    root.appendChild(checkField('Bystander CPR provided (ALS only)', 'tor-bcpr'));
    const o = out(); root.appendChild(o);
    const ids = ['tor-rule', 'tor-ems', 'tor-rosc', 'tor-shock', 'tor-bwit', 'tor-bcpr'];
    wire(ids, () => safe(o, () => {
      const r = M.torRule({
        rule: val('tor-rule'), emsWitnessed: chk('tor-ems'), rosc: chk('tor-rosc'), shock: chk('tor-shock'),
        bystanderWitnessed: chk('tor-bwit'), bystanderCpr: chk('tor-bcpr'),
      });
      if (!r.valid) { showInvalid(o, r); return; }
      resultRow(o, [{ text: r.band, cls: r.abnormal ? 'warn' : null }, { label: 'TOR', value: r.met ? 'may consider' : 'continue' }]);
      note(o, r.detail); note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- 2.5 rems ------------------------------------------------------------
  rems(root) {
    note(root, 'Rapid Emergency Medicine Score (Olsson 2004): an abbreviated-APACHE-II in-hospital-mortality score needing no labs — age, MAP, heart rate, respiratory rate, SpO₂, and GCS (age 0–6, the five physiologic variables 0–4 each; total 0–26). Risk: low < 6, medium 6–13, high > 13.');
    root.appendChild(num('Age (years)', 'rems-age', { max: 130, min: '0' }));
    root.appendChild(num('Mean arterial pressure (mmHg)', 'rems-map', { min: '0' }));
    root.appendChild(num('Heart rate (bpm)', 'rems-hr', { max: 600, min: '0' }));
    root.appendChild(num('Respiratory rate (breaths/min)', 'rems-rr', { min: '0' }));
    root.appendChild(num('SpO₂ (%)', 'rems-spo2', { min: '0', max: '100' }));
    root.appendChild(num('Glasgow Coma Scale (3–15)', 'rems-gcs', { min: '3', max: '15' }));
    const o = out(); root.appendChild(o);
    const ids = ['rems-age', 'rems-map', 'rems-hr', 'rems-rr', 'rems-spo2', 'rems-gcs'];
    wire(ids, () => safe(o, () => {
      const r = M.rems({ age: val('rems-age'), map: val('rems-map'), hr: val('rems-hr'), rr: val('rems-rr'), spo2: val('rems-spo2'), gcs: val('rems-gcs') });
      if (!r.valid) { showInvalid(o, r); return; }
      resultRow(o, [{ text: r.band, cls: r.abnormal ? 'warn' : null }, { label: 'REMS', value: `${r.score}` }]);
      note(o, r.detail); note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- 2.2 crash2-mortality (spec-v1993) ------------------------------------
  'crash2-mortality'(root) {
    root.appendChild(num(`Age (years, ${M.CRASH2_AGES.min}-${M.CRASH2_AGES.max})`, 'c2-age', { min: String(M.CRASH2_AGES.min), max: String(M.CRASH2_AGES.max) }));
    root.appendChild(num('Systolic blood pressure (mmHg)', 'c2-sbp', { min: '20', max: String(M.CRASH2_SBP_MAX) }));
    root.appendChild(num('Glasgow Coma Scale (3–15)', 'c2-gcs', { min: '3', max: '15', step: '1', inputmode: 'numeric' }));
    root.appendChild(selectField('Country income level (World Bank)', 'c2-income', [
      { value: '', text: 'Choose…' },
      { value: 'high', text: 'High income' },
      { value: 'middle', text: 'Middle income' },
      { value: 'low', text: 'Low income' },
    ]));
    const o = out(); root.appendChild(o);
    const ids = ['c2-age', 'c2-sbp', 'c2-gcs', 'c2-income'];
    wire(ids, () => safe(o, () => {
      const r = M.crash2({ age: val('c2-age'), sbp: val('c2-sbp'), gcs: val('c2-gcs'), income: val('c2-income') });
      if (!r.valid) { showInvalid(o, r); return; }
      resultRow(o, [{ text: r.band }, { label: 'Death within 4 weeks', value: `${r.risk}%` }]);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- 2.4 cart-score ------------------------------------------------------
  'cart-score'(root) {
    note(root, 'Cardiac Arrest Risk Triage (Churpek 2012): a vital-sign early-warning model from four ward observations — respiratory rate, heart rate, diastolic BP, and age — banded to 0–57. A score > 20 marks markedly elevated risk of ward cardiac arrest within 48 hours; it outperformed MEWS in its derivation.');
    root.appendChild(num('Respiratory rate (breaths/min)', 'cart-rr', { min: '0' }));
    root.appendChild(num('Heart rate (bpm)', 'cart-hr', { max: 600, min: '0' }));
    root.appendChild(num('Diastolic blood pressure (mmHg)', 'cart-dbp', { min: '0' }));
    root.appendChild(num('Age (years)', 'cart-age', { max: 130, min: '0' }));
    const o = out(); root.appendChild(o);
    const ids = ['cart-rr', 'cart-hr', 'cart-dbp', 'cart-age'];
    wire(ids, () => safe(o, () => {
      const r = M.cartScore({ rr: val('cart-rr'), hr: val('cart-hr'), dbp: val('cart-dbp'), age: val('cart-age') });
      if (!r.valid) { showInvalid(o, r); return; }
      resultRow(o, [{ text: r.band, cls: r.abnormal ? 'warn' : null }, { label: 'CART', value: `${r.score}` }]);
      note(o, r.detail); note(o, r.note);
    }));
    postureNote(root);
  },
};
