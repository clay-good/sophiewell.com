// Long explanation paragraphs collapse behind a "More detail" disclosure.
// The rule is applied once, centrally, so these tests are the only place it
// is asserted; the visible-in-the-browser assertion lives in the e2e suite.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitLead } from '../../lib/long-note.js';

const LONG = 'The POSEIDON classification stratifies low-prognosis patients in assisted reproduction on two axes, age and ovarian reserve, into four groups. Only groups 1 and 2 are subdivided into a and b by the oocyte yield of a prior cycle; there is no group 3a or 4b. Groups 3 and 4 need no prior cycle.';

test('splitLead keeps the first sentence and hands back the rest', () => {
  const { lead, rest } = splitLead(LONG);
  assert.ok(lead.endsWith('into four groups.'));
  assert.ok(rest.startsWith('Only groups 1 and 2'));
  assert.equal(`${lead} ${rest}`, LONG);
});

test('splitLead refuses a two-word lead by default but takes it at a lower floor', () => {
  const label = 'Patient age. The classification splits at 35: under 35 gives groups 1 and 3, 35 or over gives groups 2 and 4.';
  // Default floor: "Patient age." is a fragment inside a paragraph, so the
  // whole label stands.
  assert.equal(splitLead(label), null);
  // Field-label floor: "Patient age." IS the label; the rest is qualification.
  const { lead, rest } = splitLead(label, { minLead: 10 });
  assert.equal(lead, 'Patient age.');
  assert.ok(rest.startsWith('The classification splits'));
});

test('splitLead does not cut a decimal in half', () => {
  const { lead } = splitLead('Ovarian reserve counts as adequate at 1.2 ng/mL or anything higher. Below that it does not.');
  assert.equal(lead, 'Ovarian reserve counts as adequate at 1.2 ng/mL or anything higher.');
});

test('splitLead skips a period that ends an abbreviation', () => {
  const { lead } = splitLead('Report the histologic grade the pathologist assigned, e.g. Grade 2, and not a diagnosis. The decision stays with the clinician.');
  assert.equal(lead, 'Report the histologic grade the pathologist assigned, e.g. Grade 2, and not a diagnosis.');
});

// The abbreviation lookup read the last whitespace-delimited token, and an
// aside opens with a bracket: "(e.g." is not "e.g.", so the check missed and
// a field label was published cut to "Level just completed (e.g".
test('splitLead skips an abbreviation that opens a parenthesis', () => {
  const label = 'Level just completed (e.g. initial, redetermination, reconsideration). Pick the one you just heard back on.';
  const { lead } = splitLead(label, { minLead: 4 });
  assert.equal(lead, 'Level just completed (e.g. initial, redetermination, reconsideration).');
});

// Author initials inside a parenthetical citation end in a period and are not
// the end of a sentence. Splitting there published "Five-times sit-to-stand
// test (Csuka M, McCarty DJ." -- a fragment holding a bracket it never closes.
test('splitLead does not split inside a bracket', () => {
  const text = 'Five-times sit-to-stand test (Csuka M, McCarty DJ. J Rheumatol 1985): timed lower-limb strength. The cutoff varies by age.';
  const { lead } = splitLead(text);
  assert.equal(lead, 'Five-times sit-to-stand test (Csuka M, McCarty DJ. J Rheumatol 1985): timed lower-limb strength.');
});

test('splitLead scans past a spelled-out acronym rather than leading with it', () => {
  const { lead, rest } = splitLead('S.T.O.N.E. is a five-part score for predicting spontaneous passage of a ureteral stone. It is not a treatment decision.');
  assert.ok(lead.startsWith('S.T.O.N.E. is a five-part score'));
  assert.equal(rest, 'It is not a treatment decision.');
});

// Field descriptions on the pre-rendered pages legitimately lead with a short
// noun phrase; that phrase is the line a reader scans, so keep it.
test('splitLead keeps a short noun-phrase lead', () => {
  const { lead, rest } = splitLead('Antral follicle count. Adequate reserve is 5 or more, and it is an alternative to anti-Mullerian hormone.');
  assert.equal(lead, 'Antral follicle count.');
  assert.ok(rest.startsWith('Adequate reserve'));
});

