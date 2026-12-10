#!/usr/bin/env node
// spec-v1916: a tile that sets `interpretation.sourceQuoted: true` is CLAIMING
// that its interpretation bands are its source's, not the house's. spec-v1915
// found one where that was false in the plainest way: the Edmonton Frail Scale
// credited five frailty cut-points to a paper that publishes none.
//
// That defect is only visible by reading the source, so this probe reads the
// ones it can: the tiles whose citation points at an open-access PMC article.
// For each, it fetches the article and asks whether the NUMBERS the band text
// states appear in it at all.
//
// A finding is a CANDIDATE, never a verdict. A source may write "six" for 6, or
// state a cut-off in other units, or carry the table as an image. Every hit has
// to be read before it is believed -- the rule that made spec-v1915 leave a
// contested threshold alone instead of "correcting" it.
//
// Reach is printed on stderr so the gate can read it without the findings
// parser mistaking it for a row (spec-v1911).
import { REGISTRY } from '../mcp/catalog.js';

const PMC = /pmc\.ncbi\.nlm\.nih\.gov\/articles\/PMC(\d+)/;
const DOI = /doi\.org\/(.+)$/;
const PMID = /pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/;

// spec-v1931: the probe can only test a tile against the work it can READ.
//
// It fetches the paper at citationUrl. But an interpretation block declares its
// own sourceCitation, and spec-v11 lets that name a guideline or a second paper
// derived from the primary source -- so the figures in a band are often printed
// somewhere other than the article the tile links to. The first extended run did
// not know that and reported thirteen tiles for it: meld-childpugh's three-month
// mortality was checked against "MELD 3.0: Updated for the Modern Era" when its
// bands say Kamath 2001; plr's healthy interval was checked against Gasparyan
// 2019 when the band itself credits Lee 2018; scai-shock's stage mortality was
// checked against Naidu when the block also names Kadosh/Kapur. Every one of
// those tiles is correctly sourced. The probe was reading the wrong document.
//
// So: when the block names an authority the tile's own citation does not, this
// probe is not the right instrument and says so instead of guessing. Those tiles
// are COUNTED and reported, never silently dropped -- a number absent from a
// paper nobody claimed it was in is not a finding about the catalogue.
// Mis-credited bands are check-citation-agreement's question, not this one.
export function declaresAnother(sourceCitation, citation) {
  if (!sourceCitation) return '';
  const cite = (citation || '').toLowerCase();
  // "Lee 2018", "Kadosh/Kapur 2022", "Kamath PS, et al. Hepatology. 2001"
  for (const m of sourceCitation.matchAll(/([A-Z][A-Za-z'’/-]+)[^;:()]{0,40}?\b((?:19|20)\d\d)\b/g)) {
    const who = m[1].split('/')[0].toLowerCase();
    if (who.length > 2 && !cite.includes(who)) return `${m[1]} ${m[2]}`;
  }
  // A standing body that publishes figures of its own. Named explicitly, because
  // the first version of this rule took any run of capitals and promptly ruled
  // 309 tiles out of scope -- including bard-score "declaring BARD" and
  // lvh-criteria "declaring ECG". A score's own acronym is not another authority,
  // and a rule that excludes the catalogue from its own check is worse than no
  // rule: it would have reported a clean sweep over a third of the claim surface.
  const BODIES = /\b(OPTN|UNOS|NICHD|NCCLS|CLSI|KDIGO|WHO|StatPearls|Beckman Coulter|standard [a-z]+ (?:physiology|references))\b/g;
  for (const m of sourceCitation.matchAll(BODIES)) {
    if (!cite.includes(m[1].toLowerCase())) return m[1];
  }
  return '';
}

// spec-v1931: what counts as a number a band STATES.
//
// The first extended run reported a tile for 617 "absent" from a paper about
// JAK2 V617F, another for 157 absent from one about U2AF1 Q157, and a third for
// 160 absent from a paper whose band says "12,160 adults". None of those is a
// figure a band states. 617 and 157 are parts of names -- a mutation and a
// codon -- and 160 is the tail of a grouped number this extractor cut in half.
// Reading a digit run out of the middle of a token and then demanding the source
// print it alone is a probe inventing its own findings.
export function bandNumbers(bands) {
  const text = bands.map((b) => b && b.text).filter(Boolean).join(' ');
  const out = new Set();
  // A grouped number is ONE number. Matched first so 12,160 cannot be read as 12.
  for (const m of text.matchAll(/-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?/g)) {
    const n = m[0].replace(/,/g, '');
    const before = text[m.index - 1] || '';
    const after = text[m.index + m[0].length] || '';
    // Inside a name (V617F, Q157, U2AF1, SRSF2, T3), not a quantity.
    if (/[A-Za-z]/.test(before) || /[A-Za-z]/.test(after)) continue;
    // A lone 0 or 1 appears in every paper ever written, and a four-digit
    // number is almost always a year: neither discriminates.
    if (Number(n) <= 1) continue;
    if (/^(19|20)\d\d$/.test(n)) continue;
    out.add(n);
  }
  return [...out];
}

// AN ABSTRACT IS NOT THE SOURCE. PMC carries many older articles as metadata and
// abstract only -- PMC1228750 (McIsaac 1998) is 3,083 characters of abstract --
// and the first version of this probe accepted anything over 2,000 characters.
// It duly "found" that the McIsaac bands state probabilities absent from their
// source, which is true of the abstract and says nothing about the paper. The
// presence of a <body> element is the reliable signal that PMC holds the full
// text; a length floor is not.
async function sourceText(pmcid) {
  // spec-v1931: Europe PMC first. It serves full text for papers efetch returns
  // as abstract only, and -- more to the point -- it will resolve a DOI or a PMID
  // to a PMC id, which is what lifted this probe's reach from thirteen tiles to
  // most of the catalog's sourceQuoted ones.
  //
  // spec-v1933: and this FETCH url was WRONG, so it never served a single paper.
  // The DOI/PMID resolver above is a different endpoint and does work, so the
  // reach it is credited with is real -- it just belongs to the resolver, not to
  // the fetch here. Two legs to one publisher; only this one was dead.
  //
  // And fixing it read FEWER papers, not more: 105 full texts against the 122
  // spec-v1931 read with the URL broken. efetch below serves the same PMC corpus,
  // so it was already fetching everything this leg would have; the count that
  // moves between runs is the rate limiter. The reason to fix a dead fallback is
  // that a probe must not report absence it never tested for -- not coverage.
  // `rest/PMC/PMC<id>/fullTextXML` answers 404 for papers Europe PMC definitely
  // holds; the path takes the id ONCE, as `rest/PMC<id>/fullTextXML`. Both forms
  // were tried against the same pmcid to be sure of it. Every one of spec-v1931's
  // 122 papers came from the efetch fallback below, and a `continue` on a failed
  // response is indistinguishable from a paper nobody holds -- which is the same
  // throttle-as-absence fault spec-v1931 fixed one layer up, in the same session.
  const epmc = `https://www.ebi.ac.uk/europepmc/webservices/rest/PMC${pmcid}/fullTextXML`;
  for (const url of [epmc, 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi'
    + `?db=pmc&id=${pmcid}&rettype=xml`]) {
    let raw;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'sophiewell-band-probe' } });
      if (!res.ok) continue;
      raw = await res.text();
    } catch { continue; }
    // AN ABSTRACT IS NOT THE SOURCE: the <body> element is the signal, never a
    // length floor. See the note above.
    if (!/<body[\s>]/.test(raw)) continue;
    return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  }
  return null;
}

