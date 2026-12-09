// spec-v1903: the receipt offered for sharing must never be the one that names the files.
//
// views/receipt.js says it plainly at the top: the version to share names each file by what it is and its
// position, "because a file name can identify a patient". A bill or a lab export is routinely named after
// the person it belongs to.
//
// Two things make a lapse here hard to notice. The share button falls back:
//
//   download(shareableReceipt || receipt, `${receipt.tool.id}-receipt.json`)      views/receipt.js:35
//
// and the list drawn above it falls back the other way, to a positional placeholder:
//
//   shareableReceipt ? shareableReceipt.files[i].name : `F${i + 1}`               views/receipt.js:28
//
// So a worker that posted a receipt without its shareable twin would show placeholders on screen -- looking
// exactly as it should -- while the button labelled "Download receipt to share" handed over the real file
// names. Nothing on screen would say so.
//
// 18 of the 19 renderReceipt callers pass the worker's whole message straight through, so whether the
// shareable twin arrives is decided in the worker, once per postMessage, by hand. All 15 do it today; this
// fails if a 16th forgets.
//
// Asked at the grain of the message's own keys rather than of what a receipt contains: `receiptFor` returns
// the pair together, so the only way to lose the shareable one is to leave it out of the postMessage, and
// that is exactly what this reads.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

test('a receipt never travels without the version safe to share', async () => {
  const names = (await readdir('lib')).filter((n) => n.endsWith('.js'));
  const bare = [];
  let checked = 0;

  for (const name of names) {
    const src = await readFile(`lib/${name}`, 'utf8');
    for (const m of src.matchAll(/self\.postMessage\(\{[^;]*?\}/g)) {
      const call = m[0];
      // Only the messages that hand a receipt to the page. A CSV export carries its receipt as a one-line
      // trailer built by csvTrailer, which names no file -- it says files are named by SHA-256 in the
      // receipt -- so those are not this question.
      if (!/\breceipt:/.test(call)) continue;
      checked += 1;
      if (!/\bshareableReceipt\b/.test(call)) {
        const kind = /type: '([a-z-]+)'/.exec(call);
        bare.push(`lib/${name}: postMessage type=${kind ? kind[1] : '?'} carries a receipt but no shareableReceipt`);
      }
    }
  }

  assert.ok(checked >= 15, `expected at least 15 receipt-bearing messages, read ${checked}`);
  assert.deepEqual(bare, [], `the share button would fall back to the file names:\n${bare.join('\n')}`);
});

test('the shareable receipt replaces every file name', async () => {
  const { buildReceipt, shareable } = await import('../../lib/receipt.js');
  const facts = [
    { name: 'Smith, Jane - itemized bill.csv', size: 12, sha256: 'a'.repeat(64), kind: 'hpt' },
    { name: 'jane-smith-eob.json', size: 34, sha256: 'b'.repeat(64), kind: 'carin-eob' },
  ];
  const receipt = buildReceipt({ files: facts, tool: 'probe', commit: 'deadbee', result: 'result' });
  const safe = shareable(receipt, (k) => k);

  assert.equal(safe.files.length, facts.length);
  const blob = JSON.stringify(safe);
  for (const f of facts) {
    assert.ok(!blob.includes(f.name), `the shareable receipt still carries the file name ${f.name}`);
  }
  // The hashes are the point of a receipt, so they must survive the renaming.
  for (const f of facts) assert.ok(blob.includes(f.sha256), 'the shareable receipt dropped a file hash');
});
