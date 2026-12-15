// spec-v5 §4: renderers for the seventeen new tools.
// One file by design — these tools span existing topical groups but
// share the same input/render pattern, and a single module keeps the
// v5 surface easy to audit.

import { el, clear } from '../lib/dom.js';
import { segmentedFromSelect } from '../lib/components.js';
import { fmt } from '../lib/num.js';
import * as V5 from '../lib/clinical-v5.js';
import * as Code from '../lib/coding-v5.js';
import { breachNotificationDeadlines, lintGenerator } from '../lib/regulatory.js';
import { META } from '../lib/meta.js';
import { renderDerivation, updateDerivationSteps, clearDerivationSteps } from '../lib/derivation.js';
import { renderPrintable, renderCompleteness } from '../lib/print.js';
import { resultRow } from '../lib/result-copy.js';
import { correctionRate, trend } from '../lib/trend.js';
import { unitField, unitNum, unitNumOpt, ALBUMIN_UNITS, HEIGHT_UNITS, WEIGHT_UNITS } from '../lib/field-units.js';

// spec-v1064: the canonical complete-the-fields reader (one body across every
// module -- scripts/check-helper-drift.mjs enforces it).
function needValues(o, pairs) {
  const missing = pairs.filter(([, v]) => v == null || Number.isNaN(v)).map(([label]) => label);
  if (!missing.length) return false;
  const phrase = missing.length === 1 ? missing[0]
    : `${missing.slice(0, -1).join(', ')} and ${missing[missing.length - 1]}`;
  o.appendChild(el('p', { class: 'muted', text: `Enter ${phrase} to calculate.` }));
  return true;
}

