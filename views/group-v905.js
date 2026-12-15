// spec-v905 §2: renderer for dka-resolution — the criteria for resolution of diabetic
// ketoacidosis (Clinical Scoring & Risk, Group G).
//
// spec-v2029: the 2024 consensus definition (blood ketone with pH or bicarbonate); the anion gap
// field is gone because the consensus says not to use it.

import { el, clear } from '../lib/dom.js';
import * as D from '../lib/dka-resolution-v905.js';
import { resultRow } from '../lib/result-copy.js';

function numField(root, label, id, attrs) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('input', Object.assign({ id, type: 'number' }, attrs || {})));
  root.appendChild(wrap);
}
function out() { return el('div', { id: 'q-results', 'aria-live': 'polite' }); }
function val(id) { const n = document.getElementById(id); return n ? n.value : ''; }
function safe(o, fn) { clear(o); try { fn(); } catch (err) { o.appendChild(el('p', { class: 'muted', text: err.message })); } }
function note(root, text) { if (text) root.appendChild(el('p', { class: 'muted', text })); }
function wire(ids, run) {
  for (const id of ids) { const n = document.getElementById(id); if (n) { n.addEventListener('input', run); n.addEventListener('change', run); } }
  run();
}

export const renderers = {
  'dka-resolution'(root) {
    note(root, 'A blood ketone below 0.6 mmol/L, with a venous pH of 7.3 or more or a bicarbonate of 18 or more. The anion gap is no longer used.');

    root.appendChild(el('h2', { text: 'The values' }));
    numField(root, 'Blood beta-hydroxybutyrate, mmol/L', 'dr-bhb', { min: '0', max: '30', step: '0.1' });
    numField(root, 'Venous pH', 'dr-venousph', { min: '6.3', max: '8', step: '0.01' });
    numField(root, 'Serum bicarbonate, mmol/L', 'dr-bicarbonate', { min: '0', max: '75', step: '0.1' });
    numField(root, 'Glucose, mg/dL', 'dr-glucosemgdl', { min: '0', max: '3000', step: '1' });

    const o = out(); root.appendChild(o);
    wire(['dr-bhb', 'dr-venousph', 'dr-bicarbonate', 'dr-glucosemgdl'], () => safe(o, () => {
      const r = D.dkaResolution({
        betaHydroxybutyrate: val('dr-bhb'),
        venousPh: val('dr-venousph'),
        bicarbonate: val('dr-bicarbonate'),
        glucoseMgDl: val('dr-glucosemgdl'),
      });
      if (!r.valid) { note(o, r.message); return; }
      resultRow(o, [{ text: r.band, cls: r.abnormal ? 'warn' : null }]);
      if (r.missingNote) note(o, r.missingNote);
      if (r.overlapNote) note(o, r.overlapNote);
      note(o, r.glucoseNote);
      note(o, r.ketoneNote);
      note(o, r.note);
    }));

    root.appendChild(el('p', { class: 'muted', text: 'Decision support, not a verdict. This compares values already measured against a published definition. It does not manage an infusion, and it does not decide when to transition.' }));
  },
};
