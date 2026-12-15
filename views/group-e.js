// Group E: Clinical Math and Conversions (27-40).
// Each utility is a small form that calls a pure function from lib/clinical.js.
// All numeric inputs use type=number step=any. The clinical inline notice is
// rendered by the router for any utility flagged clinical.

import { el, clear } from '../lib/dom.js';
import { segmentedFromSelect } from '../lib/components.js';
import { fmt, usDate, gradeFault } from '../lib/num.js';
import { boundsAdvisory } from '../lib/bounds.js';
import * as C from '../lib/clinical.js';
import * as C8 from '../lib/clinical-v8.js';
import * as V4 from '../lib/clinical-v4.js';
import * as S4 from '../lib/scoring-v4.js';
import { META } from '../lib/meta.js';
import { renderDerivation, updateDerivationSteps, clearDerivationSteps } from '../lib/derivation.js';
import { inchesToCm, labConvert } from '../lib/unit-convert.js';
import { resultRow } from '../lib/result-copy.js';
import { obstetricShockBand } from '../lib/shock-index-obstetric-v1558.js';
import { DRUGS as CG_LABEL_DRUGS, crclForLabel } from '../lib/crcl-label-weight-v1632.js';
import { unitField, unitNum, unitNumOpt, WEIGHT_UNITS, HEIGHT_UNITS, GLUCOSE_UNITS, BUN_UNITS, CALCIUM_UNITS, ALBUMIN_UNITS } from '../lib/field-units.js';

function field(label, id, opts = {}) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  const inp = el('input', { id, type: opts.type || 'number', autocomplete: 'off' });
  if (inp.type === 'number') inp.setAttribute('step', 'any');
  // spec-v1183: `min` was accepted and dropped here, so a declared floor never
  // reached the page. Deferred by spec-v1179 when it fixed `max`; measured, then
  // activated.
  if (opts.min != null) inp.setAttribute('min', String(opts.min));
  // spec-v1179: this helper ignored `max`, so spec-v1174 declared a ceiling on a
  // field in this module and nothing rendered it. Each view module carries its
  // own copy of `field()` -- the house convention -- and they do not agree about
  // which options they honour.
  if (opts.max != null) inp.setAttribute('max', String(opts.max));
  if (opts.placeholder) inp.setAttribute('placeholder', opts.placeholder);
  if (opts.value != null) inp.value = String(opts.value);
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

// A male/female choice rendered as a segmented control. The hidden <select>
// stays the source of truth (same id and M/F values), so the compute, the
// worked example, deep links and the MCP adapter are all unchanged.
function sexField(label, id) {
  const wrap = selectField(label, id, [{ value: 'M', text: 'Male' }, { value: 'F', text: 'Female' }]);
  segmentedFromSelect(wrap.querySelector('select'), { ariaLabel: label });
  return wrap;
}

function out() { return el('div', { id: 'q-results', 'aria-live': 'polite' }); }
function num(id) { return Number(document.getElementById(id).value); }
// spec-v1013: a calculation with no inputs is not a result of zero.
//
// `num()` is `Number(input.value)` and `Number('')` is 0, so an empty form
// reached these formulas as a patient made entirely of zeros and they answered:
// "Du Bois: 0 m^2", "Anion gap: 0", "MAP: 0 mmHg", "Corrected Na (factor 1.6):
// -1.6 mEq/L". Those are not results, and a reader who has entered nothing has
// asked nothing.
//
// `numOrNull` reads a genuinely empty field as null while a typed 0 still reads
// as 0 -- the same distinction spec-v930 drew for the scores. `needValues`
// prints what is still missing, by the name the reader sees on the label, and
// tells the caller to stop.
function numOrNull(id) {
  const n = document.getElementById(id);
  if (!n || String(n.value).trim() === '') return null;
  return Number(n.value);
}
function needValues(o, pairs) {
  const missing = pairs.filter(([, v]) => v == null || Number.isNaN(v)).map(([label]) => label);
  if (!missing.length) return false;
  const phrase = missing.length === 1 ? missing[0]
    : `${missing.slice(0, -1).join(', ')} and ${missing[missing.length - 1]}`;
  o.appendChild(el('p', { class: 'muted', text: `Enter ${phrase} to calculate.` }));
  return true;
}
// spec-v59 §2.5: surface a physiologic-plausibility advisory for each entered
// value that falls outside its BOUNDS envelope. The advisory never changes the
// computed number; it flags a frankly-impossible input (e.g. glucose 1e9).
function adviseAll(o, pairs) {
  for (const [key, value] of pairs) {
    const adv = boundsAdvisory(key, value);
    if (adv) o.appendChild(el('p', { class: 'warn', text: adv }));
  }
}

// spec-v1071: a calculator that refuses by THROWING -- a range check in the
// library -- also has to take its working with it. mgap and gap answered
// "GCS must be 3-15" above a panel still reading "+15 - GCS (3-15) (input: 15)",
// the value the reader had just cleared. Pass the derivation element and the
// catch clears it.
function safe(out, fn, deriv) {
  clear(out);
  try { fn(); } catch (err) {
    out.appendChild(el('p', { class: 'muted', text: err.message }));
    if (deriv) clearDerivationSteps(deriv);
  }
}

// spec-v61 §2 A3: chart-ready labeled copy via the shared resultRow helper
// (lib/result-copy.js). A multi-output tile builds its results as
// `{label, value, units}` items (or `{text}` for a band/interpretation line) and
// gets a "Copy results" button that pastes clean `Label: Value Units` lines
// instead of the universal "Copy all" scraping `innerText` into a blob. The list
// text is byte-identical to the prior hand-built `<li>`s, so the numeric-
// correctness sweep is unaffected.