function field(label, id, opts = {}) {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  const inp = el('input', { id, type: opts.type || 'number', autocomplete: 'off' });
  if (inp.type === 'number') inp.setAttribute('step', opts.step || 'any');
  if (opts.placeholder) inp.setAttribute('placeholder', opts.placeholder);
  if (opts.value != null) inp.value = String(opts.value);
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
function checkField(label, id) {
  const wrap = el('p');
  const cb = el('input', { id, type: 'checkbox' });
  wrap.appendChild(cb);
  wrap.appendChild(document.createTextNode(' '));
  wrap.appendChild(el('label', { for: id, text: label }));
  return wrap;
}
function textareaField(label, id, rows = 3, placeholder = '') {
  const wrap = el('p');
  wrap.appendChild(el('label', { for: id, text: label }));
  wrap.appendChild(el('br'));
  const ta = el('textarea', { id, rows: String(rows), autocomplete: 'off' });
  if (placeholder) ta.setAttribute('placeholder', placeholder);
  wrap.appendChild(ta);
  return wrap;
}
function out() { return el('div', { id: 'q-results', 'aria-live': 'polite' }); }
function num(id) { return Number(document.getElementById(id).value); }
// spec-v1150: a blank-aware reader. `num()` is `Number('')` -- 0 -- and every one
// of these three electrolytes is a term of the anion gap, so a blank bicarbonate
// did not soften the reading, it INFLATED it: AG = Na - Cl - HCO3, so reading a
// missing HCO3 as 0 added its whole value to the gap (34 mEq/L where the entered
// value gives 10) and the band went to "Elevated (>12): consider HAGMA workup".
function numOrNull(id) {
  const n = document.getElementById(id);
  if (!n || String(n.value).trim() === '') return null;
  return Number(n.value);
}
function str(id) { return document.getElementById(id).value; }
function bool(id) { return !!document.getElementById(id).checked; }
function safe(o, fn) {
  clear(o);
  try { fn(); } catch (err) { o.appendChild(el('p', { class: 'muted', text: err.message })); }
}

const SEX_OPTS = [{ value: 'M', text: 'Male' }, { value: 'F', text: 'Female' }];

export const renderers = {
  // ----- T1: Sodium correction --------------------------------------------
  'sodium-correction'(root) {
    root.appendChild(unitField('Weight', 'w', WEIGHT_UNITS));
    root.appendChild(selectField('Sex', 'sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#sex'));
    root.appendChild(field('Age (years, optional)', 'age'));
    root.appendChild(field('Current serum Na (mEq/L)', 'na'));
    root.appendChild(selectField('Infusate', 'infusate', [
      { value: '3pct-saline',  text: '3% saline (513 mEq/L)' },
      { value: '0.9-saline',   text: '0.9% NS (154 mEq/L)' },
      { value: '0.45-saline',  text: '0.45% NS (77 mEq/L)' },
      { value: 'lr',           text: 'Lactated Ringer\'s (130 mEq/L)' },
      { value: 'd5w',          text: 'D5W (0 mEq/L)' },
    ]));
    root.appendChild(field('Target change in 24 h (mEq/L)', 'tgt', { value: 8 }));
    root.appendChild(selectField('Acuity', 'acuity', [
      { value: 'chronic', text: 'Chronic / unknown onset (ceiling 8 mEq/L/24h)' },
      { value: 'acute',   text: 'Acute (onset < 48 h documented; ceiling 10 mEq/L/24h)' },
    ]));
    // spec-v62 §2 A1: optional serial-trend mode. If a prior Na and the hours
    // since it are entered, compute the achieved correction rate against the
    // acuity ceiling. Default-empty, so the base result and the documented
    // example are unchanged.
    root.appendChild(el('p', { class: 'muted', text: 'Optional: track the achieved correction rate over time.' }));
    root.appendChild(field('Prior serum Na (mEq/L, optional)', 'na-prior'));
    root.appendChild(field('Hours since prior Na (optional)', 'na-hours'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const ageRaw = str('age');
      const r = V5.sodiumCorrection({
        weightKg: unitNum('w'), sex: str('sex'),
        age: ageRaw === '' ? null : Number(ageRaw),
        currentNa: num('na'), infusate: str('infusate'),
        targetChangePer24h: num('tgt'),
        acuity: str('acuity'),
      });
      const items = [
        { label: 'Total body water', value: r.tbwLiters, units: 'L' },
        { label: 'Direction', value: r.direction },
        r.totalSodiumDeficitMeq != null ? { label: `Total Na ${r.totalSodiumDeficitMeq >= 0 ? 'deficit' : 'excess'} vs 140`, value: Math.abs(r.totalSodiumDeficitMeq), units: 'mEq' } : null,
        { label: 'ΔNa per liter infusate', value: r.changePerLiterInfusate, units: 'mEq/L' },
        r.volumeLiters != null ? { label: 'Volume to reach target', value: `${r.volumeLiters} L over 24 h` } : null,
        r.rateMlPerHour != null ? { label: 'Infusion rate', value: r.rateMlPerHour, units: 'mL/h' } : null,
        r.cappedRateMlPerHour != null ? { label: `Max safe rate (≤ ${r.safetyCap} mEq/L/24h ceiling)`, value: r.cappedRateMlPerHour, units: 'mL/h', cls: 'warn' } : null,
        r.directionNote ? { text: r.directionNote, cls: 'warn' } : null,
        { text: r.safetyNote },
      ];
      const priorRaw = str('na-prior');
      const hoursRaw = str('na-hours');
      if (priorRaw !== '' && hoursRaw !== '' && num('na-hours') > 0) {
        const ceiling = str('acuity') === 'acute' ? 10 : 8;
        const t = correctionRate({ prior: num('na-prior'), current: num('na'), hours: num('na-hours'), ceilingPer24h: ceiling });
        items.push({ label: 'Achieved ΔNa', value: t.delta, units: `mEq/L over ${fmt(num('na-hours'))} h` });
        items.push({ label: 'Achieved rate', value: t.ratePerHour, units: 'mEq/L/h' });
        items.push({ label: 'Projected over 24 h at this rate', value: t.projectedPer24h, units: `mEq/L (ceiling ${ceiling})`, cls: t.exceedsCeiling ? 'warn' : null });
        if (t.exceedsCeiling) items.push({ text: `Over-rapid: the current trend projects to ${fmt(t.projectedPer24h)} mEq/L/24h, beyond the ${ceiling} mEq/L/24h ceiling. Reassess and consider slowing or relowering.`, cls: 'warn' });
      }
      resultRow(o, items);
    });
    ['w', 'w-unit', 'sex', 'age', 'na', 'infusate', 'tgt', 'acuity', 'na-prior', 'na-hours'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // ----- T2: Free water deficit -------------------------------------------
  'free-water-deficit'(root) {
    root.appendChild(unitField('Weight', 'w', WEIGHT_UNITS));
    root.appendChild(selectField('Sex', 'sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#sex'));
    root.appendChild(field('Age (years, optional)', 'age'));
    root.appendChild(field('Current serum Na (mEq/L)', 'na'));
    root.appendChild(field('Target Na (mEq/L)', 'tgt', { value: 145 }));
    root.appendChild(field('Replace over (hours)', 'hrs', { value: 48 }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const ageRaw = str('age');
      const r = V5.freeWaterDeficit({
        weightKg: unitNum('w'), sex: str('sex'),
        age: ageRaw === '' ? null : Number(ageRaw),
        currentNa: num('na'), targetNa: num('tgt'),
        replaceOverHours: num('hrs'),
      });
      resultRow(o, [
        { label: 'TBW', value: r.tbwLiters, units: 'L' },
        { label: 'Free water deficit', value: r.deficitLiters, units: 'L' },
        { label: 'Replacement rate', value: r.replacementRateMlPerHour, units: 'mL/h' },
        r.cappedReplacementRateMlPerHour != null ? { label: 'Max safe rate (≤ 10 mEq/L/24h ceiling)', value: r.cappedReplacementRateMlPerHour, units: 'mL/h', cls: 'warn' } : null,
        { label: 'Implied Na drop', value: r.impliedNaDropPer24h, units: 'mEq/L/24h' },
        { text: r.safetyNote },
      ], { stats: true });
    });
    ['w', 'w-unit', 'sex', 'age', 'na', 'tgt', 'hrs'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // ----- T3: Iron deficit (Ganzoni) ---------------------------------------
  'iron-ganzoni'(root) {
    root.appendChild(unitField('Weight', 'w', WEIGHT_UNITS));
    root.appendChild(field('Current Hb (g/dL)', 'hb'));
    root.appendChild(field('Target Hb (g/dL)', 'tgt', { value: 15 }));
    root.appendChild(field('Iron stores override (mg, optional)', 'stores'));
    root.appendChild(el('p', { class: 'muted', text: 'This is the Ganzoni formula on actual body weight. The INFeD (iron dextran) label uses a different formula, on lean body weight, and each IV iron product has its own labeled course.' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const sRaw = str('stores');
      const r = V5.ironDeficitGanzoni({
        weightKg: unitNum('w'), currentHb: num('hb'), targetHb: num('tgt'),
        ironStoresMg: sRaw === '' ? null : Number(sRaw),
      });
      resultRow(o, [
        { label: 'Iron stores used', value: r.ironStoresMg, units: 'mg' },
        { label: 'Total iron deficit', value: r.totalDeficitMg, units: 'mg' },
      ]);
    });
    ['w', 'w-unit', 'hb', 'tgt', 'stores'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // ----- T4: PBW + ARDSnet Vt --------------------------------------------
  'pbw-ardsnet'(root) {
    root.appendChild(unitField('Height', 'h', HEIGHT_UNITS));
    root.appendChild(selectField('Sex', 'sex', SEX_OPTS));
    segmentedFromSelect(root.querySelector('#sex'));
    root.appendChild(field('Target Vt (mL/kg PBW)', 'mlkg', { value: 6 }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = V5.pbwArdsnet({ heightCm: unitNum('h'), sex: str('sex'), mlPerKg: num('mlkg') });
      const fb = '(height too low for PBW)';
      resultRow(o, [
        { label: 'Predicted body weight', value: fmt(r.pbwKg, { unit: 'kg', fallback: fb }) },
        { label: 'Target Vt', value: fmt(r.vtTargetMl, { unit: 'mL', fallback: fb }) },
        { label: 'ARDSnet range (4-8 mL/kg)', value: r.vtRangeMl.low == null ? fb : `${r.vtRangeMl.low} - ${r.vtRangeMl.high} mL` },
      ]);
      if (r.warning) o.appendChild(el('p', { class: 'warn', text: r.warning }));
    });
    ['h', 'h-unit', 'sex', 'mlkg'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // ----- T5: RSBI ---------------------------------------------------------
  rsbi(root) {
    root.appendChild(field('Respiratory rate (breaths/min)', 'rr'));
    root.appendChild(field('Tidal volume (mL)', 'vt'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = V5.rsbi({ respiratoryRate: num('rr'), tidalVolumeMl: num('vt') });
      o.appendChild(el('ul', {}, [
        el('li', { text: `RSBI: ${r.rsbi}` }),
        el('li', { text: r.interpretation }),
      ]));
    });
    ['rr', 'vt'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // ----- T6: Light's criteria --------------------------------------------
  // ----- T7: Mentzer index -----------------------------------------------
  mentzer(root) {
    root.appendChild(field('MCV (fL)', 'mcv'));
    root.appendChild(field('RBC count (×10^12/L = millions/μL)', 'rbc'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = V5.mentzerIndex({ mcvFl: num('mcv'), rbcMillionsPerUl: num('rbc') });
      o.appendChild(el('ul', {}, [
        el('li', { text: `Mentzer index: ${r.index}` }),
        el('li', { text: r.interpretation }),
      ]));
    });
    ['mcv', 'rbc'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // ----- T8: SAAG --------------------------------------------------------
  saag(root) {
    root.appendChild(unitField('Serum albumin', 'sa', ALBUMIN_UNITS));
    root.appendChild(unitField('Ascites albumin', 'aa', ALBUMIN_UNITS));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1064: the gradient is one albumin minus the other, so a blank ascites
      // albumin made SAAG equal to the serum albumin -- 3.5 g/dL where the pair
      // gave 2 -- and every value above 1.1 reads as portal hypertension, so the
      // classification looked unchanged while the number was wrong.
      const saSerum = unitNumOpt('sa');
      const saAscites = unitNumOpt('aa');
      if (needValues(o, [['a serum albumin', saSerum], ['an ascites albumin', saAscites]])) return;
      const r = V5.saag({ serumAlbumin: saSerum, ascitesAlbumin: saAscites });
      o.appendChild(el('ul', {}, [
        el('li', { text: `SAAG: ${r.saag} g/dL` }),
        el('li', { text: `Classification: ${r.classification}` }),
      ]));
    });
    ['sa', 'sa-unit', 'aa', 'aa-unit'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // ----- T9: R-factor (DILI pattern) -------------------------------------
  'r-factor'(root) {
    root.appendChild(field('ALT (U/L)', 'alt'));
    root.appendChild(field('ALT ULN (U/L)', 'altu', { value: 40 }));
    root.appendChild(field('ALP (U/L)', 'alp'));
    root.appendChild(field('ALP ULN (U/L)', 'alpu', { value: 120 }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1037: a blank ALT read as 0 made R = 0 and the tile named a pattern
      // -- "Pattern: Cholestatic" -- from one of the two enzymes it compares.
      const rf = ['alt', 'altu', 'alp', 'alpu'].map((id) => document.getElementById(id).value.trim());
      if (rf.some((v) => v === '')) {
        o.appendChild(el('p', { class: 'muted', text: 'Enter the ALT and ALP with their upper limits of normal: R is a ratio of the two, so a missing enzyme has no pattern.' }));
        return;
      }
      const r = V5.rFactorLiver({ alt: num('alt'), altUln: num('altu'), alp: num('alp'), alpUln: num('alpu') });
      o.appendChild(el('ul', {}, [
        el('li', { text: `R: ${r.rFactor}` }),
        el('li', { text: `Pattern: ${r.pattern}` }),
      ]));
    });
    ['alt', 'altu', 'alp', 'alpu'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // ----- T10: KDIGO AKI staging ------------------------------------------
  'kdigo-aki'(root) {
    root.appendChild(field('Baseline serum creatinine (mg/dL)', 'base'));
    root.appendChild(field('Current serum creatinine (mg/dL)', 'cur'));
    root.appendChild(field('Rise in last 48 h (mg/dL, optional)', 'rise'));
    root.appendChild(field('Urine output (mL/kg/h, optional)', 'uo'));
    root.appendChild(field('UO duration (hours, optional)', 'uoh'));
    // spec-v1158: this opened pre-filled with `0`, which is a claim that the
    // patient is not anuric -- an observation nobody had made (rule 8). A
    // placeholder asks instead, and a typed 0 is still an answer.
    root.appendChild(field('Anuria duration (hours, optional)', 'anuria', { placeholder: '0' }));
    root.appendChild(checkField('RRT initiated', 'rrt'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const riseRaw = str('rise'); const uoRaw = str('uo'); const uohRaw = str('uoh');
      const r = V5.kdigoAki({
        baselineCr: num('base'), currentCr: num('cur'),
        riseInLast48h: riseRaw === '' ? null : Number(riseRaw),
        uoMlPerKgPerHour: uoRaw === '' ? null : Number(uoRaw),
        uoDurationHours: uohRaw === '' ? null : Number(uohRaw),
        anuriaHours: numOrNull('anuria'),
        rrtInitiated: bool('rrt'),
      });
      o.appendChild(el('ul', {}, [
        el('li', { text: `Creatinine ratio: ${r.creatinineRatio}× baseline` }),
        el('li', { text: `Creatinine sub-stage: ${r.creatinineStage}` }),
        // spec-v1158 / rule 26: the sub-stage is `null` when the urine output was
        // never assessed, and interpolating that put the literal token "null" on
        // screen. A disclosure is OUTPUT, and output built from a value the tile
        // withheld is a leak (spec-v53 output safety).
        el('li', { text: `Urine output sub-stage: ${r.urineOutputAssessed ? r.urineOutputStage : 'not assessed'}` }),
        el('li', { text: r.interpretation }),
      ]));
    });
    ['base', 'cur', 'rise', 'uo', 'uoh', 'anuria', 'rrt'].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener(node.type === 'checkbox' ? 'change' : 'input', run);
    });
  },

  // ----- T11: Modified Sgarbossa -----------------------------------------
  sgarbossa(root) {
    root.appendChild(checkField('Concordant ST elevation ≥ 1 mm in any lead', 'a'));
    root.appendChild(checkField('Concordant ST depression ≥ 1 mm in V1, V2, or V3', 'b'));
    root.appendChild(checkField('ST/S ratio ≤ -0.25 in any lead with discordant ST elevation ≥ 1 mm', 'c'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = V5.modifiedSgarbossa({
        concordantElevation: bool('a'),
        concordantDepressionV1V3: bool('b'),
        stToSRatioBelowMinus025: bool('c'),
      });
      o.appendChild(el('p', { text: `Result: ${r.positive ? 'Positive' : 'Negative'}` }));
      o.appendChild(el('p', { text: r.interpretation }));
    });
    ['a', 'b', 'c'].forEach((id) => document.getElementById(id).addEventListener('change', run));
  },

  // ----- T12: RCRI -------------------------------------------------------
  rcri(root) {
    const factors = [
      ['highRiskSurgery',         'High-risk surgery (suprainguinal vascular, intraperitoneal, intrathoracic)'],
      ['ischemicHeartDisease',    'Ischemic heart disease'],
      ['congestiveHeartFailure',  'History of congestive heart failure'],
      ['cerebrovascularDisease',  'History of cerebrovascular disease (TIA / CVA)'],
      ['insulinDependentDm',      'Insulin-dependent diabetes mellitus'],
      ['creatinineOver2',         'Preoperative creatinine > 2.0 mg/dL'],
    ];
    for (const [id, label] of factors) root.appendChild(checkField(label, id));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META.rcri);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      const input = {};
      for (const [id] of factors) input[id] = bool(id);
      const r = V5.rcri(input);
      o.appendChild(el('ul', {}, [
        el('li', { text: `Factors present: ${r.count}` }),
        el('li', { text: `Major adverse cardiac event risk: ${r.majorCardiacEventRiskPct}%` }),
      ]));
      if (deriv) updateDerivationSteps(deriv, META.rcri, input);
    });
    factors.forEach(([id]) => document.getElementById(id).addEventListener('change', run));
  },

  // ----- T13: PEWS -------------------------------------------------------
  pews(root) {
    const subOpts = (id) => selectField(`${id} subscale (0-3)`, id, [0, 1, 2, 3].map((n) => ({ value: String(n), text: String(n) })));
    root.appendChild(subOpts('Behavior'));
    root.appendChild(subOpts('Cardiovascular'));
    root.appendChild(subOpts('Respiratory'));
    // spec-v62 §2 A1: optional early-warning-score trend (a rising PEWS
    // escalates care). Default-empty, so the score and example are unchanged.
    root.appendChild(el('p', { class: 'muted', text: 'Optional: trend vs a prior score (a rising early-warning trend escalates care).' }));
    root.appendChild(field('Prior total PEWS (optional)', 'pews-prior'));
    root.appendChild(field('Hours since prior PEWS (optional)', 'pews-hours'));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META.pews);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      const inputs = {
        behaviorScore: Number(str('Behavior')),
        cardiovascularScore: Number(str('Cardiovascular')),
        respiratoryScore: Number(str('Respiratory')),
      };
      const r = V5.pews(inputs);
      o.appendChild(el('ul', {}, [
        el('li', { text: `Total: ${r.total}` }),
        el('li', { text: r.band }),
      ]));
      if (deriv) updateDerivationSteps(deriv, META.pews, inputs);
      if (str('pews-prior') !== '' && str('pews-hours') !== '' && num('pews-hours') > 0) {
        const t = trend({ prior: num('pews-prior'), current: r.total, hours: num('pews-hours') });
        o.appendChild(el('p', { class: t.direction === 'rising' ? 'warn' : 'muted',
          text: `Trend: ${t.direction} ${fmt(Math.abs(t.delta))} point(s) over ${fmt(num('pews-hours'))} h (${fmt(t.ratePerHour)}/h).${t.direction === 'rising' ? ' A rising early-warning trend warrants escalation per the score\'s monitoring protocol.' : ''}` }));
      }
    });
    ['Behavior', 'Cardiovascular', 'Respiratory'].forEach((id) => document.getElementById(id).addEventListener('change', run));
    ['pews-prior', 'pews-hours'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // ----- T14: E/M time selector ------------------------------------------
  'em-time'(root) {
    root.appendChild(selectField('Encounter type', 'enc', [
      { value: 'new',         text: 'New patient (99202-99205)' },
      { value: 'established', text: 'Established patient (99211-99215)' },
    ]));
    root.appendChild(field('Total time on date of encounter (minutes)', 't'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1043: a blank time read as 0 minutes, so the tile answered "Below the
      // 15-minute floor for outpatient new-patient E/M (99202)" -- a coding verdict
      // about an encounter whose time nobody had entered.
      if (str('t').trim() === '') {
        o.appendChild(el('p', { text: 'Enter the total time on the date of the encounter: the code is selected from it, and a blank field is not zero minutes.' }));
        o.appendChild(el('p', { class: 'muted', text: 'Time bands per AMA 2021 office/outpatient E/M guidelines. Code descriptors are owned by the AMA and not bundled.' }));
        return;
      }
      const r = Code.emTimeSelector({ totalMinutes: num('t'), encounterType: str('enc') });
      if (r.code) {
        o.appendChild(el('p', { text: `Code: ${r.code} (${r.minutes} min, ${r.encounterType} patient)` }));
        if (r.prolongedUnits > 0) {
          o.appendChild(el('p', { text: `+ ${r.prolongedUnits} × 99417 (prolonged service, 15-min units)` }));
          o.appendChild(el('p', { text: r.medicareProlongedUnits > 0
            ? `Medicare: report ${r.medicareProlongedUnits} × G2212 instead of 99417 (from ${r.medicareProlongedFloor} minutes).`
            : `Medicare: no prolonged code yet. Medicare takes G2212, not 99417, from ${r.medicareProlongedFloor} minutes.` }));
        }
      } else {
        o.appendChild(el('p', { text: r.note || 'No code matches.' }));
      }
      o.appendChild(el('p', { class: 'muted', text: 'Time bands per AMA 2021 office/outpatient E/M guidelines. Code descriptors are owned by the AMA and not bundled.' }));
    });
    ['enc', 't'].forEach((id) => document.getElementById(id).addEventListener('input', run));
  },

  // ----- T15: NDC converter ----------------------------------------------
  'ndc-convert'(root) {
    root.appendChild(field('NDC, 10, 11 or 12 digits (e.g. 1234-5678-90 or 12345-678-90)', 'n', { type: 'text', placeholder: '12345-6789-01' }));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const v = str('n').trim();
      if (!v) return;
      const r = Code.ndcConvert(v);
      const items = [el('li', { text: `Source format: ${r.source}` })];
      if (r.billing11) items.push(el('li', { text: `Billing 11-digit (5-4-2): ${r.billing11}` }));
      else items.push(el('li', { class: 'warn', text: r.note }));
      if (r.fda10) {
        items.push(el('li', { text: `FDA 10-digit: ${r.fda10}` }));
      } else if (r.fda10Candidates && r.fda10Candidates.length > 1) {
        items.push(el('li', { text: `FDA 10-digit candidates (ambiguous; verify against the labeler's drug-listing record):` }));
        const sub = el('ul');
        for (const c of r.fda10Candidates) sub.appendChild(el('li', { text: `${c.value} (${c.form})` }));
        items.push(sub);
      } else if (r.billing11 && r.fda10Candidates && r.fda10Candidates.length === 0) {
        items.push(el('li', { class: 'muted', text: 'No 10-digit form derivable: no segment carries a leading zero.' }));
      }
      // spec-v1641 row 22: the 12-digit form of FDA's final rule, labeled by today's date.
      items.push(el('li', { text: `12-digit (6-4-2): ${r.ndc12}` }));
      o.appendChild(el('ul', {}, items));
      o.appendChild(el('p', { class: 'muted', text: r.ndc12Status }));
    });
    document.getElementById('n').addEventListener('input', run);
  },

  // ----- T16: AVPU <-> GCS quick reference -------------------------------
  'avpu-gcs'(root) {
    root.appendChild(selectField('AVPU level', 'lvl', [
      { value: 'A', text: 'A — Alert' },
      { value: 'V', text: 'V — Responds to Verbal' },
      { value: 'P', text: 'P — Responds to Pain' },
      { value: 'U', text: 'U — Unresponsive' },
    ]));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const r = V5.avpuToGcs(str('lvl'));
      o.appendChild(el('ul', {}, [
        el('li', { text: `AVPU: ${r.level}` }),
        el('li', { text: `Typical GCS: ${r.typical}` }),
        el('li', { text: `Range: ${r.range[0]}-${r.range[1]}` }),
        el('li', { text: r.note }),
      ]));
      o.appendChild(el('p', { class: 'muted', text: 'AVPU does not finely map to GCS; ranges are approximations.' }));
    });
    document.getElementById('lvl').addEventListener('change', run);
    run();
  },

  // ----- T17: SBAR template ---------------------------------------------
  'sbar-template'(root) {
    root.appendChild(textareaField('S — Situation (who, where, why now)', 's', 3,
      'e.g. Mrs. Chen in 412B, post-op day 1, complaining of chest pressure.'));
    root.appendChild(textareaField('B — Background (relevant history)', 'b', 3,
      'e.g. 68F, CABG yesterday, hx HTN/DM, on aspirin/atorvastatin.'));
    root.appendChild(textareaField('A — Assessment (what you think is happening)', 'a', 3,
      'e.g. Vitals stable but new ST changes on telemetry; concerned for ischemia.'));
    root.appendChild(textareaField('R — Recommendation (what you need)', 'r', 3,
      'e.g. Request bedside evaluation, repeat ECG, troponin.'));
    const o = out(); root.appendChild(o);
    const build = () => {
      const lines = [
        ['Situation',     str('s')],
        ['Background',    str('b')],
        ['Assessment',    str('a')],
        ['Recommendation', str('r')],
      ];
      return lines.map(([h, body]) => `${h}:\n${body || '(blank)'}`).join('\n\n');
    };
    const run = () => safe(o, () => {
      const text = build();
      const pre = el('pre', { class: 'sbar-output' });
      pre.textContent = text;
      o.appendChild(pre);
      const copy = el('button', { type: 'button', class: 'copy-btn' });
      copy.textContent = 'Copy SBAR to clipboard';
      copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy SBAR to clipboard'; }, 1500); }
        catch (_e) { copy.textContent = 'Copy failed'; }
      });
      o.appendChild(copy);
    });
    // spec-v61 §2 A6: a printable SBAR handoff (the shared print template with
    // the "No data was sent or stored" footer), alongside the existing
    // copy-to-clipboard path. Blank fields render as "(blank)".
    const printRegion = el('div', { class: 'print-region', role: 'region', 'aria-live': 'polite' });
    const printBtn = el('button', { type: 'button', class: 'render-btn', text: 'Build printable handoff' });
    printBtn.addEventListener('click', () => {
      renderPrintable(printRegion, {
        title: 'SBAR Handoff',
        sections: [
          { heading: 'S — Situation', paragraphs: [str('s') || '(blank)'] },
          { heading: 'B — Background', paragraphs: [str('b') || '(blank)'] },
          { heading: 'A — Assessment', paragraphs: [str('a') || '(blank)'] },
          { heading: 'R — Recommendation', paragraphs: [str('r') || '(blank)'] },
        ],
      });
    });
    root.appendChild(el('p', {}, [printBtn]));
    root.appendChild(printRegion);
    ['s', 'b', 'a', 'r'].forEach((id) => document.getElementById(id).addEventListener('input', run));
    run();
  },

  // ----- T18: Albumin-corrected anion gap (Figge) -------------------------
  'corrected-anion-gap'(root) {
    root.appendChild(field('Sodium (mEq/L)', 'na', { min: 0, max: 210, value: 140 }));
    root.appendChild(field('Chloride (mEq/L)', 'cl', { value: 104 }));
    root.appendChild(field('Bicarbonate / HCO3 (mEq/L)', 'hco3', { value: 24 }));
    root.appendChild(field('Albumin (g/dL)', 'alb', { min: 0, value: 4.0 }));
    root.appendChild(checkField('Include potassium in AG (some labs do)', 'usek'));
    root.appendChild(field('Potassium (mEq/L, only if box checked)', 'k'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      const usek = bool('usek');
      const kRaw = str('k');
      const na = numOrNull('na');
      const cl = numOrNull('cl');
      const hco3 = numOrNull('hco3');
      const albuminGdl = numOrNull('alb');
      if (needValues(o, [['a sodium', na], ['a chloride', cl], ['a bicarbonate', hco3], ['an albumin', albuminGdl]])) return;
      const r = V5.correctedAnionGap({
        na, cl, hco3, albuminGdl,
        includePotassium: usek,
        k: usek ? (kRaw === '' ? null : Number(kRaw)) : null,
      });
      resultRow(o, [
        { label: 'Measured AG', value: r.measuredAg, units: 'mEq/L' },
        { label: 'Corrected AG', value: r.correctedAg, units: 'mEq/L' },
        { label: 'Reference', value: `${r.referenceLow}-${r.referenceHigh} mEq/L` },
        { text: r.band },
        { text: r.formulaNote, cls: 'muted' },
      ]);
    });
    ['na', 'cl', 'hco3', 'alb', 'usek', 'k'].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener('input', run);
      node.addEventListener('change', run);
    });
    run();
  },

  // ----- T20: ABCD2 TIA stroke risk score (Johnston Lancet 2007) ----------
  'abcd2'(root) {
    root.appendChild(field('Age (years)', 'age'));
    root.appendChild(field('Systolic BP (mmHg)', 'sbp'));
    root.appendChild(field('Diastolic BP (mmHg)', 'dbp'));
    root.appendChild(selectField('Clinical features', 'clin', [
      { value: 'weakness', text: 'Unilateral weakness (+2)' },
      { value: 'speech',   text: 'Speech disturbance without weakness (+1)' },
      { value: 'other',    text: 'Other (0)' },
    ]));
    root.appendChild(field('Symptom duration (minutes)', 'dur'));
    root.appendChild(checkField('Diabetes (+1)', 'diab'));
    const o = out(); root.appendChild(o);
    const deriv = renderDerivation(META.abcd2);
    if (deriv) root.appendChild(deriv);
    const run = () => safe(o, () => {
      // spec-v1041: three of ABCD2's five letters are measurements -- the age, the
      // blood pressure, the duration. Read as zero they each score their absent
      // band silently, so a form missing the age was scored as a patient under 60
      // rather than a patient whose age nobody had asked.
      const abcd2Missing = ['age', 'sbp', 'dbp', 'dur']
        .filter((id) => document.getElementById(id).value.trim() === '');
      if (abcd2Missing.length) {
        const labels = { age: 'the age', sbp: 'the systolic BP', dbp: 'the diastolic BP', dur: 'the symptom duration' };
        o.appendChild(el('p', { class: 'muted', text:
          `Enter ${abcd2Missing.map((id) => labels[id]).join(', ')}: each scores a band of its own, `
          + 'so a stroke-risk reading cannot be given without them.' }));
        clearDerivationSteps(deriv);
        return;
      }
      const inputs = {
        age: num('age'), sbp: num('sbp'), dbp: num('dbp'),
        clinicalFeatures: str('clin'),
        durationMinutes: num('dur'),
        diabetes: bool('diab'),
      };
      const r = V5.abcd2(inputs);
      o.appendChild(el('ul', {}, [
        el('li', { text: r.interpretation }),
        el('li', { text: `Components: A=${r.components.age} B=${r.components.bp} C=${r.components.clinical} D(time)=${r.components.duration} D(diabetes)=${r.components.diabetes}` }),
        el('li', { class: 'muted', text: `Score bands: 0-3 Low (~1.0%) | 4-5 Moderate (~4.1%) | 6-7 High (~8.1%). ${r.citation}` }),
      ]));
      if (deriv) updateDerivationSteps(deriv, META.abcd2, inputs);
    });
    ['age', 'sbp', 'dbp', 'clin', 'dur', 'diab'].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener('input', run);
      node.addEventListener('change', run);
    });
  },

  // ----- T19: HIPAA breach 60-day clock (45 CFR 164.404) ------------------
  'breach-clock'(root) {
    root.appendChild(field('Discovery date (YYYY-MM-DD)', 'd', { type: 'text', placeholder: '2026-03-15' }));
    root.appendChild(field('Affected individuals', 'n', { value: 1 }));
    root.appendChild(field('Most affected residents in any one state or jurisdiction (optional; decides the media notice)', 'bc-state'));
    // spec-v63 OA3: optional 45 CFR 164.404(c)(1) notice-content completeness
    // check. Tick each element your individual notice contains; unchecked
    // elements render as flagged "missing" findings with their CFR anchor.
    root.appendChild(el('p', { class: 'muted', text: 'Optional: confirm your individual breach notice carries each required content element (45 CFR 164.404(c)(1)).' }));
    root.appendChild(checkField('Description of what happened (incl. breach + discovery dates)', 'bc-what'));
    root.appendChild(checkField('Types of unsecured PHI involved', 'bc-types'));
    root.appendChild(checkField('Steps individuals should take to protect themselves', 'bc-steps'));
    root.appendChild(checkField('What the entity is doing to investigate / mitigate / protect', 'bc-mitigation'));
    root.appendChild(checkField('Contact procedures (toll-free number, email, website, or address)', 'bc-contact'));
    const o = out(); root.appendChild(o);
    const run = () => safe(o, () => {
      // spec-v1196: `Number('')` is 0, so a blank count read as a breach affecting
      // NOBODY -- and zero is under 500, which is the side of the threshold where
      // the media are not notified and HHS hears about it on next year's annual
      // log instead of inside 60 days. The library refuses a non-number; only the
      // browser coerced one.
      const affected = str('n');
      if (String(affected).trim() === '') {
        o.appendChild(el('p', { class: 'notice', text: 'Enter the number of affected individuals. It is not zero until someone counts it, and 500 is the line: at or above it the media and HHS are notified within the same 60 days as the individuals, and below it HHS is told through the annual log.' }));
        return;
      }
      const r = breachNotificationDeadlines({
        discoveryDate: str('d'),
        affectedIndividuals: Math.floor(Number(affected)),
        largestStateResidents: String(str('bc-state')).trim() === '' ? undefined : Number(str('bc-state')),
      });
      o.appendChild(el('ul', {}, [
        el('li', { text: `Discovery: ${r.discoveryDate}` }),
        el('li', { text: `Affected: ${r.affectedIndividuals} (${r.threshold})` }),
        el('li', { text: `Individual notice deadline: ${r.individualNoticeDeadline}` }),
        r.mediaNoticeDeadline ? el('li', { text: `Media notice deadline: ${r.mediaNoticeDeadline}` }) : null,
        el('li', { text: r.mediaNote }),
        el('li', { text: `HHS notice deadline: ${r.hhsNoticeDeadline}` }),
      ]));
      const recipients = el('ul', {}, r.recipients.map((s) => el('li', { text: s })));
      o.appendChild(el('h2', { text: 'Recipients' }));
      o.appendChild(recipients);
      o.appendChild(el('p', { class: 'muted', text: r.note }));
      renderCompleteness(o, lintGenerator('breach-notice', {
        what: bool('bc-what'), types: bool('bc-types'), steps: bool('bc-steps'),
        mitigation: bool('bc-mitigation'), contact: bool('bc-contact'),
      }));
    });
    ['d', 'n', 'bc-state', 'bc-what', 'bc-types', 'bc-steps', 'bc-mitigation', 'bc-contact']
      .forEach((id) => {
        const node = document.getElementById(id);
        node.addEventListener('input', run);
        node.addEventListener('change', run);
      });
  },
};
