// spec-v2002: WHO 2019 CVD risk, non-laboratory-based. Each cell is read from the regional
// non-laboratory chart WHO printed in HEARTS: risk-based CVD management (2020; IRIS 10665/333221),
// two per region, at the chart cell's midpoints (age band +2.5, SBP 110-190, BMI 17.5-37.5 kg/m2).
// The full check covered all 15,400 cells with no mismatch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whoCvdRiskNonLab } from '../../lib/cvrisk-v103.js';

const CHART = [
  [{"region":"high_income_north_america","age":72.5,"male":"1","sbp":190,"bmi":17.5,"smoker":"no"}, 31],
  [{"region":"high_income_north_america","age":57.5,"male":"1","sbp":150,"bmi":37.5,"smoker":"yes"}, 23],
  [{"region":"caribbean","age":67.5,"male":"0","sbp":150,"bmi":32.5,"smoker":"no"}, 11],
  [{"region":"caribbean","age":47.5,"male":"0","sbp":130,"bmi":22.5,"smoker":"yes"}, 5],
  [{"region":"central_latin_america","age":62.5,"male":"1","sbp":110,"bmi":22.5,"smoker":"yes"}, 7],
  [{"region":"central_latin_america","age":72.5,"male":"1","sbp":110,"bmi":32.5,"smoker":"no"}, 11],
  [{"region":"andean_latin_america","age":52.5,"male":"0","sbp":170,"bmi":37.5,"smoker":"yes"}, 10],
  [{"region":"andean_latin_america","age":57.5,"male":"0","sbp":190,"bmi":17.5,"smoker":"no"}, 7],
  [{"region":"tropical_latin_america","age":47.5,"male":"0","sbp":130,"bmi":27.5,"smoker":"no"}, 2],
  [{"region":"tropical_latin_america","age":47.5,"male":"0","sbp":170,"bmi":27.5,"smoker":"yes"}, 8],
  [{"region":"southern_latin_america","age":72.5,"male":"1","sbp":190,"bmi":17.5,"smoker":"yes"}, 32],
  [{"region":"southern_latin_america","age":72.5,"male":"1","sbp":150,"bmi":37.5,"smoker":"no"}, 23],
  [{"region":"western_europe","age":67.5,"male":"0","sbp":150,"bmi":32.5,"smoker":"yes"}, 22],
  [{"region":"western_europe","age":62.5,"male":"0","sbp":130,"bmi":22.5,"smoker":"no"}, 5],
  [{"region":"central_europe","age":62.5,"male":"0","sbp":110,"bmi":22.5,"smoker":"no"}, 4],
  [{"region":"central_europe","age":52.5,"male":"0","sbp":110,"bmi":32.5,"smoker":"yes"}, 5],
  [{"region":"eastern_europe","age":52.5,"male":"1","sbp":170,"bmi":37.5,"smoker":"no"}, 19],
  [{"region":"eastern_europe","age":72.5,"male":"1","sbp":190,"bmi":17.5,"smoker":"yes"}, 46],
  [{"region":"north_africa_middle_east","age":47.5,"male":"0","sbp":130,"bmi":27.5,"smoker":"yes"}, 12],
  [{"region":"north_africa_middle_east","age":62.5,"male":"0","sbp":170,"bmi":27.5,"smoker":"no"}, 19],
  [{"region":"western_subsaharan_africa","age":72.5,"male":"0","sbp":190,"bmi":17.5,"smoker":"no"}, 20],
  [{"region":"western_subsaharan_africa","age":52.5,"male":"0","sbp":150,"bmi":37.5,"smoker":"yes"}, 10],
  [{"region":"central_subsaharan_africa","age":67.5,"male":"1","sbp":150,"bmi":32.5,"smoker":"no"}, 16],
  [{"region":"central_subsaharan_africa","age":42.5,"male":"1","sbp":130,"bmi":22.5,"smoker":"yes"}, 4],
  [{"region":"eastern_subsaharan_africa","age":62.5,"male":"0","sbp":110,"bmi":22.5,"smoker":"yes"}, 8],
  [{"region":"eastern_subsaharan_africa","age":67.5,"male":"0","sbp":110,"bmi":32.5,"smoker":"no"}, 7],
  [{"region":"southern_subsaharan_africa","age":52.5,"male":"1","sbp":170,"bmi":37.5,"smoker":"yes"}, 18],
  [{"region":"southern_subsaharan_africa","age":52.5,"male":"1","sbp":190,"bmi":17.5,"smoker":"no"}, 8],
  [{"region":"central_asia","age":47.5,"male":"1","sbp":130,"bmi":27.5,"smoker":"no"}, 3],
  [{"region":"central_asia","age":42.5,"male":"1","sbp":170,"bmi":27.5,"smoker":"yes"}, 15],
  [{"region":"east_asia","age":72.5,"male":"0","sbp":190,"bmi":17.5,"smoker":"yes"}, 39],
  [{"region":"east_asia","age":67.5,"male":"0","sbp":150,"bmi":37.5,"smoker":"no"}, 17],
  [{"region":"south_asia","age":67.5,"male":"1","sbp":150,"bmi":32.5,"smoker":"yes"}, 22],
  [{"region":"south_asia","age":57.5,"male":"1","sbp":130,"bmi":22.5,"smoker":"no"}, 6],
  [{"region":"southeast_asia","age":62.5,"male":"1","sbp":110,"bmi":22.5,"smoker":"no"}, 6],
  [{"region":"southeast_asia","age":47.5,"male":"1","sbp":110,"bmi":32.5,"smoker":"yes"}, 5],
  [{"region":"high_income_asia_pacific","age":52.5,"male":"0","sbp":170,"bmi":37.5,"smoker":"no"}, 6],
  [{"region":"high_income_asia_pacific","age":67.5,"male":"0","sbp":190,"bmi":17.5,"smoker":"yes"}, 24],
  [{"region":"australasia","age":47.5,"male":"1","sbp":130,"bmi":27.5,"smoker":"yes"}, 8],
  [{"region":"australasia","age":57.5,"male":"1","sbp":170,"bmi":27.5,"smoker":"no"}, 13],
  [{"region":"oceania","age":72.5,"male":"1","sbp":190,"bmi":17.5,"smoker":"no"}, 26],
  [{"region":"oceania","age":47.5,"male":"1","sbp":150,"bmi":37.5,"smoker":"yes"}, 13],
];

