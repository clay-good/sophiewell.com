// spec-v128 2.4: Standard Kt/V (Leypoldt 2003, FHN fixed-volume form). eKt/V =
// spKt/V x t/(t+35) (Tattersall, minutes); stdKt/V = (10080 x (1 - e^-eKtV)/t) /
// ((1 - e^-eKtV)/eKtV + 10080/(N x t) - 1). KDOQI 2015 weekly target >= 2.1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stdKtv } from '../../lib/renal-v128.js';

test('thrice-weekly worked example: spKt/V 1.4, 240 min, 3/wk -> 2.18 (adequate)', () => {
  const r = stdKtv({ spKtv: 1.4, minutes: 240, sessions: 3 });
  assert.equal(r.valid, true);
  assert.equal(r.std, 2.18);
  assert.equal(r.ekt, 1.22);
  assert.equal(r.abnormal, false);
  // spec-v2029: KDOQI 2015 guideline 3.3 (reprinted, Indian J Nephrol 2021, PMC8240937): "Target
  // standard Kt/V of 2.3 per week, with a minimum of 2.1". 2.1 is the floor, not the target.
  assert.match(r.band, /meets the 2\.1\/week minimum but is below the 2\.3\/week target/);
});

test('boundary companion: spKt/V 1.2, 240 min, 3/wk -> 2.00 (below target)', () => {
  const r = stdKtv({ spKtv: 1.2, minutes: 240, sessions: 3 });
  assert.equal(r.std, 2);
  assert.equal(r.abnormal, true);
  assert.match(r.band, /below the 2\.1\/week minimum/);
});

test('spec-v2029: at or above 2.3 meets the KDOQI target', () => {
  const r = stdKtv({ spKtv: 1.0, minutes: 180, sessions: 6 });
  assert.ok(r.std >= 2.3);
  assert.match(r.band, /meets the KDOQI 2015 target of 2\.3\/week/);
});

test('more frequent schedule raises the weekly standard Kt/V', () => {
  const thrice = stdKtv({ spKtv: 1.0, minutes: 180, sessions: 3 }).std;
  const daily = stdKtv({ spKtv: 1.0, minutes: 180, sessions: 6 }).std;
  assert.ok(daily > thrice);
});

test('overflow-safe / guarded inputs', () => {
  const big = stdKtv({ spKtv: 50, minutes: 240, sessions: 3 });
  assert.equal(Number.isFinite(big.std), true);
  assert.equal(stdKtv({}).valid, false);
  assert.equal(stdKtv('x').valid, false);
});

// spec-v1746: an entered value outside the range read as blank and was asked for again.
test('spec-v1746: std-ktv names the range of an impossible entry and still asks for a blank one', () => {
  const ex = { spKtv: 1.4, minutes: 240, sessions: 3 };
  assert.equal(stdKtv(ex).valid, true);
  for (const k of Object.keys(ex)) {
    const r = stdKtv({ ...ex, [k]: -999999 });
    assert.equal(r.valid, false);
    assert.match(r.message, /must be greater than 0/);
    assert.match(stdKtv({ ...ex, [k]: '' }).message, /^Enter the single-pool Kt\/V/);
  }
});

// spec-v2037: a standard Kt/V of 2.0996 rounded to 2.10 and read as meeting the 2.1/week minimum.
test('v2037: a dose just under 2.1 is below the minimum and prints below 2.1', async () => {
  const { stdKtv } = await import('../../lib/renal-v128.js');
  const r = stdKtv({ spKtv: 1.3045, minutes: 240, sessions: 3 });
  assert.equal(r.abnormal, true);
  assert.ok(r.std < 2.1, `printed ${r.std}`);
  assert.match(r.band, /below the 2\.1\/week minimum/);
});
