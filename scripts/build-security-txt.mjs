#!/usr/bin/env node
// spec-v1980: /.well-known/security.txt (RFC 9116), where a security researcher looks first.
//
// The contact is the repository's SECURITY.md, which says how to report privately; an https URI is a valid
// Contact, and pointing there keeps one copy of the process. Expires is required and must be under a year
// out, so it is written at build time a year ahead: the file lapses only if the site goes a year without a
// deploy, and then it should.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://sophiewell.com';
const POLICY = 'https://github.com/clay-good/sophiewell.com/blob/main/SECURITY.md';

export function securityTxt(now = new Date()) {
  const expires = new Date(now.getTime());
  expires.setUTCFullYear(expires.getUTCFullYear() + 1);
  expires.setUTCDate(expires.getUTCDate() - 1);
  return [
    `Contact: ${POLICY}`,
    `Expires: ${expires.toISOString().slice(0, 10)}T00:00:00.000Z`,
    `Policy: ${POLICY}`,
    'Preferred-Languages: en',
    `Canonical: ${SITE}/.well-known/security.txt`,
    '',
  ].join('\n');
}

async function main() {
  const dir = join(ROOT, 'dist', '.well-known');
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'security.txt'), securityTxt(), 'utf8');
  console.log('build-security-txt: wrote /.well-known/security.txt.');
}

if (process.argv[1] && process.argv[1].endsWith('build-security-txt.mjs')) {
  main().catch((err) => { console.error('build-security-txt: failed', err); process.exit(1); });
}
