// The doc-link gate (scripts/check-doc-internal-links.mjs) is only as good as its reading of markdown: a
// link it does not see is a link it calls clean.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { headingAnchors, headingSlug, inlineLinks } from '../../scripts/lib/markdown-links.mjs';

test('a heading slugs the way GitHub slugs it', () => {
  assert.equal(headingSlug('Guideline-derived tiles (gate-enforced)'), 'guideline-derived-tiles-gate-enforced');
  assert.equal(headingSlug('2.2 `x` -- y'), '22-x----y');
});

test('a comment in a fenced block is not a heading a link can land on', () => {
  const md = ['# Real', '```bash', '# install first', '```', '## After'].join('\n');
  assert.deepEqual([...headingAnchors(md)], ['real', 'after']);
});

test('a fence closes only on its own marker, at its own length or longer', () => {
  const md = ['````', '```', '# still inside', '````', '# out', '~~~', '```', '# inside again', '~~~', '# last'].join('\n');
  assert.deepEqual([...headingAnchors(md)], ['out', 'last']);
});

test('a repeated heading gets a numbered anchor', () => {
  assert.deepEqual([...headingAnchors('## Notes\n## Notes\n## Notes')], ['notes', 'notes-1', 'notes-2']);
});

test('a link whose words wrap onto the next line is read, at the line its target is on', () => {
  assert.deepEqual(inlineLinks('see [the\nlong name](gone.md) and [b](b.md#x)'), [
    { target: 'gone.md', line: 2 },
    { target: 'b.md#x', line: 2 },
  ]);
});

test('a checkbox before a link does not hide it', () => {
  assert.deepEqual(inlineLinks('- [ ] read [a](a.md)'), [{ target: 'a.md', line: 1 }]);
});
