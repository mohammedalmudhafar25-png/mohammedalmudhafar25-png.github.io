// The lesson list the MYALM Study Planner reads (Library + a lesson for each day of the plan).
// Built from src/data/lessons.json, so a lesson added to the website appears in the planner too.
import { lessons, types, type LevelId, type SkillId } from '../data/catalog';

const plannerLevel = (l: LevelId) => (l === 'C1' || l === 'C2' ? 'C1–C2' : l); // the planner has one advanced level
const plannerSkill: Partial<Record<SkillId, string>> = { listening: 'listen', speaking: 'speak', reading: 'read', writing: 'write' };

export function GET() {
  const list = lessons.map((l) => ({
    id: l.slug,
    title: { en: l.title, ar: l.titleAr },
    desc: { en: l.unit.replace(/^(A0|A1|A2|B1|B2|C1|C2)(\+)? · /, ''), ar: types[l.type].ar },
    levels: [...new Set(l.levels.map(plannerLevel))],
    skills: l.skills.map((s) => plannerSkill[s]).filter(Boolean),
    type: 'html',
    url: l.url,
    // download size, so the planner can warn about big lessons and suggest light ones first
    ...(l.mb ? { mb: l.mb } : {}),
    // class games need a group, so the planner lists them but does not set them as a daily task
    ...(l.type === 'game' || l.slug.startsWith('a1-review-day') ? { group: true } : {}),
  }));
  return new Response(JSON.stringify({ sections: [], lessons: list }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
