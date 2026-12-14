// spec-v330: renderer for the Nottingham Prognostic Index (NPI) for breast cancer.
// Group G. The clinician enters the tumor size and selects the node stage and grade; the
// tile reports the NPI and its prognostic group.
//
// Same input/render contract as the rest of the codebase: every input has a real
// <label for> (a11y-check passes), no innerHTML, no network, no storage. Per
// spec-v11 §5.3 the tile reports the cited prognostic score; it never asserts a diagnosis
// or a treatment decision (lib/nottingham-npi-v330.js).

import { el, clear } from '../lib/dom.js';
import * as M from '../lib/nottingham-npi-v330.js';
import { resultRow } from '../lib/result-copy.js';

function field(label, id, opts = {}) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  const inp = el('input', { id, type: 'number', autocomplete: 'off' });
  inp.setAttribute('step', opts.step || '1');
  inp.setAttribute('inputmode', opts.step && opts.step !== '1' ? 'decimal' : 'numeric');
  if (opts.min != null) inp.setAttribute('min', String(opts.min));
  if (opts.placeholder) inp.setAttribute('placeholder', opts.placeholder);
  wrap.appendChild(inp);
  return wrap;
}
function select(label, id, options) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  const s = el('select', { id });
  for (const [value, text] of options) s.appendChild(el('option', { value, text }));
  wrap.appendChild(s);
  return wrap;
}
function out() { return el('div', { id: 'q-results', 'aria-live': 'polite' }); }
function val(id) { const n = document.getElementById(id); return n ? n.value : ''; }
function safe(o, fn) { clear(o); try { fn(); } catch (err) { o.appendChild(el('p', { class: 'muted', text: err.message })); } }
function note(root, text) { if (text) root.appendChild(el('p', { class: 'muted', text })); }
function postureNote(root) {
  root.appendChild(el('p', { class: 'muted', text: 'Decision support, not a verdict. The result is the cited source’s, computed from the inputs you enter. The adjuvant-therapy decision stays with the multidisciplinary team and the patient.' }));
}
function wire(ids, run) {
  for (const id of ids) { const n = document.getElementById(id); if (n) { n.addEventListener('input', run); n.addEventListener('change', run); } }
  run();
}

const IDS = ['npi-size', 'npi-node', 'npi-grade'];