test('splitLead returns null when there is nothing to split off', () => {
  assert.equal(splitLead('One sentence only.'), null);
  assert.equal(splitLead('No terminator at all'), null);
});

// --- collapseLongNotes over a minimal DOM stub ---------------------------

function stubDocument() {
  const make = (tag) => {
    const node = {
      tagName: String(tag).toUpperCase(),
      children: [],
      attrs: {},
      classList: { contains: (c) => String(node.attrs.class || '').split(/\s+/).includes(c) },
      // Real `appendChild` MOVES a node that already has a parent. The stub
      // used to leave it in both, which hid a restore that was working.
      appendChild(c) {
        if (c.parent) c.parent.children.splice(c.parent.children.indexOf(c), 1);
        this.children.push(c);
        c.parent = this;
        return c;
      },
      setAttribute(k, v) { this.attrs[k] = v; if (k === 'class') this.className = v; },
      set className(v) { this.attrs.class = v; },
      get className() { return this.attrs.class || ''; },
      set textContent(v) { this._text = String(v); },
      get textContent() { return this._text || ''; },
      insertAdjacentElement(_where, other) {
        const at = this.parent.children.indexOf(this);
        this.parent.children.splice(at + 1, 0, other);
        other.parent = this.parent;
        return other;
      },
      get parentNode() { return this.parent; },
      get nextSibling() {
        if (!this.parent) return null;
        return this.parent.children[this.parent.children.indexOf(this) + 1] || null;
      },
      insertBefore(other, ref) {
        if (other.parent) other.parent.children.splice(other.parent.children.indexOf(other), 1);
        const at = ref ? this.children.indexOf(ref) : this.children.length;
        this.children.splice(at < 0 ? this.children.length : at, 0, other);
        other.parent = this;
        return other;
      },
      remove() {
        if (!this.parent) return;
        this.parent.children.splice(this.parent.children.indexOf(this), 1);
        this.parent = null;
      },
      // Only the one selector `hoistIntroNote` uses.
      querySelector(sel) {
        if (sel !== '[aria-live]') throw new Error('stub only knows [aria-live]: ' + sel);
        const walk = (n) => {
          for (const c of n.children) {
            if (c.attrs['aria-live']) return c;
            const hit = walk(c);
            if (hit) return hit;
          }
          return null;
        };
        return walk(this);
      },
    };
    return node;
  };
  return { createElement: make, createTextNode: (s) => ({ text: String(s) }) };
}

async function withStubDom(fn) {
  const original = globalThis.document;
  globalThis.document = stubDocument();
  try { return await fn(globalThis.document); } finally {
    if (original) globalThis.document = original; else delete globalThis.document;
  }
}

test('collapseLongNotes folds a long paragraph and leaves a short one alone', async () => {
  await withStubDom(async (doc) => {
    const { collapseLongNotes } = await import('../../lib/long-note.js');
    const root = doc.createElement('div');
    const long = doc.createElement('p');
    long.setAttribute('class', 'muted');
    long.textContent = LONG;
    root.appendChild(long);
    const short = doc.createElement('p');
    short.setAttribute('class', 'muted');
    short.textContent = 'Enter the age and the reserve marker.';
    root.appendChild(short);

    assert.equal(collapseLongNotes(root), 1);
    assert.ok(long.textContent.endsWith('into four groups.'));
    const details = root.children[1];
    assert.equal(details.tagName, 'DETAILS');
    assert.equal(details.children[0].textContent, 'More detail');
    assert.ok(details.children[1].textContent.startsWith('Only groups 1 and 2'));
    assert.equal(root.children[2], short);
    assert.equal(short.textContent, 'Enter the age and the reserve marker.');
  });
});

