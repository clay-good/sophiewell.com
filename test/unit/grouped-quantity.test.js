// spec-v1851: a quantity of five or more digits, with the thousands separator the rest of the catalog prints.
// At four digits the eye reads an ungrouped figure correctly; at five it has to count, and an acetylcysteine
// bag of "15000 mg" sits one glance from 1500 and from 150000. Each tool below wrote the figure grouped in
// its own source and printed it bare to the reader, cdi-severity in the same sentence as "the 15,000
// threshold".
import test from 'node:test';
import assert from 'node:assert/strict';
import { grouped } from '../../lib/num.js';
import { REGISTRY } from '../../mcp/catalog.js';
import { META } from '../../lib/meta.js';

test('grouped() leaves four digits and non-numbers alone', () => {
  assert.equal(grouped(1050), 1050);
  assert.equal(grouped(9999), 9999);
  assert.equal(grouped(10000), '10,000');
  assert.equal(grouped(15000), '15,000');
  assert.equal(grouped(-123456), '-123,456');
  // A decimal keeps every digit it had: this is a separator, not a rounding.
  assert.equal(grouped(10000.5), '10,000.5');
  assert.equal(grouped(1.45737870501158e5), '145,737.870501158');
  assert.equal(grouped(null), null);
  assert.ok(Number.isNaN(grouped(NaN)));
});

const say = (id, over) => {
  const e = REGISTRY.get(id);
  assert.ok(e, `${id} is in the registry`);
  return JSON.stringify(e.compute(e.toArgs({ ...META[id].example.fields, ...over })));
};

test('the NAC bag doses print grouped', () => {
  const e = REGISTRY.get('nac-dosing');
  const out = e.compute(e.toArgs({ ...META['nac-dosing'].example.fields, 'nc-weight': '120' }));
  assert.match(out.band, /bag 1 15,000 mg/);
  assert.match(out.band, /total 30,000 mg/);
  assert.doesNotMatch(out.band, /\b15000\b/);
  // The structured figure stays a number: this is about what is printed, not what is reported.
  assert.equal(out.bags[0].mg, 15000);
});

test('a WBC prints the way the threshold beside it is written', () => {
  const said = say('cdi-severity', { 'cdi-wbc': '18000' });
  assert.match(said, /WBC 18,000 cells\/uL is at or above the 15,000 threshold/);
});

test('the ATTR stage-4 cut-point prints as its own source writes it', () => {
  const said = say('nac-attr-stage', { 'attr-ntprobnp': '12000' });
  assert.match(said, /at or above 10,000 ng\/L/);
  assert.match(said, /Youden-optimal value was 10,461 ng\/L/);
});

test('the IGCCCG marker thresholds print grouped', () => {
  const said = say('igcccg', { 'igcccg-afp': '20000' });
  assert.match(said, /AFP above 10,000 ng\/mL/);
});

// spec-v1860: three quantities only a cross-driven finder reaches -- each printed by a sentence the worked
// example's own branch never chooses.

test('elemental calcium from a 100 g chloride dose carries its separator', () => {
  const band = JSON.parse(say('calcium-replacement', { 'cap-prod': 'chloride', 'cap-dose': '100' })).band;
  assert.match(band, /27,300 mg/);
  assert.doesNotMatch(band, /\b27300\b/);
});

test('an opioid rotation to a wide equianalgesic dose carries its separators', () => {
  const band = JSON.parse(say('opioid-conversion', { 'opc-dose': '100000' })).band;
  assert.match(band, /66,666\.7 mg\/day/);
  assert.match(band, /start 33,333\.4 mg\/day/);
  assert.doesNotMatch(band, /\b66666\b/);
});
