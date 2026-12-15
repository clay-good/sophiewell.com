// Group I: Field Medicine (64-81). This file ships the first batch
// (64, 65, 66, 67, 68, 69). The remaining utilities (70-81) follow in
// later spec-v3 steps and slot into the same renderers map.

import { el, clear } from '../lib/dom.js';
import { unitField, unitNum, TEMP_UNITS } from '../lib/field-units.js';
import { loadFile } from '../lib/data.js';
import { pedsDose, cincinnatiStroke, fast, fieldTriage, startTriage, jumpStartTriage, ruleOfNines, lundBrowder, burnFluid, pediatricEtt, naloxoneDose, selectEmsChecklist, nexusCspine, RULE_OF_NINES_ADULT, PEDS_DOSE_RECIPES } from '../lib/field.js';
import { fetchJson } from '../lib/data.js';
import { hypothermiaRewarm, heatstrokeDecision } from '../lib/scoring-v4.js';
import { naloxoneInfusion } from '../lib/naloxone-infusion-v1636.js';
import { cyanideAntidoteDose, WHO as CN_WHO } from '../lib/cyanide-antidote-dose-v1636.js';
import { resultRow } from '../lib/result-copy.js';
import { META } from '../lib/meta.js';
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
function checkbox(label, id) {
  const wrap = el('p');
  const cb = el('input', { id, type: 'checkbox' });
  wrap.appendChild(cb);
  wrap.appendChild(document.createTextNode(' '));
  wrap.appendChild(el('label', { for: id, text: label }));
  return wrap;
}
function out() { return el('div', { id: 'q-results', 'aria-live': 'polite' }); }
function nv(id) { return Number(document.getElementById(id).value); }
// spec-v1014: a blank age is not an age of zero. Read as 0, the pediatric airway
// formulas answered "Tube size: 4 mm internal diameter / Depth of insertion: 12
// cm at the lip" -- equipment sizing for a child nobody had described.
function nvOrNull(id) {
  const n = document.getElementById(id);
  if (!n || String(n.value).trim() === '') return null;
  return Number(n.value);
}
function checked(id) { return document.getElementById(id).checked; }
// spec-v1071: as group-e -- a throw is a refusal, and the working must go with
// it. burn-fluid printed "weight kg must be between 0.1 and 400" above a panel
// still reading "Parkland = 4 mL x 70 kg x 20% = 5600 mL/24h".
function safe(o, fn, deriv) {
  clear(o);
  try { fn(); } catch (err) {
    o.appendChild(el('p', { class: 'muted', text: err.message }));
    if (deriv) clearDerivationSteps(deriv);
  }
}

const FIELD_NOTICE = 'This is a math aid for verification. Local protocols, medical direction, and clinician judgment govern any clinical decision.';

function noticeBlock(root) {
  root.appendChild(el('p', { class: 'clinical-notice', role: 'note', text: FIELD_NOTICE }));
}

