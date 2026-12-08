// A refusal for an out-of-range value ends on the house sentence, "Check the value entered."
// (lib/num.js rangeFault), or opens by asking for the value. A hand-worded one ("Candidate age must be
// from 18 to 99 years.") reads to the e2e partial-answer sweep as a result shown while a required input
// is unset: epts-score failed CI that way on 2026-12-07, and 29 refusals in other tools were worded the
// same, as were 91 more that said a value "is outside a plausible range", "is out of range" or "cannot be
// negative" and stopped. This keeps new ones from drifting.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const LIB = new URL('../../lib/', import.meta.url);

// Messages that say "must be" about something other than a range the reader typed.
const NOT_A_RANGE = new Map([
  ['ca-eoloa-timeline-v1392.js', 'asks for the first request date; "at least 48 hours later" is the rule'],
  ['prague-barrett-v365.js', 'an order between two entries (M at least C), not a range'],
]);

test('every out-of-range refusal in lib/ ends on "Check the value entered." or asks for the value', () => {
  const RANGE = /message: (['`])((?:(?!\1).)*(?:must be (?:from|between|at least|at most)|is outside (?:a plausible range|its range) of|is out of range|cannot be negative)(?:(?!\1).)*)\1/g;
  const bad = [];
  for (const f of readdirSync(LIB).filter((n) => n.endsWith('.js')).sort()) {
    if (NOT_A_RANGE.has(f)) continue;
    const text = readFileSync(new URL(f, LIB), 'utf8');
    for (const m of text.matchAll(RANGE)) {
      const msg = m[2].trim();
      // It asks: ends on the house sentence, opens on an imperative, or says what to enter or leave blank.
      if (/check the values? entered\.?$/i.test(msg) || /^(Enter|Choose|Answer)\b/.test(msg) || /\b(Enter|Leave it blank|leave it blank)\b/.test(msg)) continue;
      bad.push(`${f}: ${msg.slice(0, 100)}`);
    }
  }
  assert.deepEqual(bad, [], 'word these with inputFault/gradeFault from lib/num.js, or end them on "Check the value entered."');
});
