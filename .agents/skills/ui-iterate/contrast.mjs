#!/usr/bin/env node
// WCAG contrast for colour pairs. With no arguments it checks the field tokens;
// otherwise pass pairs: node contrast.mjs '#F7F3DA' '#0C3A21' [fg bg ...]
const hex = (h) => {
  const s = h.replace('#', '');
  const f = s.length === 3 ? [...s].map((c) => c + c).join('') : s.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255);
};
const lum = (rgb) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a, b) => {
  const [x, y] = [lum(hex(a)), lum(hex(b))].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const field = [
  ['cream on field', '#F7F3DA', '#0C3A21'],
  ['cream on punch', '#F2ECDE', '#0B452C'],
  ['yellow on field', '#F8EB44', '#0C3A21'],
  ['mint on field', '#CAFFA6', '#0C3A21'],
  ['warn red text on field', '#FF9B8A', '#0C3A21'],
  ['thread red on field (lines only)', '#E8483B', '#0C3A21'],
  ['field on yellow (button label)', '#0C3A21', '#F8EB44'],
  ['cream on brightest leaf patch', '#F7F3DA', '#4F8F55'],
];

const args = process.argv.slice(2);
const pairs = args.length ? args.reduce((a, c, i) => (i % 2 ? a : [...a, [`${c} on ${args[i + 1]}`, c, args[i + 1]]]), []) : field;
let bad = 0;
for (const [name, fg, bg] of pairs) {
  const r = ratio(fg, bg);
  const tag = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA ' : r >= 3 ? 'AA-large only' : 'FAIL';
  if (r < 4.5) bad++;
  console.log(`${r.toFixed(2).padStart(6)}:1  ${tag.padEnd(13)} ${name}`);
}
process.exitCode = args.length && bad ? 1 : 0;