export const renderers = {
  // ---- Utility 64: Pediatric weight-to-dose ----------------------------
  'peds-weight-dose'(root) {
    noticeBlock(root);
    root.appendChild(field('Patient weight (kg)', 'pwd-w', { placeholder: '10' }));
    const opts = Object.entries(PEDS_DOSE_RECIPES).map(([k, v]) => ({ value: k, text: v.label }));
    root.appendChild(selectField('Medication', 'pwd-r', opts));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = pedsDose({ weightKg: nv('pwd-w'), recipe: document.getElementById('pwd-r').value });
      o.appendChild(el('p', { text: `Dose: ${r.dose} ${r.units}` }));
      if (r.capped) o.appendChild(el('p', { class: 'notice', text: 'Calculated dose exceeds the per-dose cap; cap value reported.' }));
    });
    ['pwd-w', 'pwd-r'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    document.getElementById('pwd-r').addEventListener('change', run);
  },

  // ---- Utility 65: Adult cardiac arrest reference ----------------------
  // adult-arrest-ref / peds-arrest-ref / defib removed in spec-v29
  // wave 29-2 (Group I): pure AHA ECC numeric reference cards.

  // ---- Utility 69: FAST / BE-FAST --------------------------------------
  fast(root) {
    noticeBlock(root);
    root.appendChild(checkbox('Balance loss (BE-FAST)', 'fast-balance'));
    root.appendChild(checkbox('Eyes: vision change (BE-FAST)', 'fast-eyes'));
    root.appendChild(checkbox('Face droop',           'fast-face'));
    root.appendChild(checkbox('Arm weakness',         'fast-arms'));
    root.appendChild(checkbox('Speech change',        'fast-speech'));
    root.appendChild(field('Time of last known well (text or HH:MM)', 'fast-time', { type: 'text', placeholder: '09:30' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const beFast = checked('fast-balance') || checked('fast-eyes');
      const r = fast({
        balance: checked('fast-balance'),
        eyes:    checked('fast-eyes'),
        face:    checked('fast-face'),
        arms:    checked('fast-arms'),
        speech:  checked('fast-speech'),
      }, { extended: true });
      o.appendChild(el('p', { text: `${beFast ? 'BE-FAST' : 'FAST'}: ${r.positive ? 'POSITIVE' : 'negative'}` }));
      const t = document.getElementById('fast-time').value.trim();
      if (t) o.appendChild(el('p', { text: `Time of last known well: ${t}` }));
    });
    ['fast-balance', 'fast-eyes', 'fast-face', 'fast-arms', 'fast-speech'].forEach((id) => document.getElementById(id).addEventListener('change', run));
    document.getElementById('fast-time').addEventListener('input', run);
    run();
  },

  // ---- Utility 70: Trauma Triage Decision Tool -------------------------
  'field-triage'(root) {
    noticeBlock(root);
    const o = out(); root.appendChild(o);
    loadFile('field-triage', 'guidelines.json').then((data) => {
      if (!root.isConnected) return; // view torn down before fetch resolved
      o.appendChild(el('p', { class: 'muted', text: data.edition }));
      const ids = [];
      for (const step of data.steps) {
        const sec = el('section');
        sec.appendChild(el('h2', { text: `Step ${step.step}: ${step.name}` }));
        for (const c of step.criteria) {
          const cb = checkbox(c.label, `ft-${c.id}`);
          sec.appendChild(cb);
          ids.push(c.id);
        }
        sec.appendChild(el('p', { class: 'muted', text: step.action }));
        o.appendChild(sec);
      }
      const summary = el('p', { id: 'ft-result', class: 'notice' });
      o.appendChild(summary);
      const run = () => {
        const answers = {};
        for (const id of ids) answers[id] = document.getElementById(`ft-${id}`).checked;
        const r = fieldTriage(answers);
        summary.textContent = `Recommendation: ${r.destination} (${r.reason})`;
      };
      ids.forEach((id) => document.getElementById(`ft-${id}`).addEventListener('change', run));
      run();
    });
  },

  // ---- Utility 71: START adult triage ----------------------------------
  'start-triage'(root) {
    noticeBlock(root);
    root.appendChild(checkbox('Patient can walk', 'st-walk'));
    root.appendChild(checkbox('Patient is breathing (before any maneuver)', 'st-breath'));
    root.appendChild(selectField('Breaths return after airway repositioning?', 'st-reposition', [
      { value: 'na',   text: 'Not applicable (was breathing)' },
      { value: 'yes',  text: 'Yes (breathing returned)' },
      { value: 'no',   text: 'No (apnea persists)' },
    ]));
    root.appendChild(field('Respiratory rate (breaths/min)', 'st-rr', { min: 0, placeholder: '24' }));
    root.appendChild(checkbox('Radial pulse present and capillary refill < 2s', 'st-perf'));
    root.appendChild(checkbox('Patient follows simple commands', 'st-cmd'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const repo = document.getElementById('st-reposition').value;
      const r = startTriage({
        canWalk: checked('st-walk'),
        isBreathing: checked('st-breath'),
        breathsAfterReposition: repo === 'yes' ? true : repo === 'no' ? false : undefined,
        respiratoryRate: nvOrNull('st-rr'),
        hasRadialPulseAndCapRefillUnder2s: checked('st-perf'),
        followsCommands: checked('st-cmd'),
      });
      o.appendChild(el('p', { class: 'notice', text: `Triage: ${r.category}. ${r.reason}` }));
      o.appendChild(el('p', { class: 'muted', text: 'START algorithm. Originally Newport Beach Fire Department / Hoag Hospital. Public-domain MCI triage tool.' }));
    });
    ['st-walk', 'st-breath', 'st-reposition', 'st-rr', 'st-perf', 'st-cmd'].forEach((id) => {
      document.getElementById(id).addEventListener('input', run);
      document.getElementById(id).addEventListener('change', run);
    });
  },

  // ---- Utility 72: JumpSTART pediatric triage --------------------------
  'jumpstart-triage'(root) {
    noticeBlock(root);
    root.appendChild(checkbox('Child can walk', 'js-walk'));
    root.appendChild(checkbox('Child is breathing (before any maneuver)', 'js-breath'));
    root.appendChild(selectField('If not breathing: breathing after airway positioning (or 5 rescue breaths, if a pulse is felt)?', 'js-rescue', [
      { value: 'na',   text: 'Not applicable (was breathing)' },
      { value: 'yes',  text: 'Yes (breathing returned)' },
      { value: 'no',   text: 'No (apnea persists)' },
    ]));
    root.appendChild(field('Respiratory rate (breaths/min)', 'js-rr', { min: 0, placeholder: '30' }));
    root.appendChild(checkbox('Palpable peripheral pulse', 'js-pulse'));
    root.appendChild(checkbox('AVPU appropriate (A, V, or appropriate P)', 'js-avpu'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const re = document.getElementById('js-rescue').value;
      const r = jumpStartTriage({
        canWalk: checked('js-walk'),
        isBreathing: checked('js-breath'),
        breathsAfterRescue: re === 'yes' ? true : re === 'no' ? false : undefined,
        respiratoryRate: nvOrNull('js-rr'),
        palpablePulse: checked('js-pulse'),
        avpuAppropriate: checked('js-avpu'),
      });
      o.appendChild(el('p', { class: 'notice', text: `Triage: ${r.category}. ${r.reason}` }));
      o.appendChild(el('p', { class: 'muted', text: 'JumpSTART pediatric MCI triage. Originally CHOC Children\'s Hospital. Public-domain.' }));
    });
    ['js-walk', 'js-breath', 'js-rescue', 'js-rr', 'js-pulse', 'js-avpu'].forEach((id) => {
      document.getElementById(id).addEventListener('input', run);
      document.getElementById(id).addEventListener('change', run);
    });
  },

  // ---- Utility 74: Burn fluid resuscitation ----------------------------
  'burn-fluid'(root) {
    noticeBlock(root);
    root.appendChild(field('Patient weight (kg)', 'bf-w', { placeholder: '70' }));
    root.appendChild(field('Burn surface area (% TBSA)', 'bf-bsa', { min: 0, max: 100, placeholder: '20' }));
    root.appendChild(field('Hours since injury (optional, 0-8)', 'bf-h', { placeholder: '0' }));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META['burn-fluid']);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      // spec-v1146: `burnFluid` guards the weight at a minimum of 0.1 and the
      // TBSA at 0, so a blank weight was refused and a blank BURN was resuscitated
      // -- "Parkland total 24h: 0 mL", a fluid order for a burn nobody had sized.
      const tbsaPercent = nvOrNull('bf-bsa');
      const weightKg = nvOrNull('bf-w');
      if (weightKg === null || tbsaPercent === null) {
        // spec-v1071: a refusal must take its working with it. `safe()` clears
        // the panel only on a THROW, and this guard returns.
        if (deriv) clearDerivationSteps(deriv);
        o.appendChild(el('p', { class: 'muted', text: 'Enter the patient weight and the burn surface area (% TBSA) to calculate. A blank burn area is not a burn of 0%.' }));
        return;
      }
      const inputs = {
        weightKg, tbsaPercent,
        hoursSinceInjury: document.getElementById('bf-h').value === '' ? undefined : nv('bf-h'),
      };
      const r = burnFluid(inputs);
      resultRow(o, [
        { text: 'Parkland (4 mL/kg/% TBSA over 24h)' },
        { label: 'Total 24h', value: r.parkland.total24h, units: 'mL' },
        { label: 'First 8h', value: r.parkland.first8h, units: 'mL' },
        { label: 'Subsequent 16h', value: r.parkland.remaining16h, units: 'mL' },
        r.parkland.remainingInFirst8h != null ? { label: 'Remaining for first 8h window', value: `${r.parkland.remainingInFirst8h} mL (${r.parkland.ratePerHourRemainingFirst8h} mL/hr)` } : null,
        { text: 'Modified Brooke (2 mL/kg/% TBSA over 24h)' },
        { label: 'Total 24h', value: r.brooke.total24h, units: 'mL' },
        { label: 'First 8h', value: r.brooke.first8h, units: 'mL' },
        { label: 'Subsequent 16h', value: r.brooke.remaining16h, units: 'mL' },
        r.brooke.remainingInFirst8h != null ? { label: 'Remaining for first 8h window', value: `${r.brooke.remainingInFirst8h} mL (${r.brooke.ratePerHourRemainingFirst8h} mL/hr)` } : null,
      ], { stats: true });
      if (deriv) updateDerivationSteps(deriv, META['burn-fluid'], inputs);
    }, deriv);
    ['bf-w', 'bf-bsa', 'bf-h'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // hypothermia / heat-illness removed in spec-v29 wave 29-2 (Group I).

  // ---- Utility 77: Pediatric ETT size ----------------------------------
  'peds-ett'(root) {
    noticeBlock(root);
    root.appendChild(field('Patient age (years)', 'pet-age', { placeholder: '4' }));
    root.appendChild(selectField('Tube type', 'pet-cuffed', [
      { value: 'uncuffed', text: 'Uncuffed (age/4 + 4 from age 2)' },
      { value: 'cuffed',   text: 'Cuffed (age/4 + 3.5 from age 2)' },
    ]));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const ageYears = nvOrNull('pet-age');
      if (ageYears == null) {
        o.appendChild(el('p', { class: 'muted', text: 'Enter the patient age in years to size the tube.' }));
        return;
      }
      const r = pediatricEtt({ ageYears, cuffed: document.getElementById('pet-cuffed').value === 'cuffed' });
      resultRow(o, [
        { label: 'Tube size', value: `${r.sizeMm} mm internal diameter (${r.cuffed ? 'cuffed' : 'uncuffed'})` },
        { label: 'Depth of insertion', value: `${r.depthCm} cm at the lip` },
      ]);
      o.appendChild(el('p', { class: 'muted', text: ageYears < 2
        ? 'Under 2 years the size is the AHA PALS fixed size, not the age formula. Have tubes 0.5 mm smaller and larger ready; verify against bedside assessment.'
        : 'Standard pediatric airway formulas; verify against bedside assessment.' }));
    });
    ['pet-age', 'pet-cuffed'].forEach((id) => {
      document.getElementById(id).addEventListener('input', run);
      document.getElementById(id).addEventListener('change', run);
    });
  },

  // ---- Utility 80: Naloxone dosing -------------------------------------
  naloxone(root) {
    noticeBlock(root);
    root.appendChild(selectField('Population', 'nx-pop', [
      { value: 'adult',     text: 'Adult' },
      { value: 'pediatric', text: 'Pediatric' },
    ]));
    root.appendChild(selectField('Route', 'nx-route', [
      { value: 'iv', text: 'IV' },
      { value: 'im', text: 'IM' },
      { value: 'in', text: 'Intranasal' },
      { value: 'sc', text: 'Subcutaneous (less reliable)' },
    ]));
    root.appendChild(field('Pediatric weight (kg)', 'nx-w', { placeholder: '20' }));
    // spec-v1636 backfill 4: an infusion rate, shown only when the reversing bolus is entered.
    root.appendChild(field('Bolus that produced reversal, in mg (optional, for an infusion rate)', 'nx-bolus', { min: 0.02, max: 20 }));
    root.appendChild(field('Infusion bag concentration, in mg/mL (optional)', 'nx-conc', { min: 0.001, max: 1 }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const pop = document.getElementById('nx-pop').value;
      const r = naloxoneDose({ population: pop, route: document.getElementById('nx-route').value, weightKg: pop === 'pediatric' ? nv('nx-w') : (nvOrNull('nx-w') ?? undefined) }); // spec-v1758: an entered weight is checked for an adult too, as agents' is
      resultRow(o, [
        { label: 'Initial', value: r.dose },
        { label: 'Re-dose', value: r.redose },
        { label: 'Max / escalation', value: r.max },
      ]);
      if (document.getElementById('nx-bolus').value.trim() !== '') {
        const inf = naloxoneInfusion({ bolusMg: document.getElementById('nx-bolus').value, concentration: document.getElementById('nx-conc').value }, new Date());
        o.appendChild(el('p', { text: inf.valid ? `${inf.band} ${inf.note}` : inf.message }));
      }
      o.appendChild(el('p', { class: 'muted', text: 'Sources: FDA labeling and CDC opioid overdose guidance. Reference only.' }));
    });
    ['nx-pop', 'nx-route', 'nx-w', 'nx-bolus', 'nx-conc'].forEach((id) => {
      document.getElementById(id).addEventListener('input', run);
      document.getElementById(id).addEventListener('change', run);
    });
  },

  // ---- Utility 81: EMS Documentation Helper ----------------------------
  'ems-doc'(root) {
    const o = out();
    fetchJson('data/workflow/ems-runtypes.json').then((bank) => {
      const wrap = el('p');
      wrap.appendChild(el('label', { for: 'ed-rt', text: 'Run type' }));
      wrap.appendChild(el('br'));
      const sel = el('select', { id: 'ed-rt' });
      sel.appendChild(el('option', { value: '', text: '(select)' }));
      for (const r of bank.runTypes) sel.appendChild(el('option', { value: r.id, text: r.name }));
      wrap.appendChild(sel);
      root.appendChild(wrap);
      root.appendChild(el('p', {}, [
        el('button', { id: 'ed-go', type: 'button', text: 'Generate checklist' }),
        document.createTextNode(' '),
        el('button', { id: 'ed-print', type: 'button', text: 'Print checklist' }),
      ]));
      root.appendChild(o);
      const run = () => {
        clear(o);
        const c = selectEmsChecklist(bank, sel.value);
        if (!c) { o.appendChild(el('p', { text: 'Select a run type.' })); return; }
        o.appendChild(el('h2', { text: c.name }));
        const ul = el('ul');
        for (const item of c.items) ul.appendChild(el('li', { text: item }));
        o.appendChild(ul);
        o.appendChild(el('p', { class: 'notice', text: bank.notes }));
      };
      document.getElementById('ed-go').addEventListener('click', run);
      document.getElementById('ed-print').addEventListener('click', () => window.print());
    }).catch((err) => {
      o.appendChild(el('p', { class: 'muted', text: `Failed to load run-type bank: ${err.message}` }));
      root.appendChild(o);
    });
  },

  // toxidromes removed in spec-v29 wave 29-2 (Group I).

  // --- spec-v4 §5: Group I extensions (utilities 166-171) -------------

  'nexus-cspine'(root) {
    root.appendChild(el('p', { class: 'notice', text:
      'NEXUS: cervical spine imaging is NOT required if ALL five low-risk criteria are met.' }));
    const items = [
      ['No posterior midline cervical-spine tenderness', 'nx-tender'],
      ['No evidence of intoxication', 'nx-intox'],
      ['Normal level of alertness', 'nx-alert'],
      ['No focal neurologic deficit', 'nx-focal'],
      ['No painful distracting injury', 'nx-distract'],
    ];
    for (const [l, id] of items) {
      const wrap = el('p');
      const cb = el('input', { id, type: 'checkbox' });
      wrap.appendChild(cb);
      wrap.appendChild(document.createTextNode(' '));
      wrap.appendChild(el('label', { for: id, text: l }));
      root.appendChild(wrap);
    }
    const o = el('div', { id: 'q-results', 'aria-live': 'polite' });
    root.appendChild(o);
    // spec-v2009: a static explanation, so it sits outside the live region rather
    // than being re-announced with every checkbox.
    root.appendChild(el('p', { class: 'muted', text:
      'Canadian C-Spine Rule: if any high-risk factor (age >=65, dangerous mechanism, paresthesias in extremities) -> imaging. ' +
      'Otherwise check low-risk factors that allow safe range-of-motion testing (simple rear-end MVC, sitting in ED, ambulatory at any time, delayed onset of neck pain, absence of midline tenderness). ' +
      'If a low-risk factor is present and the patient can actively rotate the neck 45 degrees left and right, imaging is not needed.' }));
    const run = () => {
      clear(o);
      const r = nexusCspine({
        noTenderness: document.getElementById('nx-tender').checked,
        noIntoxication: document.getElementById('nx-intox').checked,
        normalAlertness: document.getElementById('nx-alert').checked,
        noFocalDeficit: document.getElementById('nx-focal').checked,
        noDistractingInjury: document.getElementById('nx-distract').checked,
      });
      o.appendChild(el('h2', { text: r.band }));
    };
    items.forEach(([, id]) => document.getElementById(id).addEventListener('change', run));
    run();
  },

  // dot-erg / niosh-pg / cpr-numeric / tccc removed in spec-v29 wave
  // 29-2 (Group I): pure hazmat / chemical-hazard / numeric-wallet
  // reference cards.

  'co-cn-antidote'(root) {
    // spec-v1636 backfill 2: the cyanide antidote doses by weight, above the reference card.
    root.appendChild(el('h2', { text: 'Cyanide antidote doses from the labels' }));
    root.appendChild(selectField('Adult or child', 'cn-who', CN_WHO));
    root.appendChild(field('Weight in kg (child)', 'cn-weight', { min: 0.5, max: 150 }));
    const live = el('div', { id: 'q-results', 'aria-live': 'polite' });
    const dose = el('p', { id: 'cn-dose' });
    live.appendChild(dose);
    root.appendChild(live);
    const showDose = () => {
      const r = cyanideAntidoteDose({ who: document.getElementById('cn-who').value, weight: document.getElementById('cn-weight').value }, new Date());
      dose.textContent = r.valid ? `${r.band} ${r.note}` : r.message;
    };
    ['cn-who', 'cn-weight'].forEach((id) => {
      document.getElementById(id).addEventListener('input', showDose);
      document.getElementById(id).addEventListener('change', showDose);
    });
    showDose();
    // The reference card below is static text, so it sits outside the live result region.
    const o = el('div', { role: 'region', 'aria-label': 'Antidote reference card' });
    root.appendChild(o);
    o.appendChild(el('h2', { text: 'CO / Cyanide / Smoke-Inhalation Antidote Reference' }));
    o.appendChild(el('h3', { text: 'Cyanide - hydroxocobalamin' }));
    // spec-v1641 row 1 / spec-v1636 backfill 2, corrected October 10, 2026 on re-reading both labels: pediatric
    // thiosulfate read "400 mg/kg" (the label is 250 mg/kg), pediatric hydroxocobalamin read "70 mg/kg (max 5 g)" as
    // if labeled (the label says pediatric safety and effectiveness are not established and states no maximum), and
    // sodium nitrite had no dose at all.
    o.appendChild(el('p', { text: 'Adult: 5 g IV over 15 min; a second 5 g may be given over 15 min to 2 hours, 10 g in all (FDA label, Cyanokit).' }));
    o.appendChild(el('p', { text: 'Pediatric: the label says safety and effectiveness have not been established in children; it notes that 70 mg/kg has been used outside the U.S. and states no maximum.' }));
    o.appendChild(el('h3', { text: 'Cyanide - sodium nitrite, then sodium thiosulfate (Nithiodote)' }));
    o.appendChild(el('p', { text: 'Adult: sodium nitrite 10 mL (300 mg) IV at 2.5 to 5 mL/min, then immediately sodium thiosulfate 50 mL (12.5 g) IV.' }));
    o.appendChild(el('p', { text: 'Pediatric: sodium nitrite 0.2 mL/kg (6 mg/kg) at 2.5 to 5 mL/min, not over 10 mL, then immediately sodium thiosulfate 1 mL/kg (250 mg/kg), not over 50 mL.' }));
    o.appendChild(el('p', { text: 'If signs of poisoning reappear, repeat both at one-half the original dose. Use sodium nitrite with caution under 6 months of age (higher risk of severe methemoglobinemia). Monitor blood pressure. Do not give in the same IV line as hydroxocobalamin.' }));
    o.appendChild(el('h3', { text: 'Carbon monoxide - hyperbaric oxygen indication' }));
    o.appendChild(el('p', { text: 'Consider HBO if COHb >25% (>15% in pregnancy), syncope or LOC at any point, neurologic deficit, or persistent symptoms after normobaric O2.' }));
    o.appendChild(el('p', { class: 'muted', text: 'Sources: FDA labeling for Cyanokit (hydroxocobalamin) and Nithiodote (sodium nitrite + sodium thiosulfate), read October 10, 2026. UHMS guidance for HBO indications.' }));
  },

  // spec-v30 §2.1: Swiss hypothermia staging -> rewarming algorithm.
  'hypothermia-rewarm'(root) {
    noticeBlock(root);
    root.appendChild(unitField('Core (rectal / esophageal) temperature', 'hyp-t', TEMP_UNITS, { placeholder: '30' }));
    root.appendChild(selectField('Patient state', 'hyp-s', [
      { value: 'alert-shivering', text: 'Alert and shivering (HT I)' },
      { value: 'impaired',        text: 'Impaired consciousness, breathing (HT II)' },
      { value: 'unconscious',     text: 'Unconscious, vital signs present (HT III)' },
      { value: 'arrest',          text: 'Cardiac arrest / apparent death (HT IV)' },
    ]));
    root.appendChild(checkbox('Lethal injury / chest non-compressible / known asystole before cooling (ECPR exclusion)', 'hyp-excl'));
    root.appendChild(field('Serum potassium (mmol/L, optional)', 'hyp-k', { placeholder: '4.0' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const kRaw = document.getElementById('hyp-k').value;
      const r = hypothermiaRewarm({
        coreTempC: unitNum('hyp-t'),
        state: document.getElementById('hyp-s').value,
        ecprExclusion: checked('hyp-excl'),
        potassium: kRaw === '' ? undefined : Number(kRaw),
      });
      o.appendChild(el('h2', { text: `${r.stage} at ${r.coreTempC} C` }));
      o.appendChild(el('p', { text: r.pathway }));
      for (const b of r.banners) o.appendChild(el('p', { class: 'muted', text: b }));
      o.appendChild(el('p', { class: 'muted', text: 'Source: Durrer 2003 (ICAR-MEDCOM); ERC 2021 (Lott) §4; Brown NEJM 2012.' }));
    });
    ['hyp-t', 'hyp-t-unit', 'hyp-s', 'hyp-excl', 'hyp-k'].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener('input', run);
      node.addEventListener('change', run);
    });
    run();
  },

  // spec-v30 §2.2: heat-illness -> cooling algorithm.
  'heatstroke-decision'(root) {
    noticeBlock(root);
    root.appendChild(unitField('Core (rectal) temperature', 'hs-t', TEMP_UNITS, { placeholder: '40' }));
    root.appendChild(selectField('CNS status', 'hs-cns', [
      { value: 'none',            text: 'No CNS dysfunction' },
      { value: 'mild-confusion',  text: 'Mild confusion' },
      { value: 'altered',         text: 'Altered LOC / seizure / coma' },
    ]));
    root.appendChild(checkbox('Sweating present (clears for exertional; unchecked = anhidrotic / classic)', 'hs-sw'));
    root.appendChild(selectField('Setting', 'hs-set', [
      { value: 'field',     text: 'Field / pre-hospital' },
      { value: 'hospital',  text: 'In-hospital' },
    ]));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = heatstrokeDecision({
        coreTempC: unitNum('hs-t'),
        cns: document.getElementById('hs-cns').value,
        sweating: checked('hs-sw'),
        setting: document.getElementById('hs-set').value,
      });
      o.appendChild(el('h2', { text: `${r.stage}${r.subtype ? ' (' + r.subtype + ')' : ''} at ${r.coreTempC} C` }));
      o.appendChild(el('p', { text: r.action }));
      for (const b of r.banners) o.appendChild(el('p', { class: 'muted', text: b }));
      o.appendChild(el('p', { class: 'muted', text: 'Source: Bouchama 2002 NEJM; WMS 2019 (Lipman) heat-illness practice guideline; Casa 2007.' }));
    });
    ['hs-t', 'hs-t-unit', 'hs-cns', 'hs-sw', 'hs-set'].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener('input', run);
      node.addEventListener('change', run);
    });
    run();
  },
};
