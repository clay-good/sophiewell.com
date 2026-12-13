# spec-v1978 — an unknown address gets a real 404 page

> Status: **SHIPPED**

`wrangler.toml` set `not_found_handling = "single-page-application"`, so every unknown address got the home
page with a 200. The app routes on the `#hash` only, so no real address needed that fallback. What it served
was broken, verified on the live site:

| request | answer |
|---|---|
| `/tools/no-such-tool-zz/` | 200, the home page |
| `/tools/no-such-tool-zz/styles.css` | 200, the same HTML |
| `/tools/no-such-tool-zz/app.js` | 200, the same HTML |

`index.html` loads its assets by relative path, so at a nested address the stylesheet and scripts resolved to
the fallback HTML. A mistyped or stale tool link showed an unstyled page whose scripts never ran, and search
engines were told the address exists. spec-v1643 redirected retired tool ids; any other typo still landed here.

Now:

- `scripts/build-404-page.mjs` writes `dist/404.html`: the site's header and styles, every asset path absolute,
  `noindex`, and links to search and to the full list.
- `wrangler.toml` sets `not_found_handling = "404-page"`, which serves that page with a 404 status.
- `scripts/serve.mjs` does the same when the folder it serves has a `404.html`, so the browser tests see what
  production serves. The repo root has none, so the app's dev server is unchanged.

Every path the app links to was checked first. The only ones not in `dist/` are `#` routes (`#/records`,
`#/intake`) and `/api/`, which the service worker passes through and nothing serves. Offline, the service worker
still redirects an uncached page to the app (`/` or `/#<id>`), by absolute address.

## Proof

`static-pages-frame.spec.js`: an unknown address returns 404 with the "Page not found" page, styled and
`noindex`, and `wrangler.toml` names the 404 page. Both fail on the previous setup.
