// spec-v1934: the omitted-item ledger, kept honest.
//
// `scripts/probe-omitted-item.mjs` drops one answered field at a time from every
// calculator's worked example and asks whether the agent's answer moved without the
// tile asking for the value or saying it was missing. It is DRIVEN, not grepped, and
// it has been a report since spec-v1073 -- which meant that reading a row bought
// nothing: the next session saw the same count and started again. Twenty rows are
// now judged (docs/spec-v1934.md to docs/spec-v1937.md) and 53 are not -- and spec-v1936
// records that no tenth gap word will shrink them: that vein is measured out. spec-v1937
// adds the one property of the remainder worth carrying: NOT ONE of the open rows flips
// `abnormal` from true to false. Every one moves a number or drops a clause. It still
// holds, because the open set has only ever shrunk.
//
// 84 of them were open until spec-v1942, when 31 turned out not to be rows at all. This
// probe exempts "a dependent line that simply disappears" -- its own category two -- and
// the test for it walked the keys of the DROPPED reading, so it saw a line set to `null`
// and could not see a line whose key was GONE. anion-gap drops the albumin its label calls
// "optional; omit for the uncorrected gap" and `correctedAnionGap` goes from 16 to
// undefined, not to null. All 31 were then read: 19 lose only vanished values, 9 lose a
// clause from a sentence, and 3 answer a narrower question on an optional field -- one of
// them, lvh-criteria, naming the absent lead in `sokolowMissingLead`.
//
// It is NOT in test/unit/finder-ledgers.test.js, and should not be until those 53 are
// each fixed or judged: that harness requires every finding to be zero-or-judged, and
// adding a finder with a hundred open rows would mean weakening the harness to fit it.
//
// What CAN be held today is the pair of claims that do not depend on the open rows:
//
//   - no judged reason describes a row the drive no longer reaches. A reason that
//     outlives its row reads as coverage, which is worse than no reason at all.
//   - the drive is still walking. The count of open rows is expected to FALL as rows are
//     judged, so a falling count proves nothing on its own.
//
// The second claim is NOT carried by the reach line, and finding that out is the
// reason this comment is long. The probe computes its reach by counting fields in the
// catalog, in a loop of its own, so it prints 5,199 and 4,129 whether or not a single
// field was dropped -- a reach "met by a run that examined nothing", which is the trap
// test/unit/finder-ledgers.test.js records against the band probe. Sabotaging the drive
// to examine nothing left the reach floor GREEN.
//
// What caught it was the judged count. Twenty rows are known to be reachable, so a run
// reporting fewer than fifteen judged has stopped reading tiles, whatever its reach line
// says. That is asserted here, and the reach floor is kept as the weaker check it is:
// it catches the catalog shrinking, not the drive stopping.
//
// The judged floor stays at fifteen rather than tracking the count, because a judged row
// is meant to LEAVE this ledger when its tile is fixed, and that must not fail the test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const r = spawnSync(process.execPath, ['--no-warnings', 'scripts/probe-omitted-item.mjs'],
  { encoding: 'utf8', timeout: 900000 });

test('spec-v1934: no judged row has outlived the drive that found it', () => {
  assert.equal(r.status, 0, `the probe crashed: ${(r.stderr || '').slice(0, 300)}`);
  const stale = (r.stdout || '').split('\n').filter((l) => l.startsWith('STALE-LEDGER'));
  assert.deepEqual(stale, [], 'a JUDGED reason names a row the probe no longer reaches: '
    + 'drop the reason, or find out why the row stopped being reached');
});

test('spec-v1934: the drive still reaches the whole catalog', () => {
  assert.equal(r.status, 0);
  const out = r.stdout || '';
  const reach = /Reach: (\d+) number and (\d+) enum fields are dropped one at a time/.exec(out);
  assert.ok(reach, `the probe printed no reach line: ${out.slice(0, 300)}`);
  // 5,199 number and 4,129 enum fields today. This counts the catalog, not the drive:
  // see the note at the top for why it cannot see a drive that stopped walking.
  assert.ok(Number(reach[1]) > 3500, `number fields dropped fell to ${reach[1]}`);
  assert.ok(Number(reach[2]) > 2800, `enum fields dropped fell to ${reach[2]}`);
  // THIS is the check that a run which looked at nothing fails: a run that found nothing
  // and a run that walked nothing print the same open count, and the same reach, but a
  // run that walked nothing cannot reach the fifteen judged rows either. Negative-tested
  // by making the drive skip every field: this assertion failed, the reach floor did not.
  const judged = /(\d+) more are judged/.exec(out);
  assert.ok(judged && Number(judged[1]) >= 15, `the judged rows stopped being reached: ${out.slice(0, 200)}`);
});