test('collapseLongNotes ignores paragraphs that are not explanation notes', async () => {
  await withStubDom(async (doc) => {
    const { collapseLongNotes } = await import('../../lib/long-note.js');
    const root = doc.createElement('div');
    const notMuted = doc.createElement('p');
    notMuted.textContent = LONG;
    root.appendChild(notMuted);
    assert.equal(collapseLongNotes(root), 0);
    assert.equal(root.children.length, 1);
  });
});

// The lede on a pre-rendered tool page. It used to be cut at a character
// budget and then have a period appended, which produced a sentence that
// simply stopped -- "wound type (clean and minor vs." -- and read as finished.
// splitLead is what fixed it: the lede is now the author's own first sentence.
test('splitLead ends a lede where the author ended the sentence', () => {
  const summary = "Cross-reference the CDC's tetanus prophylaxis decision matrix: wound type (clean and minor vs. all other wounds) by immunization history. The tile returns the recommended action.";
  const { lead } = splitLead(summary);
  // "vs." is an abbreviation, not a sentence end, so the lede does not stop there.
  assert.ok(!lead.endsWith('vs.'), 'lede stopped on an abbreviation');
  assert.ok(lead.endsWith('by immunization history.'));
});

// --- hoistIntroNote: the static explanation a tile writes into its own
// aria-live results region.
//
// 964 tiles appended 400 to 3,051 characters of constant prose inside
// `#q-results` on every recompute, so a screen reader re-announced all of it
// on every keystroke and the fold above would not touch it -- correctly, since
// it will not reach into a live region.

function tileWith(doc, noteText) {
  const body = doc.createElement('div');
  const live = doc.createElement('div');
  live.setAttribute('aria-live', 'polite');
  body.appendChild(live);
  const result = doc.createElement('ul');
  result.textContent = 'Score 5 of 9';
  live.appendChild(result);
  const note = doc.createElement('p');
  note.setAttribute('class', 'muted');
  note.textContent = noteText;
  live.appendChild(note);
  return { body, live, note };
}

test('hoistIntroNote moves the note out of the live region and folds it', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const { body, live } = tileWith(doc, LONG);

    hoistIntroNote(body);

    // Nothing long left inside the region that exists to announce results.
    assert.equal(live.children.length, 1);
    assert.equal(live.children[0].tagName, 'UL');
    // The note now sits above it, cut to its first sentence, with the rest
    // one click away.
    assert.equal(body.children[0].tagName, 'P');
    assert.ok(body.children[0].textContent.endsWith('into four groups.'));
    assert.equal(body.children[1].tagName, 'DETAILS');
    assert.ok(body.children[1].children[1].textContent.startsWith('Only groups 1 and 2'));
    assert.equal(body.children[2], live);
  });
});

test('hoistIntroNote drops the copy the next render appends', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const { body, live } = tileWith(doc, LONG);
    const handle = hoistIntroNote(body);

    // What a recompute does: clear the region, write the new result, and
    // append the same constant again.
    live.children.length = 0;
    const again = doc.createElement('p');
    again.setAttribute('class', 'muted');
    again.textContent = LONG;
    live.appendChild(again);
    handle.recheck();

    assert.equal(live.children.length, 0, 'the duplicate is dropped, not stacked');
    assert.equal(body.children[1].tagName, 'DETAILS', 'the hoisted copy stays');
  });
});

// The case this must not break: a paragraph that only looks like the static
// note. Freezing it at its first value, or keeping it out of the live region,
// would both be worse than leaving the tile alone.
test('hoistIntroNote undoes itself when the text turns out to change', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const { body, live } = tileWith(doc, LONG);
    const handle = hoistIntroNote(body);
    assert.equal(body.children[1].tagName, 'DETAILS');

    live.children.length = 0;
    const changed = doc.createElement('p');
    changed.setAttribute('class', 'muted');
    changed.textContent = LONG.replace('four groups', 'five groups');
    live.appendChild(changed);
    handle.recheck();

    assert.ok(handle.stopped(), 'stops for this tile');
    assert.equal(live.children[0], changed, 'the computed paragraph is left where it was');
    assert.equal(body.children[0], live, 'nothing of ours is left above it');
    // The hoisted paragraph was moved, not copied, so undoing has to put it
    // back whole. Removing it deleted the tile's explanation outright.
    // Returned whole, and to its own place -- appending it after the tile's
    // other output put `sternbach` 23px over a 320px viewport.
    assert.equal(live.children.length, 2);
    assert.equal(live.children[1].textContent, LONG, 'the note is returned intact');
  });
});

