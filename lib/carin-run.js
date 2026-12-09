// spec-v1602 tool 1: the claims-file read with its receipt, shared by the browser worker
// (lib/carin-worker.js) and the MCP server's analyze_file, so a receipt is the same on either surface.
import { asList } from './num.js';
import { MAX_FILE_BYTES, serializeCsv } from './upload-intake.js';
import { fileFacts, receiptFor, csvTrailer } from './receipt-worker.js';
import { readEob, CSV_HEADERS, csvRow } from './carin-eob-reader.js';

export { CSV_HEADERS as CLAIM_HEADERS, csvRow as claimRow };

// run([{ name, buffer }], { coinsurancePct }) -> { result, csv, receipts }. Several files (a Bundle per
// year, say) are read as one set of claims.
export function run(files, options = {}) {
  if (!Array.isArray(files) || !files.length) throw new TypeError('Choose a claims file.');
  for (const f of files) if (f.buffer.byteLength > MAX_FILE_BYTES) throw new RangeError(`${f.name} is over the 50 MB limit.`);
  const decoder = new TextDecoder('utf-8');
  const parts = files.map((f) => decoder.decode(f.buffer).replace(/^﻿/, '').trim());
  // Each file becomes NDJSON lines of its resources, so a Bundle and an NDJSON export read together.
  const text = parts.map((t) => {
    // The catch is for a file that is not JSON at all, which is read as NDJSON text. spec-v1864's asList
    // throws a sentence about a file whose `entry` is not a list, and that is an answer, not a parse failure,
    // so the list is read outside the catch where the sentence survives.
    let j;
    try { j = JSON.parse(t); } catch { return t; }
    const resources = j && j.resourceType === 'Bundle' ? asList(j.entry, 'entry').map((e) => e && e.resource).filter(Boolean) : [j];
    return resources.map((r) => JSON.stringify(r)).join('\n');
  }).join('\n');
  // spec-v1877: the rate's one rule lives in the reader, which reports the figure it used, so the receipt
  // below can never state a percentage the read did not apply.
  const result = readEob(text, { coinsurancePct: options.coinsurancePct });
  const rows = result.valid ? result.claims.map(csvRow) : [];
  const receipts = receiptFor('carin-eob-reader', fileFacts(files), result.valid ? { rows, flags: result.flags } : { refused: result.message }, { coinsurancePct: result.valid ? result.coinsurancePct : null });
  return { result, csv: rows.length ? serializeCsv(CSV_HEADERS, rows, { trailer: csvTrailer(receipts.receipt) }) : null, receipts };
}
