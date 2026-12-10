#!/usr/bin/env node
// spec-v945: does the link go to the paper the citation names?
//
// scripts/check-citation-links.mjs answers "does the link resolve?". Every one
// of the 1,627 source links passed that check while 61 of them opened a
// *different paper* -- right journal, right year, wrong article. `pipkin-femoral-head`
// opened an elbow electromyography study; `russe-scaphoid` opened a Hungarian
// case report on congenital hemangiomatosis.
//
// This script asks the second question. For every DOI and PubMed link it pulls
// the record's own metadata and compares three things against the citation the
// link sits under:
//
//   year   -- the record's year (or a year either side, for online-first)
//   page   -- the record's first page
//   author -- the first author's surname
//
// Disagreeing on ONE of the three is normal: a citation may name a page range
// the index records differently, or lead with a corporate author. Disagreeing
// on TWO is the signature of a wrong record, and that is what this reports.
//
//   node scripts/check-citation-agreement.mjs
//
// Like the liveness checker, it is NOT part of `npm run lint`: it needs the
// network, and Crossref rate-limits. Run it at the quarterly source pull.
//
// Exit 0 when nothing disagrees outside the frozen list, 1 otherwise.

import { META } from '../lib/meta.js';

// EMPTY. Every link in the catalog now opens the paper its citation names.
//
// The list held twelve at spec-v945, five at v950, four at v961, three until
// v968 and one until here. The last was `savary-miller`, whose link opened a
// 1992 study of intestinal permeability in Crohn's disease. PubMed carries
// nothing under "Savary-Miller", which is why every PubMed-shaped search had
// failed; Crossref, searched on the names in the tile's own citation, returned
// the Lausanne group's paper on the first page -- Monnier, Ollyo, Fontolliet
// and Savary, "Epidemiology and natural history of reflux esophagitis,"
// Surgical Innovation 1995;2(1):2-9. WHEN PUBMED HAS NOTHING, ASK CROSSREF:
// it indexes book chapters, society journals and renamed titles that MEDLINE
// never took.
//
// Keep it empty. A new entry means a tile is shipping a link to the wrong
// paper, which is the one thing this gate exists to prevent.
//
// Re-swept at spec-v1925 over all 1,675 resolvable links and still empty, but
// the four tiles it flagged on the way were the GATE's fault, not theirs: see
// labelDisagreements() below.
export const KNOWN_DISAGREEMENTS = new Set([]);

// spec-v1925: a hand-run check needs a watermark, or its silence turns into a
// claim about a catalog it never saw.
//
// This sweep is deliberately kept out of `npm run lint` -- it needs Crossref,
// and a publisher outage must not fail CI for an unrelated change. The cost of
// that is real: the note above says the frozen list is empty and "every link in
// the catalog now opens the paper its citation names", and it was written when
// the catalog had 1,627 links. It has 2,824 today. Nothing in the repo noticed
// that the sentence had quietly stopped covering a third of the catalog.
//
// So the sweep records what it last covered, and test/unit/citation-agreement
// fails when the catalog outgrows that by more than a little. The failure does
// not mean a link is wrong; it means nobody has asked yet. Re-run this script
// and update the watermark:
//
//   node scripts/check-citation-agreement.mjs
export const LAST_SWEEP = { date: '2026-12-09', resolvable: 1677, checked: 1675 };

