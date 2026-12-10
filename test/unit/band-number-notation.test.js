// spec-v1931: the ways a journal prints a number.
//
// The band-source probe asks whether a tile's cut-points appear in the paper it
// credits. Its first extended run reported eleven tiles, and the shape of the
// misses gave the game away before any was read: a band of 1000 called absent
// from a paper that prints "1,000"; a band of 3.0 called absent from one that
// prints "3"; and the Lancet and BMJ set decimals with a middle dot, so 3.0
// there is "3·0". None of that is a tile stating a figure its source lacks. All
// of it was the probe insisting on one notation.
//
// These are the rules that fixed it, pinned so the tolerance cannot quietly
// widen into one that matches anything.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { written, bandNumbers, declaresAnother, creditsAnother } from '../../scripts/probe-band-not-in-source.mjs';

const found = (n, text) => written(n).some((re) => re.test(text));

test('spec-v1931: a thousands separator is the same number', () => {
  assert.ok(found('1000', 'a D-dimer of 1,000 ng/mL'));
  assert.ok(found('1000', 'a D-dimer of 1000 ng/mL'));
  assert.ok(found('12345', 'reached 12,345 patients'));
});

test('spec-v1931: a trailing zero is a house style, not a different value', () => {
  assert.ok(found('3.0', 'mortality was 3% at stage A'), '3.0 against a whole number');
  assert.ok(found('3.0', 'mortality was 3.0%'));
  assert.ok(found('40.40', 'mortality was 40.4%'));
});

test('spec-v1931: the Lancet sets decimals with a middle dot', () => {
  assert.ok(found('3.0', 'mortality was 3·0%'));
  assert.ok(found('67.0', 'stage E mortality 67·0%'));
});

test('spec-v1931: and a number inside a longer number is still not a match', () => {
  assert.equal(found('7.1', 'the value was 17.15 overall'), false);
  assert.equal(found('617', 'a count of 6170'), false);
  assert.equal(found('275', 'osmolality of 2750'), false);
  assert.equal(found('36', 'a PHI of 360'), false);
});

test('spec-v1931: a figure genuinely absent is still reported absent', () => {
  assert.equal(found('12.4', 'the paper discusses stages A through E and quotes 3%, 7% and 40%'), false);
});

// The other half of the same lesson: what the probe reads OUT of a band. Three of
// the first extended run's findings were digits cut out of the middle of a name.
const nums = (text) => bandNumbers([{ text }]);

test('spec-v1931: a mutation name is not a quantity', () => {
  assert.deepEqual(nums('JAK2 V617F only (~1.59%/yr).'), ['1.59'], '617 is part of V617F');
  assert.deepEqual(nums('U2AF1 Q157 +1 (total 0-6).'), [], '157 is a codon, 2 and 1 are in names');
  assert.ok(!nums('free T3 and free T4 (pmol/L) at 20 nmol/s').includes('3'));
});

test('spec-v1931: a grouped number is one number, not two', () => {
  assert.ok(nums('measured in 12,160 adults').includes('12160'));
  assert.ok(!nums('measured in 12,160 adults').includes('160'), '160 was the tail of 12,160');
});

test('spec-v1931: and a figure a band really states is still read', () => {
  assert.ok(nums('D-dimer < 1000 ng/mL, i.e. 1.0 ug/mL').includes('1000'));
  assert.ok(nums('1500-5000 moderate; >= 1500').includes('1500'));
  assert.ok(nums('mortality 3.0, 7.1, 12.4, 40.4 and 67.0 percent').includes('40.4'));
});

