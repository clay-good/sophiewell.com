// The links a markdown file holds and the heading anchors it offers, read the way GitHub reads them.
// Used by check-doc-internal-links.mjs.

// GitHub's rule: lowercase, drop anything that is not a word character, space or hyphen, then turn EACH
// space into a hyphen (a run of two spaces becomes two hyphens).
export function headingSlug(heading) {
  return heading.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/ /g, '-');
}

// The text with every fenced block's lines blanked. Line count is kept.
function withoutFences(markdown) {
  let fence = null;
  return markdown.split('\n').map((line) => {
    const m = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (m && m[1][0] === fence[0] && m[1].length >= fence.length && !m[2].trim()) fence = null;
      return '';
    }
    if (m) { fence = m[1]; return ''; }
    return line;
  }).join('\n');
}

// Every anchor the file offers. A `# comment` inside a fenced shell block is not a heading, and the second
// heading with the same text is `slug-1`, the third `slug-2`.
export function headingAnchors(markdown) {
  const anchors = new Set();
  const seen = new Map();
  for (const m of withoutFences(markdown).matchAll(/^#{1,6}\s+(.+?)\s*$/gm)) {
    const slug = headingSlug(m[1]);
    const n = seen.get(slug) || 0;
    seen.set(slug, n + 1);
    anchors.add(n ? `${slug}-${n}` : slug);
  }
  return anchors;
}

// Every inline link, as { target, line }. Read over the whole text, because a link whose words wrap onto a
// second line is still one link. `line` is the line the target is on. Fenced blocks are included on purpose:
// see the note in check-doc-internal-links.mjs.
export function inlineLinks(markdown) {
  const out = [];
  let line = 1;
  let at = 0;
  for (const m of markdown.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const end = m.index + m[0].length;
    for (; at < end; at += 1) if (markdown[at] === '\n') line += 1;
    out.push({ target: m[1], line });
  }
  return out;
}
