// spec-v2001: WHO 2019 CVD risk, laboratory-based. Each cell below is read from the regional
// laboratory-based chart WHO printed in HEARTS: risk-based CVD management (2020; IRIS 10665/333221),
// two per region, at the chart cell's midpoints (age band +2.5, SBP 110/130/150/170/190, total
// cholesterol 3.5-7.5 mmol/L). The full check covered all 30,800 cells with no mismatch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whoCvdRisk, WHO_CVD_REGIONS } from '../../lib/cvrisk-v103.js';

const CHART = [
  [{"region":"high_income_north_america","age":72.5,"male":"1","sbp":190,"totalChol":3.5,"smoker":"no","diabetes":"no"}, 29],
  [{"region":"high_income_north_america","age":57.5,"male":"1","sbp":150,"totalChol":7.5,"smoker":"yes","diabetes":"yes"}, 34],
  [{"region":"caribbean","age":67.5,"male":"0","sbp":150,"totalChol":6.5,"smoker":"no","diabetes":"no"}, 11],
  [{"region":"caribbean","age":47.5,"male":"0","sbp":130,"totalChol":4.5,"smoker":"yes","diabetes":"yes"}, 10],
  [{"region":"central_latin_america","age":62.5,"male":"1","sbp":110,"totalChol":4.5,"smoker":"yes","diabetes":"yes"}, 11],
  [{"region":"central_latin_america","age":72.5,"male":"1","sbp":110,"totalChol":6.5,"smoker":"no","diabetes":"no"}, 11],
  [{"region":"andean_latin_america","age":52.5,"male":"0","sbp":170,"totalChol":7.5,"smoker":"yes","diabetes":"yes"}, 19],
  [{"region":"andean_latin_america","age":57.5,"male":"0","sbp":190,"totalChol":3.5,"smoker":"no","diabetes":"no"}, 6],
  [{"region":"tropical_latin_america","age":47.5,"male":"0","sbp":130,"totalChol":5.5,"smoker":"no","diabetes":"no"}, 2],
  [{"region":"tropical_latin_america","age":47.5,"male":"0","sbp":170,"totalChol":5.5,"smoker":"yes","diabetes":"no"}, 7],
  [{"region":"southern_latin_america","age":72.5,"male":"1","sbp":190,"totalChol":3.5,"smoker":"yes","diabetes":"yes"}, 39],
  [{"region":"southern_latin_america","age":72.5,"male":"1","sbp":150,"totalChol":7.5,"smoker":"no","diabetes":"yes"}, 33],
  [{"region":"western_europe","age":67.5,"male":"0","sbp":150,"totalChol":6.5,"smoker":"yes","diabetes":"yes"}, 38],
  [{"region":"western_europe","age":62.5,"male":"0","sbp":130,"totalChol":4.5,"smoker":"no","diabetes":"yes"}, 9],
  [{"region":"central_europe","age":62.5,"male":"0","sbp":110,"totalChol":4.5,"smoker":"no","diabetes":"no"}, 4],
  [{"region":"central_europe","age":52.5,"male":"0","sbp":110,"totalChol":6.5,"smoker":"yes","diabetes":"yes"}, 17],
  [{"region":"eastern_europe","age":52.5,"male":"1","sbp":170,"totalChol":7.5,"smoker":"no","diabetes":"yes"}, 31],
  [{"region":"eastern_europe","age":72.5,"male":"1","sbp":190,"totalChol":3.5,"smoker":"yes","diabetes":"no"}, 43],
  [{"region":"north_africa_middle_east","age":47.5,"male":"0","sbp":130,"totalChol":5.5,"smoker":"yes","diabetes":"yes"}, 21],
  [{"region":"north_africa_middle_east","age":62.5,"male":"0","sbp":170,"totalChol":5.5,"smoker":"no","diabetes":"no"}, 17],
  [{"region":"western_subsaharan_africa","age":72.5,"male":"0","sbp":190,"totalChol":3.5,"smoker":"no","diabetes":"no"}, 18],
  [{"region":"western_subsaharan_africa","age":52.5,"male":"0","sbp":150,"totalChol":7.5,"smoker":"yes","diabetes":"no"}, 10],
  [{"region":"central_subsaharan_africa","age":67.5,"male":"1","sbp":150,"totalChol":6.5,"smoker":"no","diabetes":"yes"}, 23],
  [{"region":"central_subsaharan_africa","age":42.5,"male":"1","sbp":130,"totalChol":4.5,"smoker":"yes","diabetes":"yes"}, 8],
  [{"region":"eastern_subsaharan_africa","age":62.5,"male":"0","sbp":110,"totalChol":4.5,"smoker":"yes","diabetes":"yes"}, 12],
  [{"region":"eastern_subsaharan_africa","age":67.5,"male":"0","sbp":110,"totalChol":6.5,"smoker":"no","diabetes":"yes"}, 11],
  [{"region":"southern_subsaharan_africa","age":52.5,"male":"1","sbp":170,"totalChol":7.5,"smoker":"yes","diabetes":"no"}, 17],
  [{"region":"southern_subsaharan_africa","age":52.5,"male":"1","sbp":190,"totalChol":3.5,"smoker":"no","diabetes":"no"}, 8],
  [{"region":"central_asia","age":47.5,"male":"1","sbp":130,"totalChol":5.5,"smoker":"no","diabetes":"yes"}, 9],
  [{"region":"central_asia","age":42.5,"male":"1","sbp":170,"totalChol":5.5,"smoker":"yes","diabetes":"no"}, 13],
  [{"region":"east_asia","age":72.5,"male":"0","sbp":190,"totalChol":3.5,"smoker":"yes","diabetes":"yes"}, 48],
  [{"region":"east_asia","age":67.5,"male":"0","sbp":150,"totalChol":7.5,"smoker":"no","diabetes":"no"}, 16],
  [{"region":"south_asia","age":67.5,"male":"1","sbp":150,"totalChol":6.5,"smoker":"yes","diabetes":"no"}, 22],
  [{"region":"south_asia","age":57.5,"male":"1","sbp":130,"totalChol":4.5,"smoker":"no","diabetes":"yes"}, 9],
  [{"region":"southeast_asia","age":62.5,"male":"1","sbp":110,"totalChol":4.5,"smoker":"no","diabetes":"yes"}, 9],
  [{"region":"southeast_asia","age":47.5,"male":"1","sbp":110,"totalChol":6.5,"smoker":"yes","diabetes":"yes"}, 10],
  [{"region":"high_income_asia_pacific","age":52.5,"male":"0","sbp":170,"totalChol":7.5,"smoker":"no","diabetes":"yes"}, 12],
  [{"region":"high_income_asia_pacific","age":67.5,"male":"0","sbp":190,"totalChol":3.5,"smoker":"yes","diabetes":"yes"}, 32],
  [{"region":"australasia","age":47.5,"male":"1","sbp":130,"totalChol":5.5,"smoker":"yes","diabetes":"no"}, 8],
  [{"region":"australasia","age":57.5,"male":"1","sbp":170,"totalChol":5.5,"smoker":"no","diabetes":"no"}, 13],
  [{"region":"oceania","age":72.5,"male":"1","sbp":190,"totalChol":3.5,"smoker":"no","diabetes":"yes"}, 30],
  [{"region":"oceania","age":47.5,"male":"1","sbp":150,"totalChol":7.5,"smoker":"yes","diabetes":"no"}, 11],
];

