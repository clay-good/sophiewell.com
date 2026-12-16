// lib/state-calendar.js works out daylight saving from the rule (second Sunday in March, first Sunday in
// November), and the legal-hold deadlines rest on it. This holds that arithmetic to an independent answer:
// the IANA time-zone database that ships with Node, in a zone for each of the four states.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addHours, elapsedHours, formatDateTime, isAmbiguousWallTime, isNonexistentWallTime, parseDateTime,
} from '../../lib/state-calendar.js';

const HOUR = 3600000;
const YEARS = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035];
// NY and NJ share a zone; most of Texas is Central.
const ZONES = ['America/New_York', 'America/Chicago', 'America/Los_Angeles'];

const formatters = new Map(ZONES.map((zone) => [zone, new Intl.DateTimeFormat('en-US', {
  timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
})]));

// The wall clock in a zone at a real instant, on the calendar's own UTC-anchored scale.
function wallAt(zone, instant) {
  const p = Object.fromEntries(formatters.get(zone).formatToParts(instant).map((x) => [x.type, Number(x.value)]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
}

// Every real instant at which a zone's clock shows this wall time: none in the skipped hour, two in the
// repeated one, earliest first. US offsets run from 4 to 8 hours behind UTC.
function instantsOf(zone, wall) {
  const out = [];
  for (let offset = 4; offset <= 8; offset += 1) {
    const t = wall + offset * HOUR;
    if (wallAt(zone, t) === wall) out.push(t);
  }
  return out;
}

// Half-hour steps over the three days around each clock change, and one ordinary day in each season.
function wallTimes(year) {
  const out = [];
  const days = (month, first, count) => {
    const t0 = Date.UTC(year, month - 1, first);
    for (let t = t0; t < t0 + count * 24 * HOUR; t += HOUR / 2) out.push(t);
  };
  const sunday = (month, nth) => {
    const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    return 1 + ((7 - first) % 7) + (nth - 1) * 7;
  };
  days(3, sunday(3, 2) - 1, 3);
  days(11, sunday(11, 1), 2);
  days(10, 31, 1);
  days(1, 15, 1);
  days(7, 15, 1);
  return out;
}

test('the skipped and repeated hours are the ones the time-zone database has', () => {
  let skipped = 0;
  let repeated = 0;
  for (const year of YEARS) {
    for (const wall of wallTimes(year)) {
      for (const zone of ZONES) {
        const n = instantsOf(zone, wall).length;
        const at = `${zone} ${formatDateTime(wall)}`;
        assert.equal(isNonexistentWallTime(wall), n === 0, `${at} skipped`);
        assert.equal(isAmbiguousWallTime(wall), n === 2, `${at} repeated`);
        if (n === 0) skipped += 1;
        if (n === 2) repeated += 1;
      }
    }
  }
  // Two half-hours a year in each zone, so the walk is known to have reached both changes every year.
  assert.equal(skipped, 2 * YEARS.length * ZONES.length);
  assert.equal(repeated, 2 * YEARS.length * ZONES.length);
});

test('a deadline counted in hours lands where the time-zone database puts it', () => {
  for (const year of YEARS) {
    for (const wall of wallTimes(year)) {
      for (const zone of ZONES) {
        const [start] = instantsOf(zone, wall);
        if (start === undefined) continue;
        for (const hours of [1, 2, 12, 24, 48, 72]) {
          assert.equal(addHours(wall, hours).end, formatDateTime(wallAt(zone, start + hours * HOUR)), `${zone} ${formatDateTime(wall)} + ${hours} h`);
        }
      }
    }
  }
});

test('elapsed hours agree with the time-zone database, a repeated hour read as its first occurrence', () => {
  for (const year of YEARS) {
    const walls = wallTimes(year).filter((w) => !isNonexistentWallTime(w));
    for (const zone of ZONES) {
      for (let i = 0; i + 60 < walls.length; i += 1) {
        const [a] = instantsOf(zone, walls[i]);
        const [b] = instantsOf(zone, walls[i + 60]);
        assert.equal(elapsedHours(walls[i], walls[i + 60]), (b - a) / HOUR, `${zone} ${formatDateTime(walls[i])} to ${formatDateTime(walls[i + 60])}`);
      }
    }
  }
});

test('a start in the skipped hour is read as the moment after the change, and says so', () => {
  const { end, caveats } = addHours('2027-03-14T02:30', 0);
  assert.equal(end, '2027-03-14T03:30');
  assert.match(caveats.join(' '), /hour skipped when clocks spring forward/);
  assert.equal(formatDateTime(parseDateTime('2027-03-14T02:30')), '2027-03-14T02:30');
});