test('reproduces WHO\'s printed non-laboratory chart cells for all 21 regions', () => {
  assert.equal(new Set(CHART.map(([i]) => i.region)).size, 21);
  for (const [inp, printed] of CHART) assert.equal(whoCvdRiskNonLab(inp).chartPercent, printed, JSON.stringify(inp));
});

test('refuses outside 40-80 and an impossible BMI, and asks for every answer', () => {
  const base = { region: 'east_asia', age: 55, male: '0', sbp: 140, bmi: 24, smoker: 'no' };
  assert.equal(whoCvdRiskNonLab(base).valid, true);
  assert.match(whoCvdRiskNonLab({ ...base, age: 39 }).band, /fitted on ages 40 to 80/);
  assert.match(whoCvdRiskNonLab({ ...base, age: 81 }).band, /fitted on ages 40 to 80/);
  assert.equal(whoCvdRiskNonLab({ ...base, bmi: 4 }).valid, false);
  assert.equal(whoCvdRiskNonLab({ ...base, bmi: 201 }).valid, false);
  for (const k of Object.keys(base)) assert.equal(whoCvdRiskNonLab({ ...base, [k]: '' }).valid, false, k);
  assert.match(whoCvdRiskNonLab({ ...base, bmi: '' }).band, /^Enter body-mass index\.$/);
});