export const renderers = {
  'nottingham-prognostic-index'(root) {
    note(root, 'Nottingham Prognostic Index (NPI) for early invasive breast cancer (Haybittle 1982 / Galea 1992). NPI = (0.2 × size in cm) + node stage + grade. Groups: excellent ≤ 2.4, good ≤ 3.4, moderate ≤ 5.4, poor > 5.4.');
    root.appendChild(field('Tumor size (cm)', 'npi-size', { step: '0.1', min: 0, placeholder: 'e.g. 2.5' }));
    root.appendChild(select('Lymph-node stage', 'npi-node', [
      ['', 'Not selected'],
      ['1', '1 — no positive nodes'],
      ['2', '2 — 1 to 3 positive nodes'],
      ['3', '3 — 4 or more positive nodes'],
    ]));
    root.appendChild(select('Histologic grade', 'npi-grade', [
      ['', 'Not selected'],
      ['1', '1 — grade I'],
      ['2', '2 — grade II'],
      ['3', '3 — grade III'],
    ]));

    const o = out(); root.appendChild(o);
    wire(IDS, () => safe(o, () => {
      const r = M.nottinghamNpi({ size: val('npi-size'), nodeStage: val('npi-node'), grade: val('npi-grade') });
      if (!r.valid) { note(o, r.message); return; }
      resultRow(o, [
        { text: r.band, cls: r.abnormal ? 'warn' : null },
        { label: 'NPI', value: `${r.npi}` },
      ]);
      note(o, r.note);
    }));
    postureNote(root);
  },

  // ----- spec-v1998 gail-bcrat --------------------------------------------
  'gail-bcrat'(root) {
    note(root, 'NCI Breast Cancer Risk Assessment Tool (Gail model): 5-year and lifetime risk of invasive breast cancer for a woman aged 35 to 85. Answer unknown where she does not know; the tool reads unknown the way NCI does and names it.');
    root.appendChild(select('Has she had breast cancer, DCIS, LCIS, or chest radiation therapy?', 'gail-history', [
      ['', 'Not selected'], ['no', 'No'], ['yes', 'Yes'],
    ]));
    root.appendChild(select('BRCA1/BRCA2 mutation or a hereditary breast-cancer syndrome?', 'gail-genetic', [
      ['', 'Not selected'], ['no', 'No'], ['yes', 'Yes'], ['unknown', 'Unknown'],
    ]));
    root.appendChild(field('Current age (years)', 'gail-age', { min: 35, placeholder: '35 to 85' }));
    root.appendChild(select('Race or ethnicity', 'gail-race', [
      ['', 'Not selected'],
      ['white', 'White'],
      ['black', 'Black or African American'],
      ['hispanic-us', 'Hispanic, born in the US'],
      ['hispanic-foreign', 'Hispanic, born outside the US'],
      ['chinese', 'Asian American: Chinese'],
      ['japanese', 'Asian American: Japanese'],
      ['filipino', 'Asian American: Filipino'],
      ['hawaiian', 'Native Hawaiian'],
      ['pacific-islander', 'Other Pacific Islander'],
      ['other-asian', 'Other Asian American'],
      ['american-indian', 'American Indian or Alaska Native'],
      ['unknown', 'Unknown'],
    ]));
    root.appendChild(select('Has she ever had a breast biopsy?', 'gail-biopsy', [
      ['', 'Not selected'], ['no', 'No'], ['yes', 'Yes'], ['unknown', 'Unknown'],
    ]));
    root.appendChild(select('How many breast biopsies (if any)?', 'gail-biopsy-count', [
      ['', 'Not selected'], ['1', 'One'], ['2-plus', 'Two or more'],
    ]));
    root.appendChild(select('Did any biopsy show atypical hyperplasia (if any)?', 'gail-atypia', [
      ['', 'Not selected'], ['no', 'No'], ['yes', 'Yes'], ['unknown', 'Unknown'],
    ]));
    root.appendChild(select('Age at her first menstrual period', 'gail-menarche', [
      ['', 'Not selected'], ['under-12', 'Under 12'], ['12-13', '12 to 13'], ['14-plus', '14 or older'], ['unknown', 'Unknown'],
    ]));
    root.appendChild(select('Age at her first live birth', 'gail-first-birth', [
      ['', 'Not selected'], ['none', 'No live births'], ['under-20', 'Under 20'], ['20-24', '20 to 24'], ['25-29', '25 to 29'], ['30-plus', '30 or older'], ['unknown', 'Unknown'],
    ]));
    root.appendChild(select('Mother, sisters, or daughters with breast cancer', 'gail-relatives', [
      ['', 'Not selected'], ['0', 'None'], ['1', 'One'], ['2-plus', 'Two or more'], ['unknown', 'Unknown'],
    ]));
    const o = out(); root.appendChild(o);
    const ids = ['gail-history', 'gail-genetic', 'gail-age', 'gail-race', 'gail-biopsy', 'gail-biopsy-count', 'gail-atypia', 'gail-menarche', 'gail-first-birth', 'gail-relatives'];
    wire(ids, () => safe(o, () => {
      const r = M.gailBcrat({
        priorBreastCancer: val('gail-history'), geneticRisk: val('gail-genetic'), age: val('gail-age'), race: val('gail-race'),
        biopsy: val('gail-biopsy'), biopsyCount: val('gail-biopsy-count'), atypia: val('gail-atypia'),
        menarche: val('gail-menarche'), firstBirth: val('gail-first-birth'), relatives: val('gail-relatives'),
      });
      if (!r.valid) { note(o, r.band); return; }
      resultRow(o, [
        { text: r.band, cls: r.fiveYear > r.fiveYearAvg ? 'warn' : null },
        { label: '5-year risk', value: `${r.fiveYear.toFixed(1)}%` },
        { label: 'Lifetime risk (to 90)', value: `${r.lifetime.toFixed(1)}%` },
      ]);
      note(o, r.note);
    }));
    root.appendChild(el('p', { class: 'muted', text: 'Decision support, not a verdict. The figures are the NCI model’s, computed from the answers entered; screening and prevention choices stay with the clinician and the patient.' }));
  },
};
