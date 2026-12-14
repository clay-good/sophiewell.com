// spec-v2005: Globorisk, laboratory-based. Cells read from the authors' published country charts
// (hsph.harvard.edu/research/globorisk-lab/lab-risk-charts, baseline 2015; ages at band +2, as the charts
// are reproduced best), three per country for 26 countries. Over all 29,120 cells of those 26 charts the
// tool matches 93.1% exactly and never differs by more than 2 points (3 cells, all Bangladesh): the
// charts and the authors' current R data are slightly different releases (docs/spec-v2005.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { globoriskRisk, GLOBORISK_ISOS } from '../../lib/cvrisk-v103.js';
import { GLOBORISK_LAB } from '../../lib/globorisk-data.js';

const CHART = [
  [{"country":"AFG","age":72,"male":"0","sbp":180,"totalChol":3,"smoker":"no","diabetes":"no"}, 42],
  [{"country":"AFG","age":62,"male":"0","sbp":120,"totalChol":5,"smoker":"yes","diabetes":"yes"}, 54],
  [{"country":"AFG","age":47,"male":"1","sbp":140,"totalChol":7,"smoker":"no","diabetes":"yes"}, 41],
  [{"country":"USA","age":67,"male":"0","sbp":120,"totalChol":6,"smoker":"no","diabetes":"yes"}, 11],
  [{"country":"USA","age":52,"male":"1","sbp":140,"totalChol":3,"smoker":"no","diabetes":"yes"}, 9],
  [{"country":"USA","age":72,"male":"0","sbp":160,"totalChol":5,"smoker":"yes","diabetes":"no"}, 15],
  [{"country":"BRA","age":57,"male":"1","sbp":140,"totalChol":4,"smoker":"yes","diabetes":"no"}, 9],
  [{"country":"BRA","age":42,"male":"0","sbp":160,"totalChol":6,"smoker":"no","diabetes":"no"}, 4],
  [{"country":"BRA","age":62,"male":"1","sbp":180,"totalChol":3,"smoker":"no","diabetes":"no"}, 11],
  [{"country":"IND","age":47,"male":"1","sbp":160,"totalChol":7,"smoker":"yes","diabetes":"yes"}, 71],
  [{"country":"IND","age":67,"male":"0","sbp":180,"totalChol":4,"smoker":"yes","diabetes":"yes"}, 69],
  [{"country":"IND","age":57,"male":"1","sbp":120,"totalChol":6,"smoker":"no","diabetes":"yes"}, 22],
  [{"country":"JPN","age":72,"male":"0","sbp":180,"totalChol":5,"smoker":"no","diabetes":"yes"}, 27],
  [{"country":"JPN","age":62,"male":"1","sbp":120,"totalChol":7,"smoker":"yes","diabetes":"no"}, 10],
  [{"country":"JPN","age":47,"male":"0","sbp":140,"totalChol":4,"smoker":"yes","diabetes":"no"}, 3],
  [{"country":"CHN","age":67,"male":"1","sbp":120,"totalChol":3,"smoker":"yes","diabetes":"no"}, 20],
  [{"country":"CHN","age":52,"male":"0","sbp":140,"totalChol":5,"smoker":"no","diabetes":"no"}, 6],
  [{"country":"CHN","age":72,"male":"0","sbp":160,"totalChol":7,"smoker":"yes","diabetes":"yes"}, 85],
  [{"country":"NGA","age":57,"male":"1","sbp":140,"totalChol":6,"smoker":"yes","diabetes":"yes"}, 42],
  [{"country":"NGA","age":42,"male":"0","sbp":160,"totalChol":3,"smoker":"yes","diabetes":"yes"}, 30],
  [{"country":"NGA","age":62,"male":"1","sbp":180,"totalChol":5,"smoker":"no","diabetes":"yes"}, 46],
  [{"country":"EGY","age":47,"male":"0","sbp":160,"totalChol":4,"smoker":"no","diabetes":"yes"}, 14],
  [{"country":"EGY","age":67,"male":"1","sbp":180,"totalChol":6,"smoker":"yes","diabetes":"no"}, 34],
  [{"country":"EGY","age":57,"male":"0","sbp":120,"totalChol":3,"smoker":"yes","diabetes":"no"}, 7],
  [{"country":"MEX","age":72,"male":"1","sbp":180,"totalChol":7,"smoker":"no","diabetes":"no"}, 34],
  [{"country":"MEX","age":62,"male":"0","sbp":120,"totalChol":4,"smoker":"no","diabetes":"no"}, 4],
  [{"country":"MEX","age":47,"male":"0","sbp":140,"totalChol":6,"smoker":"yes","diabetes":"yes"}, 25],
  [{"country":"DEU","age":67,"male":"1","sbp":120,"totalChol":5,"smoker":"yes","diabetes":"yes"}, 15],
  [{"country":"DEU","age":52,"male":"0","sbp":140,"totalChol":7,"smoker":"no","diabetes":"yes"}, 10],
  [{"country":"DEU","age":72,"male":"1","sbp":160,"totalChol":4,"smoker":"no","diabetes":"yes"}, 27],
  [{"country":"RUS","age":57,"male":"0","sbp":140,"totalChol":3,"smoker":"no","diabetes":"yes"}, 14],
  [{"country":"RUS","age":42,"male":"1","sbp":160,"totalChol":5,"smoker":"yes","diabetes":"no"}, 15],
  [{"country":"RUS","age":62,"male":"0","sbp":180,"totalChol":7,"smoker":"no","diabetes":"no"}, 25],
  [{"country":"ZAF","age":47,"male":"1","sbp":160,"totalChol":6,"smoker":"no","diabetes":"no"}, 12],
  [{"country":"ZAF","age":67,"male":"0","sbp":180,"totalChol":3,"smoker":"no","diabetes":"no"}, 21],
  [{"country":"ZAF","age":57,"male":"0","sbp":120,"totalChol":5,"smoker":"yes","diabetes":"yes"}, 27],
  [{"country":"IDN","age":72,"male":"1","sbp":180,"totalChol":4,"smoker":"yes","diabetes":"yes"}, 64],
  [{"country":"IDN","age":62,"male":"0","sbp":120,"totalChol":6,"smoker":"no","diabetes":"yes"}, 28],
  [{"country":"IDN","age":47,"male":"1","sbp":140,"totalChol":3,"smoker":"no","diabetes":"yes"}, 10],
  [{"country":"PAK","age":67,"male":"0","sbp":120,"totalChol":7,"smoker":"yes","diabetes":"no"}, 36],
  [{"country":"PAK","age":52,"male":"1","sbp":140,"totalChol":4,"smoker":"yes","diabetes":"no"}, 14],
  [{"country":"PAK","age":72,"male":"0","sbp":160,"totalChol":6,"smoker":"no","diabetes":"no"}, 43],
  [{"country":"PER","age":57,"male":"1","sbp":140,"totalChol":5,"smoker":"no","diabetes":"no"}, 10],
  [{"country":"PER","age":42,"male":"1","sbp":160,"totalChol":7,"smoker":"yes","diabetes":"yes"}, 51],
  [{"country":"PER","age":62,"male":"0","sbp":180,"totalChol":4,"smoker":"yes","diabetes":"yes"}, 51],
  [{"country":"POL","age":47,"male":"1","sbp":160,"totalChol":3,"smoker":"yes","diabetes":"yes"}, 12],
  [{"country":"POL","age":67,"male":"0","sbp":180,"totalChol":5,"smoker":"no","diabetes":"yes"}, 28],
  [{"country":"POL","age":57,"male":"1","sbp":120,"totalChol":7,"smoker":"yes","diabetes":"no"}, 9],
  [{"country":"TUR","age":72,"male":"0","sbp":180,"totalChol":6,"smoker":"yes","diabetes":"no"}, 38],
  [{"country":"TUR","age":62,"male":"1","sbp":120,"totalChol":3,"smoker":"yes","diabetes":"no"}, 6],
  [{"country":"TUR","age":47,"male":"0","sbp":140,"totalChol":5,"smoker":"no","diabetes":"no"}, 2],
  [{"country":"BGD","age":67,"male":"1","sbp":120,"totalChol":4,"smoker":"no","diabetes":"no"}, 23],
  [{"country":"BGD","age":52,"male":"1","sbp":140,"totalChol":6,"smoker":"yes","diabetes":"yes"}, 49],
  [{"country":"BGD","age":72,"male":"0","sbp":160,"totalChol":3,"smoker":"yes","diabetes":"yes"}, 81],
  [{"country":"ETH","age":57,"male":"1","sbp":140,"totalChol":7,"smoker":"no","diabetes":"yes"}, 28],
  [{"country":"ETH","age":42,"male":"0","sbp":160,"totalChol":4,"smoker":"no","diabetes":"yes"}, 9],
  [{"country":"ETH","age":62,"male":"1","sbp":180,"totalChol":6,"smoker":"yes","diabetes":"no"}, 40],
  [{"country":"ARG","age":47,"male":"0","sbp":160,"totalChol":5,"smoker":"yes","diabetes":"no"}, 9],
  [{"country":"ARG","age":67,"male":"1","sbp":180,"totalChol":7,"smoker":"no","diabetes":"no"}, 25],
  [{"country":"ARG","age":57,"male":"0","sbp":120,"totalChol":4,"smoker":"no","diabetes":"no"}, 3],
  [{"country":"PHL","age":72,"male":"1","sbp":180,"totalChol":3,"smoker":"no","diabetes":"no"}, 33],
  [{"country":"PHL","age":62,"male":"1","sbp":120,"totalChol":5,"smoker":"yes","diabetes":"yes"}, 32],
  [{"country":"PHL","age":47,"male":"0","sbp":140,"totalChol":7,"smoker":"no","diabetes":"yes"}, 31],
  [{"country":"IRN","age":67,"male":"1","sbp":120,"totalChol":6,"smoker":"no","diabetes":"yes"}, 33],
  [{"country":"IRN","age":52,"male":"0","sbp":140,"totalChol":3,"smoker":"no","diabetes":"yes"}, 8],
  [{"country":"IRN","age":72,"male":"1","sbp":160,"totalChol":5,"smoker":"yes","diabetes":"no"}, 51],
  [{"country":"GBR","age":57,"male":"0","sbp":140,"totalChol":4,"smoker":"yes","diabetes":"no"}, 4],
  [{"country":"GBR","age":42,"male":"1","sbp":160,"totalChol":6,"smoker":"no","diabetes":"no"}, 5],
  [{"country":"GBR","age":62,"male":"0","sbp":180,"totalChol":3,"smoker":"no","diabetes":"no"}, 4],
  [{"country":"CAN","age":47,"male":"0","sbp":160,"totalChol":7,"smoker":"yes","diabetes":"yes"}, 34],
  [{"country":"CAN","age":67,"male":"1","sbp":180,"totalChol":4,"smoker":"yes","diabetes":"yes"}, 28],
  [{"country":"CAN","age":57,"male":"0","sbp":120,"totalChol":6,"smoker":"no","diabetes":"yes"}, 7],
  [{"country":"SAU","age":72,"male":"1","sbp":180,"totalChol":5,"smoker":"no","diabetes":"yes"}, 51],
  [{"country":"SAU","age":62,"male":"0","sbp":120,"totalChol":7,"smoker":"yes","diabetes":"no"}, 22],
  [{"country":"SAU","age":47,"male":"1","sbp":140,"totalChol":4,"smoker":"yes","diabetes":"no"}, 5],
  [{"country":"GHA","age":67,"male":"0","sbp":120,"totalChol":3,"smoker":"yes","diabetes":"no"}, 22],
  [{"country":"GHA","age":52,"male":"1","sbp":140,"totalChol":5,"smoker":"no","diabetes":"no"}, 10],
  [{"country":"GHA","age":72,"male":"1","sbp":160,"totalChol":7,"smoker":"yes","diabetes":"yes"}, 62],
];