// resolve(items) -> Map(key -> pmcid digits). One Europe PMC search per ten keys,
// keeping only records whose full text Europe PMC actually holds (inEPMC=Y); a
// record it merely indexes cannot answer the question this probe asks.
async function resolve(items) {
  const found = new Map();
  let refused = 0; // keys nobody got to ask about, which is not a no
  for (let i = 0; i < items.length; i += 10) {
    const chunk = items.slice(i, i + 10);
    const q = chunk.map(({ kind, key }) => (kind === 'doi' ? `DOI:"${key}"` : `EXT_ID:${key}`)).join(' OR ');
    const url = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search?query='
      + `${encodeURIComponent(q)}&format=json&pageSize=25&resultType=core`;
    // spec-v1931: a throttled batch is not an answer.
    //
    // The first version swallowed a failed batch and counted its keys as "not in
    // Europe PMC", and two runs an hour apart then reported a reach of 70 tiles
    // and then 21 over the SAME 1,066 candidates. The difference was not the
    // catalogue: it was Europe PMC rate-limiting a session that had been asking
    // it for things all day. The reach line was reporting sources as missing
    // when the truth was that nobody had got as far as asking -- the same
    // conflation spec-v1927 drew out of the liveness sweep, made again here.
    // Three attempts with backoff, and whatever still never answered is counted
    // and reported as unasked.
    let ok = false;
    for (let attempt = 0; attempt < 3 && !ok; attempt += 1) {
      try {
        const res = await fetch(url, { headers: { 'User-Agent': 'sophiewell-band-probe' } });
        if (!res.ok) { await new Promise((r) => setTimeout(r, 1500 * (attempt + 1))); continue; }
        for (const r of ((await res.json()).resultList || {}).result || []) {
          if (r.inEPMC !== 'Y' || !r.pmcid) continue;
          const id = String(r.pmcid).replace(/^PMC/, '');
          if (r.doi) found.set(`doi:${String(r.doi).toLowerCase()}`, id);
          if (r.pmid) found.set(`pmid:${r.pmid}`, id);
        }
        ok = true;
      } catch { await new Promise((r) => setTimeout(r, 1500 * (attempt + 1))); }
    }
    if (!ok) refused += chunk.length;
    await new Promise((r) => setTimeout(r, 300));
  }
  return { found, refused };
}

