// spec-v1980: /.well-known/security.txt follows RFC 9116 -- a Contact, an Expires under a year out, and the
// Canonical address it is served at.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { securityTxt } from '../../scripts/build-security-txt.mjs';

test('security.txt names a contact, expires within a year, and states where it lives', () => {
  const now = new Date('2026-12-13T12:00:00Z');
  const txt = securityTxt(now);
  assert.match(txt, /^Contact: https:\/\/\S+$/m);
  const exp = Date.parse(txt.match(/^Expires: (\S+)$/m)[1]);
  assert.ok(exp > now.getTime(), 'Expires is in the future');
  assert.ok(exp - now.getTime() < 366 * 86400000, 'RFC 9116: Expires should be less than a year away');
  assert.match(txt, /^Canonical: https:\/\/sophiewell\.com\/\.well-known\/security\.txt$/m);
  assert.doesNotMatch(txt, /@/, 'no address is published here; the contact is the policy page');
});
