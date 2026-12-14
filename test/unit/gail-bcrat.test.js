// spec-v1998: the Gail model (NCI BCRAT). Every case below was posted to NCI's own calculator
// (bcrisktool.cancer.gov) on 2026-12-14; the expected figures are its answers:
// [5-year, 5-year average, lifetime to 90, lifetime average].
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gailBcrat } from '../../lib/nottingham-npi-v330.js';

const NCI = [
  [{"age": 56, "race": "white", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "yes", "menarche": "under-12", "firstBirth": "25-29", "relatives": "0"}, [1.5, 1.5, 9.7, 10]],
  [{"age": 81, "race": "black", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "unknown", "menarche": "under-12", "firstBirth": "25-29", "relatives": "0"}, [1.6, 1.6, 2.3, 2.4]],
  [{"age": 51, "race": "hispanic-us", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "unknown", "menarche": "under-12", "firstBirth": "under-20", "relatives": "0"}, [0.9, 1.2, 6.8, 8.7]],
  [{"age": 48, "race": "hispanic-foreign", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "yes", "menarche": "under-12", "firstBirth": "none", "relatives": "0"}, [1.2, 0.7, 13.4, 7.3]],
  [{"age": 66, "race": "chinese", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "yes", "menarche": "under-12", "firstBirth": "25-29", "relatives": "0"}, [0.9, 0.9, 3.9, 3.8]],
  [{"age": 82, "race": "japanese", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "no", "menarche": "under-12", "firstBirth": "under-20", "relatives": "0"}, [0.8, 1.3, 1, 1.7]],
  [{"age": 83, "race": "filipino", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "no", "menarche": "under-12", "firstBirth": "none", "relatives": "0"}, [0.8, 0.8, 1, 1]],
  [{"age": 73, "race": "hawaiian", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "no", "menarche": "under-12", "firstBirth": "under-20", "relatives": "0"}, [1.6, 2.8, 3.2, 5.4]],
  [{"age": 54, "race": "pacific-islander", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "unknown", "menarche": "under-12", "firstBirth": "none", "relatives": "0"}, [1.1, 1.1, 6, 5.9]],
  [{"age": 35, "race": "other-asian", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "no", "menarche": "under-12", "firstBirth": "25-29", "relatives": "0"}, [0.2, 0.2, 5.5, 5.5]],
  [{"age": 45, "race": "american-indian", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "unknown", "menarche": "under-12", "firstBirth": "25-29", "relatives": "0"}, [1, 1, 11.6, 11.9]],
  [{"age": 77, "race": "unknown", "priorBreastCancer": "no", "geneticRisk": "no", "biopsy": "no", "biopsyCount": "1", "atypia": "no", "menarche": "under-12", "firstBirth": "25-29", "relatives": "0"}, [2.1, 2.2, 4.1, 4.1]],
];

test('matches NCI\'s calculator for one case per race option', () => {
  assert.equal(NCI.length, 12);
  for (const [inp, want] of NCI) {
    const r = gailBcrat(inp);
    assert.deepEqual([r.fiveYear, r.fiveYearAvg, r.lifetime, r.lifetimeAvg], want, JSON.stringify(inp));
  }
});

const base = { age: 40, race: 'white', priorBreastCancer: 'no', geneticRisk: 'no', biopsy: 'yes', biopsyCount: '1', atypia: 'no', menarche: '12-13', firstBirth: '25-29', relatives: '1' };

test('NCI\'s worked example', () => {
  const r = gailBcrat(base);
  assert.deepEqual([r.fiveYear, r.fiveYearAvg, r.lifetime, r.lifetimeAvg], [1.7, 0.6, 22.6, 12.4]);
});

test('refuses where the model does not apply, and asks for each answer', () => {
  assert.match(gailBcrat({ ...base, priorBreastCancer: 'yes' }).band, /does not apply/);
  assert.match(gailBcrat({ ...base, geneticRisk: 'yes' }).band, /does not apply/);
  assert.equal(gailBcrat({ ...base, age: 34 }).valid, false);
  assert.equal(gailBcrat({ ...base, age: 86 }).valid, false);
  assert.equal(gailBcrat({ ...base, age: '' }).valid, false);
  assert.match(gailBcrat({ ...base, age: 39.5 }).band, /whole years/);
  assert.match(gailBcrat({ ...base, age: 86 }).band, /must be between 35 and 85/);
  for (const k of ['priorBreastCancer', 'geneticRisk', 'race', 'biopsy', 'menarche', 'firstBirth', 'relatives']) {
    assert.equal(gailBcrat({ ...base, [k]: '' }).valid, false, k);
  }
  assert.equal(gailBcrat({ ...base, biopsyCount: '' }).valid, false);
  assert.equal(gailBcrat({ ...base, biopsy: 'no', biopsyCount: '' }).valid, true);
});

test('unknown answers are named', () => {
  const r = gailBcrat({ ...base, menarche: 'unknown', relatives: 'unknown' });
  assert.deepEqual(r.unknown, ['age at first period', 'relatives with breast cancer']);
  assert.match(r.band, /Entered as unknown: age at first period, relatives with breast cancer; the model reads each as NCI does\.$/);
});

test('a whole-number risk still prints one decimal, as NCI shows it', () => {
  const r = gailBcrat({ ...base, relatives: 'unknown' });
  assert.equal(r.fiveYear, 1);
  assert.match(r.band, /^5-year risk of invasive breast cancer 1\.0% /);
});
