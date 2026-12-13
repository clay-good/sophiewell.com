#!/usr/bin/env node
// spec-v50 §4: builds the public-facing /commitments/ page that lists
// Sophie's eight posture commitments alongside the automated checks
// enforcing each one. Pure HTML, no JS, no per-page styles.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DIST = join(ROOT, 'dist');
const SITE = 'https://sophiewell.com';
const CANONICAL = `${SITE}/commitments/`;
const TITLE = 'Sophie Well commitments - what we promise, and how it stays true';
const DESCRIPTION = 'Eight commitments: no ads, no login, no telemetry, local calculation, no AI, no cookies, no paid tier, MIT forever. Enforced on every release.';

const COMMITMENTS = [
  {
    n: '1',
    heading: 'No background network calls',
    body: 'Every calculation runs in your browser and keeps working offline. The only hosted write is a problem report you deliberately open and send after the dialog explains which context categories apply.',
    enforcement: "_headers pins Content-Security-Policy connect-src 'self'. The report Worker validates the same-origin request and stores only a bounded reproduction record.",
    checkPath: 'scripts/check-commitments.mjs',
  },
  {
    n: '2',
    heading: 'No third-party code during ordinary use',
    body: "All calculation code and the optional on-device OCR engine ship from Sophie Well. Cloudflare Turnstile is the one exception and loads only after you open Report a problem.",
    enforcement: "_headers allows only 'self', same-origin WebAssembly, and challenges.cloudflare.com for Turnstile. The commitments check rejects every other script or frame origin.",
    checkPath: 'scripts/grep-check.mjs',
  },
  {
    n: '3',
    heading: 'No cookies',
    body: 'Sophie sets no first-party cookies. There is no account, advertising profile, or cross-visit identity.',
    enforcement: 'grep-check denies any cookie-writing API call in source files outside the test suite.',
    checkPath: 'scripts/grep-check.mjs',
  },
  {
    n: '4',
    heading: 'No persistent storage outside an allowlist',
    body: "Sophie remembers your theme and your offline cache, and nothing else. No identifiers, no usage data, no 'recently used' list, no preferences sync.",
    enforcement: 'check-commitments.mjs reads scripts/storage-allowlist.json and asserts every localStorage.setItem / sessionStorage.setItem / caches.open uses a key on the allowlist.',
    checkPath: 'scripts/check-commitments.mjs',
  },
  {
    n: '5',
    heading: 'No analytics, telemetry, or beaconing',
    body: "Sophie does not measure you. No analytics, no session recording, no error reporting to anyone else's server, no 'anonymous usage data.'",
    enforcement: 'grep-check denies analytics, RUM, session-recording, and error-reporting vendors. The reporting path accepts only an intentional bounded form submission.',
    checkPath: 'scripts/grep-check.mjs',
  },
  {
    n: '6',
    heading: 'No AI / LLM dependencies',
    body: "Sophie has no AI. Every number Sophie shows you is the output of a deterministic formula with a peer-reviewed citation. There is no model, no embedding, no 'AI-assisted' anything. Sophie will never add AI; if it does, it is a fork, not Sophie.",
    enforcement: 'check-commitments.mjs scans source for AI-vendor substrings in import / require / string-literal contexts, and asserts no AI-vendor package appears in package.json dependencies.',
    checkPath: 'scripts/check-commitments.mjs',
  },
  {
    n: '7',
    heading: 'No login, account, or paid tier',
    body: 'Sophie has no login, no account, and no paid features. The site has one tier. It is free. It will stay free.',
    enforcement: 'grep-check denies auth and paywall vendor identifiers. check-commitments.mjs asserts no auth / paywall package appears in package.json dependencies.',
    checkPath: 'scripts/check-commitments.mjs',
  },
  {
    n: '8',
    heading: 'MIT-licensed forever; SBOM published every build',
    body: 'Sophie is MIT-licensed. The license never changes. Every build publishes a Software Bill of Materials listing every runtime file, every source file, and every development dependency. A small number of vendored third-party libraries under /vendored/ carry their own permissive licenses (Apache-2.0, BSD-2, MIT) and ship from the same origin as the rest of the site.',
    enforcement: 'check-commitments.mjs asserts package.json license === "MIT" and LICENSE first line begins with "MIT License". scripts/build-sbom.mjs runs on every build. Vendored components live under /vendored/<name>/ with their upstream LICENSE and a _vendored.md provenance ledger.',
    checkPath: 'scripts/check-commitments.mjs',
  },
];

