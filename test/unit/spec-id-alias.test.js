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

// A RATCHET, not a budget. 55 candidates await a human read; the number may only
// go down as they are judged. It rising means a spec introduced a new way of
// writing a live tile's name, which is the thing that caused the duplicate --
// so that is worth failing over even though none of the 55 is itself a defect.
const MAX_UNJUDGED = 55;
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