// written(n) -> [RegExp]. Every way a journal might print the number n.
//
// spec-v1931: the first extended run reported eleven tiles, and the shapes of
// the misses gave the game away before any of them was read. A band of 1000 was
// called absent from a paper that prints "1,000". A band of 3.0 was called absent
// from a paper that prints "3" in a column of whole numbers, and the Lancet and
// the BMJ set decimals with a MIDDLE DOT, so 3.0 there is "3\u00b70". None of
// that is a tile stating a figure its source does not contain; all of it is a
// probe insisting on one notation.
//
// So a number is absent only when none of its written forms appears. The bounds
// stay strict -- no digit, dot or comma either side -- because 7.1 inside 17.15
// is not a match.
// A tile whose bands quote a figure its cited paper does not print is not always
// wrong: the interpretation block carries a sourceCitation of its own, and
// spec-v11 lets that name a guideline derived from the primary source. Where it
// does, the cited paper is not the only authority over the bands, and the right
// answer is a judged row, not a fix.
const JUDGED = {
  'meld-na': 'the band quotes the OPTN/UNOS operational MELD-Na, and its sourceCitation says so; '
    + 'Kim 2008 printed a different re-fit (0.025, reference Na 140), which lib/hepgi-v190.js has '
    + 'recorded since it was written. 1.120 is the original MELD INR coefficient (Kamath 2001). '
    + 'What the tool computes is the operational form, which is what a transplant centre uses.',
  cssrs: '988 is the Suicide & Crisis Lifeline\'s number, printed in the band so a nurse can '
    + 'read it off the screen. It is a name, not a cut-point, and Posner 2011 predates it: the '
    + 'line took the 988 code in 2022. Nothing here claims the paper printed it.',
  'spina-gt': 'Dietrich 2016 prints the binding constants and the equation, not their sum: the '
    + 'protein-binding factor is 1 + K41*[TBG] + K42*[TBPA], which lib/endo-quant-v197.js '
    + 'evaluates at the paper\'s own values to 6901. The band states the paper\'s factor, '
    + 'arithmetic done. A probe that greps for digits cannot see that, and should not.',
  'spina-gd': 'The same arithmetic on the T3 equation: 1 + K30*[TBG] = 601 at the values '
    + 'Dietrich 2016 publishes. lib/endo-quant-v197.js has recorded the derivation since it '
    + 'was written.',
  '4peps': 'Roy 2021 prints one cut-off, "D-dimer level is less than 1.0 ug/mL", and the band '
    + 'states it. 1000 ng/mL is that same quantity in the units a US lab reports, and the band '
    + 'marks the conversion with "i.e." A probe that greps for digits cannot do unit algebra.',
};

// A band often credits its own figures inline: scai-shock's mortality column is
// "Jentzer 2019 Mayo CICU in-hospital mortality", plr's healthy interval is
// "measured in 12,160 adults (Lee 2018)". Both tiles are correctly sourced and
// both credit a SECOND work, which this probe cannot fetch -- its one URL points
// at the first work the citation lists. declaresAnother() misses these, because
// the repo's practice is to credit both works in `citation`, so the second name
// IS there and the sourceCitation names nothing new.
//
// So the question has to be asked of the band: does it credit a named work other
// than the first author of the paper this probe fetched?
const CREDIT = /\b([A-Z][a-z]{2,}(?:[-’][A-Z]?[a-z]+)?)\s((?:19|20)\d\d)\b/g;
// Words that lead a year in a sentence and name no author. 'Berlin' is here
// because "the Berlin 2012 definition" IS the fetched paper (Ranieri 2012) under
// the name of the city it was written in, not a second work.
const NOT_A_NAME = new Set(['The', 'From', 'Below', 'Above', 'Since', 'After', 'Before',
  'Score', 'Total', 'Risk', 'Stage', 'Class', 'Grade', 'Band', 'Berlin']);
