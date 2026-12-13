// spec-v1965: the static pages keep to a phone screen and off its edges.
//  - /commitments/ and /open-data/ render into .commitments-main, which had no style rule at all: on a phone
//    every line ran flush to both screen edges.
//  - Under WCAG 1.4.12 text spacing or a 24px browser default at 320px, a static tool page's related-tools
//    grid (a bare 1fr column is never narrower than its longest word) and an open-data heading ran past the
//    screen. A sweep of all 2,410 static pages in both modes now finds nothing.
import { test, expect } from '@playwright/test';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

test.skip(({ browserName }) => browserName !== 'chromium', 'one engine; layout');

const DIST = 'http://localhost:4174';
const SPACING = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';

for (const path of ['/commitments/', '/open-data/']) {
  test(`${path} keeps its text off the screen edges on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(DIST + path);
    const box = await page.locator('main h1').boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(8);
    expect(box.x + box.width).toBeLessThanOrEqual(320 - 8);
  });
}

for (const [path, mode] of [['/tools/iim-eular-acr-2017/', 'spacing'], ['/tools/iim-eular-acr-2017/', 'large'], ['/tools/ishoo-angioedema/', 'large'], ['/open-data/', 'large']]) {
  test(`${path} keeps to 320px with ${mode === 'spacing' ? 'WCAG text spacing' : 'a 24px browser default'}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    if (mode === 'large') {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Page.enable');
      await cdp.send('Page.setFontSizes', { fontSizes: { standard: 24 } });
    }
    await page.goto(DIST + path);
    if (mode === 'spacing') await page.addStyleTag({ content: SPACING });
    await page.waitForTimeout(100);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}

// spec-v1966: every built page has a skip link to #main and runs theme.js before paint. Those same two pages
// had neither: no skip link, and theme.js deferred, which its own header says must run synchronously or the
// page paints in the wrong theme first. A scan of all 2,412 built pages, read from disk.
test('every built page has a skip link and loads theme.js before paint', () => {
  const pages = [];
  const walk = (dir) => { for (const e of readdirSync(dir)) { const f = join(dir, e); if (statSync(f).isDirectory()) walk(f); else if (e === 'index.html') pages.push(f); } };
  walk('dist');
  expect(pages.length).toBeGreaterThan(2000);
  const bad = pages.filter((f) => {
    const h = readFileSync(f, 'utf8');
    return !/<a class="skip-link" href="#main">/.test(h) || /<script[^>]*theme\.js[^>]*\bdefer\b/.test(h);
  });
  expect(bad).toEqual([]);
});

// spec-v1968: every built page's share image exists. build-og-images.mjs kept its own list of five hubs, so
// /for/case-managers/ named /og/for/case-managers.png in its og:image and the card was never drawn.
test('every built page names a share image that was built', () => {
  const pages = [];
  const walk = (dir) => { for (const e of readdirSync(dir)) { const f = join(dir, e); if (statSync(f).isDirectory()) walk(f); else if (e === 'index.html') pages.push(f); } };
  walk('dist');
  const missing = [];
  for (const f of pages) {
    const m = readFileSync(f, 'utf8').match(/<meta property="og:image" content="https:\/\/sophiewell\.com(\/[^"]+)"/);
    if (m && !existsSync(join('dist', m[1]))) missing.push(`${f} -> ${m[1]}`);
  }
  expect(missing).toEqual([]);
});

// spec-v1969: every structured breadcrumb trail gives a URL for each step but the last, which Google's breadcrumb
// rules require ("If the breadcrumb is the last item in the breadcrumb trail, item is not required"). Every
// tool page's trail carried its category as a name-only middle step -- 2,393 trails Google would not use.
test('every structured breadcrumb gives a URL for each step but the last', () => {
  const pages = [];
  const walk = (dir) => { for (const e of readdirSync(dir)) { const f = join(dir, e); if (statSync(f).isDirectory()) walk(f); else if (e === 'index.html') pages.push(f); } };
  walk('dist');
  const bad = [];
  for (const f of pages) {
    for (const m of readFileSync(f, 'utf8').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const ld = JSON.parse(m[1]);
      if (ld['@type'] !== 'BreadcrumbList') continue;
      const steps = ld.itemListElement;
      if (steps.length < 2 || steps.some((s, i) => s.position !== i + 1 || (i < steps.length - 1 && !s.item))) bad.push(f);
    }
  }
  expect(bad).toEqual([]);
});

