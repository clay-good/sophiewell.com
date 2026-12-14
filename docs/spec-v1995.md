# spec-v1995 — CI's browser install no longer reads the Microsoft apt list

> Status: **SHIPPED**

Three CI jobs on 2026-12-14 (e2e sweep-3, sweep-2, WebKit) failed before running a test:
`packages.microsoft.com` answered 403 while `npx playwright install --with-deps` refreshed the apt index.

spec-v1828 meant to stop exactly this by refreshing only `/etc/apt/sources.list`. On `ubuntu-24.04` that file
is empty (the archive is listed in deb822 form under `sources.list.d/`), so the restricted refresh did
nothing, and `--with-deps` then ran its own plain `apt-get update`, which read every list.

Now each install step deletes the source lists that name `packages.microsoft.com` (none of the browser
dependencies come from them) and runs one ordinary `apt-get update`. The Ubuntu archive being down still
fails the step, which is honest.

Proof: the next CI run's install steps pass.