export const renderers = {
  'unit-converter'(root) {
    root.appendChild(selectField('Quantity', 'kind', [
      { value: 'weight', text: 'Weight (kg, g, mg, lb, oz)' },
      { value: 'volume', text: 'Volume (mL, L, fl_oz, cup)' },
      { value: 'temperature', text: 'Temperature (C, F, K)' },
      { value: 'activity', text: 'Radioactivity (Bq, kBq, MBq, GBq, Ci, mCi, uCi)' },
      { value: 'dose-equivalent', text: 'Dose equivalent (Sv, mSv, rem, mrem)' },
      { value: 'absorbed-dose', text: 'Absorbed dose (Gy, cGy, mGy, rad)' },
    ]));
    root.appendChild(field('Value', 'val'));
    root.appendChild(field('From unit', 'from', { type: 'text', placeholder: 'kg' }));
    root.appendChild(field('To unit', 'to', { type: 'text', placeholder: 'lb' }));
    // spec-v1629 backfill: say which fluid ounce this is.
    root.appendChild(el('p', { class: 'muted', text: 'fl_oz and cup are the U.S. customary measures: 1 fl oz = 29.5735 mL and 1 cup = 8 fl oz = 236.588 mL. Food and drug labels use 30 mL and 240 mL; Apothecary and Household Measures converts with either.' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const kind = document.getElementById('kind').value;
      const v = num('val'); const from = document.getElementById('from').value.trim(); const to = document.getElementById('to').value.trim();
      if (!from || !to) return;
      const r = C.convert(v, from, to, kind);
      o.appendChild(el('p', { text: `${v} ${from} = ${r} ${to}` }));
    });
    ['kind', 'val', 'from', 'to'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  bmi(root) {
    root.appendChild(unitField('Weight', 'w', WEIGHT_UNITS));
    root.appendChild(unitField('Height', 'h', [
      { unit: 'm', toCanonical: (v) => v },
      { unit: 'cm', toCanonical: (v) => v / 100 },
      { unit: 'in', toCanonical: (v) => inchesToCm(v) / 100, default: true },
    ]));
    // spec-v2032: the categories are the adult ones, which CDC applies from age 20 ("For adults 20 and older";
    // ages 2 through 19 use the BMI-for-age percentile). A toddler's ordinary BMI of 16 read "Underweight".
    root.appendChild(el('p', { class: 'muted', text: 'The weight categories are for adults 20 and older. For ages 2 through 19, use the Pediatric BMI-for-Age Percentile (CDC).' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1037: the sibling below (bsa) has asked for its two values since
      // spec-v1014 and this one never did, so a blank weight read as 0 kg and the
      // tile answered "BMI: 0 kg/m^2 (Underweight)".
      const heightM = unitNumOpt('h');
      const weightKg = unitNumOpt('w');
      if (needValues(o, [['a weight', weightKg], ['a height', heightM]])) return;
      const r = C.bmi({ weightKg, heightM });
      o.appendChild(el('p', { text: `BMI: ${r.bmi} kg/m^2 (${r.category})` }));
      const adv = boundsAdvisory('heightM', heightM);
      if (adv) o.appendChild(el('p', { class: 'warn', text: adv }));
    });
    ['w', 'w-unit', 'h', 'h-unit'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  bsa(root) {
    root.appendChild(unitField('Weight', 'w', WEIGHT_UNITS));
    root.appendChild(unitField('Height', 'h', [
      { unit: 'cm', toCanonical: (v) => v },
      { unit: 'in', toCanonical: inchesToCm, default: true },
    ]));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const w = unitNumOpt('w'), h = unitNumOpt('h');
      if (needValues(o, [['a weight', w], ['a height', h]])) return;
      resultRow(o, [
        { label: 'Du Bois', value: C.bsaDuBois({ weightKg: w, heightCm: h }), units: 'm^2' },
        { label: 'Mosteller', value: C.bsaMosteller({ weightKg: w, heightCm: h }), units: 'm^2' },
      ], { stats: true });
    });
    ['w', 'w-unit', 'h', 'h-unit'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  map(root) {
    root.appendChild(field('Systolic BP (mmHg)', 's'));
    root.appendChild(field('Diastolic BP (mmHg)', 'd'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const sbp = numOrNull('s'), dbp = numOrNull('d');
      if (needValues(o, [['a systolic BP', sbp], ['a diastolic BP', dbp]])) return;
      o.appendChild(el('p', { text: `MAP: ${C.map({ sbp, dbp })} mmHg` }));
      adviseAll(o, [['sbp', sbp], ['dbp', dbp]]);
    });
    ['s', 'd'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // --- spec-v65 §2.3 cerebral-perfusion-pressure (CPP = MAP - ICP) ----------
  'cerebral-perfusion-pressure'(root) {
    root.appendChild(field('MAP (mmHg, if measured)', 'cpp-map', { placeholder: '90' }));
    root.appendChild(field('Or systolic BP (mmHg)', 'cpp-sbp', { placeholder: '120' }));
    root.appendChild(field('Or diastolic BP (mmHg)', 'cpp-dbp', { placeholder: '60' }));
    root.appendChild(field('ICP (mmHg)', 'cpp-icp', { placeholder: '20' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      clear(o);
      const mapV = num('cpp-map');
      const sbp = num('cpp-sbp');
      const dbp = num('cpp-dbp');
      const icpRaw = document.getElementById('cpp-icp').value.trim();
      if (icpRaw === '' || !(mapV > 0 || (sbp > 0 && dbp > 0))) {
        o.appendChild(el('p', { class: 'muted', text: 'Enter ICP plus either a measured MAP or both SBP and DBP.' }));
        return;
      }
      const r = C8.cerebralPerfusionPressure({ map: mapV > 0 ? mapV : 0, sbp: sbp > 0 ? sbp : 0, dbp: dbp > 0 ? dbp : 0, icp: Number(icpRaw) });
      if (!r) { o.appendChild(el('p', { class: 'muted', text: 'Enter ICP plus either a measured MAP or both SBP and DBP.' })); return; }
      resultRow(o, [
        { label: 'MAP', value: fmt(r.map), units: 'mmHg' },
        { label: 'Cerebral perfusion pressure (CPP)', value: fmt(r.cpp), units: 'mmHg', cls: r.critical ? 'flag' : null },
        { text: r.negative ? 'Negative CPP: ICP exceeds MAP - critical, no forward cerebral perfusion.' : r.band, cls: r.critical ? 'warn' : null },
      ], { stats: true });
      o.appendChild(el('p', { class: 'muted', text: 'Planning estimate - verify against the monitor and local protocol. Optimal CPP may be individualized by autoregulation (PRx) where measured; this tool computes the standard CPP and BTF target band only.' }));
    });
    ['cpp-map', 'cpp-sbp', 'cpp-dbp', 'cpp-icp'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // --- spec-v65 §2.2 minute-ventilation (V̇E & target-PaCO2 rate) ------------
  'minute-ventilation'(root) {
    root.appendChild(field('Respiratory rate (/min)', 'mv-rr', { placeholder: '16' }));
    root.appendChild(field('Tidal volume (mL)', 'mv-vt', { placeholder: '450' }));
    root.appendChild(field('Ideal body weight (kg, optional - for alveolar V̇A)', 'mv-ibw', { placeholder: 'optional' }));
    root.appendChild(field('Current PaCO2 (mmHg, optional)', 'mv-paco2', { placeholder: 'optional' }));
    root.appendChild(field('Target PaCO2 (mmHg, optional)', 'mv-target', { placeholder: 'optional' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      clear(o);
      const rr = num('mv-rr');
      const vt = num('mv-vt');
      if (!(rr > 0 && vt > 0)) { o.appendChild(el('p', { class: 'muted', text: 'Enter a respiratory rate and tidal volume.' })); return; }
      const ibw = num('mv-ibw');
      const cur = num('mv-paco2');
      const tgt = num('mv-target');
      const r = C8.minuteVentilation({
        respiratoryRate: rr, tidalVolumeMl: vt,
        ibwKg: ibw > 0 ? ibw : 0, currentPaco2: cur > 0 ? cur : 0, targetPaco2: tgt > 0 ? tgt : 0,
      });
      const items = [{ label: 'Minute ventilation (V̇E)', value: fmt(r.minuteVentilationLMin), units: 'L/min' }];
      if (r.alveolarVentilationLMin != null) items.push({ label: 'Alveolar ventilation (V̇A)', value: fmt(r.alveolarVentilationLMin), units: 'L/min' });
      if (r.requiredRate != null) {
        const high = r.requiredRate > 35;
        items.push({ label: 'Rate to reach target PaCO2', value: fmt(r.requiredRate), units: '/min', cls: high ? 'flag' : null });
        if (high) items.push({ text: 'Computed rate exceeds ~35/min: raise tidal volume within the lung-protective 6 mL/kg limit instead, and watch for breath-stacking / auto-PEEP.', cls: 'warn' });
      }
      resultRow(o, items);
      o.appendChild(el('p', { class: 'muted', text: 'Planning estimate - verify against the ventilator and an arterial blood gas. Computes gas-exchange targets, not ventilator-mode settings.' }));
    });
    ['mv-rr', 'mv-vt', 'mv-ibw', 'mv-paco2', 'mv-target'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'anion-gap'(root) {
    // spec-v1198: the ceilings are lib/bounds.js's, which already declares each
    // of these as "not survivable" outside the range. `delta-gap` -- the same
    // panel, one module over -- has carried `max: 200` on its sodium since it was
    // written, and these three carried nothing.
    root.appendChild(field('Sodium (mEq/L)', 'na', { max: 210 }));
    root.appendChild(field('Chloride (mEq/L)', 'cl', { max: 180 }));
    root.appendChild(field('Bicarbonate (mEq/L)', 'hco3', { max: 75 }));
    root.appendChild(unitField('Albumin (optional)', 'alb', ALBUMIN_UNITS));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const albRaw = document.getElementById('alb').value;
      const na = numOrNull('na'), cl = numOrNull('cl'), hco3 = numOrNull('hco3');
      if (needValues(o, [['a sodium', na], ['a chloride', cl], ['a bicarbonate', hco3]])) return;
      const r = C.anionGap({ sodium: na, chloride: cl, bicarbonate: hco3, albuminGdl: albRaw === '' ? null : unitNum('alb') });
      const items = [{ label: 'Anion gap', value: r.anionGap }];
      if (r.correctedAnionGap != null) items.push({ label: 'Albumin-corrected', value: r.correctedAnionGap });
      resultRow(o, items);
    });
    ['na', 'cl', 'hco3', 'alb', 'alb-unit'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'corrected-calcium'(root) {
    root.appendChild(unitField('Measured calcium', 'ca', CALCIUM_UNITS));
    root.appendChild(unitField('Albumin', 'alb', ALBUMIN_UNITS));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const measuredCa = unitNumOpt('ca'), albuminGdl = unitNumOpt('alb');
      if (needValues(o, [['a measured calcium', measuredCa], ['an albumin', albuminGdl]])) return;
      o.appendChild(el('p', { text: `Corrected calcium: ${C.correctedCalcium({ measuredCa, albuminGdl })} mg/dL` }));
      adviseAll(o, [['calcium', measuredCa], ['albumin', albuminGdl]]);
    });
    ['ca', 'ca-unit', 'alb', 'alb-unit'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'corrected-sodium'(root) {
    root.appendChild(field('Measured sodium (mEq/L)', 'na'));
    root.appendChild(unitField('Glucose', 'g', GLUCOSE_UNITS));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META['corrected-sodium']);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      const measuredNa = numOrNull('na'), glucose = unitNumOpt('g');
      if (needValues(o, [['a measured sodium', measuredNa], ['a glucose', glucose]])) { clearDerivationSteps(deriv); return; }
      const inputs = { measuredNa, glucose };
      const r = C.correctedSodium(inputs);
      resultRow(o, [
        { label: 'Corrected Na (factor 1.6)', value: r.naBy1_6, units: 'mEq/L' },
        { label: 'Corrected Na (factor 2.4)', value: r.naBy2_4, units: 'mEq/L' },
      ], { stats: true });
      adviseAll(o, [['sodium', measuredNa], ['glucose', glucose]]);
      o.appendChild(el('p', { class: 'muted', text: 'Both correction factors are reported per the literature (Katz 1973; Hillier 1999).' }));
      if (deriv) updateDerivationSteps(deriv, META['corrected-sodium'], inputs);
    }, deriv);
    ['na', 'g', 'g-unit'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'aa-gradient'(root) {
    root.appendChild(field('FiO2 (0-1, e.g. 0.21)', 'fio2', { min: 0, max: 1 }));
    root.appendChild(field('PaCO2 (mmHg)', 'paco2'));
    root.appendChild(field('PaO2 (mmHg)', 'pao2'));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META['aa-gradient']);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      const fio2 = numOrNull('fio2'), paco2 = numOrNull('paco2'), pao2 = numOrNull('pao2');
      // spec-v1025: all three are declared required on the agent surface, which
      // refuses without them; the browser read them as zeros and answered
      // "PAO2: 0 mmHg, A-a gradient: 0 mmHg".
      if (needValues(o, [['an FiO2', fio2], ['a PaCO2', paco2], ['a PaO2', pao2]])) { clearDerivationSteps(deriv); return; }
      const inputs = { fio2, paco2, pao2 };
      const r = C.aaGradient(inputs);
      resultRow(o, [
        { label: 'PAO2', value: r.PAO2, units: 'mmHg' },
        { label: 'A-a gradient', value: r.aaGradient, units: 'mmHg' },
      ], { stats: true });
      adviseAll(o, [['fio2', fio2], ['paCO2', paco2], ['paO2', pao2]]);
      if (deriv) updateDerivationSteps(deriv, META['aa-gradient'], inputs);
    }, deriv);
    ['fio2', 'paco2', 'pao2'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  egfr(root) {
    root.appendChild(field('Serum creatinine (mg/dL)', 'scr'));
    root.appendChild(field('Age (years)', 'age'));
    root.appendChild(sexField('Sex', 'sex'));
    root.appendChild(unitField('Height (optional, for eGFR in mL/min)', 'egfr-h', HEIGHT_UNITS));
    root.appendChild(unitField('Weight (optional, for eGFR in mL/min)', 'egfr-w', WEIGHT_UNITS));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META.egfr);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      // spec-v1064: CKD-EPI falls with age, so a blank age entered the formula as
      // a newborn and returned the HIGHEST eGFR the creatinine allows -- 93.7
      // where the patient's own age gave 64.5. A reassuring kidney function for
      // someone whose age nobody had typed.
      const egScr = numOrNull('scr');
      const egAge = numOrNull('age');
      if (needValues(o, [['a serum creatinine', egScr], ['an age', egAge]])) { clearDerivationSteps(deriv); return; }
      const inputs = { scr: egScr, age: egAge, sex: document.getElementById('sex').value };
      // spec-v1758: an entered height or weight is checked on its own, not only when the other came with it.
      { const h = unitNumOpt('egfr-h'); const w = unitNumOpt('egfr-w'); const f = (h != null ? boundsAdvisory('heightM', h / 100) : null) || (w != null ? boundsAdvisory('weightKg', w) : null); if (f) throw new RangeError(f); }
      const v = C.egfrCkdEpi2021(inputs);
      o.appendChild(el('p', { text: `eGFR: ${v} mL/min/1.73 m^2 (CKD-EPI 2021 race-free)` }));
      // spec-v1641 row 23: the value for drug dosing is in mL/min, de-indexed by the patient's own body surface area.
      const egH = unitNumOpt('egfr-h');
      const egW = unitNumOpt('egfr-w');
      if (egH > 0 && egW > 0) {
        const d = C.deIndexEgfr({ egfr: v, heightCm: egH, weightKg: egW });
        o.appendChild(el('p', { text: `For drug dosing: ${d.egfrMlMin} mL/min (not indexed; BSA ${d.bsa} m^2). FDA's 2024 guidance says to dose on eGFR in mL/min, not the value per 1.73 m^2.` }));
      } else {
        o.appendChild(el('p', { class: 'muted', text: 'Enter height and weight to see eGFR in mL/min, the form FDA\'s 2024 guidance says to use for drug dosing.' }));
      }
      if (deriv) updateDerivationSteps(deriv, META.egfr, inputs);
    }, deriv);
    ['scr', 'age', 'sex', 'egfr-h', 'egfr-w'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    ['egfr-h-unit', 'egfr-w-unit'].forEach((id) => document.getElementById(id).addEventListener('change', run));
  },

  'cockcroft-gault'(root) {
    root.appendChild(field('Age (years)', 'age'));
    root.appendChild(unitField('Weight', 'w', WEIGHT_UNITS));
    root.appendChild(unitField('Serum creatinine', 'scr', [
      { unit: 'mg/dL', toCanonical: (v) => v },
      { unit: 'µmol/L', toCanonical: (v) => labConvert('creatinine', v, 'fromSi') },
    ]));
    root.appendChild(sexField('Sex', 'sex'));
    root.appendChild(unitField('Height (optional, for ideal and adjusted weight)', 'cg-h', HEIGHT_UNITS));
    root.appendChild(selectField('For which drug\'s label? (optional)', 'cg-drug', [{ value: '', text: '— not chosen —' }, ...CG_LABEL_DRUGS]));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META['cockcroft-gault']);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      // spec-v1037: with a blank age read as 0 the formula returns a clearance --
      // "155.56 mL/min" on the example's weight and creatinine -- which is a
      // dosing number for a patient whose age nobody entered.
      const scr = unitNumOpt('scr');
      const age = numOrNull('age');
      const weightKg = unitNumOpt('w');
      if (needValues(o, [['an age', age], ['a weight', weightKg], ['a serum creatinine', scr]])) { clearDerivationSteps(deriv); return; }
      // spec-v1759: a negative height answered exactly as 0 (no ideal/adjusted rows); refused before any result prints.
      { const f = gradeFault([['the height', unitNumOpt('cg-h'), 0, Infinity]]); if (f) throw new RangeError(f); }
      const inputs = { age, weightKg, scr, sex: document.getElementById('sex').value };
      const v = C.cockcroftGault(inputs);
      o.appendChild(el('p', { text: `Creatinine clearance: ${v} mL/min` }));
      const adv = boundsAdvisory('scr', scr);
      if (adv) o.appendChild(el('p', { class: 'warn', text: adv }));
      // spec-v1641 row 24: labels disagree on the weight, so with a height all three results are shown.
      const heightCm = unitNumOpt('cg-h');
      // spec-v1632 backfill 5: the weight the chosen drug's label names, from its watched label row.
      const forLabel = crclForLabel({ drug: document.getElementById('cg-drug').value, byWeight: heightCm > 0 ? C.cockcroftGaultByWeight({ ...inputs, heightCm }) : { actual: v }, weightKg, heightCm }, new Date());
      if (forLabel) {
        o.appendChild(el('p', { class: forLabel.valid ? null : 'muted', text: forLabel.valid ? forLabel.text : forLabel.message }));
        if (forLabel.labelUrl) { const p = el('p'); p.appendChild(el('a', { href: forLabel.labelUrl, target: '_blank', rel: 'noreferrer', text: 'Current label on DailyMed' })); o.appendChild(p); }
      }
      if (heightCm > 0) {
        const w = C.cockcroftGaultByWeight({ ...inputs, heightCm });
        const rows = [{ label: 'Actual weight', value: `${w.actual} mL/min` }];
        if (w.ideal !== null) rows.push({ label: `Ideal weight (${w.idealKg} kg)`, value: `${w.ideal} mL/min` });
        if (w.adjusted !== null) rows.push({ label: `Adjusted weight (${w.adjustedKg} kg)`, value: `${w.adjusted} mL/min` });
        resultRow(o, rows);
        o.appendChild(el('p', { class: 'muted', text: w.note }));
      } else {
        o.appendChild(el('p', { class: 'muted', text: 'This uses the weight as entered. Drug labels differ on which weight to use; enter a height to see the result on ideal and adjusted weight too.' }));
      }
      if (scr < 1) o.appendChild(el('p', { class: 'muted', text: C.CG_LOW_SCR_NOTE }));
      if (deriv) updateDerivationSteps(deriv, META['cockcroft-gault'], inputs);
    }, deriv);
    ['age', 'w', 'w-unit', 'scr', 'scr-unit', 'sex', 'cg-h', 'cg-h-unit', 'cg-drug'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'pack-years'(root) {
    root.appendChild(field('Packs per day', 'p'));
    root.appendChild(field('Years smoked', 'y'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const packs = numOrNull('p'), years = numOrNull('y');
      if (needValues(o, [['packs per day', packs], ['years smoked', years]])) return;
      o.appendChild(el('p', { text: `Pack-years: ${C.packYears({ packsPerDay: packs, years })}` }));
    });
    ['p', 'y'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'due-date'(root) {
    root.appendChild(field('Last menstrual period (YYYY-MM-DD)', 'lmp', { type: 'text', placeholder: '2025-01-01' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = C.naegele({ lmpIso: document.getElementById('lmp').value });
      // spec-v1018: the due date always stands; the age measured from today does
      // not, once the date entered has run past what a pregnancy can be.
      o.appendChild(el('ul', {}, [
        el('li', { text: `Estimated due date: ${usDate(r.dueDate)} (${r.dueDate})` }),
        r.gestationalAgePlausible
          ? el('li', { text: `Current gestational age: ${r.gestationalWeeks} weeks ${r.gestationalDays} days` })
          : el('li', { class: 'muted', text: r.gestationalAgeNote }),
      ]));
    });
    document.getElementById('lmp').addEventListener('input', run);
  },

  qtc(root) {
    root.appendChild(field('QT interval (ms)', 'qt'));
    root.appendChild(field('Heart rate (bpm)', 'hr'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const qtMs = numOrNull('qt'), hrBpm = numOrNull('hr');
      if (needValues(o, [['a QT interval', qtMs], ['a heart rate', hrBpm]])) return;
      const r = C.qtc({ qtMs, hrBpm });
      o.appendChild(el('ul', {}, [
        el('li', { text: `Bazett: ${r.bazett} ms` }),
        el('li', { text: `Fridericia: ${r.fridericia} ms` }),
        el('li', { text: `Framingham: ${r.framingham} ms` }),
        el('li', { text: `Hodges: ${r.hodges} ms` }),
      ]));
    });
    ['qt', 'hr'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'pf-ratio'(root) {
    root.appendChild(field('PaO2 (mmHg)', 'pao2'));
    root.appendChild(field('FiO2 (0-1)', 'fio2', { min: 0, max: 1 }));
    const o = out(); root.appendChild(o);
    // spec-v2009: the category is the Berlin oxygenation band only; the ratio alone is not the diagnosis.
    root.appendChild(el('p', { class: 'muted', text: 'The ARDS label is the Berlin oxygenation band. The Berlin Definition also needs PEEP or CPAP of at least 5 cmH2O, onset within 1 week, bilateral opacities on imaging, and respiratory failure not fully explained by heart failure or fluid overload.' }));
    const run = () => safe(o, () => {
      // spec-v1037: read as zero, a blank PaO2 gave "P/F ratio: 0 (Severe ARDS
      // (Berlin))" -- the most severe category the Berlin definition has, from a
      // blood gas nobody had drawn.
      const pao2 = numOrNull('pao2');
      const fio2 = numOrNull('fio2');
      if (needValues(o, [['a PaO2', pao2], ['an FiO2', fio2]])) return;
      const r = C.pfRatio({ pao2, fio2 });
      o.appendChild(el('p', { text: `P/F ratio: ${r.ratio} (${r.category})` }));
    });
    ['pao2', 'fio2'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // --- spec-v4 §5: Group E extensions (utilities 117-128) -------------

  'anion-gap-dd'(root) {
    root.appendChild(field('Sodium (mEq/L)', 'na', { max: 210 }));
    root.appendChild(field('Chloride (mEq/L)', 'cl', { max: 180 }));
    root.appendChild(field('HCO3 (mEq/L)', 'hco3', { max: 75 }));
    root.appendChild(unitField('Albumin (optional)', 'alb', ALBUMIN_UNITS));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const sodium = numOrNull('na'), chloride = numOrNull('cl'), bicarbonate = numOrNull('hco3');
      // spec-v1025: the sibling anion-gap tile was guarded at spec-v1013 and this
      // one was not, so it kept answering "Anion gap: 0 ... delta/delta ratio =
      // -0.50, Pure non-AG metabolic acidosis" -- a named acid-base diagnosis
      // from three empty fields.
      if (needValues(o, [['a sodium', sodium], ['a chloride', chloride], ['a bicarbonate', bicarbonate]])) return;
      const ag = C.anionGap({ sodium, chloride, bicarbonate, albuminGdl: unitNumOpt('alb') || undefined });
      const baseAg = ag.correctedAnionGap != null ? ag.correctedAnionGap : ag.anionGap;
      const dd = V4.deltaDelta({ anionGap: baseAg, hco3: bicarbonate });
      resultRow(o, [
        { label: 'Anion gap', value: ag.anionGap },
        ag.correctedAnionGap != null ? { label: 'Albumin-corrected AG', value: ag.correctedAnionGap } : null,
        { text: `delta-AG = ${dd.deltaAg}` },
        { text: `delta-HCO3 = ${dd.deltaHco3}` },
        { text: `delta/delta ratio = ${dd.ratio == null ? 'n/a' : dd.ratio.toFixed(2)}` },
        { text: dd.interpretation },
      ]);
    });
    ['na', 'cl', 'hco3', 'alb', 'alb-unit'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'corrected-ca-na'(root) {
    root.appendChild(el('h2', { text: 'Corrected Calcium' }));
    root.appendChild(unitField('Measured Ca', 'ca', CALCIUM_UNITS));
    root.appendChild(unitField('Albumin', 'cca-alb', ALBUMIN_UNITS));
    root.appendChild(el('h2', { text: 'Corrected Sodium (Katz)' }));
    root.appendChild(field('Measured Na (mEq/L)', 'csna-na'));
    root.appendChild(unitField('Glucose', 'glu', GLUCOSE_UNITS));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const items = [];
      const ca = unitNum('ca'), alb = unitNum('cca-alb');
      if (ca && alb) {
        const cc = C.correctedCalcium({ measuredCa: ca, albuminGdl: alb });
        items.push({ text: `Corrected Ca: ${cc.toFixed(2)} mg/dL` });
      }
      const na = num('csna-na'), glu = unitNum('glu');
      if (na && glu) {
        const cs = C.correctedSodium({ measuredNa: na, glucose: glu });
        items.push({ text: `Corrected Na (Katz 1.6): ${cs.naBy1_6.toFixed(1)}; Hillier 2.4: ${cs.naBy2_4.toFixed(1)}` });
      }
      if (items.length) resultRow(o, items);
    });
    ['ca', 'ca-unit', 'cca-alb', 'cca-alb-unit', 'csna-na', 'glu', 'glu-unit'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'osmolal-gap'(root) {
    root.appendChild(field('Measured serum osmolality (mOsm/kg)', 'measured'));
    root.appendChild(field('Sodium (mEq/L)', 'og-na', { max: 210 }));
    root.appendChild(unitField('Glucose', 'og-glu', GLUCOSE_UNITS));
    root.appendChild(unitField('BUN', 'og-bun', BUN_UNITS));
    root.appendChild(field('EtOH (mg/dL, optional)', 'og-etoh'));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META['osmolal-gap']);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      const measuredOsm = numOrNull('measured');
      const sodium = numOrNull('og-na');
      const glucoseMgDl = unitNumOpt('og-glu');
      const bunMgDl = unitNumOpt('og-bun');
      if (needValues(o, [['a measured osmolality', measuredOsm], ['a sodium', sodium],
        ['a glucose', glucoseMgDl], ['a BUN', bunMgDl]])) { clearDerivationSteps(deriv); return; }
      const inputs = { measuredOsm, sodium, glucoseMgDl, bunMgDl, etohMgDl: numOrNull('og-etoh') || 0 };
      const r = V4.osmolalGap(inputs);
      resultRow(o, [
        { text: `Calculated osm: ${r.calculatedOsm.toFixed(1)}` },
        { text: `Osmolal gap: ${r.gap.toFixed(1)} (>10 raises suspicion of toxic alcohols)` },
      ]);
      if (deriv) updateDerivationSteps(deriv, META['osmolal-gap'], inputs);
    }, deriv);
    ['measured', 'og-na', 'og-glu', 'og-glu-unit', 'og-bun', 'og-bun-unit', 'og-etoh'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'aa-pf-suite'(root) {
    root.appendChild(field('FiO2 (0-1)', 'sf-fio2', { value: 0.21, min: 0, max: 1 }));
    root.appendChild(field('PaO2 (mmHg)', 'sf-pao2'));
    root.appendChild(field('PaCO2 (mmHg)', 'sf-paco2'));
    root.appendChild(field('Age (years, for expected A-a)', 'sf-age'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1146: `pfRatio` requires an FiO2 of at least 0.01, so a blank FiO2
      // was already refused -- and a blank PaO2 is allowed at 0, so it printed
      // "P/F ratio: 0 - Severe ARDS (Berlin)" for a blood gas nobody had drawn.
      // That reading is the example in spec-v1037's own header, still live
      // because the sweep there clears only the FIRST required field and this
      // tile's first one is the guarded one.
      const pao2 = numOrNull('sf-pao2');
      const fio2 = numOrNull('sf-fio2');
      if (needValues(o, [['a PaO2', pao2], ['an FiO2', fio2]])) return;
      // spec-v2023: a blank PaCO2 read as 0 and threw "paco2 must be between 5 and 250", which hid the P/F
      // ratio as well. The PaCO2 feeds only the A-a row (the agent surface already answers P/F without it).
      const paco2 = numOrNull('sf-paco2');
      const aa = paco2 == null ? null : C.aaGradient({ fio2, paco2, pao2 });
      const pf = C.pfRatio({ pao2, fio2 });
      // spec-v1406: the age feeds only the expected A-a row, so an impossible age replaces that row
      // with the envelope sentence rather than printing an expected gradient from it.
      const ageFault = num('sf-age') ? boundsAdvisory('ageYears', num('sf-age')) : null;
      const expectedAa = num('sf-age') && !ageFault ? num('sf-age') / 4 + 4 : null;
      resultRow(o, [
        aa ? { text: `A-a gradient: ${aa.aaGradient.toFixed(1)} mmHg (PAO2 ${aa.PAO2.toFixed(1)})` } : { text: 'Enter a PaCO2 for the A-a gradient.' },
        ageFault ? { text: ageFault } : null,
        expectedAa ? { text: `Expected A-a by age: ${expectedAa.toFixed(1)}` } : null,
        { text: `P/F ratio: ${pf.ratio} - ${pf.category}` },
      ]);
    });
    ['sf-fio2', 'sf-pao2', 'sf-paco2', 'sf-age'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'winters'(root) {
    root.appendChild(field('HCO3 (mEq/L)', 'wf-hco3', { max: 75 }));
    root.appendChild(field('Measured PaCO2 (mmHg, optional)', 'wf-paco2', { max: 250 }));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META.winters);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      const hco3 = numOrNull('wf-hco3');
      if (needValues(o, [['a bicarbonate', hco3]])) { clearDerivationSteps(deriv); return; }
      const inputs = { hco3, measuredPaco2: numOrNull('wf-paco2') ?? NaN };
      const r = V4.wintersFormula(inputs);
      resultRow(o, [
        { text: `Expected PaCO2: ${r.expectedPaco2Low.toFixed(1)} to ${r.expectedPaco2High.toFixed(1)} mmHg` },
        r.secondaryDisorder ? { text: r.secondaryDisorder } : null,
      ]);
      if (deriv) updateDerivationSteps(deriv, META.winters, inputs);
    }, deriv);
    ['wf-hco3', 'wf-paco2'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'shock-index'(root) {
    root.appendChild(field('SBP (mmHg)', 'si-sbp'));
    root.appendChild(field('DBP (mmHg)', 'si-dbp'));
    root.appendChild(field('Heart rate (bpm)', 'si-hr'));
    // spec-v1558: an obstetric-hemorrhage band set (El Ayadi 2016) for low-resource referral.
    root.appendChild(selectField('Shock index bands', 'si-ob', [{ value: 'general', text: 'General' }, { value: 'obstetric', text: 'Obstetric hemorrhage (low-resource referral)' }]));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1063: shockIndex returns hr/sbp, and a blank heart rate arrived as
      // 0, so the tile printed "Shock index (HR/SBP): 0.00" -- the most reassuring
      // number the field can take -- beside a real MAP from the two pressures the
      // reader HAD entered. The fmt fallback never fired because 0 is not null.
      const sbp = numOrNull('si-sbp'), dbp = numOrNull('si-dbp'), hr = numOrNull('si-hr');
      // spec-v1067: guarded per LINE, not for the panel. This tile prints four
      // things and they do not need the same inputs -- the shock index is HR/SBP
      // and has no diastolic term in it at all. v1063 required all three, which
      // fixed the blank-heart-rate defect and broke the search template "shock
      // index hr 110 sbp 90", a query that names exactly what the shock index
      // needs. Each line now appears when its own inputs are there.
      const havePressures = sbp != null && dbp != null;
      const haveSi = hr != null && sbp != null;
      if (needValues(o, [['a systolic pressure', sbp]])) return;
      if (!haveSi && !havePressures) { needValues(o, [['a heart rate or a diastolic pressure', null]]); return; }
      const mapV = havePressures ? C.map({ sbp, dbp }) : null;
      resultRow(o, [
        havePressures ? { text: `MAP: ${mapV.toFixed(1)} mmHg` } : null,
        havePressures ? { text: `Pulse pressure: ${V4.pulsePressure({ sbp, dbp })} mmHg` } : null,
        haveSi ? { text: `Shock index (HR/SBP): ${fmt(V4.shockIndex({ hr, sbp }), { digits: 2, fallback: '(enter HR & SBP > 0)' })}` } : null,
        haveSi && havePressures ? { text: `Modified shock index (HR/MAP): ${fmt(V4.modifiedShockIndex({ hr, sbp, dbp }), { digits: 2, fallback: '(enter HR, SBP & DBP > 0)' })}` } : null,
      ]);
      const ob = haveSi && document.getElementById('si-ob').value === 'obstetric' ? obstetricShockBand(V4.shockIndex({ hr, sbp })) : null;
      if (ob) o.appendChild(el('p', { text: ob.band }));
    });
    ['si-sbp', 'si-dbp', 'si-hr'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    document.getElementById('si-ob').addEventListener('change', run);
  },

  'bw-bsa-suite'(root) {
    root.appendChild(field('Height (inches)', 'bw-hin'));
    root.appendChild(unitField('Weight', 'bw-kg', WEIGHT_UNITS));
    root.appendChild(sexField('Sex', 'bw-sex'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const sex = document.getElementById('bw-sex').value;
      const heightIn = numOrNull('bw-hin');
      const weightKg = unitNumOpt('bw-kg');
      // A blank height used to give "IBW (Devine): 50.0 kg" -- the formula's
      // constant, a plausible-looking dosing weight for nobody.
      //
      // spec-v1016: but the four outputs do not need the same inputs, and the
      // first version of this guard demanded both. Ideal body weight is height
      // and sex alone, so "ideal body weight 180 cm male" -- a question the
      // inline-compute templates promise an answer to -- was met with "Enter a
      // weight to calculate." Each row now waits for its own inputs.
      if (needValues(o, [['a height', heightIn]])) return;
      // spec-v2032: under 60 in there is no Devine weight; the body-surface areas are still given.
      const short = heightIn < V4.DEVINE_MIN_IN;
      const ibw = short ? null : V4.ibwDevine({ heightInches: heightIn, sex });
      const heightCm = heightIn * 2.54;
      // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor. A blank weight stays allowed.
      { const f = weightKg != null ? boundsAdvisory('weightKg', weightKg) : null; if (f) throw new RangeError(f); }
      const rows = [{ text: short ? V4.DEVINE_SHORT : `IBW (Devine): ${ibw.toFixed(1)} kg` }];
      if (weightKg != null) {
        if (!short) {
          rows.push({ text: `AdjBW (IBW + 0.4 × excess): ${V4.adjBW({ ibw, actualKg: weightKg }).toFixed(1)} kg` });
          rows.push({ text: `Percent of ideal body weight: ${Math.round((weightKg / ibw) * 100)}%` });
        }
        rows.push({ text: `BSA Mosteller: ${C.bsaMosteller({ weightKg, heightCm }).toFixed(2)} m^2` });
        rows.push({ text: `BSA Du Bois: ${C.bsaDuBois({ weightKg, heightCm }).toFixed(2)} m^2` });
      }
      resultRow(o, rows);
      if (weightKg == null) {
        o.appendChild(el('p', { class: 'muted', text: short ? 'Enter a weight for the two body-surface-area estimates.' : 'Enter a weight for the adjusted body weight and the two body-surface-area estimates.' }));
      }
    });
    ['bw-hin', 'bw-kg', 'bw-kg-unit', 'bw-sex'].forEach((id) => document.getElementById(id).addEventListener(id === 'bw-sex' ? 'change' : 'input', run));
  },

  'egfr-suite'(root) {
    root.appendChild(field('Serum creatinine (mg/dL)', 'es-scr'));
    root.appendChild(field('Age (years)', 'es-age'));
    root.appendChild(unitField('Weight (for Cockcroft-Gault)', 'es-w', WEIGHT_UNITS));
    root.appendChild(unitField('Height (optional; with weight gives CKD-EPI in mL/min)', 'es-h', HEIGHT_UNITS));
    root.appendChild(sexField('Sex', 'es-sex'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1162: three equations on one page, and the weight belongs only to
      // Cockcroft-Gault -- the two eGFRs do not read it. `unitNum` is Number('')
      // for a blank, so a missing weight gave "Cockcroft-Gault: 0.0 mL/min"
      // beside two normal eGFRs: a creatinine clearance of zero is anuric renal
      // failure, printed for a patient nobody had weighed.
      // spec-v2011: the adult-only refusal read a blank age as 0 ("0 is under 18"); a blank age is asked for.
      if (numOrNull('es-age') === null) throw new RangeError('Enter the age in years.');
      const scr = num('es-scr'), age = num('es-age');
      const w = numOrNull('es-w') === null ? null : unitNum('es-w');
      const sex = document.getElementById('es-sex').value;
      // spec-v1759: a negative height answered exactly as 0 (the mL/min row dropped); refused before any result prints.
      { const f = gradeFault([['the height', unitNumOpt('es-h'), 0, Infinity]]); if (f) throw new RangeError(f); }
      const ckdEpi = C.egfrCkdEpi2021({ scr, age, sex });
      const mdrd = V4.egfrMdrd({ scr, age, sex });
      resultRow(o, [
        { text: `CKD-EPI 2021 (race-free): ${ckdEpi.toFixed(1)} mL/min/1.73m^2` },
        { text: `MDRD (race-free): ${mdrd.toFixed(1)} mL/min/1.73m^2` },
        { text: w === null
          ? 'Cockcroft-Gault: enter a weight -- it is the only one of the three that needs one.'
          : `Cockcroft-Gault: ${C.cockcroftGault({ age, weightKg: w, scr, sex }).toFixed(1)} mL/min` },
      ]);
      // spec-v1641 row 23: the CKD-EPI value in mL/min, the form FDA's 2024 guidance says to dose on.
      const esH = unitNumOpt('es-h');
      if (w !== null && esH > 0) {
        const d = C.deIndexEgfr({ egfr: ckdEpi, heightCm: esH, weightKg: w });
        o.appendChild(el('p', { text: `CKD-EPI 2021 for drug dosing: ${d.egfrMlMin} mL/min (not indexed; BSA ${d.bsa} m^2), per FDA's 2024 guidance.` }));
        // spec-v1631 backfill 5 / spec-v1641 row 24: the Cockcroft-Gault row gets what the standalone
        // cockcroft-gault tile already shows -- the result on ideal and adjusted weight, and Winter 2012.
        const cg = C.cockcroftGaultByWeight({ age, weightKg: w, heightCm: esH, scr, sex });
        const rows = [];
        if (cg.ideal !== null) rows.push({ label: `Cockcroft-Gault on ideal weight (${cg.idealKg} kg)`, value: `${cg.ideal} mL/min` });
        if (cg.adjusted !== null) rows.push({ label: `Cockcroft-Gault on adjusted weight (${cg.adjustedKg} kg)`, value: `${cg.adjusted} mL/min` });
        if (rows.length) resultRow(o, rows);
        o.appendChild(el('p', { class: 'muted', text: cg.note }));
      }
      if (w !== null && scr < 1) o.appendChild(el('p', { class: 'muted', text: C.CG_LOW_SCR_NOTE }));
      const adv = boundsAdvisory('scr', scr);
      if (adv) o.appendChild(el('p', { class: 'warn', text: adv }));
      o.appendChild(el('p', { class: 'muted', text: '2021 race-free shift: NIH/NKF removed the race coefficient from CKD-EPI in 2021. Many labs use CKD-EPI; nephrology references increasingly use MDRD race-free for legacy comparison.' }));
    });
    ['es-scr', 'es-age', 'es-w', 'es-w-unit', 'es-h', 'es-h-unit', 'es-sex'].forEach((id) => document.getElementById(id).addEventListener(id === 'es-sex' ? 'change' : 'input', run));
  },

  'fena-feurea'(root) {
    root.appendChild(el('h2', { text: 'FENa' }));
    root.appendChild(field('Urine Na (mEq/L)', 'fn-una'));
    root.appendChild(field('Plasma Na (mEq/L)', 'fn-pna'));
    root.appendChild(field('Urine Cr (mg/dL)', 'fn-ucr'));
    root.appendChild(field('Plasma Cr (mg/dL)', 'fn-pcr'));
    root.appendChild(el('h2', { text: 'FEUrea' }));
    root.appendChild(field('Urine urea (mg/dL)', 'fu-uu'));
    root.appendChild(field('Plasma urea (BUN, mg/dL)', 'fu-pu'));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META['fena-feurea']);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      const inputs = {
        urineNa: numOrNull('fn-una'), plasmaNa: numOrNull('fn-pna'),
        urineCr: numOrNull('fn-ucr'), plasmaCr: numOrNull('fn-pcr'),
        urineUrea: numOrNull('fu-uu'), plasmaUrea: numOrNull('fu-pu'),
      };
      const fena = V4.feNa({ urineNa: inputs.urineNa, plasmaNa: inputs.plasmaNa, urineCr: inputs.urineCr, plasmaCr: inputs.plasmaCr });
      const feurea = V4.feUrea({ urineUrea: inputs.urineUrea, plasmaUrea: inputs.plasmaUrea, urineCr: inputs.urineCr, plasmaCr: inputs.plasmaCr });
      resultRow(o, [
        { text: `FENa: ${fena == null ? '(incomplete inputs)' : fena.toFixed(2) + '%'} (<1% prerenal, >2% ATN)` },
        { text: `FEUrea: ${feurea == null ? '(incomplete inputs)' : feurea.toFixed(2) + '%'} (<35% prerenal, useful when on diuretics)` },
      ]);
      if (deriv) updateDerivationSteps(deriv, META['fena-feurea'], inputs);
    }, deriv);
    ['fn-una', 'fn-pna', 'fn-ucr', 'fn-pcr', 'fu-uu', 'fu-pu'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'maint-fluids'(root) {
    root.appendChild(unitField('Weight', 'mf-w', WEIGHT_UNITS));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = V4.maintenanceFluids({ weightKg: unitNum('mf-w') });
      o.appendChild(el('p', { text: `Maintenance: ${r.toFixed(1)} mL/hr (4 mL/kg/hr first 10 kg + 2 next 10 kg + 1 over 20 kg)` }));
    });
    ['mf-w', 'mf-w-unit'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'preg-dating'(root) {
    root.appendChild(field('LMP date (YYYY-MM-DD, optional)', 'pd-lmp', { type: 'text' }));
    root.appendChild(field('Ultrasound CRL (mm, optional)', 'pd-crl'));
    root.appendChild(field('Ultrasound date (YYYY-MM-DD, optional)', 'pd-us', { type: 'text' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const lmp = document.getElementById('pd-lmp').value.trim();
      const crl = num('pd-crl');
      const us = document.getElementById('pd-us').value.trim();
      // spec-v1738: the same refusal as the agent path (lib/preg-dating.js): a scan that measured a fetus
      // cannot predate the last menstrual period.
      if (lmp && us && us.slice(0, 10) <= lmp.slice(0, 10)) {
        o.appendChild(el('p', { class: 'muted', text: `The ultrasound date (${us}) is not after the last menstrual period (${lmp}); a scan that measured a crown-rump length comes after it. Check the dates entered.` }));
        return;
      }
      const lines = [];
      let lmpRes = null, usRes = null;
      if (lmp) {
        lmpRes = V4.eddFromLmp({ lmpIso: lmp });
        // spec-v1018: the EDD always stands; the age measured from today does not
        // once the LMP has run past what a pregnancy can be, and the redating
        // comparison that depends on that age goes with it.
        lines.push(el('li', {
          text: lmpRes.gaPlausible
            ? `LMP-derived EDD: ${lmpRes.edd}; current GA ${lmpRes.gaWeeks}w ${lmpRes.gaRemainderDays}d`
            : `LMP-derived EDD: ${lmpRes.edd}. The LMP entered is ${lmpRes.gaWeeks} weeks ago, past the ~42 weeks a pregnancy is dated to, so no current gestational age is shown.`,
        }));
      }
      // spec-v1728: a CRL outside 1 to 120 mm was skipped as if none had been
      // entered; the same range the agent path (lib/preg-dating.js) refuses.
      const crlEntered = document.getElementById('pd-crl').value.trim() !== '';
      if (crlEntered && !(crl >= 1 && crl <= 120)) {
        lines.push(el('li', { text: 'The crown-rump length must be between 1 and 120 mm. Check the value entered.' }));
      } else if (crl > 0) {
        usRes = V4.gaFromCrl({ crlMm: crl, ultrasoundDateIso: us || undefined });
        lines.push(el('li', { text: `CRL-derived GA at ultrasound: ${usRes.gaWeeks}w ${usRes.gaRemainderDays}d; implied EDD ${usRes.edd}` }));
      }
      if (lmpRes && usRes) {
        // spec-v1018: the two ages have to be measured on the SAME DAY. The LMP
        // age here was as-of-today and the ultrasound age is as-of-the-scan, so
        // the comparison drifted by however long ago the scan was: the worked
        // example (LMP 2025-12-23, a scan on 2026-03-12) reported "Discordance:
        // 172 days ... Consider redating to ultrasound" when the real difference
        // at the scan is 3 days, inside the 7-day first-trimester limit. That is
        // a redating decision, and it was being made on an artifact of the clock.
        const atScan = us ? V4.eddFromLmp({ lmpIso: lmp, todayIso: us }) : lmpRes;
        const d = V4.pregnancyDiscordance({ lmpGaDays: atScan.gaDays, usGaDays: usRes.gaDays });
        lines.push(el('li', {
          text: `Discordance at the ultrasound date: ${d.differenceDays} days (ACOG redates at more than ${d.redateThreshold} days at this gestational age). `
            + `${d.discordant ? 'Consider redating to ultrasound.' : 'Within accepted limit.'}`,
        }));
      }
      o.appendChild(el('ul', {}, lines));
    });
    ['pd-lmp', 'pd-crl', 'pd-us'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // spec-v12 §3.4.1 wave 12-4: FIB-4 Index (Sterling 2006).
  fib4(root) {
    root.appendChild(field('Age (years)', 'fib4-age', { min: 0, max: 130, value: 55 }));
    root.appendChild(field('AST (U/L)', 'fib4-ast', { min: 0, value: 60 }));
    root.appendChild(field('ALT (U/L)', 'fib4-alt', { min: 0, value: 40 }));
    root.appendChild(field('Platelets (x10^9/L)', 'fib4-plt', { max: 4000, value: 150 }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = V4.fib4({
        ageYears: num('fib4-age'),
        ast: num('fib4-ast'),
        alt: num('fib4-alt'),
        plateletsK: num('fib4-plt'),
      });
      o.appendChild(el('p', { text: `FIB-4: ${r.score.toFixed(2)}` }));
      o.appendChild(el('p', { text: r.band }));
    });
    ['fib4-age', 'fib4-ast', 'fib4-alt', 'fib4-plt'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    run();
  },

  // spec-v13 §3.5.1 wave 13-5: ROX Index (Roca 2019).
  rox(root) {
    root.appendChild(field('SpO2 (%)', 'rx-spo2', { min: 0, max: 100, value: 94 }));
    root.appendChild(field('FiO2 (decimal, e.g., 0.5)', 'rx-fio2', { value: 0.5 }));
    root.appendChild(field('Respiratory rate (breaths/min)', 'rx-rr', { min: 0, value: 24 }));
    // spec-v1131: no pre-filled 12. The hour was a default in the library and a
    // default on the page, and between ROX 2.85 and 4.88 it is the whole of the
    // answer -- "failure-predicting at 12h; consider escalation" versus
    // "indeterminate at 2h; reassess". Blank reaches the library as null so it can
    // ask (rule 21: a default is not a defect; a silent default is).
    root.appendChild(selectField('Hours after HFNC start', 'rx-hr', [
      { value: '', text: 'Not stated' },
      { value: '2', text: '2 hours' },
      { value: '6', text: '6 hours' },
      { value: '12', text: '12 hours' },
    ]));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = V4.rox({
        spo2: num('rx-spo2'),
        fio2: num('rx-fio2'),
        rr: num('rx-rr'),
        hoursAfterStart: numOrNull('rx-hr'),
      });
      o.appendChild(el('p', { text: `ROX: ${r.score.toFixed(2)}` }));
      o.appendChild(el('p', { text: r.band }));
    });
    ['rx-spo2', 'rx-fio2', 'rx-rr', 'rx-hr'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    run();
  },

  // spec-v13 §3.6.1 wave 13-6: VIS (Gaies 2010).
  vis(root) {
    root.appendChild(field('Dopamine (mcg/kg/min)', 'vs-dop', { min: 0, value: 0 }));
    root.appendChild(field('Dobutamine (mcg/kg/min)', 'vs-dob', { min: 0, value: 0 }));
    root.appendChild(field('Epinephrine (mcg/kg/min)', 'vs-epi', { min: 0, value: 0 }));
    root.appendChild(field('Norepinephrine (mcg/kg/min)', 'vs-ne', { min: 0, value: 0 }));
    root.appendChild(field('Milrinone (mcg/kg/min)', 'vs-mil', { min: 0, value: 0 }));
    root.appendChild(field('Vasopressin (units/kg/min)', 'vs-vaso', { min: 0, value: 0 }));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META.vis);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      const inputs = {
        dopamine: num('vs-dop'),
        dobutamine: num('vs-dob'),
        epinephrine: num('vs-epi'),
        norepinephrine: num('vs-ne'),
        milrinone: num('vs-mil'),
        vasopressin: num('vs-vaso'),
      };
      const r = V4.vis(inputs);
      o.appendChild(el('p', { text: `VIS: ${r.vis.toFixed(1)}` }));
      o.appendChild(el('p', { text: `Inotrope Score (IS, Wernovsky 1995): ${r.is.toFixed(1)}` }));
      o.appendChild(el('p', { text: r.band }));
      if (deriv) updateDerivationSteps(deriv, META.vis, inputs);
    }, deriv);
    ['vs-dop', 'vs-dob', 'vs-epi', 'vs-ne', 'vs-mil', 'vs-vaso'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    run();
  },

  // spec-v12 §3.4.2 wave 12-4: APRI (Wai 2003).
  apri(root) {
    root.appendChild(field('AST (U/L)', 'apri-ast', { min: 0, value: 60 }));
    root.appendChild(field('AST upper limit of normal (U/L)', 'apri-uln', { value: 40 }));
    root.appendChild(field('Platelets (x10^9/L)', 'apri-plt', { max: 4000, value: 150 }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = V4.apri({
        ast: num('apri-ast'),
        astUln: num('apri-uln'),
        plateletsK: num('apri-plt'),
      });
      o.appendChild(el('p', { text: `APRI: ${r.score.toFixed(2)}` }));
      o.appendChild(el('p', { text: r.band }));
    });
    ['apri-ast', 'apri-uln', 'apri-plt'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    run();
  },

  // spec-v15 §3.5.6 wave 15-5: MGAP Trauma Score (Sartorius 2010).
  mgap(root) {
    root.appendChild(selectField('Mechanism', 'mgap-mech', [
      { value: 'blunt', text: 'Blunt (+4)' },
      { value: 'pen', text: 'Penetrating (0)' },
    ]));
    root.appendChild(field('GCS (3-15)', 'mgap-gcs', { value: 15, min: 3, max: 15 }));
    root.appendChild(selectField('Age', 'mgap-age', [
      { value: 'lt60', text: 'Age <60 (+5)' },
      { value: 'ge60', text: 'Age >=60 (0)' },
    ]));
    root.appendChild(field('SBP (mmHg)', 'mgap-sbp', { value: 130 }));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META.mgap);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      const inputs = {
        mechanismBlunt: document.getElementById('mgap-mech').value === 'blunt',
        gcs: num('mgap-gcs'),
        ageLt60: document.getElementById('mgap-age').value === 'lt60',
        // spec-v1154: `num()` is Number('') -- 0 -- which is the hypotensive band.
        sbp: numOrNull('mgap-sbp'),
      };
      const r = S4.mgap(inputs);
      o.appendChild(el('h2', { text: r.sbpStated === false ? `MGAP at least ${r.score} of 29` : `MGAP ${r.score}` }));
      o.appendChild(el('p', { text: r.band }));
      if (deriv) updateDerivationSteps(deriv, META.mgap, inputs);
    }, deriv);
    ['mgap-mech', 'mgap-gcs', 'mgap-age', 'mgap-sbp'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    run();
  },

  // spec-v15 §3.5.7 wave 15-5: GAP Trauma Score (Kondo 2011).
  gap(root) {
    root.appendChild(field('GCS (3-15)', 'gap-gcs', { value: 15, min: 3, max: 15 }));
    root.appendChild(selectField('Age', 'gap-age', [
      { value: 'lt60', text: 'Age <60 (+3)' },
      { value: 'ge60', text: 'Age >=60 (0)' },
    ]));
    root.appendChild(field('SBP (mmHg)', 'gap-sbp', { value: 130 }));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META.gap);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      const inputs = {
        gcs: num('gap-gcs'),
        ageLt60: document.getElementById('gap-age').value === 'lt60',
        // spec-v1154: as in mgap above.
        sbp: numOrNull('gap-sbp'),
      };
      const r = S4.gap(inputs);
      o.appendChild(el('h2', { text: r.sbpStated === false ? `GAP at least ${r.score} of 24` : `GAP ${r.score}` }));
      o.appendChild(el('p', { text: r.band }));
      if (deriv) updateDerivationSteps(deriv, META.gap, inputs);
    }, deriv);
    ['gap-gcs', 'gap-age', 'gap-sbp'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    run();
  },

  // spec-v15 §3.5.5 wave 15-5: BIG Score (Borgman 2011).
  big(root) {
    root.appendChild(field('Base deficit (mEq/L)', 'big-bd', { value: 0 }));
    root.appendChild(field('INR', 'big-inr', { min: 0, value: 1 }));
    root.appendChild(field('GCS (3-15)', 'big-gcs', { value: 15, min: 3, max: 15 }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1146: spec-v1041 fixed the base deficit and left the other two on
      // `num()`, which is `Number('')` -- 0. The library's own blank check could
      // never fire on them because the renderer had already turned the blank into
      // a number (rule 7: a guard against a missing value guards one SHAPE of it).
      const r = S4.big({
        baseDeficit: numOrNull('big-bd'),
        inr: numOrNull('big-inr'),
        gcs: numOrNull('big-gcs'),
      });
      // spec-v1041: no total until the blood gas is entered.
      if (r.incomplete) { o.appendChild(el('p', { text: r.band })); return; }
      o.appendChild(el('h2', { text: `BIG ${r.score.toFixed(1)}` }));
      o.appendChild(el('p', { text: r.band }));
    });
    ['big-bd', 'big-inr', 'big-gcs'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    run();
  },
};