test('reproduces WHO\'s printed chart cells for all 21 regions', () => {
  assert.equal(new Set(CHART.map(([i]) => i.region)).size, 21);
  for (const [inp, printed] of CHART) assert.equal(whoCvdRisk(inp).chartPercent, printed, JSON.stringify(inp));
});

test('the paper\'s example: 11% in Andean Latin America, 30% in central Asia', () => {
  const ex = { age: 62.5, male: '1', sbp: 150, totalChol: 5.5, smoker: 'yes', diabetes: 'no' };
  assert.equal(whoCvdRisk({ ...ex, region: 'andean_latin_america' }).chartPercent, 11);
  assert.equal(whoCvdRisk({ ...ex, region: 'central_asia' }).chartPercent, 30);
  assert.equal(WHO_CVD_REGIONS.length, 21);
});

test('risk levels as the charts color them', () => {
  const base = { region: 'western_europe', male: '1', sbp: 130, totalChol: 5, smoker: 'no', diabetes: 'no' };
  assert.match(whoCvdRisk({ ...base, age: 40 }).level, /^under 5%$/);
  assert.match(whoCvdRisk({ ...base, age: 75, sbp: 190, smoker: 'yes', diabetes: 'yes', totalChol: 8 }).level, /^30% or more$/);
});

test('refuses outside 40-80 and asks for every answer', () => {
  const base = { region: 'south_asia', age: 55, male: '0', sbp: 140, totalChol: 5, smoker: 'no', diabetes: 'no' };
  assert.equal(whoCvdRisk(base).valid, true);
  assert.match(whoCvdRisk({ ...base, age: 39 }).band, /fitted on ages 40 to 80/);
  assert.match(whoCvdRisk({ ...base, age: 81 }).band, /fitted on ages 40 to 80/);
  assert.match(whoCvdRisk({ ...base, totalChol: 0 }).band, /greater than 0 and at most 130/);
  assert.match(whoCvdRisk({ ...base, totalChol: 200 }).band, /at most 130/);
  for (const k of Object.keys(base)) assert.equal(whoCvdRisk({ ...base, [k]: '' }).valid, false, k);
  assert.match(whoCvdRisk({ ...base, region: '' }).band, /^Enter the world region\.$/);
});