// spec-v1947: the blank form's ask is the only long paragraph on the first
// render, so it is hoisted. Once the example fills the form the tile rebuilds
// its region without it, and putting it back left `zulewski` reading "4 of 13:
// intermediate suspicion" over "Enter the age and answer all 12 items." -- on
// 26 tiles, the moment they opened.
test('hoistIntroNote does not put back an ask the tile has since answered', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const body = doc.createElement('div');
    const live = doc.createElement('div');
    live.setAttribute('aria-live', 'polite');
    body.appendChild(live);
    const ask = doc.createElement('p');
    ask.setAttribute('class', 'muted');
    ask.textContent = 'Answer every item. Still needed: temperature, central nervous system effects, gastrointestinal findings, bradycardia, a precipitating event, other ECG changes, hypotension, hypothermia, the sodium, the glucose, the oxygen saturation, the respiratory rate, the free T4, the TSH, the cortisol, and whether the patient is on a vasopressor.';
    live.appendChild(ask);
    const handle = hoistIntroNote(body);
    assert.ok(!live.children.includes(ask), 'precondition: the ask is hoisted on the first render');

    live.children.length = 0;
    const result = doc.createElement('ul');
    result.textContent = 'Score 45 of 100';
    live.appendChild(result);
    const computed = doc.createElement('p');
    computed.setAttribute('class', 'muted');
    computed.textContent = LONG;
    live.appendChild(computed);
    handle.recheck();

    assert.ok(!live.children.some((n) => /^Answer every item/.test(n.textContent)), 'the answered ask is gone');
    assert.ok(!body.children.some((n) => /^Answer every item/.test(n.textContent || '')), 'and not parked above the answer either');
    assert.equal(live.children[0], result, 'the answer is left where the tile put it');
  });
});

// spec-v1948: foldRestatedNote can wrap the hoisted prompt in a fold of its
// own, because a prompt paraphrases the lede above it. Undo took the prompt
// out and left the fold holding only its summary: `heffner` opened with an
// empty "More detail".
test('hoistIntroNote leaves no empty fold behind when it takes a wrapped paragraph back', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const body = doc.createElement('div');
    const live = doc.createElement('div');
    live.setAttribute('aria-live', 'polite');
    body.appendChild(live);
    const ask = doc.createElement('p');
    ask.setAttribute('class', 'muted');
    ask.textContent = `Enter the pleural fluid LDH, cholesterol and protein. ${LONG}`;
    live.appendChild(ask);
    const handle = hoistIntroNote(body);
    assert.ok(handle.node() === ask, 'precondition: the prompt is hoisted');
    // What foldRestatedNote does to it.
    const fold = doc.createElement('details');
    fold.setAttribute('class', 'note-more');
    const summary = doc.createElement('summary');
    summary.textContent = 'More detail';
    fold.appendChild(summary);
    body.insertBefore(fold, ask);
    fold.appendChild(ask);

    live.children.length = 0;
    const result = doc.createElement('ul');
    result.textContent = 'Exudate';
    live.appendChild(result);
    const computed = doc.createElement('p');
    computed.setAttribute('class', 'muted');
    computed.textContent = LONG.replace('four groups', 'five groups');
    live.appendChild(computed);
    handle.recheck();

    assert.ok(!body.children.includes(fold), 'the emptied fold goes with it');
  });
});

