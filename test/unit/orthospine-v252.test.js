// spec-v252: worked examples for the orthopedic / spine radiographic ratios.
// Ratios/scores spec-v97 verified (Insall & Salvati 1971; Pavlov & Torg 1987;
// Meyerding 1932; Beighton 1973).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { insallSalvati, torgPavlov, meyerdingSpondylolisthesis, beightonHypermobility } from '../../lib/orthospine-v252.js';

test('insall-salvati: patella alta', () => {
  const r = insallSalvati({ tendon: 5.0, patella: 4.0 });
  assert.equal(r.score, 1.25);
  assert.match(r.band, /alta/);
});
test('insall-salvati: normal range', () => {
  const r = insallSalvati({ tendon: 4.0, patella: 4.0 });
  assert.equal(r.score, 1);
  assert.equal(r.abnormal, false);
});

test('torg-pavlov: <= 0.8 stenosis', () => {
  const r = torgPavlov({ canal: 12, body: 17 });
  assert.equal(r.score, 0.71);
  assert.equal(r.abnormal, true);
});

test('meyerding: grade II', () => {
  const r = meyerdingSpondylolisthesis({ displacement: 14, width: 40 }); // 35%
  assert.equal(r.score, 2);
  assert.match(r.band, /II/);
});
test('meyerding: grade I low-grade', () => {
  const r = meyerdingSpondylolisthesis({ displacement: 8, width: 40 }); // 20%
  assert.equal(r.score, 1);
  assert.equal(r.abnormal, false);
});

test('beighton: >= 5 hypermobile', () => {
  const r = beightonHypermobility({ finger5R: true, finger5L: true, thumbR: true, thumbL: true, elbowR: true });
  assert.equal(r.score, 5);
  assert.equal(r.abnormal, true);
});
test('beighton: below threshold', () => {
  const r = beightonHypermobility({ finger5R: true, thumbR: true });
  assert.equal(r.score, 2);
  assert.equal(r.abnormal, false);
});

// spec-v2016: each ratio was rounded to two decimals BEFORE it was banded, so a measured value just past a
// cutoff was printed on the cutoff and banded on the wrong side of it.
test('insall-salvati: 0.7975 is patella baja, not rounded up to a normal 0.8', () => {
  const r = insallSalvati({ tendon: 31.9, patella: 40 });
  assert.match(r.band, /baja/);
  assert.equal(r.abnormal, true);
  assert.ok(r.score < 0.8, `printed ${r.score}`);
});
test('torg-pavlov: 0.804 is above the 0.8 line, not rounded down to stenosis', () => {
  const r = torgPavlov({ canal: 12.06, body: 15 });
  assert.equal(r.abnormal, false);
  assert.match(r.band, /not stenotic/);
  assert.ok(r.score > 0.8, `printed ${r.score}`);
  assert.equal(torgPavlov({ canal: 12, body: 15 }).abnormal, true, 'exactly 0.8 is still stenotic (<= 0.8)');
});
test('meyerding: a slip just over 25% is grade II, and the printed percent shows it', () => {
  const r = meyerdingSpondylolisthesis({ displacement: 10.001, width: 40 });
  assert.equal(r.score, 2);
  assert.doesNotMatch(r.band, / 25% /);
  assert.equal(meyerdingSpondylolisthesis({ displacement: 10, width: 40 }).score, 1, 'exactly 25% is grade I');
});
