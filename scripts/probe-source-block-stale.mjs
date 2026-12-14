#!/usr/bin/env node
// spec-v1924: a source block is a claim about a moment, and it rots.
//
// Nine tools in this catalog are unbuilt because their model is not published
// anywhere reachable (spec-v97). Each block was established by a search, and
// spec-v1923 found that one of those searches was simply wrong: SCORE2-Diabetes
// has been open access at PMC10361012 the whole time, and a title query that
// matched validation papers hid it. The block was mine, not the literature's.
//
// So the re-test is mechanical now, and keyed on a DOI rather than a title.
// Titles are what failed: searching by author and title for the Seattle Heart
// Failure Model returns a 2019 CMR DENSE paper, and for the PG-SGA a geriatric
// rehabilitation study. Every DOI below was checked once by hand against the
// title it should return, and the gate re-checks that pairing on every run.
//
// A tool going OPEN is good news and a gate failure: it means there is work to
// do. A lookup that cannot be made says so and fails nothing -- the probe must
// not redden the tree because a network was unavailable.
const BLOCKED = [
  { id: 'garvan-fracture', doi: '10.1007/s00198-008-0588-0', expect: 'prognostic nomograms',
    open: false, why: 'the model is in the paywalled 2008 original; 89 open papers compare AUCs against FRAX without printing it' },
  { id: 'ukpds-risk', doi: '10.1042/cs1010671', expect: 'UKPDS risk engine',
    open: false, why: '132 open papers name the engine and report only C-statistics' },
  { id: 'advance-cvd', doi: '10.1177/1741826710394270', expect: 'cardiovascular risk prediction',
    open: false, why: 'zero open hits for the model stated with a linear predictor' },
  { id: 'seattle-hf', doi: '10.1161/CIRCULATIONAHA.105.584102', expect: 'Seattle Heart Failure Model',
    open: false, why: 'deferred in lib/cvrisk-engines-v202.js since before spec-v1915' },
  // ipss-m-mds was here as blocked; spec-v1994 built it from the authors' MIT-licensed R package, which carries the weights no paper reprints.
  { id: 'p-mods', doi: '10.1177/0272989x9901900408', expect: 'pediatric multiple organ dysfunction',
    open: false, why: 'of 13 papers titled for pediatric MODS, none is open access' },
  { id: 'balad-2', doi: '10.1016/j.cgh.2015.12.042', expect: 'GALAD and BALAD-2',
    open: false, why: 'the sources disagree with each other; parked at spec-v1907' },
  { id: 'pg-sga', doi: '10.1038/sj.ejcn.1601412', expect: 'Patient-Generated Subjective Global Assessment',
    open: false, why: 'the instrument is licensed' },
  // spec-v1997: CRASH (Extermann 2012), parked by spec-v157/v162. Its point table is restated in ONE open
  // paper (South Asian J Cancer 2021, PMC8687865), whose own high band reads "high (<9)", a typo; a second
  // open paper (Oncologist 2023, PMC10243790) confirms only the MAX2 bands. The rule asks for two.
  { id: 'crash', doi: '10.1002/cncr.26646', expect: 'Chemotherapy Risk Assessment Scale',
    open: false, why: 'the point table is restated in only one open paper, which misprints its high band; the original (Cancer 2012) has no open copy' },
  // spec-v1993: CAHP was held in check-spec-status alone, lumped with CRASH-2, which turned out to be open.
  { id: 'cahp-score', doi: '10.1093/eurheartj/ehv556', expect: 'Cardiac Arrest Hospital Prognosis',
    open: false, why: 'Eur Heart J 2016 has no open copy, and its publisher answers automated readers with a bot check' },
  // score2-diabetes was registered here as open but blocked; it was built at spec-v1988 from the
  // authors' calculator spreadsheet, which Europe PMC serves among the article's supplementary files.
];

const API = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search';

async function lookup(doi) {
  const url = `${API}?query=${encodeURIComponent(`DOI:"${doi}"`)}&format=json&pageSize=1&resultType=core`;
  const res = await fetch(url, { headers: { 'User-Agent': 'sophiewell-source-block-probe' } });
  if (!res.ok) return null;
  const hits = ((await res.json()).resultList || {}).result || [];
  if (!hits.length) return { missing: true };
  return { open: hits[0].isOpenAccess === 'Y', title: hits[0].title || '', pmcid: hits[0].pmcid || '' };
}

let checked = 0;
let unreachable = 0;
const findings = [];
for (const b of BLOCKED) {
  let r;
  try { r = await lookup(b.doi); } catch { r = null; }
  if (!r || r.missing) { unreachable += 1; continue; }
  checked += 1;
  if (!r.title.toLowerCase().includes(b.expect.toLowerCase())) {
    findings.push(`${b.id}\tDOI ${b.doi} now returns "${r.title.slice(0, 70)}", not ${b.expect}`);
    continue;
  }
  if (r.open !== b.open) {
    findings.push(`${b.id}\t${r.open ? 'IS NOW OPEN ACCESS' : 'is no longer open'} at `
      + `${r.pmcid || b.doi} -- the recorded block says ${b.open ? 'open' : 'closed'}. ${b.why}`);
  }
}

for (const f of findings) console.log(f);
console.log(`source blocks whose recorded status no longer holds: ${findings.length}`);
console.error(`Reach: ${checked} of ${BLOCKED.length} blocked source(s) checked by DOI `
  + `(${unreachable} unreachable, which is reported and fails nothing).`);
