// Validates src/data/lessons.json before every build.
import { readFileSync } from 'node:fs';
const lessons = JSON.parse(readFileSync(new URL('../src/data/lessons.json', import.meta.url), 'utf8'));
const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const TYPES = ['course', 'movie', 'story', 'talk', 'grammar', 'game', 'listening'];
const SKILLS = ['listening', 'speaking', 'reading', 'writing', 'vocabulary', 'grammar', 'pronunciation'];
const REQUIRED = ['slug', 'path', 'title', 'titleAr', 'unit', 'levels', 'type', 'skills', 'summary', 'summaryAr', 'highlights'];
const errors = [];
const seen = new Set();
for (const [i, l] of lessons.entries()) {
  const at = `#${i} ${l.slug ?? '?'}`;
  for (const k of REQUIRED) if (l[k] === undefined) errors.push(`${at}: missing "${k}"`);
  if (seen.has(l.slug)) errors.push(`${at}: duplicate slug`);
  seen.add(l.slug);
  if (!/^[a-z0-9-]+$/.test(l.slug ?? '')) errors.push(`${at}: slug must be lowercase-kebab`);
  if (l.path && !l.path.endsWith('/') && !l.path.endsWith('.html')) errors.push(`${at}: path should end with "/"`);
  for (const v of l.levels ?? []) if (!LEVELS.includes(v)) errors.push(`${at}: unknown level ${v}`);
  const idx = (l.levels ?? []).map((v) => LEVELS.indexOf(v));
  if (idx.some((v, j) => j && v < idx[j - 1])) errors.push(`${at}: levels must be in order`);
  if (!TYPES.includes(l.type)) errors.push(`${at}: unknown type ${l.type}`);
  for (const s of l.skills ?? []) if (!SKILLS.includes(s)) errors.push(`${at}: unknown skill ${s}`);
}
if (errors.length) { console.error('Catalogue errors:\n  ' + errors.join('\n  ')); process.exit(1); }
console.log(`Catalogue OK: ${lessons.length} lessons`);
