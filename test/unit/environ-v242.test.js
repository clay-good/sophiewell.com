// spec-v242: worked examples for the environmental heat / cold indices. Formulas
// spec-v97 verified (Rothfusz/NOAA; Masterton 1979; JAG/TI 2001; Yaglou & Minard
// 1957).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heatIndex, humidex, windChill, wbgt } from '../../lib/environ-v242.js';

test('heat-index: Rothfusz danger band', () => {
  const r = heatIndex({ tempF: 90, humidity: 70 });
  assert.equal(r.score, 105.9);
  assert.equal(r.abnormal, true);
});
test('heat-index: cool conditions use simple formula', () => {
  const r = heatIndex({ tempF: 75, humidity: 40 });
  assert.equal(r.abnormal, false);
});

test('humidex: some discomfort', () => {
  const r = humidex({ tempC: 30, dewpointC: 20 });
  assert.equal(r.score, 37.6);
});
test('humidex: dewpoint cannot exceed air temp', () => {
  assert.equal(humidex({ tempC: 20, dewpointC: 25 }).valid, false);
});

test('wind-chill: 2001 equation', () => {
  const r = windChill({ tempC: -10, windKmh: 30 });
  assert.equal(r.score, -19.5);
});
test('wind-chill: severe cold high frostbite risk', () => {
  const r = windChill({ tempC: -30, windKmh: 40 });
  assert.equal(r.abnormal, true);
});

test('spec-v2026: wind chill refuses calm air and air above 10 C (NWS: defined only at or below 50 F, wind above 3 mph)', () => {
  const calm = windChill({ tempC: -20, windKmh: 0 });
  assert.equal(calm.valid, false);
  assert.match(calm.message, /^Enter a wind speed above 4\.8 km\/h/);
  assert.equal(windChill({ tempC: -20, windKmh: 4.8 }).valid, false);
  assert.equal(windChill({ tempC: -20, windKmh: 5 }).valid, true);
  const warm = windChill({ tempC: 15, windKmh: 30 });
  assert.equal(warm.valid, false);
  assert.match(warm.message, /^Enter an air temperature of 10 C or below/);
  assert.equal(windChill({ tempC: 10, windKmh: 30 }).valid, true);
});

test('wbgt: outdoor weighted average', () => {
  const r = wbgt({ setting: 'outdoor', naturalWetBulb: 25, globe: 35, dryBulb: 30 });
  assert.equal(r.score, 27.5);
});
test('wbgt: the result names its unit, and an out-of-range temperature is not asked for again', () => {
  const r = wbgt({ setting: 'outdoor', naturalWetBulb: 25, globe: 35, dryBulb: 30 });
  assert.equal(r.band, "Wet-bulb globe temperature 27.5 °C (81.5 °F; outdoor/sun). Read it against your program's own work-rest table; this tool does not apply one.");
  // spec-v2016: the answer told the reader to map it to work-rest flags that the tool never showed.
  assert.doesNotMatch(r.band + r.note, /work-rest activity flags|mapped to ACGIH/);
  // A Fahrenheit reading typed as Celsius: the old message was "Enter ..." for a value already entered.
  assert.match(wbgt({ setting: 'outdoor', naturalWetBulb: 25, globe: 35, dryBulb: 95 }).message, /dry-bulb temperature must be between -20 and 70 °C/);
  assert.match(wbgt({ setting: 'outdoor', naturalWetBulb: 25, dryBulb: 30 }).message, /^Enter the globe temperature/);
  assert.equal(wbgt({ setting: 'indoor', naturalWetBulb: 25, dryBulb: 30 }).valid, true, 'indoor needs no globe temperature');
});
test('wbgt: indoor drops globe term', () => {
  const r = wbgt({ setting: 'indoor', naturalWetBulb: 25, dryBulb: 30 });
  assert.equal(r.score, 26.5); // 0.7*25 + 0.3*30
});

// spec-v1649: the band named an integer range ("30-39") its comparison does not use.
test('humidex: a value between 39 and 40 is labelled with the interval it falls in', () => {
  let seen = false;
  for (let t = 30; t <= 36; t += 0.1) for (let d = 15; d <= 26; d += 0.1) {
    const r = humidex({ tempC: +t.toFixed(1), dewpointC: +d.toFixed(1) });
    if (!r.valid || !(r.score > 39 && r.score < 40)) continue;
    seen = true;
    assert.match(r.band, /some discomfort \(30 to under 40\)/);
  }
  assert.ok(seen, 'the sweep reached a humidex between 39 and 40');
});
