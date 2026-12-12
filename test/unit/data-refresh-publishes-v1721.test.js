// spec-v1721: the weekly data refresh must reach a person even when its own checks go red.
//
// The label watch marks a row superseded the moment DailyMed changes a section a tool reads, and the
// tools that quote that row then withhold their figures -- the fail-closed rule of spec-v1628 route D,
// working. The checks that assert those figures fail with it, correctly. What must NOT happen is what
// happened on 2026-11-08: the job died at the checks, before it packaged anything, so no pull request
// opened and fifteen datasets' updates were discarded.
//
// Both directions are pinned here, because each failure is quiet in the opposite way. Reordering the
// suite back in front of packaging loses a week's work and looks like a normal red run; deleting the
// suite, or letting the merge decision stop reading it, makes the run green and merges bytes nothing
// checked.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const yaml = readFileSync(join(ROOT, '.github/workflows/data-refresh.yml'), 'utf8');

const at = (needle) => {
  const i = yaml.indexOf(needle);
  assert.notEqual(i, -1, `data-refresh.yml no longer contains ${JSON.stringify(needle)}`);
  return i;
};

test('the week\'s work is packaged and uploaded before the checks that may go red', () => {
  const pack = at('- name: Package reviewed changes');
  const upload = at('- name: Upload reviewed changes');
  const suite = at('- name: Run full test suite on refreshed data');
  assert.ok(pack < suite, 'Package reviewed changes must run before the test suite');
  assert.ok(upload < suite, 'Upload reviewed changes must run before the test suite');
});

test('a red suite reports itself but does not abort the job before the upload', () => {
  const suite = yaml.slice(at('- name: Run full test suite on refreshed data'));
  assert.match(suite.slice(0, 200), /id: suite/);
  assert.match(suite.slice(0, 200), /continue-on-error: true/);
  // Still runs all three, so making the run green by deleting a check fails here.
  for (const cmd of ['npm run lint', 'npm run test:unit', 'npm run test:a11y']) {
    assert.ok(suite.slice(0, 600).includes(cmd), `the suite no longer runs ${cmd}`);
  }
});

test('a red suite reddens the run from its own job, so refresh keeps its outputs', () => {
  // If `refresh` failed, publish would hang on whether GitHub hands a FAILED job's
  // outputs to its dependents. If it does not, they skip and the week is lost silently -- the very
  // bug this replaces. So the refresh job must END on the suite step and fail nowhere after it.
  const steps = yaml.slice(at('  refresh:'), at('  suite-result:'));
  assert.ok(!/exit 1/.test(steps), 'the refresh job must not fail itself after packaging');
  assert.match(yaml, /suite-result:\n\s*needs: refresh\n(?:\s*#[^\n]*\n)*\s*if: \$\{\{ !cancelled\(\) && needs\.refresh\.outputs\.suite != 'success' \}\}/);
  assert.ok(/suite-result:[\s\S]*exit 1/.test(yaml), 'suite-result must fail the run');
});

test('publish runs on the artifact, not on the job having survived', () => {
  // `${{ }}` is required, not cosmetic: a bare leading `!` is a YAML tag indicator and the file
  // will not parse without it.
  const gate = /if: \$\{\{ !cancelled\(\) && needs\.refresh\.outputs\.packaged == 'true' \}\}/g;
  assert.equal((yaml.match(gate) || []).length, 1, 'publish must be gated on the artifact');
  assert.match(yaml, /outputs:\s*\n\s*packaged: \$\{\{ steps\.pack\.outputs\.packaged \}\}/);
  assert.match(yaml, /suite: \$\{\{ steps\.suite\.outcome \}\}/);
  assert.match(yaml, /echo "packaged=true" >> "\$GITHUB_OUTPUT"/);
});

test('nothing auto-merges bytes the suite did not pass', () => {
  assert.match(
    yaml,
    /if \[ "\$\{\{ needs\.refresh\.outputs\.suite \}\}" != "success" \]; then decision=review; fi/,
    'the merge decision must refuse when the suite was not green',
  );
  // The superseded-label branch that was unreachable before stays, and stays ahead of the merge.
  assert.ok(at('Re-read these rows in') < at('gh pr merge'));
});

test('the pull request says in its body when the suite was red', () => {
  assert.match(yaml, /if: needs\.refresh\.outputs\.suite != 'success'/);
  assert.ok(at('- name: Say so when the suite did not pass') < at('- name: Open pull request if data changed'));
});

// The rolling "Data freshness" issue was replaced by docs/freshness.md, committed by the refresh pull
// request itself. The issue went stale between runs (it still listed fixed problems a week later) and
// kept one item open forever. What it did that nothing else did is pinned below, so it is not lost.
test('freshness lives in the repository, not in a rolling issue', () => {
  assert.ok(!/issues: write/.test(yaml), 'the workflow must not need to write issues');
  assert.ok(!/gh issue (create|edit)/.test(yaml), 'the workflow must not create or rewrite an issue');
  assert.ok(at('node scripts/report-freshness.mjs --doc') < at('- name: Package reviewed changes'),
    'docs/freshness.md must be rewritten before the patch is packaged');
  const pack = yaml.slice(at('- name: Package reviewed changes'), at('- name: Upload reviewed changes'));
  assert.ok(pack.includes('docs/freshness.md'), 'the packaged patch must carry docs/freshness.md');
  const pr = yaml.slice(at('- name: Open pull request if data changed'), at('- name: Merge, or ask for review'));
  assert.ok(pr.includes('docs/freshness.md'), 'the pull request must commit docs/freshness.md');
});

test('a watcher flag holds the pull request for a person', () => {
  // The eCFR, page and upstream watchers only print notes. With no issue to read them from, an
  // otherwise clean week would merge itself and the note would be seen by no one.
  const merge = yaml.slice(at('- name: Merge, or ask for review'));
  const line = merge.split('\n').find((l) => l.includes('Tools to re-check:'));
  assert.ok(line && line.includes('decision=review'), 'an eCFR flag must force review');
  const pattern = new RegExp(line.match(/grep -q -E '([^']+)'/)[1]);
  const flags = [
    '- 45 CFR 147.212 was amended on 2026-12-07. Tools to re-check: `tic-file-check` (verified 2026-10-09).',
    '- https://www.cdc.gov/x changed since it was read on 2026-10-11. Re-check the values in `lib/x.js`, then record it.',
    '- `CMSgov/hospital-price-transparency` (pinned at 5333564a710f by `lib/hpt-v1515.js`): 3 commits on master since the pin. Read them; if the template changed, update the module.',
    '- `CMSgov/price-transparency-guide` (pinned at v2.2.1 by `lib/tic-schemas.js`): newer version v2.3.0. A new version is a new pin: read its changes.',
  ];
  for (const f of flags) assert.match(f, pattern, `not held for review: ${f}`);
  const clean = [
    '- `hl7.fhir.us.carin-bb` (pinned at 2.2.0 by `lib/carin-eob-reader.js`): the registry\'s latest version is the pin.',
    '- `CMSgov/hospital-price-transparency` (pinned at 6855f04377ec by `lib/hpt-v1515.js`): no change on master since the pin.',
    '- `CMSgov/price-transparency-guide` (pinned at v2.2.1 by `lib/tic-schemas.js`): no newer version tag.',
  ];
  for (const c of clean) assert.doesNotMatch(c, pattern, `a clean watcher line held for review: ${c}`);
  assert.ok(merge.indexOf(line) < merge.indexOf('gh pr merge'), 'the watcher check must come before the merge');
});
