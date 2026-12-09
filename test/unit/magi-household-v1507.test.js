// spec-v1507 tool 8: Medicaid MAGI household (42 CFR 435.603).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { magiHousehold as m, parsePeople } from '../../lib/magi-household-v1507.js';

const base = { region: 'us', year: '2026', ageRule: '19' };
const size = (r, name) => r.people.find((p) => p.name === name).size;

test('a joint-filing family: everyone in one household; children not required to file are not counted', () => {
  const r = m({ ...base, people: 'Ana, 40, joint, -, Ben, -, yes, 30000, no\nBen, 42, joint, -, Ana, -, yes, 20000, no\nCara, 10, no, Ana, -, Ana;Ben, no, 0, no\nDev, 20, no, Ana, -, Ana;Ben, no, 5000, no' });
  for (const n of ['Ana', 'Ben', 'Cara', 'Dev']) assert.equal(size(r, n), 4, n);
  assert.equal(r.people[0].income, 50000);
  assert.equal(r.people[0].pct, 151.5);
});

test('a child claimed by a non-custodial parent falls to the non-filer rules', () => {
  const r = m({ ...base, people: 'Eve, 35, yes, -, -, -, yes, 25000, no\nFin, 8, no, Gus, -, Eve, no, 0, no' });
  assert.equal(size(r, 'Eve'), 1);
  assert.equal(size(r, 'Fin'), 2);
  assert.match(r.band, /differ/);
});

test('a married couple is always in each other\'s household, even filing separately', () => {
  const r = m({ ...base, people: 'Hal, 50, yes, -, Ivy, -, yes, 40000, no\nIvy, 48, no, -, Hal, -, no, 0, no' });
  assert.equal(size(r, 'Hal'), 2);
  assert.equal(size(r, 'Ivy'), 2);
});

test('a child living with both parents who file separately, claimed by one, uses the non-filer rules', () => {
  const r = m({ ...base, people: 'Jo, 30, yes, -, Kim, -, yes, 30000, no\nKim, 31, yes, -, Jo, -, yes, 10000, no\nLea, 5, no, Jo, -, Jo;Kim, no, 0, no' });
  assert.equal(size(r, 'Lea'), 3);
  assert.match(r.people.find((p) => p.name === 'Lea').rule, /\(f\)\(2\)\(ii\)/);
});

test('an adult claimed by a non-parent relative uses the non-filer rules', () => {
  const r = m({ ...base, people: 'Max, 60, yes, -, -, -, yes, 50000, no\nNed, 30, no, Max, -, -, no, 3000, no' });
  assert.equal(size(r, 'Max'), 2);
  assert.equal(size(r, 'Ned'), 1);
});

test('malformed lines and missing people ask', () => {
  assert.equal(m({ ...base }).valid, false);
  assert.match(m({ ...base, people: 'Ana, 40, yes' }).message, /9 items/);
  assert.match(m({ ...base, people: 'Ana, 40, yes, -, Zed, -, yes, 1, no' }).message, /not listed/);
  assert.equal(m({ people: 'Ana, 40, yes, -, -, -, yes, 1, no', year: '2026' }).valid, false);
});

// spec-v1878: the same defect this spec fixed in the appeal worklist, found by looking for its shape. The
// age and income on each line went through `Number()`, where `''` is 0 -- so a blank age was read as a
// newborn and a blank income as a household member earning nothing. The income's own refusal tells the
// reader to write "0 if none", which is the rule the code did not enforce. Both are refusals now.
test('a blank age or income is refused, not read as 0', () => {
  const line = (age, income) => `Ann, ${age}, yes, -, -, -, yes, ${income}, no`;
  assert.deepEqual(parsePeople(line(40, 45000)).people.map((p) => [p.age, p.income]), [[40, 45000]]);

  for (const [label, text] of [['empty', line(40, '')], ['all spaces', line(40, '   ')], ['not a number', line(40, 'abc')]]) {
    assert.equal(parsePeople(text).error, 'Line 1: enter the annual MAGI income as a number (0 if none).', `income ${label}`);
  }
  for (const [label, text] of [['empty', line('', 45000)], ['all spaces', line('  ', 45000)], ['not a number', line('abc', 45000)]]) {
    assert.equal(parsePeople(text).error, 'Line 1: enter the age in whole years.', `age ${label}`);
  }

  // The figures a reader can legitimately write are unchanged: a real zero, and a dollar sign.
  assert.deepEqual(parsePeople(line(40, 0)).people.map((p) => p.income), [0]);
  assert.deepEqual(parsePeople(line(0, 0)).people.map((p) => [p.age, p.income]), [[0, 0]]);
  assert.deepEqual(parsePeople(line(40, '$45000')).people.map((p) => p.income), [45000]);
});

// spec-v1878: the income's `[$,]` strip anticipates "$45,000", but the line is split on commas first, so a
// grouped figure arrives as a tenth item and the reader was told to enter 9 items.
test('a thousands separator in the income is named, not reported as an item count', () => {
  const grouped = parsePeople('Ann, 40, yes, -, -, -, yes, $45,000, no');
  assert.match(grouped.error, /A comma inside the income is read as the start of the next item: write 45000, not 45,000\.$/);

  const short = parsePeople('Ann, 40, yes, -, -, -, yes, 45000');
  assert.match(short.error, /student \(yes or no\)\.$/, 'a line that is simply short says nothing about commas');
});
