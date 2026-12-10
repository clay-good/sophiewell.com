// spec-v1917: an absent spec id is not a gap.
//
// spec-v1915 built a duplicate of the live Edmonton Frail Scale because
// spec-v203 writes it `edmonton-frail` while the catalog holds
// `edmonton-frail-scale`, and the absence check that cleared it printed only six
// rows. These tests hold the check that was missing, and the shape of the
// mistake, so neither can come back quietly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const PROBE = 'scripts/probe-spec-id-alias.mjs';

function run(args = []) {
  const r = spawnSync(process.execPath, ['--no-warnings', PROBE, ...args], { encoding: 'utf8' });
  assert.equal(r.status, 0, `the probe did not run: ${(r.stderr || '').slice(0, 300)}`);
  return { out: r.stdout || '', err: r.stderr || '' };
}

// The one that matters: the check that would have stopped the duplicate.
test('the id a spec uses for a live tile resolves to that tile', () => {
  const { out } = run(['--id=edmonton-frail']);
  assert.match(out, /^PROVEN\tedmonton-frail\tis edmonton-frail-scale\b/m,
    'the probe must resolve a spec\'s shorthand to the live tile it names');
});

// spec-v1919: the id-stem rule is blind to a tile that shipped under a different
// name, and spec-v1918 published eight "real absences" on its word alone. Two
// were live: digifab-dosing and urine-osmolal-gap. The pre-build check has to
// consult the live NAMES, or it recommends exactly the build that caused this.
test('an id a live tile shipped under a different name is still caught', () => {
  for (const [id, expected] of [['digoxin-fab-dose', 'digifab-dosing'],
    ['urine-osm-gap', 'urine-osmolal-gap']]) {
    const { out } = run([`--id=${id}`]);
    assert.match(out, new RegExp(`^NAME-MATCH\\t${id}\\tmaybe ${expected} `, 'm'),
      `${id} shares no hyphenated token with ${expected}; only the live NAME connects them`);
  }
});

// spec-v1921: the name rule stems both sides, and the stem is load-bearing in a
// way nothing recorded. `/(ing|ed|es|s)$/` turns "bed" into "b", and a one-letter
// stem prefix-matches every word starting with b -- an exploratory version of
// this rule without the length guard paired "Berg Balance Scale" with three
// unrelated tiles that merely contain "Bed". The guard that stops it is
// `a.length >= 3 && b.length >= 3`, and dropping it would keep the pinned
// digoxin case passing while the noise came back silently.
//
// Asserted on the OUTPUT, not the source, so it holds however the rule is
// rewritten: every word of a matched id must share a stem of at least three
// characters with some word of the live name it was matched to.
test('a name match never rests on a one- or two-letter stem', () => {
  const { out } = run();
  const stem = (x) => x.replace(/(ing|ed|es|s)$/, '');
  const words = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  const rows = out.split('\n').filter((l) => l.startsWith('NAME-MATCH\t'));
  assert.ok(rows.length >= 80, `only ${rows.length} name-match rows to check`);
  for (const r of rows) {
    const m = /^NAME-MATCH\t([a-z0-9-]+)\tmaybe [a-z0-9-]+ \("(.+?)"\)/.exec(r);
    assert.ok(m, `unparsable name-match row: ${r.slice(0, 90)}`);
    const nameStems = words(m[2]).map(stem);
    for (const w of words(m[1]).filter((x) => x.length >= 2)) {
      const s = stem(w);
      const ok = nameStems.some((n) => s.length >= 3 && n.length >= 3
        && (s.startsWith(n) || n.startsWith(s)));
      assert.ok(ok, `${m[1]} was matched to "${m[2]}" on the word "${w}", which shares no `
        + 'stem of three characters or more -- the length guard has been dropped');
    }
  }
});

// A ratchet on the name rule's own population, so it cannot quietly stop
// matching. These are hints awaiting a read, not defects.
test('the name rule keeps matching', () => {
  const { out } = run();
  const m = /^name matches outside those candidates: (\d+)$/m.exec(out);
  assert.ok(m, 'the probe must print its name-match count');
  assert.ok(Number(m[1]) >= 80, `only ${m[1]} name matches; the rule stopped working`);
});

// A proof that cannot be checked is not a proof: every tile the probe names as
// the real one has to be in the catalog.
test('every PROVEN target is a live tile', async () => {
  const { REGISTRY, UNEXPOSED } = await import('../../mcp/catalog.js');
  const live = new Set([...REGISTRY.keys(), ...(UNEXPOSED instanceof Map ? UNEXPOSED.keys() : [])]);
  const { out } = run();
  const rows = out.split('\n').filter((l) => l.startsWith('PROVEN\t'));
  assert.ok(rows.length >= 40, `only ${rows.length} proven rows; the name match stopped working`);
  for (const r of rows) {
    const id = /\tis ([a-z0-9-]+) \(/.exec(r);
    assert.ok(id, `unparsable proven row: ${r}`);
    assert.ok(live.has(id[1]), `${r} names ${id[1]}, which is not in the catalog`);
  }
});

// A RATCHET, now at zero: spec-v1918 read all 55 and recorded what each one is.
// Any new row means a spec has named a live tile by an id nobody has judged --
// the condition that caused the duplicate -- so it fails until someone reads it
// and writes down which of the five kinds it is.
const MAX_UNJUDGED = 0;
test('no new unread alias candidate appears', () => {
  const { out } = run();
  const m = /^unjudged alias candidates: (\d+)$/m.exec(out);
  assert.ok(m, 'the probe must print its unjudged count');
  assert.ok(Number(m[1]) <= MAX_UNJUDGED,
    `${m[1]} unread alias candidates, over the ratchet of ${MAX_UNJUDGED}. A spec has named a live `
    + 'tile by a new id, or a tile was renamed. Judge it in the finder rather than raising this cap');
});

// Reach, on the population and not the sample (spec-v1916).
test('the probe still reads every spec', () => {
  const { err } = run();
  const m = /Reach: (\d+) absent ids named across every spec, of which (\d+) have a live tile/.exec(err);
  assert.ok(m, `the probe must print its reach: ${err.slice(0, 200)}`);
  assert.ok(Number(m[1]) >= 900, `only ${m[1]} absent ids seen; the spec scan stopped matching`);
  assert.ok(Number(m[2]) >= 90, `only ${m[2]} candidates; the near-miss rule stopped matching`);
});