// spec-v52 §5.2: per-vendored-library disclosure block. Listed here so the
// /commitments/ page surfaces the actual provenance + licenses of the
// non-MIT code shipping under /vendored/, alongside the eight commitments.
// Each entry MUST stay in sync with the corresponding _vendored.md ledger
// (vendored/<name>/_vendored.md) -- which, until spec-v1052, was a MUST with
// nothing behind it. `checkVendoredDisclosure()` in scripts/check-commitments.mjs
// now reads both and fails the lint chain when they disagree, so this list is
// exported rather than private.
export const VENDORED = [
  {
    name: 'Mozilla pdf.js',
    path: '/vendored/pdfjs/',
    upstream: 'https://github.com/mozilla/pdf.js',
    version: 'v5.7.284',
    license: 'Apache-2.0',
    purpose: 'PDF text extraction for the Prior-Auth Packet Linter.',
  },
  {
    name: 'mammoth.js',
    path: '/vendored/mammoth/',
    upstream: 'https://github.com/mwilliamson/mammoth.js',
    version: '1.2.5',
    license: 'BSD-2-Clause',
    purpose: 'DOCX text extraction for the Prior-Auth Packet Linter.',
  },
  {
    name: 'tesseract.js',
    path: '/vendored/tesseract/',
    upstream: 'https://github.com/naptha/tesseract.js',
    version: '5.1.1 (+ tesseract.js-core 5.1.0, tessdata_fast eng)',
    license: 'Apache-2.0',
    purpose: 'Optional, user-triggered, fully on-device OCR for scanned PDFs and images in the Prior-Auth Packet Linter. Loads on demand; runs entirely in the tab; no AI service. Same-origin WebAssembly requires the narrow CSP token script-src \'wasm-unsafe-eval\' (no general eval).',
  },
];

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function commitmentHtml(c) {
  return `        <section class="commitments-item" id="c-${c.n}" aria-labelledby="c-${c.n}-h">
          <h2 id="c-${c.n}-h"><span class="commitments-num">${c.n}.</span> ${esc(c.heading)}</h2>
          <p class="commitments-body">${esc(c.body)}</p>
          <p class="commitments-enforcement"><strong>How it is enforced:</strong> ${esc(c.enforcement)} <a href="https://github.com/clay-good/sophiewell.com/blob/main/${esc(c.checkPath)}" rel="noopener" target="_blank">View the check &rarr;</a></p>
        </section>`;
}

