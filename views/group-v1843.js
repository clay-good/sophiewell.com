// spec-v1843: epts-score, the Estimated Post-Transplant Survival score from OPTN's April 2026 guide and its 2025
// mapping table. Four candidate factors; the score is a percentile, with the 20% longevity-matching line.

import { el, clear } from '../lib/dom.js';
import { resultRow } from '../lib/result-copy.js';
import * as E from '../lib/epts-score-v1843.js';

const NA = { value: '', text: '— choose —' };
function selectField(root, label, id, options) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  const s = el('select', { id });
  for (const opt of [NA, ...options]) s.appendChild(el('option', { value: opt.value, text: opt.text }));
  wrap.appendChild(s);
  root.appendChild(wrap);
}
function numField(root, label, id, placeholder) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  wrap.appendChild(el('input', { id, type: 'number', step: 'any', inputmode: 'decimal', placeholder }));
  root.appendChild(wrap);
}
function list(root, items) {
  if (!items || !items.length) return;
  const ul = el('ul');
  for (const t of items) ul.appendChild(el('li', { text: t }));
  root.appendChild(ul);
}
function note(root, text) { if (text) root.appendChild(el('p', { class: 'muted', text })); }
const val = (id) => { const n = document.getElementById(id); return n ? n.value : ''; };

export const renderers = {
  'epts-score'(root) {
    numField(root, 'Candidate age (years)', 'epts-age', 'e.g. 50');
    selectField(root, 'Current diabetes status', 'epts-dm', E.DIABETES_OPTIONS);
    numField(root, 'Years on dialysis (enter 0 if never on dialysis)', 'epts-yod', 'e.g. 5');
    numField(root, 'Number of previous solid organ transplants', 'epts-prior', 'e.g. 0');
    const o = el('div', { id: 'q-results', 'aria-live': 'polite' });
    root.appendChild(o);
    const ids = ['epts-age', 'epts-dm', 'epts-yod', 'epts-prior'];
    const run = () => {
      clear(o);
      try {
        const r = E.eptsScore({
          age: val('epts-age'), diabetes: val('epts-dm'), yearsOnDialysis: val('epts-yod'), priorTransplants: val('epts-prior'),
        });
        if (!r.valid) { note(o, r.message); return; }
        resultRow(o, [{ text: r.band }, { label: 'Result', value: r.bandLabel }]);
        list(o, r.notes);
        note(o, r.note);
      } catch (err) { note(o, err.message); }
    };
    for (const id of ids) { const n = document.getElementById(id); if (n) { n.addEventListener('input', run); n.addEventListener('change', run); } }
    run();
  },
};