// "Surname AB" -- the first author of the work the citationUrl resolves to.
const FIRST_AUTHOR = /\b([A-Z][a-z]{2,}(?:[-’][A-Z]?[a-z]+)?)\s+[A-Z]{1,3}\b/;

export function creditsAnother(bands, citation) {
  const m0 = (citation || '').match(FIRST_AUTHOR);
  const first = m0 ? m0[1].toLowerCase() : '';
  const text = (bands || []).map((b) => b && b.text).filter(Boolean).join(' ');
  for (const m of text.matchAll(CREDIT)) {
    if (NOT_A_NAME.has(m[1])) continue;
    if (m[1].toLowerCase() === first) continue;
    return `${m[1]} ${m[2]}`;
  }
  return '';
}

export function written(n) {
  const forms = new Set();
  const add = (x) => forms.add(x);
  add(n);
  // 1000 -> 1,000, and 12345 -> 12,345
  if (/^\d{4,}$/.test(n)) {
    add(Number(n).toLocaleString('en-US'));
    // JAMA sets thousands with a space, not a comma: McMahon 2013 prints the
    // score's CPK term as "40 000 U/L" six times, and the probe reported the
    // tile for stating 40,000. The XML-to-text pass has already collapsed thin
    // and non-breaking spaces to plain ones.
    add(Number(n).toLocaleString('en-US').replace(/,/g, ' '));
  }
  // 3.0 -> 3, and 40.40 -> 40.4
  if (n.includes('.')) {
    const trimmed = n.replace(/0+$/, '').replace(/\.$/, '');
    if (trimmed) add(trimmed);
  } else {
    add(`${n}.0`); // a paper may print the whole number with a decimal
  }
  // Lancet / BMJ house style sets decimals with a middle dot
  for (const f of [...forms]) if (f.includes('.')) add(f.replace('.', '\u00b7'));
  return [...forms].map((f) => new RegExp(`(?<![\\w.,\u00b7])${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w.,\u00b7]*\\d)`));
}

