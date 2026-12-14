// spec-v2003: VA women CVD risk score (Jeon-Slaughter 2021, JAHA; PMC8174271). Table 5 prints the
// risk at ages 38 and 55 (TC 213, HDL 50, SBP 120, untreated, no diabetes or smoking), without and
// with major depression. All White and Hispanic cells reproduce; for Black women the paper's own
// cells disagree with its coefficients (see docs/spec-v2003.md), so one is pinned and three are not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vaWomenCvd } from '../../lib/cvrisk-v103.js';

const T5 = { totalChol: 213, hdl: 50, sbp: 120, bpTreated: 'no', smoker: 'no', diabetes: 'no' };
const run = (race, age, depression) => vaWomenCvd({ ...T5, race, age, depression }).risk;

test('reproduces the paper\'s Table 5 for White and Hispanic women', () => {
  assert.deepEqual([run('white', 38, 'no'), run('white', 38, 'yes'), run('white', 55, 'no'), run('white', 55, 'yes')], [3.6, 4.5, 8.4, 10.6]);
  assert.deepEqual([run('hispanic', 38, 'no'), run('hispanic', 38, 'yes'), run('hispanic', 55, 'no'), run('hispanic', 55, 'yes')], [3.5, 4.8, 7.7, 10.4]);
});

test('Black women: the one Table 5 cell consistent with the coefficients, and the formula\'s values', () => {
  assert.equal(run('black', 38, 'yes'), 5.7);
  assert.deepEqual([run('black', 38, 'no'), run('black', 55, 'no'), run('black', 55, 'yes')], [4.5, 9.5, 11.8]);
});

test('treated SBP is an interaction with ln SBP, plus a treatment term', () => {
  const base = { ...T5, race: 'white', age: 50, depression: 'no', sbp: 150 };
  const treated = vaWomenCvd({ ...base, bpTreated: 'yes' }).risk, untreated = vaWomenCvd(base).risk;
  assert.ok(treated > untreated, `${treated} > ${untreated}`);
  assert.equal(vaWomenCvd({ ...base, bpTreated: 'yes', totalChol: 100, smoker: 'yes', diabetes: 'yes', depression: 'yes' }).risk, 20.1);
});

test('refuses outside 30-79, an HDL of 0, HDL above total, and asks for every answer', () => {
  const base = { ...T5, race: 'black', age: 45, depression: 'no' };
  assert.equal(vaWomenCvd(base).valid, true);
  assert.match(vaWomenCvd({ ...base, age: 29 }).band, /fitted on ages 30 to 79/);
  assert.match(vaWomenCvd({ ...base, age: 80 }).band, /fitted on ages 30 to 79/);
  assert.match(vaWomenCvd({ ...base, hdl: 0 }).band, /greater than 0 and at most 200/);
  assert.equal(vaWomenCvd({ ...base, hdl: 250, totalChol: 240 }).valid, false);
  for (const k of Object.keys(base)) assert.equal(vaWomenCvd({ ...base, [k]: '' }).valid, false, k);
  assert.match(vaWomenCvd({ ...base, depression: '' }).band, /^Enter major depression\.$/);
});
