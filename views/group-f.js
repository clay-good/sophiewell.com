// Group F: Medication and Infusion (41-47).

import { el, clear } from '../lib/dom.js';
import { loadFile } from '../lib/data.js';
import * as C from '../lib/clinical.js';
import * as C8 from '../lib/clinical-v8.js';
import { fmt } from '../lib/num.js';
import {
  mmeTotal, steroidEquivalent, benzoEquivalent,
  vasopressorRateMlHr, vasopressorDose,
  tpnMacro,
  beersCheck, BEERS_PIM, BEERS_DISEASE,
} from '../lib/medication-v4.js';
import {
  insulinCorrection, electrolyteReplacement, crrtDose, ecmoTitration, ECMO_AGE_GROUPS,
} from '../lib/scoring-v4.js';
import { insulinDripRate } from '../lib/insulin-drip.js';
import { unitField, unitNum, unitNumOpt, WEIGHT_UNITS, CALCIUM_MMOL_UNITS } from '../lib/field-units.js';
import { resultRow } from '../lib/result-copy.js';
import { META } from '../lib/meta.js';
import { PARTD_MME_THRESHOLDS } from '../lib/partd-opioid-safety-edit-v1638.js';
import { renderDerivation, updateDerivationSteps, clearDerivationSteps } from '../lib/derivation.js';

