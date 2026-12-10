// spec-v1924: the nine source blocks must still be true.
//
// spec-v1923 found that one of them never was: SCORE2-Diabetes is open access,
// and a title-based search had hidden it for days while the row said "not in
// PMC". This test re-asks the question by DOI, which is the part that failed --
// searching by author and title returns confident impostors (a 2019 CMR paper
// for the Seattle Heart Failure Model, a geriatric rehabilitation study for the
// PG-SGA).
//
// Two kinds of failure, both worth having:
//   - a DOI that no longer returns the paper it is recorded against, which means
//     the registry has drifted off its source;
//   - a source that has BECOME open, which is good news and a to-do.
//
// A lookup that cannot be made is not a failure. The probe skips unreachable
// DOIs and says how many, so an offline run reports nothing rather than
// reddening the tree over a network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

// spec-v1930: the probe makes nine sequential DOI lookups, and a KILLED run is
// not a finding.
//
// This test used to assert the probe exited 0 within two minutes. Run on its own
// that is generous; run inside the full suite it timed out, spawnSync returned a
// null status, and the suite went red over a slow network. The probe itself was
// written so that a DOI it cannot reach fails nothing -- and then the test around
// it failed anyway, which put the hole straight back. Only a POSITIVE answer
// counts here: a run that did not finish, or printed no reach line, is a run that
// told us nothing.
// And it does not run in CI at all.
//
// It turned main red at 59666ffd6, timing out on a throttled runner, and that was
// the predictable end of a decision this file got wrong: spec-v1926 had already
// established that a check needing the network is kept OUT of the chain, because
// a publisher's bad afternoon must not fail a change that has nothing to do with
// it. This test made nine Europe PMC calls on every CI run. A block becoming open
// is a quarterly event; the full suite runs here before every push, which is
// where this question gets asked now.
function run() {
  if (process.env.CI) return null;
  const r = spawnSync(process.execPath, ['--no-warnings', 'scripts/probe-source-block-stale.mjs'],
    { encoding: 'utf8', timeout: 240000 });
  if (r.status === null) return null; // killed on the timeout: no answer, not a failure
  assert.equal(r.status, 0, `the probe crashed: ${(r.stderr || '').slice(0, 300)}`);
  return { out: r.stdout || '', err: r.stderr || '' };
}

test('spec-v1924: every recorded source block still holds', (t) => {
  const r = run();
  if (!r) {
    // Reported as SKIPPED, not passed: in CI, or on a run the timeout killed,
    // this test checked nothing, and a green tick saying otherwise is the kind
    // of false comfort spec-v1930 was about.
    t.skip(process.env.CI ? 'asks Europe PMC: run it locally' : 'the probe was killed before it answered');
    return;
  }
  const { out, err } = r;
  const reach = /Reach: (\d+) of (\d+) blocked source\(s\) checked by DOI/.exec(err);
  if (!reach) return; // no reach line: the probe did not get far enough to say anything
  if (Number(reach[1]) === 0) return; // nothing reachable: nothing to assert

  const rows = out.split('\n').filter((l) => l.includes('\t'));
  assert.deepEqual(rows, [], 'a recorded source block no longer describes its source. If a model has '
    + 'become open, that is work to do: build it, or re-specify the row the way spec-v1923 did:\n'
    + rows.join('\n'));
});

test('spec-v1924: the registry covers every blocked tool, and says why', () => {
  const src = spawnSync(process.execPath, ['-e',
    'process.stdout.write(require("fs").readFileSync("scripts/probe-source-block-stale.mjs","utf8"))'],
  { encoding: 'utf8' }).stdout || '';
  for (const id of ['garvan-fracture', 'ukpds-risk', 'advance-cvd', 'seattle-hf', 'ipss-m-mds',
    'p-mods', 'balad-2', 'pg-sga', 'score2-diabetes']) {
    assert.ok(src.includes(`id: '${id}'`), `${id} is blocked but not in the registry`);
  }
  // Every entry carries a reason: a block with no stated cause is the thing
  // spec-v1913 found twice -- a row nobody could check.
  const whys = [...src.matchAll(/why: '([^']{20,})/g)].length + [...src.matchAll(/why: '[^']*'\s*\+/g)].length;
  assert.ok(whys >= 9, `only ${whys} blocks state a reason; each one must`);
});
