// spec-v53 §4.1 / §6: the shared numeric helpers and the display guard.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { r1, r2, r3, num, fmt, plainNum, gradeFault, inputFault, measured } from '../../lib/num.js';
import { boundsAdvisory, BOUNDS } from '../../lib/bounds.js';

test('r1/r2/r3 round to 1/2/3 decimals (behavior unchanged from the pre-v53 copies)', () => {
  assert.equal(r1(2.345), 2.3);
  assert.equal(r2(2.345), 2.35);
  assert.equal(r3(2.3456), 2.346);
  assert.equal(r1(10), 10);
});

test('num() returns the value for valid input, throws TypeError on non-finite, RangeError out of range', () => {
  assert.equal(num('x', 5, { min: 0, max: 10 }), 5);
  assert.throws(() => num('x', NaN), TypeError);
  assert.throws(() => num('x', Infinity), TypeError);
  assert.throws(() => num('x', 'a'), TypeError);
  assert.throws(() => num('x', undefined), TypeError);
  assert.throws(() => num('x', 11, { max: 10 }), RangeError);
  assert.throws(() => num('x', -1, { min: 0 }), RangeError);
});

test('fmt() shows formatted value with unit on the happy path', () => {
  assert.equal(fmt(2.345, { digits: 2, unit: 'mL/hr' }), '2.35 mL/hr');
  assert.equal(fmt(7, { unit: 'mmHg' }), '7 mmHg');
  assert.equal(fmt(7), '7');
});

test('fmt() returns the fallback (never a leaked token) for null/undefined/non-finite', () => {
  assert.equal(fmt(null, { fallback: '(enter SBP)' }), '(enter SBP)');
  assert.equal(fmt(undefined, { fallback: '(enter SBP)' }), '(enter SBP)');
  assert.equal(fmt(NaN, { fallback: '(check inputs)' }), '(check inputs)');
  assert.equal(fmt(Infinity, { fallback: '(check inputs)' }), '(check inputs)');
  assert.equal(fmt(-Infinity, { fallback: '(check inputs)' }), '(check inputs)');
  assert.equal(fmt(null), '--'); // default fallback
});

test('fmt() never emits the banned literal tokens for any of the adversarial values', () => {
  for (const bad of [null, undefined, NaN, Infinity, -Infinity]) {
    const out = fmt(bad, { fallback: 'n/a' });
    for (const token of ['NaN', 'undefined', 'Infinity', 'null']) {
      assert.ok(!out.includes(token), `fmt(${String(bad)}) leaked "${token}"`);
    }
  }
});

// ---- spec-v53 §6: Class-B plausibility advisories pinned per confirmed site ----

test('boundsAdvisory flags an impossible serum creatinine (Cockcroft-Gault Class-B site)', () => {
  const adv = boundsAdvisory('scr', 0.01);
  // spec-v1017: the advisory is read by a nurse, so it names the quantity the
  // way the label does ("serum creatinine") rather than the variable ("scr").
  assert.ok(adv && adv.includes('serum creatinine'));
  assert.ok(!/\bscr\b/.test(adv));
  assert.equal(boundsAdvisory('scr', 1.0), null); // a normal creatinine is not flagged
});

test('boundsAdvisory flags an impossible height (BMI / PBW Class-B sites)', () => {
  assert.ok(boundsAdvisory('heightM', 0.05)); // cm/m unit error
  assert.equal(boundsAdvisory('heightM', 1.75), null); // a normal height is not flagged
});

test('boundsAdvisory returns null for unknown keys and non-finite values (never throws)', () => {
  assert.equal(boundsAdvisory('not-a-key', 5), null);
  assert.equal(boundsAdvisory('scr', NaN), null);
  assert.equal(boundsAdvisory('scr', undefined), null);
});

test('every BOUNDS entry is well-formed (min < max, has unit + note)', () => {
  for (const [key, b] of Object.entries(BOUNDS)) {
    assert.ok(b.min < b.max, `${key}: min must be < max`);
    assert.equal(typeof b.unit, 'string');
    assert.ok(b.note && b.note.length > 0, `${key}: note required`);
  }
});

// spec-v1209: gradeFault is the range half of inputFault, for a function that
// already has its own missing-value message and must keep it.
test('gradeFault reports a value off the scale and names the range', () => {
  assert.equal(gradeFault([['the headache rating', 2, 0, 3]]), null);
  assert.match(gradeFault([['the headache rating', 9, 0, 3]]), /must be between 0 and 3/);
  assert.match(gradeFault([['the headache rating', -1, 0, 3]]), /must be between 0 and 3/);
});

test('gradeFault describes a one-sided range without printing Infinity', () => {
  const fault = gradeFault([['the count', -1, 0, Infinity]]);
  assert.equal(fault, 'The count must be at least 0. Check the value entered.');
});

test('gradeFault SKIPS a blank, so the caller\'s own missing-value branch still runs first', () => {
  // spec-v1207's rule from the other side: a reader who left a field blank must
  // be asked for it, not told the value they did enter is out of range.
  assert.equal(gradeFault([['the headache rating', null, 0, 3]]), null);
  assert.equal(gradeFault([['the headache rating', '', 0, 3]]), null);
  assert.equal(gradeFault([['the headache rating', undefined, 0, 3]]), null);
  // and it keeps looking past the blank
  assert.match(gradeFault([['a', '', 0, 3], ['the gi rating', 9, 0, 3]]), /gi rating/);
});

test('gradeFault and inputFault cannot drift: one sentence, one builder', () => {
  assert.equal(
    gradeFault([['bilirubin', 600, 0, 60]]),
    inputFault([['bilirubin', 600, 0, 60]]),
  );
});

