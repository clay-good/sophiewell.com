// Cutting a line without cutting a bracket in half.
//
// Every clamp on this site picks an index and slices there. An index inside a
// parenthesis publishes a line that opens a bracket and never closes it --
// "(the C axis of…", "(0-4 animals = 0" -- which reads as text that was
// corrupted rather than shortened.
//
// Kept in lib/ rather than under scripts/ because both the build and the
// browser clamp the same strings: scripts/lib/tile-line.mjs re-exports these,
// and lib/page-title.js uses them to write the browser tab.

// How many brackets are open at `index`.
export function depthAt(text, index) {
  let depth = 0;
  for (let i = 0; i < index; i++) {
    const c = text[i];
    if (c === '(' || c === '[') depth += 1;
    else if (c === ')' || c === ']') depth -= 1;
  }
  return depth;
}

// The same cut point, backed out to before any bracket it landed inside.
export function outsideBrackets(text, index) {
  const open = [];
  for (let i = 0; i < index; i++) {
    const c = text[i];
    if (c === '(' || c === '[') open.push(i);
    else if (c === ')' || c === ']') open.pop();
  }
  return open.length ? open[0] : index;
}

// spec-v1972: when a clamp may not cut inside brackets, it moves back to before them -- and where the bracket
// holds the substance, little is left: a hub row read "The PUQE-24…", a search snippet "PERC rule (Kline 2004):
// eight rule-out criteria…". This cuts instead at the bracket's last own comma or semicolon within `max` and closes the
// bracket, so the line still closes what it opens. Returns null when no such separator lies past 60% of `max`.
export function cutInsideBracket(s, max) {
  let inner = -1;
  // A comma or a semicolon: "(CroFab maintenance; Anavip for re-emerging signs)" lists with the latter.
  for (const m of s.slice(0, max - 4).matchAll(/[,;]/g)) if (depthAt(s, m.index) === 1) inner = m.index;
  if (inner <= max * 0.6) return null;
  let open = inner;
  for (let d = 0; open >= 0; open--) {
    const ch = s[open];
    if (ch === ')' || ch === ']') d++;
    else if (ch === '(' || ch === '[') { if (d === 0) break; d--; }
  }
  if (open < 0) return null;
  return `${s.slice(0, inner).trimEnd()}${s[inner]} …${s[open] === '(' ? ')' : ']'}`;
}