function field(label, id, opts = {}) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  const inp = el('input', { id, type: opts.type || 'number', autocomplete: 'off' });
  if (inp.type === 'number') inp.setAttribute('step', 'any');
  if (opts.placeholder) inp.setAttribute('placeholder', opts.placeholder);
  // spec-v1183: `min` was accepted and dropped here, so a declared floor never
  // reached the page. Deferred by spec-v1179 when it fixed `max`; measured, then
  // activated.
  if (opts.min != null) inp.setAttribute('min', String(opts.min));
  // spec-v1182: this helper accepted `max` and dropped it, so a bound declared
  // on a field in this module never reached the page and its range warning
  // could not fire. Ledgered by spec-v1179; drained here.
  if (opts.max != null) inp.setAttribute('max', String(opts.max));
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
function out() { return el('div', { id: 'q-results', 'aria-live': 'polite' }); }
function nv(id) { return Number(document.getElementById(id).value); }
// spec-v1013: a calculation with no inputs is not a result of zero. `nv()` is
// `Number(input.value)` and `Number('')` is 0, so an empty form asked these
// formulas about a patient made of zeros and they answered -- "Total dose: 0 mg",
// "Suggested rate (example only): 0 units/hr", "24-hour acetaminophen total: 0
// mg / Remaining to ceiling: 4000 mg". The last is the worst shape: it reports
// headroom nobody has measured. A typed 0 still reads as 0.
function nvOrNull(id) {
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
function safe(o, fn) { clear(o); try { fn(); } catch (err) { o.appendChild(el('p', { class: 'muted', text: err.message })); } }

export const renderers = {
  'drip-rate'(root) {
    root.appendChild(field('Volume (mL)', 'v'));
    root.appendChild(field('Duration (minutes)', 't'));
    root.appendChild(field('Drop factor (gtts/mL, e.g. 15)', 'df', { min: 1 }));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META['drip-rate']);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      // spec-v1038: a blank volume read as 0 mL and the tile answered "Rate: 0
      // mL/hr, Drops: 0 gtts/min" -- a pump setting, from a bag nobody had sized.
      const volumeMl = nvOrNull('v');
      const durationMin = nvOrNull('t');
      const dropFactor = nvOrNull('df');
      if (needValues(o, [['a volume', volumeMl], ['a duration', durationMin], ['a drop factor', dropFactor]])) { clearDerivationSteps(deriv); return; }
      const inputs = { volumeMl, durationMin, dropFactor };
      const r = C.dripRate(inputs);
      resultRow(o, [
        { label: 'Rate', value: r.mlPerHr, units: 'mL/hr' },
        { label: 'Drops', value: r.gttsPerMin, units: 'gtts/min' },
      ]);
      if (deriv) updateDerivationSteps(deriv, META['drip-rate'], inputs);
    });
    ['v', 't', 'df'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'weight-dose'(root) {
    root.appendChild(unitField('Weight', 'w', WEIGHT_UNITS));
    root.appendChild(field('Dose per kg', 'd'));
    root.appendChild(field('Dose unit (e.g. mg/kg, mcg/kg)', 'u', { type: 'text', placeholder: 'mg/kg' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const weightKg = unitNumOpt('w');
      const dosePerKg = nvOrNull('d');
      if (needValues(o, [['a weight', weightKg], ['a dose per kg', dosePerKg]])) return;
      const total = C.weightDose({ weightKg, dosePerKg });
      const unit = document.getElementById('u').value.trim().replace(/\/kg$/, '') || 'units';
      o.appendChild(el('p', { text: `Total dose: ${total} ${unit}` }));
      // Sanity bounds (general adult heuristic): warn when computed exceeds 5x typical adult dose.
      if (weightKg > 0 && total / weightKg > 100) {
        o.appendChild(el('p', { class: 'notice', text: 'Computed per-kg value is unusually large. Double-check the unit and the dose against your formulary.' }));
      }
    });
    ['w', 'w-unit', 'd', 'u'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'conc-rate'(root) {
    root.appendChild(field('Dose value', 'dv'));
    root.appendChild(selectField('Dose unit', 'du', [
      { value: 'mcg/kg/min', text: 'mcg/kg/min' }, { value: 'mcg/min', text: 'mcg/min' },
      { value: 'mcg/hr', text: 'mcg/hr' }, { value: 'mg/min', text: 'mg/min' },
      { value: 'mg/hr', text: 'mg/hr' }, { value: 'units/hr', text: 'units/hr' },
      { value: 'units/min', text: 'units/min' },
    ]));
    root.appendChild(unitField('Patient weight (if dose per kg)', 'w', WEIGHT_UNITS));
    root.appendChild(field('Concentration value', 'cv'));
    root.appendChild(selectField('Concentration unit', 'cu', [
      { value: 'mg/mL', text: 'mg/mL' }, { value: 'mcg/mL', text: 'mcg/mL' },
      { value: 'units/mL', text: 'units/mL' },
    ]));
    const presets = el('p', { class: 'muted', text:
      'Common presets (per institution policy): norepinephrine 16 mg / 250 mL = 64 mcg/mL; epinephrine 4 mg / 250 mL = 16 mcg/mL; ' +
      'dopamine 400 mg / 250 mL = 1600 mcg/mL; dobutamine 250 mg / 250 mL = 1000 mcg/mL; propofol 10 mg/mL; ' +
      'fentanyl 50 mcg/mL; heparin 25,000 units / 500 mL = 50 units/mL.' });
    root.appendChild(presets);
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1038: a blank ordered dose read as 0 and the tile answered "Infusion
      // rate: 0 mL/hr" -- a pump setting for a drip nobody had ordered.
      const doseValue = nvOrNull('dv');
      const concentrationValue = nvOrNull('cv');
      // spec-v1063: v1038 guarded the dose and the concentration but not the
      // weight, and a weight-based order is the weight times the rest -- so with
      // a mcg/kg/min dose entered and the weight blank the pump setting came back
      // "Infusion rate: 0 mL/hr" again, by the other route.
      const doseUnit = document.getElementById('du').value;
      const weightKg = unitNumOpt('w');
      const perKg = String(doseUnit).includes('/kg');
      if (needValues(o, [['a dose', doseValue], ['a concentration', concentrationValue],
        ...(perKg ? [['a patient weight (the dose is per kilogram)', weightKg]] : [])])) return;
      const r = C.concentrationToRate({
        doseValue, doseUnit,
        weightKg, concentrationValue,
        concentrationUnit: document.getElementById('cu').value,
      });
      o.appendChild(el('p', { text: `Infusion rate: ${r.mlPerHr} mL/hr` }));
      o.appendChild(el('p', { class: 'muted', text: 'Verify against your institution\'s protocol and pump configuration.' }));
    });
    ['dv', 'du', 'w', 'w-unit', 'cv', 'cu'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // spec-v62 §4.2: converted from a static reference table to a weight-driven
  // quick-dose calculator (passes the spec-v29 §3 one-line test).
  'peds-dose'(root) {
    root.appendChild(el('p', { class: 'notice', text: 'Planning estimate, not an order. Verify every dose against your institution\'s formulary and an independent double-check.' }));
    root.appendChild(field('Child weight (kg)', 'pd-w', { placeholder: '20' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = C8.pedsDosePanel({ weightKg: nv('pd-w') });
      const items = r.rows.map((d) => ({
        text: `${d.drug}: ${d.lowMg === d.highMg ? fmt(d.lowMg) : `${fmt(d.lowMg)}-${fmt(d.highMg)}`} mg ${d.freq}${d.capped ? (d.perDay ? ' (capped at the adult daily maximum)' : ' (capped at per-dose max)') : ''} — ${d.note}`,
      }));
      resultRow(o, items);
      o.appendChild(el('p', { class: 'muted', text: 'Citations: AAP, NLM/DailyMed, manufacturer labels. Computed at the entered weight; per-dose caps applied.' }));
    });
    document.getElementById('pd-w').addEventListener('input', run);
  },

  'insulin-drip'(root) {
    root.appendChild(el('p', { class: 'notice', text: 'This is a math verifier only. Use your institution\'s insulin protocol.' }));
    root.appendChild(selectField('Example protocol', 'p', [
      { value: 'low', text: 'Example "low intensity" protocol' },
      { value: 'mod', text: 'Example "moderate intensity" protocol' },
    ]));
    root.appendChild(field('Current blood glucose (mg/dL)', 'bg'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      clear(o);
      const r = insulinDripRate({ protocol: document.getElementById('p').value, bg: nvOrNull('bg') });
      if (!r) { o.appendChild(el('p', { class: 'muted', text: 'Enter a current blood glucose.' })); return; }
      o.appendChild(el('p', { text: `Suggested rate (example only): ${r.rate} units/hr` }));
      if (r.hypoglycemia) o.appendChild(el('p', { class: 'notice', text: r.hypoglycemia }));
      o.appendChild(el('p', { class: 'muted', text: 'Example data only. Always follow the active institution protocol and verify with the bedside RN/MD.' }));
    });
    ['p', 'bg'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // spec-v62 §4.1: converted from a static reference table to a weight/INR-
  // driven reversal-dose calculator (passes the spec-v29 §3 one-line test).
  'anticoag-reversal'(root) {
    root.appendChild(el('p', { class: 'notice', text: 'Planning estimate, not an order. Confirm against your institution\'s protocol and current literature; reversal decisions belong to the treating team and pharmacy.' }));
    root.appendChild(selectField('Anticoagulant', 'ar-agent', [
      { value: 'warfarin', text: 'Warfarin (4F-PCC + Vit K)' },
      { value: 'dabigatran', text: 'Dabigatran (idarucizumab)' },
      { value: 'apixaban-rivaroxaban', text: 'Apixaban / Rivaroxaban (andexanet no longer sold in the U.S.)' },
      { value: 'heparin-ufh', text: 'Heparin, UFH (protamine)' },
    ]));
    root.appendChild(unitField('Weight', 'ar-w', WEIGHT_UNITS, { placeholder: '80' }));
    root.appendChild(field('INR (warfarin only)', 'ar-inr', { min: 0, placeholder: '5' }));
    root.appendChild(field('Heparin units in last 2-3 h (UFH only)', 'ar-heparin', { placeholder: '4000' }));
    root.appendChild(field('Minutes since the last heparin dose (UFH only, optional)', 'ar-min', { min: 0 }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const agent = document.getElementById('ar-agent').value;
      clear(o);
      if (agent === 'heparin-ufh') {
        if (!(nv('ar-heparin') > 0)) { o.appendChild(el('p', { class: 'muted', text: 'Enter the heparin units given in the last 2-3 h.' })); return; }
        const r = C8.protamineDose({ heparinUnits: nv('ar-heparin'), minutesSince: nvOrNull('ar-min') });
        const rows = [
          { label: 'Protamine', value: fmt(r.protamineMg), units: `mg${r.capped ? ' (capped at 50 mg single dose)' : ''}` },
          { text: '1 mg protamine per 100 units of heparin given in the last 2-3 h; LMWH reversal is partial only.' },
          { text: r.labelNote },
        ];
        if (r.pediatric) {
          const p = r.pediatric;
          rows.push({ text: `For a child (${p.row}${p.onBoundary ? ', which the table prints in two rows' : ''}): ${p.perHundredUnits} mg per 100 units, which is ${p.lowMg === p.highMg ? fmt(p.lowMg) : `${fmt(p.lowMg)} to ${fmt(p.highMg)}`} mg. ${p.note}` });
        }
        resultRow(o, rows);
        return;
      }
      if (!(unitNum('ar-w') > 0)) { o.appendChild(el('p', { class: 'muted', text: 'Enter weight (and INR for warfarin).' })); return; }
      // spec-v1155: the message above already said "and INR for warfarin" and the
      // guard did not require it -- rule 23. `nv('ar-inr') || 0` made a blank INR
      // an INR of 0, and the 4F-PCC band is chosen by the INR, so the tile
      // answered "INR <2: 4F-PCC dosing not defined by the label band; reassess
      // indication" about a coagulation study nobody had run. The INR is read only
      // for warfarin, so it is required only there (rule 25).
      if (agent === 'warfarin' && nvOrNull('ar-inr') === null) {
        o.appendChild(el('p', { class: 'muted', text: 'Enter the INR: the 4F-PCC dose band is chosen by it (25, 35 or 50 units/kg), and a blank one is not an INR of zero.' }));
        return;
      }
      const r = C8.anticoagReversalDose({ weightKg: unitNum('ar-w'), inr: nv('ar-inr') || 0, agent });
      if (!r) { o.appendChild(el('p', { class: 'muted', text: 'Select an agent and enter weight (and INR for warfarin).' })); return; }
      const items = [{ label: 'Agent', value: r.product, text: `Agent: ${r.product}` }];
      if (r.units != null) items.push({ label: '4F-PCC dose', value: fmt(r.units), units: `units (${r.unitsPerKg} units/kg${r.capped ? ', dosing weight capped at 100 kg' : ''})` });
      if (r.doseG != null) items.push({ label: 'Dose', value: fmt(r.doseG), units: 'g' });
      if (r.adjunct) items.push({ text: `Adjunct: ${r.adjunct}` });
      if (r.labelNote) items.push({ text: r.labelNote });
      if (r.note) items.push({ text: r.note });
      resultRow(o, items);
    });
    ['ar-agent', 'ar-w', 'ar-w-unit', 'ar-inr', 'ar-heparin', 'ar-min'].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener('input', run);
      node.addEventListener('change', run);
    });
    run();
  },

  // --- spec-v62 §3 Part B (wave 1): ICU-infusion + med-surg tiles ----------

  'infusion-time-remaining'(root) {
    root.appendChild(field('Volume remaining (mL)', 'itr-vol', { placeholder: '250' }));
    root.appendChild(field('Current rate (mL/hr)', 'itr-rate', { placeholder: '100' }));
    root.appendChild(field('Or: make this volume last (hours)', 'itr-hrs', { placeholder: '8' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      clear(o);
      const vol = nv('itr-vol');
      const rate = nv('itr-rate');
      const hrs = nv('itr-hrs');
      const items = [];
      if (vol > 0 && rate > 0) {
        const r = C8.infusionTimeRemaining({ volumeMl: vol, rateMlHr: rate });
        const h = Math.floor(r.minutesToEmpty / 60);
        const m = r.minutesToEmpty % 60;
        items.push({ text: `Time to empty: ${h}h ${String(m).padStart(2, '0')}m (${fmt(r.hoursToEmpty)} h)` });
      }
      if (vol > 0 && hrs > 0) {
        const r = C8.infusionRateToLast({ volumeMl: vol, hours: hrs });
        items.push({ text: `Rate to last ${fmt(hrs)} h: ${fmt(r.rateMlHr)} mL/hr` });
      }
      if (!items.length) { o.appendChild(el('p', { class: 'muted', text: 'Enter a volume with either a rate or a target duration.' })); return; }
      resultRow(o, items);
    });
    ['itr-vol', 'itr-rate', 'itr-hrs'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // --- spec-v65 §2.1 o2-cylinder-duration ----------------------------------
  'o2-cylinder-duration'(root) {
    root.appendChild(selectField('Cylinder size', 'o2-size', [
      { value: 'E', text: 'E (0.28 L/psi) - transport / wheelchair' },
      { value: 'D', text: 'D (0.16 L/psi) - small portable' },
      { value: 'M', text: 'M (1.56 L/psi)' },
      { value: 'G', text: 'G (2.41 L/psi)' },
      { value: 'H', text: 'H / K (3.14 L/psi) - large stationary' },
    ]));
    root.appendChild(field('Current gauge pressure (psi)', 'o2-psi', { placeholder: '2000' }));
    root.appendChild(field('Flow rate (L/min)', 'o2-flow', { placeholder: '2' }));
    root.appendChild(field('Safe residual pressure (psi)', 'o2-res', { placeholder: '200' }));
    root.appendChild(field('Or: target transport time (minutes) for max-flow', 'o2-target', { placeholder: '45' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      clear(o);
      const factor = C8.O2_CYLINDER_FACTORS[document.getElementById('o2-size').value] || C8.O2_CYLINDER_FACTORS.E;
      const psi = nv('o2-psi');
      const flow = nv('o2-flow');
      const resRaw = document.getElementById('o2-res').value.trim();
      const residual = resRaw === '' ? 200 : Number(resRaw);
      const target = nv('o2-target');
      if (!(psi > 0)) { o.appendChild(el('p', { class: 'muted', text: 'Enter the gauge pressure with a flow rate (or a target transport time).' })); return; }
      // spec-v1728: a negative flow was passed as 0 and read as "no flow entered";
      // pass it through so the library's own range check names it.
      const r = C8.o2CylinderDuration({ factorLPsi: factor, gaugePsi: psi, flowLpm: flow > 0 || flow < 0 ? flow : 0, residualPsi: residual, targetMinutes: target > 0 ? target : 0 });
      const items = [{ label: 'Usable oxygen volume', value: fmt(r.usableVolumeL), units: `L (above the ${fmt(residual)} psi residual)` }];
      if (r.atOrBelowResidual) {
        items.push({ text: 'Gauge is at or below the safe residual - swap the cylinder now.', cls: 'flag' });
      } else if (r.minutesRemaining != null) {
        const h = Math.floor(r.minutesRemaining / 60);
        const m = r.minutesRemaining % 60;
        items.push({ label: 'Time to residual', value: `${h}h ${String(m).padStart(2, '0')}m`, units: `(${fmt(r.minutesRemaining)} min)` });
      }
      if (r.maxFlowLpm != null) {
        items.push({ label: `Max flow to last ${fmt(target)} min`, value: fmt(r.maxFlowLpm), units: 'L/min' });
      }
      resultRow(o, items);
      o.appendChild(el('p', { class: 'muted', text: 'Planning estimate - verify against your gauge and institutional transport policy; carry a spare and swap before the residual threshold.' }));
    });
    ['o2-size', 'o2-psi', 'o2-flow', 'o2-res', 'o2-target'].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener('input', run);
      node.addEventListener('change', run);
    });
  },

  'enteral-free-water'(root) {
    root.appendChild(field('Daily formula volume (mL/day)', 'efw-vol', { placeholder: '1200' }));
    root.appendChild(field('Formula free-water fraction (%, ~84 for 1.0 kcal/mL)', 'efw-fw', { min: 0, max: 100, placeholder: '84' }));
    root.appendChild(field('Daily free-water goal (mL)', 'efw-goal', { placeholder: '1500' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const dailyVolumeMl = nvOrNull('efw-vol');
      const freeWaterPct = nvOrNull('efw-fw');
      const goalMl = nvOrNull('efw-goal');
      if (needValues(o, [['a daily formula volume', dailyVolumeMl],
        ['a free-water fraction', freeWaterPct], ['a daily free-water goal', goalMl]])) return;
      const r = C8.enteralFreeWater({ dailyVolumeMl, freeWaterPct, goalMl });
      resultRow(o, [
        { label: 'Free water in formula', value: fmt(r.freeWaterFromFormulaMl), units: 'mL/day' },
        { label: 'Additional flush needed', value: fmt(r.additionalFlushMl), units: 'mL/day' },
        { label: 'Flush per shift', value: fmt(r.flushPerShiftMlQ6h), units: 'mL q6h' },
      ], { stats: true });
    });
    ['efw-vol', 'efw-fw', 'efw-goal'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  'apap-24h-max'(root) {
    root.appendChild(el('p', { class: 'muted', text: 'Add each acetaminophen source in the last 24 h — including the acetaminophen component of combination products (oxycodone-APAP, hydrocodone-APAP).' }));
    root.appendChild(field('Source 1: mg per dose', 'apap-d1', { placeholder: '650' }));
    root.appendChild(field('Source 1: doses per day', 'apap-n1', { placeholder: '4' }));
    root.appendChild(field('Source 2: mg per dose', 'apap-d2', { placeholder: '325' }));
    root.appendChild(field('Source 2: doses per day', 'apap-n2', { placeholder: '4' }));
    root.appendChild(field('Source 3: mg per dose', 'apap-d3', { placeholder: '0' }));
    root.appendChild(field('Source 3: doses per day', 'apap-n3', { placeholder: '0' }));
    root.appendChild(selectField('24-hour ceiling', 'apap-ceiling', [
      // spec-v1641 row 9: each ceiling names where it comes from. 2,000 mg was found in no source read.
      { value: '4000', text: '4000 mg (the amount in the label liver warning)' },
      { value: '3000', text: '3000 mg (Extra Strength Tylenol directions: 6 tablets in 24 hours)' },
      { value: '2000', text: '2000 mg (a lower limit set by you or the prescriber; not a label figure)' },
      { value: 'child', text: 'Child 2 to under 12: not more than 5 doses in 24 hours (federal monograph)' },
    ]));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      let total = 0;
      let sources = 0;
      let doses = 0;
      for (const [d, n] of [['apap-d1', 'apap-n1'], ['apap-d2', 'apap-n2'], ['apap-d3', 'apap-n3']]) {
        const dose = nvOrNull(d);
        const freq = nvOrNull(n);
        if (dose < 0 || freq < 0) C8.apapSourceTotal({ doseMg: dose, dosesPerDay: freq }); // spec-v1740: refuses a negative.
        if (dose > 0 && freq > 0) { sources += 1; doses += freq; total += C8.apapSourceTotal({ doseMg: dose, dosesPerDay: freq }).totalMg; }
      }
      // "Remaining to ceiling: 4000 mg" from an empty form reads as headroom
      // somebody has checked for. Nobody has.
      if (!sources) {
        o.appendChild(el('p', { class: 'muted', text: 'Add at least one source: its milligrams per dose and how many doses in the last 24 hours.' }));
        return;
      }
      if (document.getElementById('apap-ceiling').value === 'child') {
        const c = C8.apapChildDoseCheck({ doses });
        resultRow(o, [
          { label: '24-hour acetaminophen total', value: fmt(total), units: 'mg' },
          { label: c.over ? 'OVER the 5-dose limit by' : 'Doses left in 24 hours', value: fmt(Math.abs(c.remainingDoses)), units: `(${fmt(doses)} of ${c.maxDoses} doses)`, cls: c.over ? 'flag' : null },
        ]);
        o.appendChild(el('p', { class: 'muted', text: 'For a child the label limit is a dose count. The milligrams per dose come from the age or weight chart (Children\'s OTC Dose From the Drug Facts Chart).' }));
        return;
      }
      const ceiling = Number(document.getElementById('apap-ceiling').value);
      const r = C8.apapCeilingCheck({ totalMg: total, ceilingMg: ceiling });
      resultRow(o, [
        { label: '24-hour acetaminophen total', value: fmt(total), units: 'mg' },
        { label: r.over ? 'OVER the ceiling by' : 'Remaining to ceiling', value: fmt(Math.abs(r.remainingMg)), units: `mg (${fmt(r.pctOfCeiling)}% of ${ceiling} mg)`, cls: r.over ? 'flag' : null },
      ]);
    });
    ['apap-d1', 'apap-n1', 'apap-d2', 'apap-n2', 'apap-d3', 'apap-n3', 'apap-ceiling'].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener('input', run);
      node.addEventListener('change', run);
    });
  },

  'icu-nutrition-target'(root) {
    root.appendChild(unitField('Weight (use adjusted weight in obesity)', 'int-w', WEIGHT_UNITS, { placeholder: '70' }));
    root.appendChild(selectField('Energy target (kcal/kg/day)', 'int-kcal', [
      { value: '25-30', text: '25-30 (ASPEN/SCCM standard)' },
      { value: '20-25', text: '20-25 (early / hypocaloric)' },
    ]));
    root.appendChild(selectField('Protein target (g/kg/day)', 'int-pro', [
      { value: '1.2-2.0', text: '1.2-2.0 (standard critically ill)' },
      { value: '2.0-2.5', text: '2.0-2.5 (CRRT / burns / high catabolism)' },
    ]));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const [kl, kh] = document.getElementById('int-kcal').value.split('-').map(Number);
      const [pl, ph] = document.getElementById('int-pro').value.split('-').map(Number);
      const r = C8.icuNutritionTarget({ weightKg: unitNum('int-w'), kcalLow: kl, kcalHigh: kh, proteinLow: pl, proteinHigh: ph });
      resultRow(o, [
        { label: 'Energy target', value: `${fmt(r.energyLowKcal)}-${fmt(r.energyHighKcal)}`, units: 'kcal/day' },
        { label: 'Protein target', value: `${fmt(r.proteinLowG)}-${fmt(r.proteinHighG)}`, units: 'g/day' },
      ]);
      o.appendChild(el('p', { class: 'muted', text: 'Use ideal/adjusted body weight in obesity; higher protein for CRRT and burns. ASPEN/SCCM 2016.' }));
    });
    ['int-w', 'int-w-unit', 'int-kcal', 'int-pro'].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener('input', run);
      node.addEventListener('change', run);
    });
  },

  'vte-prophylaxis-dose'(root) {
    root.appendChild(el('p', { class: 'notice', text: 'Planning estimate, not an order. Verify against local protocol; obesity and renal edges may warrant anti-Xa monitoring.' }));
    root.appendChild(unitField('Weight', 'vte-w', WEIGHT_UNITS, { placeholder: '80' }));
    root.appendChild(field('Creatinine clearance (mL/min)', 'vte-crcl', { placeholder: '80' }));
    root.appendChild(selectField('Indication', 'vte-ind', [
      { value: 'prophylaxis', text: 'Prophylaxis: abdominal surgery or acute medical illness' },
      { value: 'hip-knee', text: 'Prophylaxis: hip or knee replacement' },
      { value: 'treatment', text: 'Treatment of deep vein thrombosis' },
      { value: 'ua-nstemi', text: 'Unstable angina or non-Q-wave MI' },
      { value: 'stemi-under-75', text: 'STEMI, under 75 years' },
      { value: 'stemi-75-plus', text: 'STEMI, 75 years or older' },
    ]));
    root.appendChild(selectField('Regimen (deep vein thrombosis treatment only)', 'vte-reg', [
      { value: 'q12', text: '1 mg/kg q12h' },
      { value: 'daily', text: '1.5 mg/kg q24h' },
    ]));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1065: a blank creatinine clearance read as 0 mL/min, which is below
      // every renal threshold -- so the tile quietly halved the frequency to q24h
      // and printed "CrCl <30 mL/min: renal reduction applied" as a statement of
      // fact about a patient whose clearance nobody had entered. An anticoagulant
      // dose is the wrong place to guess, in either direction.
      const vteWeight = unitNumOpt('vte-w');
      const vteCrcl = nvOrNull('vte-crcl');
      clear(o);
      if (needValues(o, [['a weight', vteWeight], ['a creatinine clearance', vteCrcl]])) return;
      const r = C8.enoxaparinDose({
        weightKg: vteWeight,
        crcl: vteCrcl,
        indication: document.getElementById('vte-ind').value,
        regimen: document.getElementById('vte-reg').value,
      });
      if (!r) { clear(o); o.appendChild(el('p', { class: 'muted', text: 'Enter weight and CrCl.' })); return; }
      resultRow(o, [
        { label: 'Enoxaparin', value: fmt(r.doseMg), units: `mg ${r.interval}${r.mgPerKg ? ` (${r.mgPerKg} mg/kg)` : ''}` },
        r.bolusMg ? { label: 'Intravenous bolus', value: fmt(r.bolusMg), units: 'mg once, with the first subcutaneous dose' } : null,
        r.bolusMg === 0 ? { text: 'No initial intravenous bolus at this age.' } : null,
        r.firstTwoDosesMaxMg ? { label: 'First two subcutaneous doses', value: fmt(r.firstTwoDosesMg), units: `mg each (label maximum ${r.firstTwoDosesMaxMg} mg)` } : null,
        r.renalAdjusted ? { text: 'CrCl <30 mL/min: renal reduction applied.', cls: 'flag' } : null,
      ]);
      // spec-v1641 row 20: the row's own source, and the label's sentence where it gives no dose.
      o.appendChild(el('p', { class: 'muted', text: r.source }));
      if (r.labelNote) o.appendChild(el('p', { class: 'muted', text: r.labelNote }));
    });
    ['vte-w', 'vte-w-unit', 'vte-crcl', 'vte-ind', 'vte-reg'].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener('input', run);
      node.addEventListener('change', run);
    });
  },

  'norepi-equiv'(root) {
    root.appendChild(el('p', { class: 'muted', text: 'Enter each agent at its current infusion dose in its native units. Catecholamine doses are already weight-indexed (mcg/kg/min), so no weight is needed; vasopressin is units/min and angiotensin II is ng/kg/min. Kotani 2023 norepinephrine-equivalent factors.' }));
    root.appendChild(field('Norepinephrine (mcg/kg/min)', 'nee-ne', { placeholder: '0.1' }));
    root.appendChild(field('Epinephrine (mcg/kg/min)', 'nee-epi', { placeholder: '0' }));
    root.appendChild(field('Dopamine (mcg/kg/min)', 'nee-dopa', { placeholder: '0' }));
    root.appendChild(field('Phenylephrine (mcg/kg/min)', 'nee-phe', { placeholder: '0' }));
    root.appendChild(field('Vasopressin (units/min)', 'nee-vaso', { placeholder: '0.04' }));
    root.appendChild(field('Angiotensin II (ng/kg/min)', 'nee-at2', { placeholder: '0' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = C8.norepinephrineEquivalent({
        norepinephrine: nv('nee-ne') || 0,
        epinephrine: nv('nee-epi') || 0,
        dopamine: nv('nee-dopa') || 0,
        phenylephrine: nv('nee-phe') || 0,
        vasopressin: nv('nee-vaso') || 0,
        angiotensin2: nv('nee-at2') || 0,
      });
      const c = r.contributions;
      const labels = {
        norepinephrine: 'norepinephrine', epinephrine: 'epinephrine', dopamine: 'dopamine',
        phenylephrine: 'phenylephrine', vasopressin: 'vasopressin', angiotensin2: 'angiotensin II',
      };
      const parts = Object.keys(labels).filter((k) => c[k] > 0).map((k) => `${labels[k]} ${fmt(c[k])}`);
      // spec-v2007: an empty form printed "Total norepinephrine-equivalent: 0 mcg/kg/min" above its own request
      // for a dose -- a vasopressor burden of none, for a patient nobody had entered.
      if (!['nee-ne', 'nee-epi', 'nee-dopa', 'nee-phe', 'nee-vaso', 'nee-at2'].some((id) => nv(id) > 0)) { o.appendChild(el('p', { class: 'muted', text: 'Enter at least one agent dose.' })); return; }
      resultRow(o, [
        { label: 'Total norepinephrine-equivalent', value: fmt(r.totalNeeMcgKgMin), units: 'mcg/kg/min' },
        parts.length ? { text: `Contributions: ${parts.join(' + ')} mcg/kg/min` } : null,
      ]);
    });
    ['nee-ne', 'nee-epi', 'nee-dopa', 'nee-phe', 'nee-vaso', 'nee-at2'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    run();
  },

  // high-alert removed in spec-v29 wave 29-2 (Group K/O).

  // --- spec-v4 §5: Group F extensions (utilities 129-135) -------------

  'opioid-mme'(root) {
    root.appendChild(el('p', { class: 'notice', text:
      'CDC 2022 conversion factors. Reference only. Total MME breakpoints (50, 90) per CDC framing; this tool does not prescribe action.' }));
    const rowsContainer = el('div');
    const addBtn = el('button', { type: 'button', text: 'Add medication' });
    const out = el('div', { id: 'q-results', 'aria-live': 'polite' });
    root.appendChild(rowsContainer);
    root.appendChild(el('p', {}, [addBtn]));
    root.appendChild(out);

    let factors = [];
    let counter = 0;
    loadFile('mme-factors', 'mme.json').then((rows) => {
      if (!root.isConnected) return; // view torn down before fetch resolved
      factors = rows; addRow(); run();
    });

    function addRow() {
      counter += 1;
      const id = `mme-row-${counter}`;
      const drugSel = el('select', { id: `${id}-drug`, 'aria-label': `Opioid (row ${counter})` });
      for (const f of factors) drugSel.appendChild(el('option', { value: f.drug, text: f.drug }));
      const mg = el('input', { id: `${id}-mg`, type: 'number', step: 'any', placeholder: 'mg/dose', 'aria-label': `mg per dose (row ${counter})` });
      const n = el('input', { id: `${id}-n`, type: 'number', step: 'any', placeholder: 'doses/day', 'aria-label': `Doses per day (row ${counter})` });
      const rm = el('button', { type: 'button', text: 'Remove' });
      const row = el('p', { class: 'mme-row', id }, [drugSel, ' ', mg, ' ', n, ' ', rm]);
      rm.addEventListener('click', () => { row.remove(); run(); });
      [drugSel, mg, n].forEach((node) => node.addEventListener('input', run));
      drugSel.addEventListener('change', run);
      rowsContainer.appendChild(row);
    }

    addBtn.addEventListener('click', () => { addRow(); run(); });

    function run() {
      clear(out);
      if (!factors.length) return;
      const rows = [];
      for (const r of rowsContainer.querySelectorAll('.mme-row')) {
        const id = r.id;
        rows.push({
          drug: document.getElementById(`${id}-drug`).value,
          mgPerDose: Number(document.getElementById(`${id}-mg`).value),
          dosesPerDay: Number(document.getElementById(`${id}-n`).value),
        });
      }
      const valid = rows.filter((x) => x.mgPerDose > 0 && x.dosesPerDay > 0);
      if (!valid.length) return;
      const r = mmeTotal({ rows: valid, factors });
      out.appendChild(el('h2', { text: `Total daily MME: ${r.totalMme.toFixed(1)}` }));
      const flags = [];
      // spec-v1641 row 25 (CDC 2022, PMC9639433, recommendation 4 text): at 50 MME/day or more the guideline adds
      // precautions and says to offer naloxone. Its "90 MME: justify" line was the 2016 guideline's; 2022 has none.
      if (r.totalMme >= 50) flags.push('At or above 50 MME/day. CDC 2022: add precautions, follow up more often, and offer naloxone and overdose prevention education to the patient and household members.');
      if (r.totalMme >= 90) flags.push('At or above 90 MME/day. That threshold is from the 2016 CDC guideline; the 2022 guideline sets no 90 MME line and says increases beyond 50 bring diminishing benefit and rising risk.');
      for (const f of flags) out.appendChild(el('p', { text: f }));
      // spec-v1638 backfill: the Part D thresholds differ from each other and from CDC's.
      if (r.totalMme >= 90) {
        out.appendChild(el('p', {}, [`${PARTD_MME_THRESHOLDS} See `,
          el('a', { href: '#partd-opioid-safety-edit', text: 'which Part D safety edit fires' }), ' and ',
          el('a', { href: '#partd-dmp-criteria-check', text: 'the drug management program criteria' }), '.']));
      }
      out.appendChild(el('h3', { text: 'Per-medication breakdown' }));
      out.appendChild(el('ul', {}, r.breakdown.map((b) =>
        el('li', { text: `${b.drug}: ${b.mgPerDose} mg x ${b.dosesPerDay}/day x factor ${b.factor || '?'} = ${b.mme == null ? '(unknown drug)' : b.mme.toFixed(1) + ' MME'}` }))));
    }
  },

  'steroid-equiv'(root) {
    root.appendChild(field('Dose (mg)', 'st-dose', { placeholder: '40' }));
    const fromSel = el('select', { id: 'st-from' });
    const toSel = el('select', { id: 'st-to' });
    root.appendChild(el('p', {}, [el('label', { for: 'st-from', text: 'From drug' }), el('br'), fromSel]));
    root.appendChild(el('p', {}, [el('label', { for: 'st-to', text: 'To drug' }), el('br'), toSel]));
    const out = el('div', { id: 'q-results', 'aria-live': 'polite' });
    root.appendChild(out);
    loadFile('steroid-equiv', 'steroid.json').then((table) => {
      if (!root.isConnected) return; // view torn down before fetch resolved
      for (const r of table) {
        if (typeof r.equivDoseMg !== 'number') continue;
        fromSel.appendChild(el('option', { value: r.drug, text: r.drug }));
        toSel.appendChild(el('option', { value: r.drug, text: r.drug }));
      }
      const run = () => {
        clear(out);
        const dose = Number(document.getElementById('st-dose').value);
        if (!(dose > 0)) return;
        const eq = steroidEquivalent({ drug: fromSel.value, doseMg: dose, target: toSel.value, table });
        if (eq == null) { out.appendChild(el('p', { text: 'No equivalence available.' })); return; }
        const fromRow = table.find((r) => r.drug === fromSel.value);
        const toRow = table.find((r) => r.drug === toSel.value);
        out.appendChild(el('h2', { text: `${dose} mg ${fromSel.value} ≈ ${eq.toFixed(2)} mg ${toSel.value}` }));
        out.appendChild(el('p', { class: 'muted', text: `Mineralocorticoid activity - from: ${fromRow.mineralocorticoid}; to: ${toRow.mineralocorticoid}` }));
      };
      ['st-dose', 'st-from', 'st-to'].forEach((id) => document.getElementById(id).addEventListener(id === 'st-dose' ? 'input' : 'change', run));
    });
  },

  'benzo-equiv'(root) {
    root.appendChild(field('Dose (mg)', 'bz-dose'));
    const fromSel = el('select', { id: 'bz-from' });
    const toSel = el('select', { id: 'bz-to' });
    root.appendChild(el('p', {}, [el('label', { for: 'bz-from', text: 'From drug' }), el('br'), fromSel]));
    root.appendChild(el('p', {}, [el('label', { for: 'bz-to', text: 'To drug' }), el('br'), toSel]));
    root.appendChild(el('p', { class: 'muted', text: 'Approximate only: the 2025 ASAM guideline on benzodiazepine tapering says that, unlike with opioids, "no precise strategies for conversion exist." This is one published table. The guideline estimates a low daily dose as 10 mg diazepam equivalents or less, a moderate one as 10 to 15 mg, and a high one as more than 15 mg.' }));
    const out = el('div', { id: 'q-results', 'aria-live': 'polite' });
    root.appendChild(out);
    loadFile('benzo-equiv', 'benzo.json').then((table) => {
      if (!root.isConnected) return; // view torn down before fetch resolved
      for (const r of table) {
        fromSel.appendChild(el('option', { value: r.drug, text: r.drug }));
        toSel.appendChild(el('option', { value: r.drug, text: r.drug }));
      }
      const run = () => {
        clear(out);
        const dose = Number(document.getElementById('bz-dose').value);
        if (!(dose > 0)) return;
        const eq = benzoEquivalent({ drug: fromSel.value, doseMg: dose, target: toSel.value, table });
        if (eq == null) { out.appendChild(el('p', { text: 'No equivalence available.' })); return; }
        out.appendChild(el('h2', { text: `${dose} mg ${fromSel.value} ≈ ${eq.toFixed(2)} mg ${toSel.value}` }));
      };
      ['bz-dose', 'bz-from', 'bz-to'].forEach((id) => document.getElementById(id).addEventListener(id === 'bz-dose' ? 'input' : 'change', run));
    });
  },

  'vasopressor'(root) {
    const drugSel = el('select', { id: 'vp-drug' });
    root.appendChild(el('p', {}, [el('label', { for: 'vp-drug', text: 'Drug' }), el('br'), drugSel]));
    root.appendChild(unitField('Patient weight', 'vp-w', WEIGHT_UNITS));
    root.appendChild(field('Bag concentration (mcg/mL)', 'vp-conc'));
    const concLabel = root.querySelector('label[for="vp-conc"]');
    root.appendChild(field('Desired dose (in the units shown beside the drug)', 'vp-dose'));
    root.appendChild(field('OR pump rate (mL/hr) for reverse calc', 'vp-rate'));
    const out = el('div', { id: 'q-results', 'aria-live': 'polite' });
    root.appendChild(out);
    loadFile('vasopressor-doses', 'vasopressors.json').then((table) => {
      if (!root.isConnected) return; // view torn down before fetch resolved
      for (const r of table) drugSel.appendChild(el('option', { value: r.drug, text: `${r.drug} (${r.units})` }));
      const run = () => {
        clear(out);
        const row = table.find((r) => r.drug === drugSel.value);
        if (!row) return;
        // spec-v2007: vasopressin is dosed in units and its bag is in units/mL; the label said mcg/mL for every drug.
        concLabel.textContent = row.units === 'units/min' ? 'Bag concentration (units/mL)' : 'Bag concentration (mcg/mL)';
        const units = row.units === 'units/min' ? 'mcg/min' : row.units; // vasopressin treated as mcg/min for the math wrapper
        const w = unitNum('vp-w');
        const conc = Number(document.getElementById('vp-conc').value);
        const dose = Number(document.getElementById('vp-dose').value);
        const rate = Number(document.getElementById('vp-rate').value);
        if (!(conc > 0)) return;
        // spec-v1728: a dose or rate entered as 0 or below was skipped as if blank.
        for (const [id, label] of [['vp-dose', 'The dose'], ['vp-rate', 'The pump rate']]) {
          if (document.getElementById(id).value.trim() !== '' && !(Number(document.getElementById(id).value) > 0)) {
            out.appendChild(el('p', { class: 'muted', text: `${label} must be greater than 0. Check the value entered.` }));
            return;
          }
        }
        out.appendChild(el('h2', { text: `${row.drug} - label dosing: ${row.typicalRange}` }));
        try {
          if (dose > 0) {
            const r = vasopressorRateMlHr({ dose, units, weightKg: w || undefined, concUgPerMl: conc });
            out.appendChild(el('p', { text: `${dose} ${row.units} → ${r.toFixed(2)} mL/hr` }));
          }
          if (rate > 0) {
            const d = vasopressorDose({ rateMlHr: rate, units, weightKg: w || undefined, concUgPerMl: conc });
            out.appendChild(el('p', { text: `${rate} mL/hr → ${d.toFixed(3)} ${row.units}` }));
          }
        } catch (err) {
          out.appendChild(el('p', { class: 'muted', text: err.message }));
        }
      };
      ['vp-drug', 'vp-w', 'vp-w-unit', 'vp-conc', 'vp-dose', 'vp-rate'].forEach((id) => document.getElementById(id).addEventListener((id === 'vp-drug' || id === 'vp-w-unit') ? 'change' : 'input', run));
    });
  },

  'tpn-macro'(root) {
    root.appendChild(field('Final volume (mL)', 'tpn-vol', { placeholder: '1500' }));
    root.appendChild(field('Dextrose (% final)', 'tpn-d', { min: 0, max: 100, placeholder: '20' }));
    root.appendChild(field('Amino acid (% final)', 'tpn-aa', { min: 0, max: 100, placeholder: '5' }));
    root.appendChild(field('Lipid emulsion (mL as % of final volume)', 'tpn-lipid', { min: 0, max: 100, placeholder: '10' }));
    root.appendChild(selectField('Lipid product', 'tpn-product', [
      { value: 'lipid-20', text: '20% emulsion: Intralipid 20%, SMOFlipid, Clinolipid (2 kcal/mL)' },
      { value: 'intralipid-30', text: 'Intralipid 30% (3 kcal/mL)' },
      { value: 'omegaven', text: 'Omegaven (1.12 kcal/mL)' },
    ]));
    const out = el('div', { id: 'q-results', 'aria-live': 'polite' });
    root.appendChild(out);
    const run = () => {
      clear(out);
      try {
        // spec-v1147: `|| 0` made a macronutrient nobody ordered read as an order
        // for none of it -- "Dextrose: 0.0 g (0 kcal)" on a bag whose dextrose
        // had simply not been typed. A lipid-free bag is real and says so with a
        // typed 0 (rule 1); a blank is a gap (rule 11: a stated zero is a
        // fabricated observation, not an arithmetic slip).
        const pct = (id) => {
          const n = document.getElementById(id);
          return String(n.value).trim() === '' ? null : Number(n.value);
        };
        const dextrosePct = pct('tpn-d');
        const aminoAcidPct = pct('tpn-aa');
        const lipidPctOfVolume = pct('tpn-lipid');
        const missing = [
          dextrosePct === null ? 'the dextrose %' : null,
          aminoAcidPct === null ? 'the amino acid %' : null,
          lipidPctOfVolume === null ? 'the lipid %' : null,
        ].filter(Boolean);
        if (missing.length) {
          clear(out);
          out.appendChild(el('p', { class: 'muted', text: `Enter ${missing.join(', ')} to calculate. A blank is not an order for none of it -- type 0 for a component the bag does not contain.` }));
          return;
        }
        const r = tpnMacro({
          volumeMl: Number(document.getElementById('tpn-vol').value),
          dextrosePct, aminoAcidPct, lipidPctOfVolume,
          lipidProduct: document.getElementById('tpn-product').value,
        });
        resultRow(out, [
          { label: 'Total', value: `${r.totalKcal.toFixed(0)} kcal in ${r.volumeMl} mL` },
          { label: 'Dextrose', value: `${r.dextroseG.toFixed(1)} g (${r.kcalDextrose.toFixed(0)} kcal)` },
          { label: 'Protein', value: `${r.proteinG.toFixed(1)} g (${r.kcalProtein.toFixed(0)} kcal)` },
          { label: 'Lipid', value: `${r.lipidG.toFixed(1)} g (${r.kcalLipid.toFixed(0)} kcal)` },
        ], { stats: true });
        out.appendChild(el('p', { class: 'muted', text: r.note }));
      } catch (err) {
        out.appendChild(el('p', { class: 'muted', text: err.message }));
      }
    };
    ['tpn-vol', 'tpn-d', 'tpn-aa', 'tpn-lipid', 'tpn-product'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // iv-to-po removed in spec-v29 wave 29-2 (Group K/O): static
  // equivalence table per sec 7.2 audit decision.

  // spec-v29 sec 4.8.1 wave 29-3c: insulin correction.
  'insulin-correction'(root) {
    root.appendChild(field('Current BG (mg/dL)', 'ic-bg'));
    root.appendChild(field('Target BG (mg/dL)', 'ic-target'));
    root.appendChild(field('ISF (mg/dL per unit; leave blank to derive from TDD)', 'ic-isf'));
    root.appendChild(field('Total daily insulin dose (units; used only if ISF blank)', 'ic-tdd'));
    root.appendChild(selectField('ISF rule (when derived from TDD)', 'ic-rule', [
      { value: 'rapid',   text: '1800-rule (rapid-acting analogues)' },
      { value: 'regular', text: '1500-rule (regular insulin)' },
    ]));
    root.appendChild(field('Carbs to be eaten (g; leave blank for correction only)', 'ic-carbs'));
    root.appendChild(field('Insulin-to-carb ratio (g per unit)', 'ic-icr'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1038: a blank glucose read as 0 mg/dL, which is not a reading any
      // patient survives, and the tile still returned a total insulin dose.
      const currentBG = nvOrNull('ic-bg');
      const targetBG = nvOrNull('ic-target');
      if (needValues(o, [['a current blood glucose', currentBG], ['a target', targetBG]])) return;
      const r = insulinCorrection({
        currentBG,
        targetBG,
        isf:       nv('ic-isf'),
        totalDailyDose: nv('ic-tdd'),
        isfRule:   document.getElementById('ic-rule').value,
        carbs:     nvOrNull('ic-carbs'),
        icr:       nvOrNull('ic-icr'),
      });
      resultRow(o, [
        { label: 'Total', value: r.totalUnits, units: 'U' },
        { label: 'ISF', value: `${r.isf}${r.isfDerivedFromTdd ? ' (derived from TDD)' : ''}` },
        { label: 'Correction', value: r.correctionUnits, units: 'U' },
        { label: 'Meal coverage', value: r.mealUnits, units: 'U' },
      ], { stats: true });
      if (r.mealNote) o.appendChild(el('p', { class: 'muted', text: r.mealNote }));
      if (r.isfDerivedFromTdd) o.appendChild(el('p', { class: 'muted', text: 'The 1800 and 1500 rules are bedside rules of thumb, not part of the ADA Standards. Use the ISF on the order when there is one.' }));
      o.appendChild(el('p', { class: 'clinical-notice', text: 'ADA 2024 hospital glycemic goals: 100-180 mg/dL outside the ICU; 140-180 mg/dL for most ICU patients (110-140 mg/dL for selected patients if reached without significant hypoglycemia).' }));
    });
    ['ic-bg', 'ic-target', 'ic-isf', 'ic-tdd', 'ic-rule', 'ic-carbs', 'ic-icr'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    document.getElementById('ic-rule').addEventListener('change', run);
  },

  // spec-v29 sec 4.9.1 wave 29-3c: electrolyte replacement ladder.
  'electrolyte-replacement'(root) {
    root.appendChild(selectField('Electrolyte', 'er-e', [
      { value: 'k',    text: 'Potassium (mEq/L)' },
      { value: 'mg',   text: 'Magnesium (mg/dL)' },
      { value: 'phos', text: 'Phosphate (mg/dL)' },
    ]));
    root.appendChild(field('Serum level', 'er-l'));
    root.appendChild(selectField('Route', 'er-r', [
      { value: 'iv', text: 'IV' },
      { value: 'po', text: 'PO' },
    ]));
    const renalWrap = el('p', {}, [
      el('label', { for: 'er-renal' }, [
        el('input', { id: 'er-renal', type: 'checkbox' }),
        ' Renal impairment (eGFR < 30 or AKI)',
      ]),
    ]);
    root.appendChild(renalWrap);
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const level = nvOrNull('er-l');
      // spec-v1014: a blank serum level read as 0 is the most deficient patient
      // the ladder knows, so an empty form answered "K: 80 mEq" with an infusion
      // rate and a recheck interval.
      if (level == null) {
        o.appendChild(el('p', { class: 'muted', text: 'Enter the serum level to size the replacement.' }));
        return;
      }
      const r = electrolyteReplacement({
        electrolyte:   document.getElementById('er-e').value,
        level,
        route:         document.getElementById('er-r').value,
        renalImpaired: document.getElementById('er-renal').checked,
      });
      o.appendChild(el('h2', { text: `${r.electrolyte}: ${r.dose}` }));
      if (r.rate) o.appendChild(el('p', { text: r.rate }));
      for (const b of r.banners) o.appendChild(el('p', { class: 'clinical-notice', text: b }));
    });
    ['er-e', 'er-l', 'er-r'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    document.getElementById('er-e').addEventListener('change', run);
    document.getElementById('er-r').addEventListener('change', run);
    document.getElementById('er-renal').addEventListener('change', run);
  },

  // spec-v29 sec 4.17.1 wave 29-3c: CRRT effluent dose + citrate ratio.
  'crrt-dose'(root) {
    root.appendChild(unitField('Patient weight', 'cr-w', WEIGHT_UNITS));
    root.appendChild(field('Prescribed effluent rate (mL/h)', 'cr-r'));
    root.appendChild(selectField('Modality', 'cr-mod', [
      { value: 'CVVH',   text: 'CVVH' },
      { value: 'CVVHD',  text: 'CVVHD' },
      { value: 'CVVHDF', text: 'CVVHDF' },
    ]));
    root.appendChild(field('Ultrafiltration (mL/h, optional)', 'cr-uf'));
    // spec-v62 A4 (final wave): ionised/total Ca SI toggle. mmol/L is the
    // compute/canonical unit (Davenport 2009 targets are mmol/L), so mmol/L is
    // the default option and the mg/dL alternate converts up via the calcium
    // factor; empty stays 0 -> treated as not provided, identical to before.
    root.appendChild(unitField('Systemic ionized Ca (optional)', 'cr-sca', CALCIUM_MMOL_UNITS));
    root.appendChild(unitField('Post-filter ionized Ca (optional)', 'cr-pca', CALCIUM_MMOL_UNITS));
    root.appendChild(unitField('Total Ca (optional)', 'cr-tca', CALCIUM_MMOL_UNITS));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1148: `nv()` read a blank prescribed rate as 0 mL/h, and the tile
      // answered "0 mL/kg/h -- Below the KDIGO 2012 target of 20-25": an
      // adequacy judgment about a prescription nobody had written down.
      const effluentRateMlPerHr = nvOrNull('cr-r');
      if (needValues(o, [['the prescribed effluent rate (mL/h)', effluentRateMlPerHr]])) return;
      const r = crrtDose({
        weightKg:              unitNum('cr-w'),
        effluentRateMlPerHr,
        modality:              document.getElementById('cr-mod').value,
        // spec-v1213: the sibling field `cr-r` was given `nvOrNull` by
        // spec-v1148 and this one, labelled optional, was left reading blank as
        // an ultrafiltration of 0 mL/h -- echoed to the agent surface as a
        // measurement.
        ultrafiltrationMlPerHr: nvOrNull('cr-uf'),
        systemicIonisedCa:     unitNum('cr-sca'),
        postFilterIonisedCa:   unitNum('cr-pca'),
        totalCa:               unitNum('cr-tca'),
      });
      o.appendChild(el('h2', { text: `${r.effluentDoseMlPerKgPerHr} mL/kg/h` }));
      o.appendChild(el('p', { text: r.text }));
      if (r.totalIonisedRatio !== null) o.appendChild(el('p', { text: `Total/ionized Ca ratio: ${r.totalIonisedRatio}` }));
      for (const b of r.banners) o.appendChild(el('p', { class: 'clinical-notice', text: b }));
    });
    ['cr-w', 'cr-r', 'cr-uf', 'cr-sca', 'cr-pca', 'cr-tca'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    ['cr-mod', 'cr-w-unit', 'cr-sca-unit', 'cr-pca-unit', 'cr-tca-unit'].forEach((id) => document.getElementById(id).addEventListener('change', run));
  },

  // spec-v29 sec 4.18.1 wave 29-3c: ECMO sweep / flow titration.
  'ecmo-titration'(root) {
    root.appendChild(selectField('Modality', 'ec-mod', [
      { value: 'VV', text: 'VV (respiratory)' },
      { value: 'VA', text: 'VA (cardiopulmonary)' },
    ]));
    root.appendChild(unitField('Patient weight', 'ec-w', WEIGHT_UNITS));
    root.appendChild(field('Current sweep (L/min)', 'ec-sw'));
    root.appendChild(field('Current pump flow (L/min)', 'ec-fl'));
    root.appendChild(field('Current PaCO2 (mmHg)', 'ec-pco'));
    root.appendChild(field('Target PaCO2 (mmHg; default 40)', 'ec-tgt'));
    root.appendChild(field('Hemoglobin (g/dL)', 'ec-hb'));
    root.appendChild(field('SaO2 or post-oxygenator SatO2 (% or fraction)', 'ec-sat'));
    root.appendChild(selectField('Age group (sets the ELSO oxygen delivery figure)', 'ec-age', [{ value: '', text: '— choose —' }, ...ECMO_AGE_GROUPS]));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1153: the library rejects a sweep below 0 and a flow at or below 0,
      // so a blank FLOW was refused and a blank SWEEP passed as 0 -- and the
      // headline read "Sweep 0 L/min", which is not a setting on a running
      // circuit, it is no gas at all. A sweep of 0 is a real state during a trial
      // off, so a typed 0 still answers; a blank is a gap.
      const currentSweepLpm = nvOrNull('ec-sw');
      if (needValues(o, [['the current sweep (L/min)', currentSweepLpm]])) return;
      const r = ecmoTitration({
        modality:        document.getElementById('ec-mod').value,
        weightKg:        unitNum('ec-w'),
        currentSweepLpm,
        currentFlowLpm:  nv('ec-fl'),
        currentPaCO2:    nvOrNull('ec-pco'),
        targetPaCO2:     nvOrNull('ec-tgt'),
        hb:              nvOrNull('ec-hb'),
        sao2:            nvOrNull('ec-sat'),
        ageGroup:        document.getElementById('ec-age').value,
      });
      o.appendChild(el('h2', { text: r.sweepTitrated || r.flowTitrated
        ? `Sweep ${r.suggestedSweepLpm} L/min / Flow ${r.suggestedFlowLpm} L/min`
        : `Sweep ${r.suggestedSweepLpm} L/min / Flow ${r.suggestedFlowLpm} L/min (unchanged: nothing to titrate against yet)` }));
      if (r.do2iMlPerKgPerMin !== null) o.appendChild(el('p', { text: `DO2i ${r.do2iMlPerKgPerMin} mL/kg/min${r.elsoDo2Target ? ` (ELSO figure for this age group: ${r.elsoDo2Target} mL/kg/min)` : ''}` }));
      for (const b of r.banners) o.appendChild(el('p', { class: 'clinical-notice', text: b }));
    });
    ['ec-w', 'ec-sw', 'ec-fl', 'ec-pco', 'ec-tgt', 'ec-hb', 'ec-sat'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    ['ec-mod', 'ec-w-unit', 'ec-age'].forEach((id) => document.getElementById(id).addEventListener('change', run));
  },

  // spec-v31 §2.1: Beers Criteria (AGS 2023) deprescribing checker.
  'beers-check'(root) {
    root.appendChild(field('Patient age (years)', 'bc-age', { placeholder: '75' }));
    root.appendChild(el('p', { class: 'muted', text: 'Select all medication categories the patient is currently taking:' }));
    const medList = el('div', { id: 'bc-med-list' });
    for (const [key, def] of Object.entries(BEERS_PIM)) {
      const wrap = el('p');
      const cb = el('input', { id: `bc-m-${key}`, type: 'checkbox', 'data-bc-med': key });
      wrap.appendChild(cb);
      wrap.appendChild(document.createTextNode(' '));
      wrap.appendChild(el('label', { for: `bc-m-${key}`, text: def.label }));
      medList.appendChild(wrap);
    }
    root.appendChild(medList);
    root.appendChild(el('p', { class: 'muted', text: 'Select all relevant comorbidities (Beers Table 3 drug-disease list):' }));
    const cmbList = el('div', { id: 'bc-cmb-list' });
    for (const [key, label] of Object.entries(BEERS_DISEASE)) {
      const wrap = el('p');
      const cb = el('input', { id: `bc-c-${key}`, type: 'checkbox', 'data-bc-cmb': key });
      wrap.appendChild(cb);
      wrap.appendChild(document.createTextNode(' '));
      wrap.appendChild(el('label', { for: `bc-c-${key}`, text: label }));
      cmbList.appendChild(wrap);
    }
    root.appendChild(cmbList);
    const o = out(); root.appendChild(o);
    const collect = (attr) =>
      Array.from(document.querySelectorAll(`[${attr}]`))
        .filter((n) => n.checked)
        .map((n) => n.getAttribute(attr));
    const run = () => safe(o, () => {
      const r = beersCheck({
        ageYears: nv('bc-age'),
        medications: collect('data-bc-med'),
        comorbidities: collect('data-bc-cmb'),
      });
      o.appendChild(el('h2', { text: r.summary }));
      for (const b of r.banners) o.appendChild(el('p', { class: 'muted', text: b }));
      if (r.pimFlags.length) {
        o.appendChild(el('h3', { text: 'PIM flags (AGS 2023 Table 2)' }));
        for (const f of r.pimFlags) {
          o.appendChild(el('p', {}, [
            el('strong', { text: `${f.label}. ` }),
            document.createTextNode(`${f.rationale} ${f.recommendation}`),
          ]));
        }
      }
      if (r.diseaseFlags.length) {
        o.appendChild(el('h3', { text: 'Drug-disease interactions (AGS 2023 Table 3)' }));
        for (const f of r.diseaseFlags) o.appendChild(el('p', { text: f.text }));
      }
      if (r.drugDrugFlags.length) {
        o.appendChild(el('h3', { text: 'Drug-drug interactions (AGS 2023 Table 6)' }));
        for (const f of r.drugDrugFlags) o.appendChild(el('p', { class: 'clinical-notice', text: f.text }));
      }
      o.appendChild(el('p', { class: 'muted', text: 'Source: AGS 2023 Beers Criteria, J Am Geriatr Soc. 2023;71(7):2052-2081.' }));
    });
    document.getElementById('bc-age').addEventListener('input', run);
    for (const n of document.querySelectorAll('[data-bc-med], [data-bc-cmb]')) {
      n.addEventListener('change', run);
    }
    run();
  },
};
