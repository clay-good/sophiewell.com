# spec-v1977 — the web app manifest's icons and name are what it says they are

> Status: **SHIPPED**

`site.webmanifest` is what a browser reads when someone installs the site as an app. It had three problems
since the first commit:

| | before | after |
|---|---|---|
| 192×192 icon | `logo.png`, which is 512×512. Chrome reports the mismatch, and the install had no real 192 icon. | `icon-192.png`, a 192×192 resize of the logo with the favicon builder's settings |
| 512×512 icon purpose | `any maskable`. Android keeps only the center circle of a maskable icon, and the caduceus's wings reach almost to the edges, so most of the wings were cut away. | `any` |
| installed name | "sophiewell" | "Sophie Well", as on every other surface |

`icon-192.png` is a committed artifact like the other icons: `build-favicons.mjs` lists it, `build.mjs`
requires and copies it, and the service worker precaches it (`sw-shell.test.js` now counts the manifest's icons as loaded by the shell, since the browser fetches them from the manifest the shell links). Only the new file was generated; the existing
icons are byte-for-byte unchanged.

## Proof

`test/unit/manifest-icons.test.js`: every manifest icon exists at the size it declares, there is a 192 and a
512, none claims maskable, and the app is named "Sophie Well". Both tests fail on the previous manifest.