// How far the catalog may outgrow the last sweep before the gate asks for a new
// one. The sweep takes about ten minutes and needs Crossref, so failing on the
// first new link would be brittle; letting it drift by a third of the catalog,
// which is what happened between spec-v968 and here, is worse.
export const MAX_UNSWEPT = 85;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Medical citations write surnames without their diacritics far more often than
// the index does -- "Allgower" against PubMed's "Allgöwer", "Raiche" against
// "Raîche". Decompose and drop the combining marks before comparing, or every
// such author reads as a mismatch and the pair trips the two-strike rule.
const norm = (s) => (s || '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

// linkRows() -> [{ id, url, citation }]. One row per link.
export function linkRows(meta = META) {
  const rows = [];
  for (const [id, m] of Object.entries(meta)) {
    if (!m.citation) continue;
    if (m.citationUrl) rows.push({ id, url: m.citationUrl, citation: m.citation });
    // A labelled entry IS its own citation. Checking it against the tile's
    // citation text is what made this gate cry wolf at spec-v1925: the
    // citation names one paper, the extra links are supporting sources, and
    // every one of them was guaranteed to disagree with it.
    for (const e of m.citationUrls || []) {
      rows.push({ id, url: e.url, citation: m.citation, label: e.label || '' });
    }
  }
  return rows;
}

// labelDisagreements(label, record) -> [string]. The rule for a link that
// carries its own label, which is a different rule because a label is not a
// citation. It names a paper in three or four words, so:
//
//   - it has NO page, which made the page test a free disagreement and turned
//     the two-of-three rule into "one mismatch is enough" (spec-v1925);
//   - it often names an ORGANISATION rather than a person -- "CDC CAUTI 2009",
//     "ERC 2021", "INS 2006", "ASH/ISTH 2024" -- and the record's first author
//     is then a person the label was never going to mention;
//   - it may point at a REPRINT on purpose. "Du Bois 1916 (reprint)" opens a
//     1989 reprint, and "Fridericia 1920 (reprint)" a 2003 one. The mismatch is
//     the point, so the label says so.
//
// That leaves the year and, when the label leads with a surname, the author.
// Both must disagree to count, the same two-signal standard as the citation
// rule.
export function labelDisagreements(label, rec) {
  if (/reprint|archived|translation/i.test(label)) return [];
  const out = [];
  const year = (label.match(/\b(1[89]\d{2}|20\d{2})\b/) || [])[1];
  if (year && rec.year && Math.abs(Number(year) - rec.year) > 1) {
    out.push(`year ${rec.year} (label says ${year})`);
  }
  // An acronym is all upper case; a surname is not. "ASH/ISTH" leads with ASH,
  // "Du Bois" with Du, which is why the author test needs containment both ways.
  const lead = (label.match(/^([A-Za-z][A-Za-z'\u2019-]+)/) || [])[1] || '';
  const isOrg = lead.length > 1 && lead === lead.toUpperCase();
  if (lead && !isOrg && rec.author && rec.author.length > 2) {
    const a = norm(rec.author);
    const l = norm(lead);
    if (!a.includes(l) && !l.includes(a)) out.push(`author ${rec.author} (label says ${lead})`);
  }
  return out;
}

// disagreements(citation, record) -> [string]. Pure, so the shape of the rule
// is testable without the network.
export function disagreements(citation, rec) {
  const out = [];
  if (rec.year) {
    const near = [rec.year - 1, rec.year, rec.year + 1].some((y) => citation.includes(String(y)));
    if (!near) out.push(`year ${rec.year}`);
  }
  const first = String(rec.page || '').split(/[-\u2013;]/)[0].trim();
  if (first && !citation.includes(first)) out.push(`page ${first}`);
  if (rec.author && rec.author.length > 2 && !norm(citation).includes(norm(rec.author))) {
    out.push(`author ${rec.author}`);
  }
  return out;
}

export function keyOf(url) {
  if (url.startsWith('https://doi.org/')) return decodeURI(url.slice('https://doi.org/'.length)).toLowerCase();
  const pmid = (url.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?$/) || [])[1];
  return pmid ? `pmid:${pmid}` : null;
}

async function main() {
  const rows = linkRows();
  const keys = [...new Set(rows.map((r) => keyOf(r.url)).filter(Boolean))];
  const records = {};

  const dois = keys.filter((k) => !k.startsWith('pmid:'));
  for (let i = 0; i < dois.length; i += 25) {
    const chunk = dois.slice(i, i + 25);
    const url = 'https://api.crossref.org/works?rows=25&select=DOI,volume,page,issued,published-print,title,author&filter='
      + chunk.map((d) => `doi:${d}`).join(',');
    for (let a = 0; a < 4; a++) {
      try {
        const res = await fetch(url, { headers: { 'User-Agent': 'sophiewell-citation-agree/1.0' } });
        if (!res.ok) { await sleep(2500); continue; }
        const j = JSON.parse(await res.text());
        for (const it of j.message?.items || []) {
          records[it.DOI.toLowerCase()] = {
            year: it.issued?.['date-parts']?.[0]?.[0] || it['published-print']?.['date-parts']?.[0]?.[0],
            page: it.page, title: (it.title || [])[0], author: it.author?.[0]?.family,
          };
        }
        break;
      } catch { await sleep(2500); }
    }
    await sleep(700);
  }

  const pmids = keys.filter((k) => k.startsWith('pmid:')).map((k) => k.slice(5));
  for (let i = 0; i < pmids.length; i += 180) {
    const chunk = pmids.slice(i, i + 180);
    try {
      const j = await (await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=${chunk.join(',')}`)).json();
      for (const p of chunk) {
        const r = j.result?.[p];
        if (r) {
          records[`pmid:${p}`] = {
            year: Number((r.pubdate || '').slice(0, 4)), page: r.pages, title: r.title,
            author: (r.authors?.[0]?.name || '').split(' ')[0],
          };
        }
      }
    } catch (e) { console.error(`esummary request failed: ${e.message}`); }
    await sleep(500);
  }

  const problems = [];
  const watch = [];
  const cleared = new Set(KNOWN_DISAGREEMENTS);
  let checked = 0;
  for (const r of rows) {
    const rec = records[keyOf(r.url)];
    if (!rec) continue;
    checked += 1;
    // A labelled link is judged by its own label, under the label rule: the
    // tile's citation may never mention the paper this link goes to.
    const notes = r.label ? labelDisagreements(r.label, rec) : disagreements(r.citation, rec);
    // One disagreement is not a wrong paper, but a labelled link disagreeing on
    // its author is worth a human eye: it is how albi-plt came to label a paper
    // "Lee 2018" when Lee FY is its tenth author (spec-v1925). Reported, not
    // failed -- author order in the indexes is not reliable enough to fail on.
    if (notes.length === 1 && r.label && notes[0].startsWith('author')) {
      watch.push(`${r.id}: ${notes[0]} -- ${r.url}`);
    }
    if (notes.length < 2) continue;
    if (KNOWN_DISAGREEMENTS.has(r.id)) { cleared.delete(r.id); continue; }
    problems.push(`${r.id}: ${notes.join(', ')} -- link opens "${(rec.title || '').slice(0, 70)}" (${r.url})`);
  }
  for (const id of cleared) {
    problems.push(`${id}: listed in KNOWN_DISAGREEMENTS but its link and citation now agree (or the tile is gone); remove it`);
  }

  if (problems.length) {
    console.error('check-citation-agreement: FAIL - links that open a different paper than the citation names:');
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  if (watch.length) {
    console.log('check-citation-agreement: labelled links whose surname is not the record\'s first author:');
    for (const w of watch) console.log(`  ${w}`);
  }
  console.log(`check-citation-agreement: clean (${checked} links checked against their record; ${KNOWN_DISAGREEMENTS.size} known disagreements).`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