// spec-v1931: the program runs only when this file is INVOKED, not when it is
// imported. Without this guard, importing the module to unit-test written()
// ran the whole probe -- every Europe PMC call included -- and the test hung.
// Its sibling scripts have always done it this way.
async function main() {
  const all = process.argv.includes('--all');
  const only = process.argv.find((a) => a.startsWith('--id='));

  const candidates = [];
  const outOfScope = [];
  let quotedWithNumbers = 0;
  for (const t of REGISTRY.values()) {
    const i = t.interpretation;
    if (!i || i.sourceQuoted !== true || !Array.isArray(i.bands)) continue;
    const nums = bandNumbers(i.bands);
    if (!nums.length) continue;
    // Counted here, BEFORE the PMC filter: this is the population making the
    // claim. Counting it after the filter would describe the sample and call it
    // the denominator -- the error spec-v1911 made about its own finders.
    quotedWithNumbers += 1;
    const elsewhere = declaresAnother(i.sourceCitation, t.citation)
      || creditsAnother(i.bands, t.citation);
    if (elsewhere) { outOfScope.push(`${t.id} (declares ${elsewhere})`); continue; }
    const urls = [t.citationUrl, ...(i.sourceUrl ? [i.sourceUrl] : []),
      ...((t.citationUrls || []).map((u) => u && u.url))].filter(Boolean);
    const hit = urls.map((u) => PMC.exec(u)).find(Boolean);
    if (hit) { candidates.push({ id: t.id, pmcid: hit[1], nums, says: i.sourceCitation || '' }); continue; }
    // No PMC link, but a DOI or a PMID is a key Europe PMC can turn into one.
    const doi = urls.map((u) => DOI.exec(u)).find(Boolean);
    if (doi) { candidates.push({ id: t.id, key: `doi:${decodeURI(doi[1]).toLowerCase()}`, nums, says: i.sourceCitation || '' }); continue; }
    const pmid = urls.map((u) => PMID.exec(u)).find(Boolean);
    if (pmid) candidates.push({ id: t.id, key: `pmid:${pmid[1]}`, nums, says: i.sourceCitation || '' });
  }

  const picked = only ? candidates.filter((c) => c.id === only.slice(5)) : candidates;
  let examined = 0;
  let unreadable = 0;
  const read = new Set();
  let unresolved = 0;
  let unasked = 0;
  const findings = [];

  // spec-v1931: no network in CI.
  //
  // This probe asks publishers a question, and test/unit/finder-ledgers runs it on
  // every CI run. spec-v1930 is what that costs: a sibling check added the same
  // morning turned main red by timing out on a throttled runner. The question is
  // worth asking often, not worth asking from CI, so in CI the probe reports its
  // population and examines nothing. The full suite runs locally before each push.
  const offline = Boolean(process.env.CI);
  if (!offline) {
    const needing = picked.filter((c) => !c.pmcid && c.key);
    const { found: map, refused } = await resolve(needing.map((c) => ({
      kind: c.key.startsWith('doi:') ? 'doi' : 'pmid',
      key: c.key.slice(c.key.indexOf(':') + 1),
    })));
    unasked = refused;
    for (const c of needing) {
      const id = map.get(c.key);
      if (id) c.pmcid = id;
      else unresolved += 1;
    }
  }

  for (const c of offline ? [] : picked) {
    if (!c.pmcid) continue;
    const text = await sourceText(c.pmcid);
    if (!text || text.length < 4000) { unreadable += 1; continue; }
    examined += 1;
    read.add(c.id);
    const missing = c.nums.filter((n) => !written(n).some((v) => v.test(text)));
    if (missing.length) {
      findings.push({ id: c.id, pmcid: c.pmcid, missing, of: c.nums.length, says: c.says || '' });
    }
  }

  for (const f of findings.sort((a, b) => b.missing.length - a.missing.length)) {
    if (JUDGED[f.id]) {
      if (all) console.log(`JUDGED\t${f.id}\t${JUDGED[f.id]}`);
      continue;
    }
    console.log(`${f.id}: ${f.missing.length} of ${f.of} band number(s) absent from PMC${f.pmcid} `
      + `-- ${f.missing.join(', ')}`
      + (f.says ? ` [the tile declares its bands come from: ${f.says}]` : ''));
  }
  // A judged row is stale when the tile has gone CLEAN, not when this run never
  // got to read it. A throttled or offline run examines nothing, and treating
  // that as staleness would throw the ledger away the first time Europe PMC
  // said no -- the same mistake, in a third place.
  //
  // spec-v1931: `read` is the set of tiles whose FULL TEXT this run actually
  // held. It used to be the set whose citation key RESOLVED to a PMC id, which
  // is not the same thing: 762 of them resolve and then have no full text to
  // fetch. On the run that found this, the probe declared the cssrs row stale
  // -- "the source now contains every band number" -- for a paper it had not
  // read, and whose text contains no 988 at all. Dropping that row on its word
  // would have deleted a true judgement.
  for (const id of Object.keys(JUDGED)) {
    if (read.has(id) && !findings.some((f) => f.id === id)) {
      console.log(`STALE-LEDGER\t${id}\tthe source now contains every band number: drop this row`);
    }
  }
  const unjudged = findings.filter((f) => !JUDGED[f.id]).length;
  console.log(`${unjudged} tile(s) state a band number their own open-access source does not contain.`);
  // The denominator that matters is not the catalog: it is how much of the
  // sourceQuoted claim this probe can actually test. Printed so a clean report is
  // never read as a clean bill of health for the claim surface (spec-v1912).
  // The denominator that matters is the claim surface, not the catalog, and the
  // tail of this sentence is what test/unit/finder-ledgers reads as reach.
  console.error(`Reach: ${examined} tile(s) with sourceQuoted bands and FULL TEXT read`
    + `${offline ? ' (NONE: in CI this probe asks no publisher anything -- run it locally)' : ''} `
    + `(${candidates.length} carry a key that could resolve, ${unasked} were never asked about `
    + `because Europe PMC refused the batch, ${unresolved - unasked} are not in its full text, `
    + `${unreadable} more are abstract-only or unfetchable), out of `
    + `${quotedWithNumbers} tiles that claim their numeric bands are their source's `
    + `(${outOfScope.length} of which name an authority their own citation does not, so the paper `
    + `this probe can fetch is not the one their bands are quoted from), in ${REGISTRY.size} `
    + 'exposed.');
  if (all) {
    for (const row of outOfScope.slice(0, 5)) console.error(`  not this probe's question: ${row}`);
    if (outOfScope.length > 5) console.error(`  ...and ${outOfScope.length - 5} more`);
  }
  if (!all && !only) console.error('Pass --all to confirm you want every candidate fetched.');

}

if (import.meta.url === `file://${process.argv[1]}`) await main();