// spec-v1971: a search snippet says what the tool does. A description clamped to fit 158 characters could not
// be cut inside brackets, so it moved back to before them -- and where the bracket held the substance, the
// snippet kept almost nothing: "PERC rule (Kline 2004): eight rule-out criteria…" (48 characters), "DLQI
// (Finlay 1994): ten quality-of-life questions each 0-3…". It now cuts between the bracket's own items and
// closes it. The shortest description of any built page is now 90 characters.
test('no built page has a search description under 60 characters', () => {
  const pages = [];
  const walk = (dir) => { for (const e of readdirSync(dir)) { const f = join(dir, e); if (statSync(f).isDirectory()) walk(f); else if (e === 'index.html') pages.push(f); } };
  walk('dist');
  const unescape = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  const short = [];
  for (const f of pages) {
    const m = readFileSync(f, 'utf8').match(/<meta name="description" content="([^"]*)"/);
    if (m && unescape(m[1]).length < 60) short.push(`${f}: ${unescape(m[1])}`);
  }
  expect(short).toEqual([]);
});

// spec-v1973: the Example table's picked option is clamped to 72 characters by the same before-the-bracket cut,
// so Fleischner's example read "High risk…" where the option names the risk factors. No cut example value is
// now under 40 characters (the shortest is 49).
test('no example value on a tool page is cut to under 40 characters', () => {
  const short = [];
  for (const id of readdirSync('dist/tools')) {
    const f = join('dist/tools', id, 'index.html');
    if (!statSync(f, { throwIfNoEntry: false })) continue;
    for (const m of readFileSync(f, 'utf8').matchAll(/<dd>([^<]*\u2026\)?)<\/dd>/g)) {
      const t = m[1].replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
      if (t.length < 40) short.push(`${id}: ${t}`);
    }
  }
  expect(short).toEqual([]);
});

// spec-v1976: a shared link is drawn from these tags. /tools/ and /topics/ had none, /commitments/ declared a
// large-image card with no image, /open-data/ had no twitter: tags, and /tools/ named the brand twice in its
// title. Every built page now carries the full set, once.
test('every built page carries the full link-preview set, and no title names the brand twice', () => {
  const pages = [];
  const walk = (dir) => { for (const e of readdirSync(dir)) { const f = join(dir, e); if (statSync(f).isDirectory()) walk(f); else if (e === 'index.html') pages.push(f); } };
  walk('dist');
  const KEYS = ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'];
  const bad = [];
  for (const f of pages) {
    const html = readFileSync(f, 'utf8');
    for (const k of KEYS) {
      const n = (html.match(new RegExp(`property="${k}" content=`, 'g')) || []).length;
      if (n !== 1) bad.push(`${f}: ${k} x${n}`);
    }
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    if ((title.match(/Sophie Well/g) || []).length > 1) bad.push(`${f}: brand twice in "${title}"`);
  }
  expect(bad).toEqual([]);
});

// spec-v1978: an unknown address answered with the home page and a 200, and that page loaded its assets by
// relative path -- so at /tools/<typo>/ the stylesheet and app.js resolved to HTML and nothing ran. It now gets
// a 404 page whose assets load from absolute paths.
test('an unknown address gets a styled 404 page', async ({ page }) => {
  const res = await page.goto(`${DIST}/tools/no-such-tool-zz/`);
  expect(res.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  // The stylesheet applied: the skip link is moved off screen by styles.css, not left in the flow.
  const skip = await page.locator('.skip-link').boundingBox();
  expect(skip === null || skip.y < 0 || skip.x < 0).toBe(true);
  await expect(page.locator('a[href="/tools/"]')).toBeVisible();
});

test('the Worker serves the 404 page, not the home page, for an unknown address', () => {
  expect(readFileSync('wrangler.toml', 'utf8')).toMatch(/^not_found_handling = "404-page"$/m);
});
