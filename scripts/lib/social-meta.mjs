// The link-preview tags a shared link is drawn from: Open Graph for most apps and the twitter: set for X.
//
// spec-v1976: four builders wrote these by hand, and each left something out. /tools/ and /topics/ had none,
// so a shared link previewed as a bare URL; /commitments/ declared a large-image card with no image, and
// /open-data/ had no twitter: tags. One function, one complete set. The image defaults to the home card, the
// site's own; a page with a card of its own passes it.

const SITE = 'https://sophiewell.com';

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function socialMeta({ url, title, description, image = '/og/home.png', imageAlt = 'Sophie Well - free healthcare tools' }) {
  const img = image.startsWith('http') ? image : `${SITE}${image}`;
  return [
    ['og:type', 'website'],
    ['og:site_name', 'Sophie Well'],
    ['og:url', url],
    ['og:title', title],
    ['og:description', description],
    ['og:image', img],
    ['og:image:width', '1200'],
    ['og:image:height', '630'],
    ['og:image:alt', imageAlt],
    ['og:locale', 'en_US'],
    ['twitter:card', 'summary_large_image'],
    ['twitter:url', url],
    ['twitter:title', title],
    ['twitter:description', description],
    ['twitter:image', img],
    ['twitter:image:alt', imageAlt],
  ].map(([k, v]) => `    <meta property="${k}" content="${attr(v)}" />`).join('\n');
}
