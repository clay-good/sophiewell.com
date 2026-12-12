// A shared link has to show the same answer the sharer saw.
//
// Every tile offers "Copy link", and the link carries the field values in the
// hash. On four tiles it did not survive the trip: steroid-equiv, benzo-equiv,
// vasopressor and opioid-mme build their picklists from a fetch, so the
// restore ran against a select with no options, the tile fell back to its
// first row, and the result region came up empty. A colleague following the
// link saw nothing at all.
//
// Scoped to the tiles that build their inputs from a fetch, because that is
// the whole failure mode and a 1564-tile round trip is three navigations per
// tile. The list is every view that calls `loadFile`, and the count below is
// checked against the source so a new one cannot be added without being
// covered here:
//
//   grep -c "loadFile(" views/*.js
import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

test.skip(({ browserName }) => browserName !== 'chromium', 'driven through the browser');

const ASYNC_TILES = [
  'opioid-mme', 'steroid-equiv', 'benzo-equiv', 'vasopressor',
  'field-triage',
  'tetanus', 'rabies-pep', 'bbp-exposure', 'tb-testing', 'sti-screening',
  // spec-v1510/v1604: NADAC, loaded by the view (nadac-margin) or by lib/nadac-load.js (pharmacy-spread-check).
  'nadac-margin', 'pharmacy-spread-check', 'asp-payment', 'part-b-drug-coinsurance',
  // spec-v1505: an NDC reads the crosswalk through lib/asp-ndc-load.js.
  'ndc-hcpcs-units',
  // spec-v1505: the MCD articles, through lib/mcd-load.js.
  'lcd-diagnosis-check',
  // spec-v1604: the physician fee schedule, through lib/mpfs-load.js.
  'claims-pct-medicare',
  // spec-v1512: the Orange Book and Purple Book, through lib/fda-books-load.js.
  'substitution-check',
  // spec-v1601: the USPSTF list, through lib/uspstf-load.js.
  'preventive-owed',
  // spec-v1638: an NDC reads CMS's federal upper limits file through lib/aca-ful-load.js.
  'medicaid-ful-check',
];

// Every `loadFile` call site in views/. If this moves, a tile has started (or
// stopped) building its inputs from a fetch, and ASYNC_TILES needs the same
// edit -- otherwise the new one ships uncovered.
// spec-v1622 removed three: rvu-payment's conversion factor and GPCI list and
// drg-payment's weight table were hand-written samples answering as if they
// were the fee schedule and IPPS Table 5.
// spec-v1624 added one that is not a tile's: views/home-files.js loads the
// record concept map for the records panel, which has no deep link.
// spec-v1510 added one: nadac-margin's week.json (pharmacy-spread-check loads through lib/nadac-load.js,
// which this count does not see, so it is listed above by hand), and asp-payment and part-b-drug-coinsurance their period.json.
// spec-v1632 took one away: abx-renal's rows moved into lib/abx-renal-v1632.js.
const LOAD_FILE_CALLS = 14;

test('the tiles that fetch their inputs still answer their own link', async ({ page }) => {
  test.setTimeout(300_000);

  const views = join(process.cwd(), 'views');
  let calls = 0;
  for (const f of readdirSync(views)) {
    if (!f.endsWith('.js')) continue;
    calls += (readFileSync(join(views, f), 'utf8').match(/loadFile\(/g) || []).length;
  }
  expect(calls, 'a view started or stopped fetching its inputs -- update ASYNC_TILES').toBe(LOAD_FILE_CALLS);

  const read = () => page.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 250));
    const q = document.querySelector('#q-results') || document.querySelector('.screener-result');
    return { text: q ? (q.innerText || '').replace(/\s+/g, ' ').trim() : '', hash: location.hash };
  });

  const broken = [];
  for (const id of ASYNC_TILES) {
    await page.goto(`/#${id}`);
    const sent = await read();
    // A tile whose example fills nothing writes no state and has nothing to
    // lose: its defaults reproduce themselves.
    if (!sent.text || !/[?&]q=/.test(sent.hash)) continue;
    await page.goto('/');
    await page.goto(`/${sent.hash}`);
    const got = await read();
    // spec-v1946: a textarea never travels in a link (app.js trackHashState keeps free text and
    // pasted records out of a URL someone shares). Until then the worked example refilled it on
    // arrival, so claims-pct-medicare "survived" its link by answering the EXAMPLE's claim lines
    // in place of the sharer's. Now the link opens as shared and the tile asks for the lines; an
    // ask is the right answer to a link that cannot carry them, and anything else still fails.
    const lost = await page.evaluate(() => [...document.querySelectorAll('#tool-body textarea, main textarea')]
      .some((t) => t.value.trim() === ''));
    if (lost && /^Enter /.test(got.text)) continue;
    if (got.text !== sent.text) {
      broken.push(`${id}: the link shows "${got.text.slice(0, 60)}" where the tile showed "${sent.text.slice(0, 60)}"`);
    }
  }

  expect(broken, `${broken.length} tiles do not answer their own link`).toEqual([]);
});
