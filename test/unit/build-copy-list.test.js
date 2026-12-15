// spec-v2015: what scripts/build.mjs ships to dist/.
//
// docs/ used to be copied whole: 2,954 files (19 MB) of internal specs that no page or module loads, among
// them docs/one-box-mockup.html, an unlinked page whose inline script the site's CSP blocks. The two tests
// below are the two halves of dropping it: it is not copied, and nothing the site runs needs it.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { COPY_DIRS, COPY_FILES } from '../../scripts/build.mjs';

const ROOT = new URL('../..', import.meta.url).pathname;

test('the build does not ship docs/', () => {
  assert.ok(!COPY_DIRS.includes('docs'), `COPY_DIRS: ${COPY_DIRS.join(', ')}`);
  assert.ok(COPY_DIRS.includes('lib') && COPY_DIRS.includes('views') && COPY_DIRS.includes('data'));
  assert.ok(COPY_FILES.includes('index.html'));
});

test('no page or module the site runs loads a same-origin docs/ path', () => {
  // A link, fetch, import or src that names docs/ on this origin. Comments citing "docs/design.md" do not
  // match: they are not inside a quoted URL.
  const LOAD = /(?:href|src)\s*=\s*["'`](?:\.{0,2}\/)*docs\/|(?:fetch|import)\(\s*["'`](?:\.{0,2}\/)*docs\//;
  const files = ['index.html', 'app.js', 'sw.js', 'theme.js', 'report-feedback.js', 'report-policy.js'];
  for (const dir of ['lib', 'views']) {
    const walk = (d) => readdirSync(join(ROOT, d), { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.js') ? [join(d, e.name)] : []);
    files.push(...walk(dir));
  }
  const hits = files.filter((f) => LOAD.test(readFileSync(join(ROOT, f), 'utf8')));
  assert.deepEqual(hits, []);
});
