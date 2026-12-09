// spec-v1854: money is printed signed and grouped, to the places the figure is quoted to.
//
// Each case below is the tool's own worked example with the figures raised until the separator shows, which
// is how `scripts/probe-money-format.mjs` found them.

import test from 'node:test';
import assert from 'node:assert/strict';

import { money } from '../../lib/num.js';
import { META } from '../../lib/meta.js';
import { REGISTRY } from '../../mcp/catalog.js';

const EX = (id, over) => ({ ...META[id].example.fields, ...over });
const say = (id, over) => {
  const entry = REGISTRY.get(id);
  return JSON.stringify(entry.compute(entry.toArgs(EX(id, over))));
};

test('money() groups the figure and keeps the places it is quoted to', () => {
  assert.equal(money(21664.5), '21,664.50');
  assert.equal(money(6500), '6,500.00');
  assert.equal(money(0), '0.00');
  assert.equal(money(999.999), '1,000.00');
  assert.equal(money(-1234.5), '-1,234.50');
  assert.equal(money(19999988, 6), '19,999,988.000000');
  assert.equal(money(8.5, 6), '8.500000');
  // Not a finite number: handed back untouched, as `grouped` does.
  assert.equal(money(null), null);
  assert.equal(money(Infinity), Infinity);
  assert.equal(money('6500'), '6500');
});

test('a five-figure DRG payment carries its separators', () => {
  const said = say('drg-payment', { 'drg-weight': '3.333' });
  assert.match(said, /\$21,664\.50/);
  assert.match(said, /\$6,500\.00/);
  assert.doesNotMatch(said, /\$\d{5,}/);
});

test('a five-figure OPPS payment carries its separators', () => {
  const said = say('apc-payment', { 'apc-cf': '1234.57' });
  assert.match(said, /\$14,814\.84/);
  assert.doesNotMatch(said, /\$\d{5,}/);
});

test('an anesthesia payment is signed, not named in words', () => {
  const said = say('anesthesia-units', { 'an-cf': '100000' });
  assert.match(said, /x \$100,000 = \$1,000,000\.00/);
  assert.doesNotMatch(said, /\d dollars/);
});

test('a unit rebate amount keeps its six places and gains its separators', () => {
  const said = say('medicaid-ura', { 'ur-amp': '1e7', 'ur-bp': '6' });
  assert.match(said, /\$19,999,988\.000000/);
  assert.doesNotMatch(said, /\$\d{5,}/);
});

test('a five-figure write-off carries its separators', () => {
  // spec-v1856: reached only by driving the charge well below its ceiling, not at it.
  const said = say('allowed-amount', { 'aa-charge': '12345.67', 'aa-allowed': '600' });
  assert.match(said, /\$11,745\.67 above the allowed/);
  assert.doesNotMatch(said, /\$\d{5,}/);
});

test('a five-figure premium carries its separators', () => {
  const said = say('partb-late-penalty', { 'pbl-premium': '10000' });
  assert.match(said, /\$10,000\.00 premium/);
  assert.doesNotMatch(said, /\$\d{5,}/);
});

test('a package of ten thousand units is grouped, and so is its price', () => {
  const said = say('340b-ceiling-price', { 'cp3-units': '10000' });
  assert.match(said, /Per package of 10,000: \$76,900\.00/);
});

test('a 340B ceiling price keeps its six places and gains its separators', () => {
  const said = say('340b-ceiling-price', { 'cp3-amp': '1e7', 'cp3-bp': '8.5' });
  assert.match(said, /\$9,999,991\.500000/);
  assert.doesNotMatch(said, /\$\d{5,}/);
});

// spec-v1860: the figure a cross-driven finder reached -- the published 340B price, in the sentence beside
// the six-place ceiling price it is rounded from. One sentence, two shapes, until now.

test('the published 340B ceiling price is grouped, like the ceiling price beside it', () => {
  const said = say('340b-ceiling-price', { 'cp3-cat': 'brand', 'cp3-amp': '10000000', 'cp3-bp': '8700000' });
  assert.match(said, /published as \$7,690,000\.00/);
  assert.doesNotMatch(said, /\$7690000/);
});