// spec-v1950: a computed note that the tile writes again in another version is
// not put back beside the new one. `timi-stemi` opened with both: the current
// note, and the blank-form one still saying "Age was left blank: it
// contributed 0 points and the mortality band is withheld" over an age of 70.
test('hoistIntroNote does not put back a note the tile has written again', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const BLANK = `${LONG} Age was left blank: it contributed 0 points and the mortality band is withheld.`;
    const { body, live } = tileWith(doc, BLANK);
    const handle = hoistIntroNote(body);
    assert.ok(handle.node(), 'precondition: the blank-form note is hoisted');

    // A real rebuild detaches the old children; clearing the stub's array would not.
    for (const c of [...live.children]) c.remove();
    const result = doc.createElement('ul');
    result.textContent = 'TIMI-STEMI 4 of 14';
    live.appendChild(result);
    const current = doc.createElement('p');
    current.setAttribute('class', 'muted');
    current.textContent = LONG;
    live.appendChild(current);
    handle.recheck();

    const everywhere = [...body.children, ...live.children].map((n) => n.textContent || '').join(' ');
    assert.ok(!everywhere.includes('Age was left blank'), 'the stale version is gone');
    assert.equal(live.children.filter((n) => (n.textContent || '').startsWith('The POSEIDON')).length, 1, 'the current one stays, once');
  });
});

// 45 tiles write a long computed detail and then the note. Both arrive in the
// same mutation, so there is never a moment when only one is there; the note is
// the one appended last.
test('hoistIntroNote takes the last note when a computed one precedes it', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const { body, live } = tileWith(doc, LONG.replace('four groups', 'six groups'));
    const note = doc.createElement('p');
    note.setAttribute('class', 'muted');
    note.textContent = LONG;
    live.appendChild(note);

    hoistIntroNote(body);

    assert.equal(live.children.length, 2, 'the computed detail stays announced');
    assert.ok(live.children[1].textContent.includes('six groups'));
    assert.ok(body.children[0].textContent.endsWith('into four groups.'), 'the note is the one hoisted');
    assert.equal(body.children[1].tagName, 'DETAILS');
  });
});

// The computed detail re-renders beside the hoisted note on every input. It is
// not a copy of the note and must not be read as one -- comparing against it
// undid a perfectly good hoist and took the explanation with it.
test('hoistIntroNote leaves a recomputed detail alone beside a hoisted note', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const { body, live } = tileWith(doc, LONG.replace('four groups', 'six groups'));
    const note = doc.createElement('p');
    note.setAttribute('class', 'muted');
    note.textContent = LONG;
    live.appendChild(note);
    const handle = hoistIntroNote(body);

    live.children.length = 0;
    const detail2 = doc.createElement('p');
    detail2.setAttribute('class', 'muted');
    detail2.textContent = LONG.replace('four groups', 'seven groups');
    live.appendChild(detail2);
    const note2 = doc.createElement('p');
    note2.setAttribute('class', 'muted');
    note2.textContent = LONG;
    live.appendChild(note2);
    handle.recheck();

    assert.ok(!handle.stopped(), 'the hoist stands');
    assert.equal(live.children.length, 1, 'only the note copy is dropped');
    assert.ok(live.children[0].textContent.includes('seven groups'));
    assert.equal(body.children[1].tagName, 'DETAILS');
  });
});

// spec-v1955: the computed line was short when the note was hoisted, and grew long later. `ottawa-copd`
// writes "Contributing: ..." beside its note; ticking enough boxes takes it past the length of a note. The
// render that did it also re-appended the note, and the copy was dropped -- but the count the region was
// expected to settle at was still the first render's, none, so the next pass read the long computed line
// as a stranger in the note's place and put the note back in the live region for good.
test('hoistIntroNote stands when a computed line grows long beside it', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const { body, live } = tileWith(doc, LONG);
    const handle = hoistIntroNote(body);
    assert.equal(body.children[1].tagName, 'DETAILS', 'precondition: the note was hoisted');

    for (const c of [...live.children]) c.remove();
    const grown = doc.createElement('p');
    grown.setAttribute('class', 'muted');
    grown.textContent = 'Contributing: prior coronary bypass graft (+1), prior peripheral-vascular-disease intervention (+1), '
      + 'prior intubation for respiratory distress (+2), failed walk test (+2), acute ischemic change on the ECG (+2), '
      + 'pulmonary congestion on the chest film (+1), and a hemoglobin under 10 g/dL (+3), nine groups in all.';
    live.appendChild(grown);
    const copy = doc.createElement('p');
    copy.setAttribute('class', 'muted');
    copy.textContent = LONG;
    live.appendChild(copy);
    handle.recheck();
    // The pass the copy's removal sets off.
    handle.recheck();

    assert.ok(!handle.stopped(), 'the hoist stands');
    assert.equal(live.children.length, 1, 'only the computed line is announced');
    assert.ok(live.children[0].textContent.includes('nine groups'));
    assert.equal(body.children[1].tagName, 'DETAILS', 'the note stays folded above the answer');
  });
});