function pageHtml() {
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Sophie Well', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Commitments', item: CANONICAL },
    ],
  };
  return `<!doctype html>
<html lang="en-US">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />

    <meta name="referrer" content="no-referrer" />
    <meta name="color-scheme" content="dark light" />

    <title>${esc(TITLE)}</title>
    <meta name="description" content="${esc(DESCRIPTION)}" />
    <meta name="author" content="Clay Good" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${CANONICAL}" />
    <link rel="author" href="https://claygood.com" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Sophie Well" />
    <meta property="og:url" content="${CANONICAL}" />
    <meta property="og:title" content="${esc(TITLE)}" />
    <meta property="og:description" content="${esc(DESCRIPTION)}" />
    <meta property="og:locale" content="en_US" />
    <meta property="twitter:card" content="summary_large_image" />
    <meta property="twitter:url" content="${CANONICAL}" />
    <meta property="twitter:title" content="${esc(TITLE)}" />
    <meta property="twitter:description" content="${esc(DESCRIPTION)}" />

    <link rel="stylesheet" href="/styles.css" />
    <script src="/theme.js"></script>

    <script type="application/ld+json">${JSON.stringify(breadcrumbLd)}</script>
  </head>
  <body class="commitments-page">
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="topbar" role="banner">
      <div class="topbar-inner">
        <a class="topbar-home" href="/">
          <img src="/logo.png" alt="" width="28" height="28" />
          <span>Sophie Well</span>
        </a>
      </div>
    </header>

    <main id="main" class="commitments-main" tabindex="-1">
      <article class="commitments-article">
        <h1>Sophie&rsquo;s commitments</h1>
        <p class="commitments-lede">
          Sophie Well is public infrastructure. These are the eight
          guarantees Sophie makes about itself. Each one is a sentence
          of plain English plus an automated check that fails CI on
          every commit if the rule is violated.
        </p>
        <p class="commitments-meta">
          Every check that backs these promises is open source: <a href="https://github.com/clay-good/sophiewell.com/tree/main/scripts" rel="noopener" target="_blank">read them on GitHub</a>.
        </p>

${COMMITMENTS.map(commitmentHtml).join('\n\n')}

        <section class="commitments-vendored" aria-labelledby="vendored-h">
          <h2 id="vendored-h">Vendored third-party components</h2>
          <p class="commitments-body">
            Sophie's first-party code is MIT-licensed. A small set of
            third-party libraries are vendored verbatim under
            <a href="https://github.com/clay-good/sophiewell.com/tree/main/vendored" rel="noopener" target="_blank">/vendored/</a>,
            pinned at a specific upstream release, and served from the
            same origin as the rest of the site (no third-party CDN).
            Each one carries its own upstream LICENSE and a
            <code>_vendored.md</code> provenance ledger.
          </p>
          <ul class="commitments-vendored-list">
${VENDORED.map((v) => `            <li>
              <strong>${esc(v.name)}</strong> (${esc(v.version)}, ${esc(v.license)})
              &mdash; ${esc(v.purpose)}
              <a href="${esc(v.upstream)}" rel="noopener" target="_blank">upstream</a>,
              <a href="https://github.com/clay-good/sophiewell.com/tree/main${esc(v.path)}" rel="noopener" target="_blank">vendored copy</a>.
            </li>`).join('\n')}
          </ul>
        </section>

        <section class="commitments-footnote">
          <h2>Change process</h2>
          <p>
            Changing any commitment requires a pull request that updates this
            page alongside the corresponding automated check. The process is
            documented in
            <a href="https://github.com/clay-good/sophiewell.com/blob/main/CONTRIBUTING.md" rel="noopener" target="_blank">CONTRIBUTING.md</a>.
            Found a way to bypass one of these checks? File an issue at
            <a href="https://github.com/clay-good/sophiewell.com/issues" rel="noopener" target="_blank">github.com/clay-good/sophiewell.com/issues</a>.
          </p>
        </section>
      </article>
    </main>

    <footer class="site-footer" role="contentinfo">
      <p><a href="/">&larr; Back to Sophie Well</a></p>
    </footer>
  </body>
</html>
`;
}

async function main() {
  const outDir = join(DIST, 'commitments');
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, 'index.html'), pageHtml(), 'utf8');
  console.log(`build-commitments-page: wrote /commitments/ (${COMMITMENTS.length} commitments).`);
}

// spec-v1052: run only when invoked as a script. scripts/build.mjs spawns this
// as a subprocess, so nothing changes there -- but check-commitments.mjs now
// IMPORTS the VENDORED list to compare it against the ledger, and a checker that
// rewrites the page as a side effect of reading it is a checker that can never
// report the page is stale.
if (process.argv[1] && process.argv[1].endsWith('build-commitments-page.mjs')) {
  main().catch((err) => { console.error('build-commitments-page: failed', err); process.exit(1); });
}
