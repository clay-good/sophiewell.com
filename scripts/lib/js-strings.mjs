// The string literals of a JavaScript source, with their line numbers and
// offsets, and nothing else: comments and regex literals are skipped.
//
// A line-based scan cannot tell a sentence a reader sees from a comment about
// it, and it only sees the strings handed to a renderer on the same line --
// `el('p', { text: '...' })`, a lib's `note:` and an adapter's `summary:` all
// slipped past one (spec-v2024). This reads the source the way the parser
// does, closely enough for that: quotes, template literals (each text chunk
// between `${...}` is its own entry), escapes, `//` and `/* */` comments, and
// a regex literal wherever an expression may start.
//
// stringLiterals(src) -> [{ line, start, end, text }]. `text` is the raw
// source between the delimiters (escapes left as written); `src.slice(start,
// end) === text`.

const REGEX_AFTER_WORD = new Set([
  'return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void',
  'throw', 'yield', 'await',
]);
const REGEX_AFTER_PUNCT = '(,=:[!&|?{};+-*%<>~^';

export function stringLiterals(src) {
  const out = [];
  const n = src.length;
  let i = 0;
  let line = 1;
  let prev = '';
  let lastWord = '';
  let depth = 0;
  const templateDepths = [];

  function quoted(q) {
    const startLine = line;
    const start = i + 1;
    i += 1;
    while (i < n && src[i] !== q) {
      if (src[i] === '\\') { if (src[i + 1] === '\n') line += 1; i += 2; continue; }
      if (src[i] === '\n') line += 1;
      i += 1;
    }
    out.push({ line: startLine, start, end: i, text: src.slice(start, i) });
    i += 1;
  }

  // From just inside a template (after ` or after the } closing a `${`) to the
  // next `${` or closing backtick.
  function templateChunk() {
    const startLine = line;
    const start = i;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { out.push({ line: startLine, start, end: i, text: src.slice(start, i) }); i += 1; return false; }
      if (c === '$' && src[i + 1] === '{') { out.push({ line: startLine, start, end: i, text: src.slice(start, i) }); i += 2; return true; }
      if (c === '\n') line += 1;
      i += 1;
    }
    out.push({ line: startLine, start, end: i, text: src.slice(start, i) });
    return false;
  }

  function afterTemplateChunk(opened) {
    if (opened) { templateDepths.push(depth); depth += 1; prev = '{'; } else prev = 'str';
    lastWord = '';
  }

  while (i < n) {
    const c = src[i];
    if (c === '\n') { line += 1; i += 1; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i += 1; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i += 1; continue; }
    if (c === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line += 1; i += 1; }
      i += 2;
      continue;
    }
    if (c === '\'' || c === '"') { quoted(c); prev = 'str'; lastWord = ''; continue; }
    if (c === '`') { i += 1; afterTemplateChunk(templateChunk()); continue; }
    if (c === '/') {
      if (prev === '' || REGEX_AFTER_PUNCT.includes(prev) || REGEX_AFTER_WORD.has(lastWord)) {
        i += 1;
        let inClass = false;
        while (i < n) {
          const d = src[i];
          if (d === '\\') { i += 2; continue; }
          if (d === '\n') break;
          if (d === '[') inClass = true;
          else if (d === ']') inClass = false;
          else if (d === '/' && !inClass) break;
          i += 1;
        }
        i += 1;
        while (i < n && /[a-z]/i.test(src[i])) i += 1;
        prev = 'regex';
      } else {
        prev = '/';
        i += 1;
      }
      lastWord = '';
      continue;
    }
    if (c === '{') { depth += 1; prev = '{'; lastWord = ''; i += 1; continue; }
    if (c === '}') {
      depth -= 1;
      i += 1;
      if (templateDepths.length && templateDepths[templateDepths.length - 1] === depth) {
        templateDepths.pop();
        afterTemplateChunk(templateChunk());
        continue;
      }
      prev = '}';
      lastWord = '';
      continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      const s = i;
      while (i < n && /[\w$]/.test(src[i])) i += 1;
      lastWord = src.slice(s, i);
      prev = 'word';
      continue;
    }
    if (/[0-9]/.test(c)) { while (i < n && /[\w.]/.test(src[i])) i += 1; prev = 'num'; lastWord = ''; continue; }
    prev = c;
    lastWord = '';
    i += 1;
  }
  return out;
}
