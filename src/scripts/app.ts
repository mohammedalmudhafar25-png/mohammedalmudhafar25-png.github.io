/* MYALM Education — site client script.
   Everything a learner does is kept on their own device (localStorage), under keys that
   start with "myalmSite_" so they never collide with the lessons' own storage ("myalmApp_…"). */

type Store = {
  saved: string[];
  done: string[];
  opened: Record<string, number>;
  days: string[];
  level: string | null;
};

const KEY = 'myalmSite_v1';
const THEME_KEY = 'myalmSite_theme';

const empty = (): Store => ({ saved: [], done: [], opened: {}, days: [], level: null });

export function load(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    return s && typeof s === 'object' ? { ...empty(), ...s } : empty();
  } catch {
    return empty();
  }
}
function save(s: Store) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ }
  document.dispatchEvent(new CustomEvent('myalm:store'));
}
const today = () => new Date().toISOString().slice(0, 10);
function touchDay(s: Store) {
  const d = today();
  if (!s.days.includes(d)) s.days = [...s.days, d].slice(-400);
}
export function streak(s: Store) {
  const set = new Set(s.days);
  let n = 0;
  const d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1); // today not yet counted
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/** Level saved by the MYALM Study Planner (same origin, under /wh-talk/). Read-only. */
export function plannerLevel(): string | null {
  try {
    const p = JSON.parse(localStorage.getItem('myalm_planner_v1') || '{}');
    const ids = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
    return typeof p.level === 'number' && ids[p.level] ? ids[p.level] : null;
  } catch { return null; }
}

/* ───────── UI sync ───────── */
function syncButtons() {
  const s = load();
  document.querySelectorAll<HTMLElement>('[data-save]').forEach((b) => {
    b.setAttribute('aria-pressed', String(s.saved.includes(b.dataset.save!)));
  });
  document.querySelectorAll<HTMLElement>('[data-done]').forEach((b) => {
    b.setAttribute('aria-pressed', String(s.done.includes(b.dataset.done!)));
  });
  document.querySelectorAll<HTMLElement>('[data-lesson]').forEach((c) => {
    c.classList.toggle('is-done', s.done.includes(c.dataset.lesson!));
  });
  const n = s.saved.length + s.done.length;
  document.querySelectorAll<HTMLElement>('[data-my-count]').forEach((el) => {
    el.textContent = String(s.saved.length || '');
    el.hidden = !s.saved.length;
    el.setAttribute('aria-label', `${s.saved.length} saved`);
  });
  document.documentElement.dataset.hasProgress = n ? 'yes' : 'no';
}

function toggle(list: 'saved' | 'done', slug: string) {
  const s = load();
  const has = s[list].includes(slug);
  s[list] = has ? s[list].filter((x) => x !== slug) : [...s[list], slug];
  if (!has) touchDay(s);
  save(s);
}

/* ───────── Global listeners (attached once) ───────── */
document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-save],[data-done],[data-open],[data-theme-toggle],[data-set-level]');
  if (!el) return;
  if (el.dataset.save) { e.preventDefault(); toggle('saved', el.dataset.save); }
  else if (el.dataset.done) { e.preventDefault(); toggle('done', el.dataset.done); }
  else if (el.dataset.open) {
    const s = load();
    s.opened[el.dataset.open] = Date.now();
    touchDay(s);
    save(s);
  } else if (el.hasAttribute('data-theme-toggle')) {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const next = dark ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch {}
  } else if (el.dataset.setLevel !== undefined) {
    const s = load();
    s.level = el.dataset.setLevel || null;
    save(s);
  }
});
document.addEventListener('myalm:store', syncButtons);

// Mobile menu fallback for browsers without the popover API (iOS < 17, older Android Chrome)
if (!('popover' in HTMLElement.prototype)) {
  document.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[popovertarget]');
    const nav = document.getElementById('mobile-nav');
    if (btn && nav) { e.preventDefault(); nav.classList.toggle('open', btn.getAttribute('popovertargetaction') !== 'hide' && !nav.classList.contains('open')); }
    else if (nav && (e.target as HTMLElement).closest('#mobile-nav a')) nav.classList.remove('open');
  });
}
// Another tab changed progress
window.addEventListener('storage', (e) => { if (e.key === KEY) document.dispatchEvent(new CustomEvent('myalm:store')); });

/* ───────── Reveal-on-scroll fallback (browsers without scroll-driven animations) ───────── */
let io: IntersectionObserver | null = null;
function reveal() {
  if (CSS.supports('animation-timeline: view()')) return;
  io?.disconnect();
  io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io!.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal:not(.in)').forEach((el) => io!.observe(el));
}

/* ───────── Page init (runs after every client-side navigation) ───────── */
document.addEventListener('astro:page-load', () => {
  syncButtons();
  reveal();
  const pop = document.getElementById('mobile-nav') as (HTMLElement & { hidePopover?: () => void }) | null;
  try { pop?.hidePopover?.(); } catch {}
});