// spec-v1213
test('measured() keeps "not said" distinguishable from a typed zero', () => {
  for (const absent of [null, undefined, '', '   ', '\t', NaN, 'abc', {}]) {
    assert.equal(measured(absent), null, `${String(absent)} is not a measurement`);
  }
  // A typed zero IS a measurement, and stays one.
  assert.equal(measured(0), 0);
  assert.equal(measured('0'), 0);
  // Numeric strings arrive from the agent surface; they are readings too.
  assert.equal(measured('7.2'), 7.2);
  assert.equal(measured(-3), -3);
});

test('measured() checks presence only -- bounds belong to inputFault/gradeFault', () => {
  // The confusion this avoids is the one that gave `fin` four meanings in lib/:
  // one copy returns the value, another returns null when it is out of range.
  assert.equal(measured(99999), 99999);
  assert.match(inputFault([['bilirubin', 99999, 0, 60]]), /must be between 0 and 60/);
});

// spec-v1415: a whitespace-only value is a blank, not a zero. Both helpers tested `raw === ''`
// before trimming, and `Number('   ')` is 0 -- so with a floor of 0, spaces passed as a measurement.
test('inputFault asks for a whitespace-only value instead of reading it as zero', () => {
  assert.equal(inputFault([['the Cobb angle', '   ', 0, 130, 'degrees']]), 'Enter the Cobb angle in degrees.');
  assert.equal(inputFault([['the Cobb angle', '\t', 0, 130, 'degrees']]), 'Enter the Cobb angle in degrees.');
  assert.equal(inputFault([['the Cobb angle', ' 0 ', 0, 130, 'degrees']]), null);  // a real zero still passes
});

test('gradeFault skips a whitespace-only value the way it skips a blank', () => {
  // A floor above zero made the old reading visible: spaces were refused as "0, out of range".
  assert.equal(gradeFault([['PaO2 (mmHg)', '   ', 10, 700]]), null);
  assert.match(gradeFault([['PaO2 (mmHg)', ' 5 ', 10, 700]]), /between 10 and 700/);
});

// spec-v1785: `num()` guards computed values as well as entered ones, and the sentence it threw for a
// computed value ended "Check the value entered" -- about a number nobody entered. A reader who typed a
// hemoglobin was told "cardiac output must be between 0 and 30. Check the value entered"; one who typed an
// arterial pH was told "kcorr must be between 0 and 20".
test('spec-v1785: a computed value says where it came from, and its label stays prose', () => {
  // The entered-value sentence is unchanged.
  assert.throws(() => num('weightKg', 600, { min: 0, max: 500 }),
    /^RangeError: weight kg must be between 0 and 500\. Check the value entered\.$/);

  // The computed one names the quantity, shows what it worked out to, and sends the reader to the inputs.
  assert.throws(() => num('the cardiac output', 71.4, { min: 0, max: 30, computed: true }),
    /^RangeError: the cardiac output works out to 71\.4, which is outside the range this tool reports \(0 to 30\)\. Check the values entered\.$/);

  // A `computed` label is prose, not an argument name, so readable() does not touch it: proper nouns keep
  // their capitals and an acronym is not split into letters.
  assert.throws(() => num('the pH-corrected potassium', 21, { min: 0, max: 20, computed: true }),
    /the pH-corrected potassium works out to 21,/);
  assert.throws(() => num('the Salazar-Corcoran creatinine clearance', 1145.6, { min: 0, max: 1000, computed: true }),
    /the Salazar-Corcoran creatinine clearance works out to 1145\.6,/);
  assert.throws(() => num('the aMAP score', -190.5, { min: 0, max: 100, computed: true }),
    /the aMAP score works out to -190\.5,/);

  // One-sided ranges read as sentences too.
  assert.throws(() => num('the fractional excretion of uric acid', 606.3, { max: 200, computed: true }),
    /outside the range this tool reports \(up to 200\)\./);
  assert.throws(() => num('the clearance', -1, { min: 0, computed: true }),
    /outside the range this tool reports \(0 or more\)\./);

  // In range, it still returns the value either way.
  assert.equal(num('the cardiac output', 5.2, { min: 0, max: 30, computed: true }), 5.2);
});

// spec-v1982: never the engine's exponent notation in a sentence.
test('plainNum() writes a tiny or huge figure as × 10 to a power, and leaves everything else as String() does', () => {
  assert.equal(plainNum(9.537e-7), '9.537 × 10⁻⁷');
  assert.equal(plainNum(-2e-8), '-2 × 10⁻⁸');
  assert.equal(plainNum(1e-11), '1 × 10⁻¹¹');
  assert.equal(plainNum(1e21), '1 × 10²¹');
  for (const v of [0, 0.000001, 1.5, 123456, -4, null, undefined, 'a 1e-7 string', NaN]) assert.equal(plainNum(v), String(v));
  assert.equal(fmt(9.537e-7, { unit: 'mg' }), '9.537 × 10⁻⁷ mg');
  assert.equal(fmt(0.25), '0.25');
});

test('x-linked-bayes-risk after 20 unaffected sons prints its table without exponent notation', async () => {
  const { REGISTRY } = await import('../../mcp/catalog.js');
  const e = REGISTRY.get('x-linked-bayes-risk');
  const { META } = await import('../../lib/meta.js');
  const r = e.compute(e.toArgs({ ...META['x-linked-bayes-risk'].example.fields, 'xl-sons': '20' }));
  assert.equal(r.posterior, 9.537e-7); // the figure itself stays a number
  const text = [r.band, ...r.notes].join(' ');
  assert.doesNotMatch(text, /\de-\d/);
  assert.match(text, /9\.537 × 10⁻⁷/);
});
