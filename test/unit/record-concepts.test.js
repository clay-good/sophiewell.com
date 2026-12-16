// spec-v1624 step 1: the concept map and the fields it can fill. Every
// tagged field names a concept the map has, and a value in the concept's
// unit reaches the field's unit -- so no tag points at a field a record value
// can't fill. Yes/no fields are never tagged.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGISTRY } from '../../mcp/tools.js';
import { unitKey, toConcept, toField } from '../../lib/record-units.js';

const CONCEPTS = JSON.parse(readFileSync(new URL('../../data/concepts/concepts.json', import.meta.url), 'utf8'));
const BY_ID = new Map(CONCEPTS.map((c) => [c.id, c]));
const DERIVED = new Set(['age', 'sex']); // from the record's birth date and gender, not a code

const tagged = [];
for (const calc of REGISTRY.values()) for (const f of calc.fields) if (f.concept) tagged.push({ id: calc.id, ...f });

test('the first release tags the tools spec-v1613 names', () => {
  const tools = new Set(tagged.map((t) => t.id));
  for (const id of ['prevent', 'ascvd', 'score2', 'egfr', 'egfr-suite', 'ckd-epi-cystatin', 'cockcroft-gault', 'kfre', 'fib4', 'apri', 'nafld-fibrosis', 'meld-na', 'bmi', 'ldl-calc', 'eag-a1c', 'tyg-index', 'anion-gap', 'corrected-calcium']) {
    assert.ok(tools.has(id), `${id} has no tagged field`);
  }
  assert.equal(tagged.length, 73); // 68 + the optional height and weight on the three eGFR tools (spec-v1641 row 23) and the optional height on Cockcroft-Gault (row 24), less PREVENT's BMI (spec-v2036: not in its total-CVD equation)
});

test('every tag names a concept the map has, on a field of the right kind', () => {
  for (const t of tagged) {
    if (DERIVED.has(t.concept)) {
      if (t.concept === 'sex') assert.equal(t.kind, 'enum', `${t.id} ${t.dom}`);
      continue;
    }
    assert.ok(BY_ID.has(t.concept), `${t.id} ${t.dom}: no concept ${t.concept}`);
    assert.equal(t.kind, 'number', `${t.id} ${t.dom}: only numbers are filled from a record`);
  }
  assert.ok(!tagged.some((t) => t.kind === 'bool'), 'yes/no fields are never tagged');
});

test('a value in each concept\'s unit reaches every field tagged with it', () => {
  for (const t of tagged) {
    if (DERIVED.has(t.concept)) continue;
    const c = BY_ID.get(t.concept);
    assert.notEqual(toField(c, 1, t.unit), null, `${t.id} ${t.dom}: ${c.unit} cannot become ${t.unit}`);
  }
});

test('units: UCUM spellings, listed conversions, and an unlisted unit refused', () => {
  const cr = BY_ID.get('creatinine');
  assert.equal(unitKey('mm[Hg]'), 'mmhg');
  assert.equal(unitKey('10*3/uL'), unitKey('x10^9/L'));
  assert.equal(unitKey('[lb_av]'), 'lb');
  assert.equal(unitKey('mL/min/{1.73_m2}'), unitKey('mL/min/1.73m^2'));
  assert.equal(Math.round(toConcept(cr, 97, 'umol/L') * 100) / 100, 1.1);
  assert.equal(toConcept(cr, 1.1, 'mg/dL'), 1.1);
  assert.equal(toConcept(BY_ID.get('potassium'), 4.1, 'mg/dL'), null, 'an unlisted unit is not converted');
  const tc = BY_ID.get('total-cholesterol');
  assert.equal(Math.round(toField(tc, 212, 'mmol/L') * 100) / 100, 5.48);
  assert.equal(toField(BY_ID.get('body-height'), 170, 'm'), 1.7);
});

test('the map ships code numbers and short names only, with the LOINC notice', () => {
  const manifest = JSON.parse(readFileSync(new URL('../../data/concepts/manifest.json', import.meta.url), 'utf8'));
  assert.equal(manifest.coverage, 'subset');
  assert.match(manifest.notes, /copyright Regenstrief Institute/);
  for (const c of CONCEPTS) for (const code of c.codes) assert.match(code.code, code.system === 'LOINC' ? /^\d{1,6}-\d$/ : /^HKQuantityTypeIdentifier[A-Za-z]+$/);
});

test('RECORD_TOOLS is exactly the set of tools with a tagged field', async () => {
  const { RECORD_TOOLS } = await import('../../lib/record-plan.js');
  assert.deepEqual([...RECORD_TOOLS].sort(), [...new Set(tagged.map((t) => t.id))].sort());
});

