// spec-v1853: a count of one takes the singular noun, and a rank of one ends in "st".
//
// Each case below is the tool's own worked example with one field moved to a count of one, which is how
// `scripts/probe-plural-agreement.mjs` found them. The helpers are pinned first: they are the rule, and
// `plural` reads the count as a number because a form hands its fields over as strings.

import test from 'node:test';
import assert from 'node:assert/strict';

import { plural, ordinal } from '../../lib/num.js';
import { META } from '../../lib/meta.js';
import { REGISTRY } from '../../mcp/catalog.js';

const EX = (id, over) => ({ ...META[id].example.fields, ...over });
const say = (id, over) => {
  const entry = REGISTRY.get(id);
  return JSON.stringify(entry.compute(entry.toArgs(EX(id, over))));
};

test('plural() gives the noun that agrees with the count, reading a string count as a number', () => {
  assert.equal(plural(1, 'day'), 'day');
  assert.equal(plural(2, 'day'), 'days');
  assert.equal(plural(0, 'day'), 'days');
  assert.equal(plural(1.5, 'day'), 'days');
  assert.equal(plural('1', 'day'), 'day');
  assert.equal(plural('2', 'day'), 'days');
  assert.equal(plural(1, 'tablet or capsule', 'tablets or capsules'), 'tablet or capsule');
  assert.equal(plural(3, 'tablet or capsule', 'tablets or capsules'), 'tablets or capsules');
  // A blank or a non-number is not a count of one, and "-- day" would read worse than "-- days".
  assert.equal(plural(null, 'day'), 'days');
  assert.equal(plural(undefined, 'day'), 'days');
  assert.equal(plural(NaN, 'day'), 'days');
  assert.equal(plural('', 'day'), 'days');
});

test('ordinal() ends a rank the way English does, the teens included', () => {
  assert.equal(ordinal(1), '1st');
  assert.equal(ordinal(2), '2nd');
  assert.equal(ordinal(3), '3rd');
  assert.equal(ordinal(4), '4th');
  assert.equal(ordinal(11), '11th');
  assert.equal(ordinal(12), '12th');
  assert.equal(ordinal(13), '13th');
  assert.equal(ordinal(21), '21st');
  assert.equal(ordinal(90), '90th');
  assert.equal(ordinal(111), '111th');
});

test('a fever of one day is one day, and the five-day criterion still reads as days', () => {
  const said = say('kawasaki-criteria', { 'kaw-fever': '1' });
  assert.match(said, /Fever 1 day /);
  assert.doesNotMatch(said, /1 days/);
  assert.match(said, />= 5 days/);
});

test('an age of one year, and the band it falls in, each take their own number', () => {
  const said = say('it-methotrexate-age-dose', { 'itm-age': '1', 'itm-unit': 'years' });
  assert.match(said, /Age 1 year:/);
  assert.match(said, /1 to less than 2 years/);
});

test('one result reports a first rank, not a 1th one', () => {
  const said = say('turnaround-time-percentile', { 'tat-minutes': '42' });
  assert.match(said, /the 1st of 1 time in order/);
  assert.match(said, /90th percentile/);
  assert.doesNotMatch(said, /1th|2th|3th/);
});

test('one package holds tablets or capsules in the singular', () => {
  const said = say('cmea-sales-limit', { 'cms-units': '1' });
  assert.match(said, /One package of 1 tablet or capsule holds/);
});

test('a minimum interval of one week is a week, and the unit picklist still reads plural', () => {
  const said = say('vaccine-interval-validity', { 'viv-interval': '1', 'viv-interval-unit': 'wk-unit' });
  assert.match(said, /1 week after the previous dose/);
  assert.doesNotMatch(said, /1 weeks/);
});

test('a concentration of one unit per mL is singular; mg/mL has no plural to move', () => {
  const said = say('serial-dilution', { 'sd-unit': 'units-ml', 'sd-stock': '10', 'sd-target': '1' });
  assert.match(said, /1 unit\/mL/);
  assert.doesNotMatch(said, /1 units\/mL/);
});

test('a gestational age with one day over says one day -- a count the library derives, not one entered', () => {
  // spec-v1855: no crown-rump length the first finder drove left one day over, so this sat behind the drive.
  const said = say('robinson-crl-dating', { 'crl-mm': '10' });
  assert.match(said, /7 weeks 1 day \(50 days\)/);
});

test('a dose that uses one whole vial says one unit', () => {
  const said = say('drug-wastage', { 'dw-vial': '10', 'dw-dose': '10' });
  assert.match(said, /1 of 1 unit\b/);
});

test('a half-life of one hour is one hour', () => {
  const said = say('sawchuk-zaske-dosing', { 'sz-c1': '6', 'sz-t1': '4', 'sz-c2': '1.5', 'sz-t2': '6' });
  assert.match(said, /half-life 1 hour\b/);
  assert.doesNotMatch(said, /1 hours/);
});

test('the GerontoNet item that scores 0 or 1 keeps the plural of a pair', () => {
  const said = say('gerontonet-adr-risk', { 'gn-drugs': '5' });
  assert.match(said, /0 or 1 points/);
});

test('the Sandvik scale still prints its own answer options, where 1 is a score and not a count', () => {
  const said = say('sandvik-incontinence', {});
  assert.match(said, /1 drops, 2 small splashes/);
});
