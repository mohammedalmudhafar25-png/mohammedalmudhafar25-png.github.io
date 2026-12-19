// Checks that every lesson and tool link on the site answers 200 on the live wh-talk site.
import { readFileSync } from 'node:fs';
const base = 'https://mohammedalmudhafar25-png.github.io/wh-talk/';
const lessons = JSON.parse(readFileSync(new URL('../src/data/lessons.json', import.meta.url), 'utf8'));
const paths = new Set();
for (const l of lessons) { paths.add(l.path); for (const x of l.extras ?? []) paths.add(x.path); }
for (const p of ['myalm-level-test/', 'study-planner/', 'final-evaluation-studio/', 'white-temple-uruk/']) paths.add(p);
let bad = 0;
await Promise.all([...paths].map(async (p) => {
  const url = base + p;
  try {
    const r = await fetch(url, { method: 'HEAD', redirect: 'follow' });
    if (r.status !== 200) { bad++; console.log(`${r.status}  ${url}`); }
  } catch (e) { bad++; console.log(`ERR  ${url}  ${e.message}`); }
}));
console.log(bad ? `${bad} broken of ${paths.size}` : `All ${paths.size} links OK`);
process.exit(bad ? 1 : 0);
