// spec-v1926: a check kept out of the lint chain must say what it last covered.
//
// Two sweeps in this repo answer questions that need the network, so neither
// belongs in `npm run lint`: a publisher outage must not fail CI for a change
// that has nothing to do with it. The cost is that nothing re-runs them, and a
// sweep nobody re-runs stops being a fact and becomes a memory.
//
// spec-v1925 found what that looks like. check-citation-agreement.mjs said "every
// link in the catalog now opens the paper its citation names" -- true of the 1,627
// links it saw, written in a catalog that now has 2,824, and nothing in the repo
// could tell the difference.
//
// So the rule is a class rule, not a patch on one script: any script that declares
// itself out of the lint chain carries a watermark, and the catalog may outgrow it
// only so far. A failure here does NOT mean a link is wrong. It means nobody has
// asked lately.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const DECLARES_OUT = /not part of `npm run lint`/i;

function declaredSweeps() {
  return readdirSync('scripts').filter((f) => f.endsWith('.mjs'))
    .filter((f) => DECLARES_OUT.test(readFileSync(`scripts/${f}`, 'utf8')));
}

test('spec-v1926: the sweeps kept out of the lint chain are the ones we know about', () => {
  // Not a guess at which scripts need the network: each of these says so itself.
  assert.deepEqual(declaredSweeps().sort(),
    ['check-citation-agreement.mjs', 'check-citation-links.mjs'],
    'a sweep has been added or removed. A new one needs a watermark; see this file.');
});

test('spec-v1926: and each one records what it covered, and when', async () => {
  for (const f of declaredSweeps()) {
    const mod = await import(`../../scripts/${f}`);
    assert.ok(mod.LAST_SWEEP, `${f} is out of the lint chain but records no LAST_SWEEP`);
    const { date } = mod.LAST_SWEEP;
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(date), `${f}: LAST_SWEEP.date must be ISO, got ${date}`);
    const covered = Object.entries(mod.LAST_SWEEP).filter(([k]) => k !== 'date');
    assert.ok(covered.length > 0 && covered.every(([, v]) => Number.isInteger(v) && v > 0),
      `${f}: LAST_SWEEP must count what it covered, got ${JSON.stringify(mod.LAST_SWEEP)}`);
    assert.ok(Number.isInteger(mod.MAX_UNSWEPT) && mod.MAX_UNSWEPT > 0,
      `${f}: MAX_UNSWEPT must say how far the catalog may drift before a re-run`);
  }
});

test('spec-v1926: the liveness sweep still covers the catalog', async () => {
  const { linkPairs, LAST_SWEEP, MAX_UNSWEPT } = await import('../../scripts/check-citation-links.mjs');
  const today = linkPairs().length;
  assert.ok(today - LAST_SWEEP.links <= MAX_UNSWEPT,
    `${today - LAST_SWEEP.links} source links have been added since the sweep of ${LAST_SWEEP.date} `
    + `(${LAST_SWEEP.links}), past the ${MAX_UNSWEPT} allowed. This does not mean a link is dead -- it `
    + 'means nobody has checked. Run node scripts/check-citation-links.mjs and update LAST_SWEEP.');
});
