// spec-v1623 step 1: the X12 envelope reader.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readEnvelope } from '../../lib/x12-envelope.js';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'file-kinds');

test('separators come from the fixed-width ISA; GS and ST are read with them', () => {
  const env = readEnvelope(readFileSync(join(DIR, 'x12-835.835'), 'utf8'));
  assert.equal(env.elementSep, '*');
  assert.equal(env.componentSep, ':');
  assert.equal(env.segmentSep, '~');
  assert.equal(env.sender, 'SENDER');
  assert.deepEqual(env.groups, [{ gs01: 'HP', gs08: '005010X221A1', sets: ['835', '835'] }]);
  assert.equal(env.transactions, 2);
  assert.equal(env.complete, true);
});

test('other separators, line breaks after segments, and a head cut short', () => {
  const text = readFileSync(join(DIR, 'x12-271.271'), 'utf8').replaceAll('*', '|').replaceAll('~', '\n');
  const env = readEnvelope(`  ${text}`);
  assert.equal(env.elementSep, '|');
  assert.equal(env.segmentSep, '\n');
  assert.deepEqual(env.groups[0].sets, ['271']);
  const cut = readEnvelope(text.slice(0, 200));
  assert.equal(cut.complete, false);
});

test('not X12: wrong start, a short ISA, or letters for separators', () => {
  assert.equal(readEnvelope('hello'), null);
  assert.equal(readEnvelope('ISA*00*short'), null);
  assert.equal(readEnvelope(`ISAX${'0'.repeat(120)}`), null);
});

// spec-v1876: a transaction set that arrives before any functional-group header. Line coverage said this
// reader was fully exercised; branch coverage said the `else` here had never been taken. It is correct --
// the set is still counted, under a group with no identifiers, which lib/file-kinds.js prints as "missing"
// rather than guessing a version -- and nothing asserted it, so a refactor could have lost it silently.
test('a transaction set with no GS before it is counted, under a group that names nothing', () => {
  const ISA = 'ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER       *260928*1200*^*00501*000000001*0*P*:';
  const file = (segments) => [ISA, ...segments].join('~') + '~';

  const orphan = readEnvelope(file(['ST*271*0001*005010X279A1', 'SE*2*0001', 'IEA*1*000000001']));
  assert.equal(orphan.transactions, 1, 'the set is counted whether or not its group header arrived');
  assert.deepEqual(orphan.groups, [{ gs01: '', gs08: '', sets: ['271'] }],
    'and it is placed under a group that claims no functional id and no version');
  assert.equal(orphan.complete, true, 'the IEA still closes the interchange');

  // The same file with its GS, for the contrast: the group then names both.
  const whole = readEnvelope(file(['GS*HB*S*R*20260928*1200*1*X*005010X279A1', 'ST*271*0001*005010X279A1',
    'SE*2*0001', 'GE*1*1', 'IEA*1*000000001']));
  assert.deepEqual(whole.groups, [{ gs01: 'HB', gs08: '005010X279A1', sets: ['271'] }]);
});