// spec-v1877: the two directions of one conversion are not written the same way. toConcept, reading a value
// OUT of a record, accepts only the units the concept lists: anything else is null, and the value is dropped.
// toField, writing one INTO a form field, falls back to query-fill's convertUnit when the concept does not
// list the field's unit. So a concept in kg that forgot to list lb would reject a record's pounds on the way
// in while still writing pounds out -- the value silently absent from the panel, in a unit the tool can
// plainly convert. No concept has that gap today, and this holds it at zero, which is the only reason the
// asymmetry is safe. (The fallback itself is: convertUnit knows mass, length and temperature only, where the
// factor does not depend on what is being measured. It has no molar pairs, so it can never turn a creatinine
// in mg/dL into umol/L with a glucose's factor.)
test('every unit a concept could convert from is one it accepts', () => {
  const PAIRS = [['lb', 'kg'], ['kg', 'lb'], ['in', 'cm'], ['cm', 'in'], ['ft', 'cm'], ['cm', 'm'],
    ['in', 'm'], ['ft', 'm'], ['m', 'in'], ['m', 'cm'], ['F', 'C'], ['C', 'F']];
  const gaps = [];
  for (const c of CONCEPTS) {
    if (!c.unit) continue;
    const accepts = new Set((c.acceptUnits || []).map((x) => unitKey(x.unit)));
    for (const [from, to] of PAIRS) {
      if (unitKey(c.unit) !== unitKey(to) || accepts.has(unitKey(from))) continue;
      gaps.push(`${c.id} is in ${c.unit} and does not accept ${from}, but toField writes ${from} `
        + `(${toField(c, 10, from)}) while toConcept reads it as ${toConcept(c, 10, from)}`);
    }
  }
  assert.deepEqual(gaps, [], `a record value would be dropped on the way in:\n${gaps.join('\n')}`);
});

// spec-v1877: toField's convertUnit fallback, which no fixture had reached. body-weight lists lb, so it
// takes the listed factor; nothing in the map today needs the fallback, and these assert what it would do.
test('toField converts through query-fill only for units a concept does not list', () => {
  const weight = BY_ID.get('body-weight');
  assert.equal(weight.unit, 'kg');
  assert.ok(weight.acceptUnits.some((u) => u.unit === 'lb'), 'lb is listed, so the listed factor is used');
  assert.equal(toField(weight, 45.359237, 'lb').toFixed(6), (100).toFixed(6));

  // A unit no concept lists and convertUnit cannot reach: the field is not filled, rather than filled wrong.
  assert.equal(toField(weight, 70, 'stone'), null);
  assert.equal(toConcept(weight, 11, 'stone'), null, 'and the same unit is refused on the way in');

  // The fallback itself, on a concept with no acceptUnits at all: an exact physical pair converts,
  // and a molar one does not, because convertUnit holds no molar factors.
  const bare = { id: 'bare', unit: 'kg' };
  assert.equal(toField(bare, 1, 'lb').toFixed(9), (1 / 0.45359237).toFixed(9));
  assert.equal(toField({ id: 'bare2', unit: 'mg/dL' }, 1, 'mmol/L'), null);
});

// spec-v1885: `toField` passes the concept's value STRAIGHT THROUGH when the field declares no unit
// (`if (!fieldUnit) return value;`). That is right for a dimensionless concept and silently wrong for any
// other: a field wanting mg/dL, tagged with a concept held in mmol/L and declaring no unit, would be
// prefilled with the mmol/L figure and no conversion, no refusal and nothing on screen.
//
// Measured today: 58 tagged non-derived fields, 57 declaring a unit, and the one that does not is MELD-Na's
// INR -- a ratio, canonical unit "1", with nothing to convert. So this is not a defect report; it is the
// invariant that keeps it from becoming one when the 59th tagged field is added.
test('a tagged field declares its unit, unless its concept is dimensionless', () => {
  const offenders = [];
  for (const t of tagged) {
    if (DERIVED.has(t.concept)) continue;
    const concept = BY_ID.get(t.concept);
    if (t.unit) continue;
    if (concept && unitKey(concept.unit) === unitKey('1')) continue;  // a ratio: nothing to convert
    offenders.push(`${t.id} ${t.dom} (concept ${t.concept}, held in ${concept && concept.unit})`);
  }
  assert.deepEqual(offenders, [], 'a tagged field with no unit takes the concept\'s own unit unconverted');

  // And the one that legitimately has none is still there, so the exemption cannot quietly widen.
  const bare = tagged.filter((t) => !DERIVED.has(t.concept) && !t.unit).map((t) => `${t.id} ${t.dom}`);
  assert.deepEqual(bare, ['meld-na meldna-inr']);
});
