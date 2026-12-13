# spec-v1980 — the site publishes security.txt

> Status: **SHIPPED**

A security researcher who finds a problem looks first at `/.well-known/security.txt` (RFC 9116). The site had
none, so the reporting process in `SECURITY.md` was only findable by someone who already knew the repository.

`scripts/build-security-txt.mjs` writes `dist/.well-known/security.txt` on every build:

| field | value |
|---|---|
| `Contact`, `Policy` | the repository's `SECURITY.md`, which says how to report privately |
| `Expires` | a year after the build, less a day (RFC 9116 asks for under a year) |
| `Preferred-Languages` | `en` |
| `Canonical` | `https://sophiewell.com/.well-known/security.txt` |

The contact is the policy page, not an email address, so the file keeps one copy of the process and publishes
no address beyond what `SECURITY.md` already states. `Expires` is computed at build time, so the file lapses
only if the site goes a year without a deploy. `SECURITY.md` now links to the file.

## Proof

`test/unit/security-txt.test.js`: a Contact URI, an Expires in the future and under a year out, the Canonical
address, and no `@`.