// ... but only when the note really is last. A tile that writes something
// after it gives nothing to go on, so it is left exactly as it was.
test('hoistIntroNote leaves a tile alone when the last long note is not last', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const { body, live } = tileWith(doc, LONG);
    const second = doc.createElement('p');
    second.setAttribute('class', 'muted');
    second.textContent = LONG.replace('four groups', 'six groups');
    live.appendChild(second);
    const trailer = doc.createElement('p');
    trailer.textContent = 'Computed after the notes.';
    live.appendChild(trailer);

    hoistIntroNote(body);

    assert.equal(live.children.length, 4, 'everything stays where the tile put it');
    assert.equal(body.children[0], live);
  });
});

test('hoistIntroNote ignores a short note', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const { body, live } = tileWith(doc, 'Enter the age and the reserve marker.');
    hoistIntroNote(body);
    assert.equal(live.children.length, 2);
    assert.equal(body.children[0], live);
  });
});

// One tile is on screen at a time, and routing to the next replaces the body
// this watches. The observer from the previous tile has to go with it, or each
// render leaves one behind, still registered against a detached tree it keeps
// alive -- a serial sweep of the whole catalog accumulates one per tile.
test('hoistIntroNote drops the previous tile observer', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const seen = [];
    const realMO = globalThis.MutationObserver;
    globalThis.MutationObserver = class {
      constructor() { this.live = true; seen.push(this); }
      observe() {}
      disconnect() { this.live = false; }
    };
    try {
      const a = tileWith(doc, LONG);
      hoistIntroNote(a.body);
      const b = tileWith(doc, LONG);
      hoistIntroNote(b.body);
      assert.equal(seen.length, 2, 'one observer per tile');
      assert.equal(seen[0].live, false, 'the first tile\'s observer is disconnected');
      assert.equal(seen[1].live, true, 'the current one is still watching');
    } finally {
      if (realMO) globalThis.MutationObserver = realMO; else delete globalThis.MutationObserver;
    }
  });
});

// --- dropRestatedSentences: the same sentence, twice on one page.

const RESTATED = 'A draining fistula counts six points, so a single fistula outweighs five nodules.';
const COMPUTED = 'Regional score 31 for this region: nodules 4, fistulas 12, separation 9.';
const UNIQUE = 'The two draining fistulas contributed twelve points, as much as twelve nodules would.';

function tileRestating(doc, announced, onPage) {
  const body = doc.createElement('div');
  for (const text of onPage) {
    const p = doc.createElement('p');
    p.setAttribute('class', 'muted');
    p.textContent = text;
    body.appendChild(p);
  }
  const live = doc.createElement('div');
  live.setAttribute('aria-live', 'polite');
  body.appendChild(live);
  const said = doc.createElement('p');
  said.setAttribute('class', 'muted');
  said.textContent = announced;
  live.appendChild(said);
  return { body, said };
}

test('dropRestatedSentences drops what the page already says, and keeps what it does not', async () => {
  await withStubDom(async (doc) => {
    const { dropRestatedSentences } = await import('../../lib/long-note.js');
    const announced = `${COMPUTED} ${RESTATED} ${UNIQUE} ${LONG.slice(0, 120)}`;
    const { body, said } = tileRestating(doc, announced, [RESTATED]);

    assert.equal(dropRestatedSentences(body), 1);
    assert.ok(!said.textContent.includes(RESTATED), 'the restatement is gone');
    assert.ok(said.textContent.startsWith(COMPUTED), 'the computed answer leads, untouched');
    assert.ok(said.textContent.includes(UNIQUE), 'a sentence the page does not carry stays');
  });
});

