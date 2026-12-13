#!/usr/bin/env node
// spec-v1978: the page an unknown address gets.
//
// The Worker answered every unknown path with the home page and a 200 (not_found_handling =
// "single-page-application"). The app routes on the #hash alone, so no real address needed that fallback, and
// what it served was broken: index.html loads its assets by relative path, so at /tools/no-such-tool/ the
// stylesheet and app.js resolved to /tools/no-such-tool/styles.css -- which the same fallback answered with
// HTML. A mistyped or stale tool link showed an unstyled page whose scripts never ran, and search engines saw
// a page that exists. wrangler.toml now serves this file with a 404; every asset path in it is absolute.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

export function notFoundHtml() {
  return `<!doctype html>
<html lang="en-US">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="manifest" href="/site.webmanifest" />
    <meta name="referrer" content="no-referrer" />
    <meta name="color-scheme" content="dark light" />
    <title>Page not found · Sophie Well</title>
    <meta name="robots" content="noindex" />
    <link rel="stylesheet" href="/styles.css" />
    <script src="/theme.js"></script>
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
        <h1>Page not found</h1>
        <p class="commitments-lede">Nothing lives at this address. If a link brought you here, the tool it pointed to may have a new name.</p>
        <ul>
          <li><a href="/">Search every tool</a></li>
          <li><a href="/tools/">Browse the full list</a></li>
        </ul>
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
  await mkdir(DIST, { recursive: true });
  await writeFile(join(DIST, '404.html'), notFoundHtml(), 'utf8');
  console.log('build-404-page: wrote /404.html.');
}

if (process.argv[1] && process.argv[1].endsWith('build-404-page.mjs')) {
  main().catch((err) => { console.error('build-404-page: failed', err); process.exit(1); });
}
