// spec-v2000: the Hisayama ASCVD score (Honda 2022, J Atheroscler Thromb, PMC8894117).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hisayamaAscvd } from '../../lib/cvrisk-v103.js';

const base = { age: 65, male: '1', sbp: 145, diabetes: 'no', hdl: 50, lipidType: 'ldl', chol: 130, proteinuria: 'no', smoker: 'yes', exercise: 'no' };
const P = (t) => Math.round((1 - 0.9696 ** Math.exp(t * 0.144 - 2.4767)) * 1000) / 10;

test('points from Supplemental Table 3 and the formula from Fig. 1', () => {
  const r = hisayamaAscvd(base);
  assert.deepEqual([r.score, r.agePoints, r.total, r.risk, r.category], [16, 11, 27, 11.9, 'high']);
  const worst = hisayamaAscvd({ age: 82, male: '1', sbp: 170, diabetes: 'yes', hdl: 35, lipidType: 'ldl', chol: 180, proteinuria: 'yes', smoker: 'yes', exercise: 'no' });
  assert.equal(worst.score, 7 + 4 + 3 + 2 + 3 + 4 + 2 + 2);
  assert.equal(worst.total, 27 + 20);
  assert.equal(worst.risk, P(47));
});

test('band edges sit where the table puts them', () => {
  const at = (k, v) => hisayamaAscvd({ ...base, [k]: v }).score;
  assert.deepEqual([119, 120, 129, 130, 139, 140, 159, 160].map((v) => at('sbp', v)), [13, 14, 14, 15, 15, 16, 16, 17]);
  assert.deepEqual([39, 40, 59, 60].map((v) => at('hdl', v)), [17, 16, 16, 15]);
  assert.deepEqual([119, 120, 140, 160].map((v) => at('chol', v)), [15, 16, 17, 18]);
  const nh = (v) => hisayamaAscvd({ ...base, lipidType: 'non-hdl', chol: v }).score;
  assert.deepEqual([149, 150, 170, 190].map(nh), [15, 16, 17, 18]);
  assert.deepEqual([49, 50, 60, 70, 80].map((a) => hisayamaAscvd({ ...base, age: a }).agePoints), [0, 5, 11, 16, 20]);
});

test('categories: low < 2%, middle 2 to < 10%, high >= 10%', () => {
  const low = hisayamaAscvd({ ...base, age: 40, male: '0', sbp: 110, hdl: 70, chol: 100, smoker: 'no', exercise: 'yes' });
  assert.equal(low.category, 'low');
  assert.equal(hisayamaAscvd({ ...base, smoker: 'no', exercise: 'yes' }).category, 'middle');
});

test('refuses outside 40-84 and asks for every answer', () => {
  assert.match(hisayamaAscvd({ ...base, age: 39 }).band, /fitted on ages 40 to 84/);
  assert.match(hisayamaAscvd({ ...base, age: 85 }).band, /fitted on ages 40 to 84/);
  for (const k of Object.keys(base)) assert.equal(hisayamaAscvd({ ...base, [k]: k === 'male' || k.length < 9 ? '' : undefined }).valid, false, k);
  assert.match(hisayamaAscvd({ ...base, exercise: '' }).band, /^Enter regular exercise\.$/);
});