// spec-v1948: a closed picklist shows one option. A field's paragraph holds its
// select, and reading the paragraph's text as "already on the page" claimed
// every option had been read -- `baden-walker`'s note listing the grades lost
// them all.
test('dropRestatedSentences does not count a picklist\'s options as on the page', async () => {
  await withStubDom(async (doc) => {
    const { dropRestatedSentences } = await import('../../lib/long-note.js');
    const announced = `${COMPUTED} ${RESTATED} ${UNIQUE} ${LONG.slice(0, 120)}`;
    const { body, said } = tileRestating(doc, announced, []);
    const field = doc.createElement('p');
    field.textContent = `Fistulas ${RESTATED}`;
    const select = doc.createElement('select');
    select.textContent = RESTATED;
    field.appendChild(select);
    body.insertBefore(field, body.children[0]);

    assert.equal(dropRestatedSentences(body), 0);
    assert.ok(said.textContent.includes(RESTATED), 'the option list is not a sentence the reader has seen');
  });
});

// spec-v1948: the note hoistIntroNote lifts out of the region gets the same
// trim. `zulewski`'s result note joins the tile's six field notes for an agent;
// hoisted, it escaped dropRestatedSentences and printed all six twice.
test('hoistIntroNote drops from the hoisted note what the page already says', async () => {
  await withStubDom(async (doc) => {
    const { hoistIntroNote } = await import('../../lib/long-note.js');
    const { body, live } = tileWith(doc, `${LONG} ${RESTATED} ${UNIQUE}`);
    const fieldNote = doc.createElement('p');
    fieldNote.setAttribute('class', 'muted');
    fieldNote.textContent = RESTATED;
    body.appendChild(fieldNote);

    const handle = hoistIntroNote(body);
    assert.ok(handle.node(), 'precondition: the note is hoisted');
    const said = body.children.filter((n) => n !== fieldNote && n !== live)
      .map((n) => [n.textContent, ...(n.children || []).map((c) => c.textContent)].join(' ')).join(' ');
    assert.ok(!said.includes(RESTATED), 'the field note is not said a second time');
    assert.ok(said.includes(UNIQUE), 'what only the note says stays');
    assert.ok(said.includes('The POSEIDON classification'), 'its lede stays');
  });
});

test('dropRestatedSentences is idempotent', async () => {
  await withStubDom(async (doc) => {
    const { dropRestatedSentences } = await import('../../lib/long-note.js');
    const { body, said } = tileRestating(doc, `${COMPUTED} ${RESTATED} ${LONG}`, [RESTATED]);
    dropRestatedSentences(body);
    const once = said.textContent;
    assert.equal(dropRestatedSentences(body), 0, 'a second pass finds nothing to do');
    assert.equal(said.textContent, once);
  });
});

test('dropRestatedSentences never drops the paragraph opening', async () => {
  await withStubDom(async (doc) => {
    const { dropRestatedSentences } = await import('../../lib/long-note.js');
    // The tile's own answer, restated on the page under the fields. It still
    // leads the announcement -- taking it would leave the region opening on a
    // caveat about an answer it no longer states.
    const { body, said } = tileRestating(doc, `${COMPUTED} ${RESTATED} ${LONG}`, [COMPUTED, RESTATED]);
    dropRestatedSentences(body);
    assert.ok(said.textContent.startsWith(COMPUTED));
  });
});

test('dropRestatedSentences leaves a short paragraph alone', async () => {
  await withStubDom(async (doc) => {
    const { dropRestatedSentences } = await import('../../lib/long-note.js');
    const { body, said } = tileRestating(doc, `${COMPUTED} ${RESTATED}`, [RESTATED]);
    const before = said.textContent;
    assert.equal(dropRestatedSentences(body), 0, 'under the length that makes a wall of text');
    assert.equal(said.textContent, before);
  });
});