// And the rule for when this probe is the WRONG instrument. A band may be quoted
// from a work the tile does not link to, and the probe can only fetch the one it
// links to. The first version of this rule read any run of capitals as another
// authority and ruled 309 tiles out of scope -- a score's own acronym included,
// which would have reported a clean sweep over a third of the claim surface.
test('spec-v1931: a second author and year puts the bands out of this probe\'s reach', () => {
  assert.ok(declaresAnother('healthy reference interval from Lee 2018', 'Gasparyan AY, et al. 2019.'));
  assert.ok(declaresAnother('Kamath PS, et al. Hepatology. 2001;33(2):464-470', 'Kim WR. MELD 3.0. 2021.'));
  assert.equal(declaresAnother('MELD-Na (Kim 2008; coefficients)', 'Kim WR, Biggins SW. N Engl J Med. 2008.'),
    '', 'the same author the tile cites is not another authority');
});

test('spec-v1931: a standing body counts, a score\'s own acronym does not', () => {
  assert.ok(declaresAnother('base excess per NCCLS', 'Siggaard-Andersen O. 1977.'));
  assert.equal(declaresAnother('BARD score (Harrison 2008)', 'Harrison SA, et al. Gut. 2008.'), '',
    'BARD is the name of the score, not a second source');
  assert.equal(declaresAnother('ECG criteria for LVH (Sokolow 1949)', 'Sokolow M, Lyon TP. 1949.'), '',
    'ECG is not an authority');
});

// The same question, asked of the band instead of the citation. The repo's
// practice is to credit BOTH works in `citation`, so a band quoted from the
// second one names an author who is right there in the citation -- which is why
// declaresAnother cannot see these, and why scai-shock and plr were reported as
// stating figures their source does not print.
test('spec-v1931: a band that credits its own figures to another work is out of reach', () => {
  const bands = [{ text: 'Jentzer 2019 Mayo CICU in-hospital mortality: A 3.0%, B 7.1%.' }];
  assert.equal(creditsAnother(bands, 'Naidu SS, Baran DA, Jentzer JC, et al. 2022;1(1):100008.'),
    'Jentzer 2019', 'the probe fetched Naidu 2022; the figures are Jentzer 2019');
});

test('spec-v1931: a band crediting the work the tile links to stays in scope', () => {
  assert.equal(creditsAnother([{ text: 'Mortality rises across Killip 1967 classes I-IV.' }],
    'Killip T, Kimball JT. Am J Cardiol. 1967;20(4):457-464.'), '');
  assert.equal(creditsAnother([{ text: 'The Berlin 2012 definition grades by P/F ratio.' }],
    'Ranieri VM, Rubenfeld GD, et al. JAMA. 2012;307(23):2526-2533.'), '',
    'Berlin names the city the fetched paper was written in, not a second author');
  assert.equal(creditsAnother([{ text: 'From 1990 onward the grades were lettered.' }],
    'Stewart S, et al. J Heart Lung Transplant. 2005;24(11):1710-1720.'), '',
    '"From" leads a year and names nobody');
});

test('spec-v1931: JAMA sets thousands with a space', () => {
  assert.ok(written('40000').some((r) => r.test('CPK levels in excess of 40 000 U/L')),
    'McMahon 2013 prints the score\'s CPK term this way six times');
  assert.ok(written('12160').some((r) => r.test('measured in 12 160 adults')));
  assert.ok(!written('40000').some((r) => r.test('no such figure, only 40 001 here')),
    'the spaced form is still a bound, not a wildcard');
});

// The staleness half of the same rule. A judged row is stale when the tile has
// gone clean -- not when the run never read its paper. 762 of the candidates
// resolve to a PMC id and then have no full text to fetch, and the first version
// of this check counted a RESOLVED key as a paper read: it declared the cssrs
// row stale for a document it had not opened, which contains no 988 at all.
test('spec-v1931: staleness is measured on papers actually read', () => {
  const src = readFileSync(new URL('../../scripts/probe-band-not-in-source.mjs', import.meta.url), 'utf8');
  assert.match(src, /read\.add\(c\.id\);/, 'the read set is filled where full text is in hand');
  assert.match(src, /if \(read\.has\(id\) && !findings\.some/, 'and staleness is asked of that set');
  assert.ok(!/const seen = new Set\(picked/.test(src), 'never again of the resolved candidates');
});