test('within 1 point of the published country charts, most cells exactly', () => {
  let exact = 0;
  for (const [inp, printed] of CHART) {
    const got = globoriskRisk(inp, GLOBORISK_LAB).chartPercent;
    assert.ok(Math.abs(got - printed) <= 1, `${JSON.stringify(inp)}: ${got} vs printed ${printed}`);
    if (got === printed) exact++;
  }
  assert.ok(exact / CHART.length >= 0.85, `${exact} of ${CHART.length} exact`);
});

test('182 countries, every one scoreable at both ends of the age range', () => {
  assert.equal(GLOBORISK_ISOS.length, 182);
  for (const country of GLOBORISK_ISOS) for (const age of [40, 80]) {
    const r = globoriskRisk({ country, age, male: '0', sbp: 130, totalChol: 5, smoker: 'no', diabetes: 'no' }, GLOBORISK_LAB);
    assert.ok(r.valid && r.risk > 0 && r.risk < 100, `${country} ${age}: ${r.band}`);
  }
});

test('refuses outside 40-80, asks for every answer, and waits for the data', () => {
  const base = { country: 'IND', age: 55, male: '1', sbp: 140, totalChol: 5, smoker: 'no', diabetes: 'no' };
  assert.equal(globoriskRisk(base, GLOBORISK_LAB).valid, true);
  assert.match(globoriskRisk({ ...base, age: 39 }, GLOBORISK_LAB).band, /fitted on ages 40 to 80/);
  assert.match(globoriskRisk({ ...base, age: 81 }, GLOBORISK_LAB).band, /fitted on ages 40 to 80/);
  assert.match(globoriskRisk({ ...base, totalChol: 0 }, GLOBORISK_LAB).band, /greater than 0 and at most 130/);
  for (const k of Object.keys(base)) assert.equal(globoriskRisk({ ...base, [k]: '' }, GLOBORISK_LAB).valid, false, k);
  assert.equal(globoriskRisk(base).band, 'Loading the country data.');
});
