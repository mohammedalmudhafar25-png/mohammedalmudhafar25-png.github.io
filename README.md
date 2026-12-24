# MYALM Education — website & learning platform

The home of MYALM Education: a fast, bilingual (English / Arabic RTL) website that brings every interactive
lesson together in one place, with levels, courses, tools and a private "My learning" dashboard.

- **Live (after publishing):** https://mohammedalmudhafar25-png.github.io/
- **Lessons stay where they are:** https://mohammedalmudhafar25-png.github.io/wh-talk/<lesson>/ — every link already
  shared with students keeps working. This site only links to them.

## What's inside

| Page | English | Arabic |
| --- | --- | --- |
| Home | `/` | `/ar/` |
| Lesson library (search + filters by level, type, skill, saved) | `/lessons/` | `/ar/lessons/` |
| One page per lesson | `/lessons/<slug>/` | `/ar/lessons/<slug>/` |
| Levels A0–C2 with can-do statements | `/levels/` | `/ar/levels/` |
| Courses | `/courses/` | `/ar/courses/` |
| Tools (level test, study planner, teacher studio) | `/tools/` | `/ar/tools/` |
| About | `/about/` | `/ar/about/` |
| Contact (message builder → WhatsApp / email / copy) | `/contact/` | `/ar/contact/` |
| Privacy (what is kept on the device; recheck it when a lesson uses a new outside service) | `/privacy/` | `/ar/privacy/` |
| My learning (saved, done, streak, level, up next) | `/my-learning/` | `/ar/my-learning/` |

Platform features run in the browser with no accounts and no server: saved lessons, "mark as done",
continue-where-you-left-off, a daily streak and level progress are stored in `localStorage` under keys that start
with `myalmSite_`, so they never touch the lessons' own saved data. If a learner has used the Study Planner,
My learning offers the level they chose there.

Built with [Astro](https://astro.build) (static output), modern CSS (cascade layers, `light-dark()`, logical
properties for RTL, scroll-driven animations), native view transitions and the popover API. No CSS framework, no
tracking, no cookies.

The look has its own guide: [`DESIGN.md`](DESIGN.md). Read it before changing a page.

## Everyday tasks

### Add or update a lesson
1. Publish the lesson in `wh-talk` as usual (`wh-talk/<lesson-folder>/index.html`).
2. Add an entry to [`src/data/lessons.json`](src/data/lessons.json) (copy a similar one). Fields:
   `slug`, `path` (the wh-talk folder + `/`), `title`, `titleAr`, `unit`, `levels` (`A0`…`C2`, in order),
   `type` (`course` · `movie` · `story` · `talk` · `grammar` · `game` · `listening`), `skills`, `summary`,
   `summaryAr`, `highlights`, optional `extras`, `featured` (shows on the home page), `levelInferred`, `course: "esp"`.
3. Run `npm run build` — it validates the catalogue first and stops with a clear message if something is wrong.
4. Run `npm run check:links` to confirm every lesson link answers on the live site (use it after renaming a lesson folder).

### Contact details
Edit [`src/config.ts`](src/config.ts) → `CONTACT.whatsapp` (digits only, international format) and `CONTACT.email`.
Empty values are hidden on the site.

### Run it locally
```
npm install
npm run dev        # http://localhost:4321
npm run build      # production build into dist/
npm run preview    # serve the production build
```

## Publishing
The repository is meant to be named **`mohammedalmudhafar25-png.github.io`** so the site is served at the domain
root. Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and deploys it to GitHub Pages
(Settings → Pages → Source: **GitHub Actions**).

---
MR. MOHAMMED YAHYA AL-MUDHAFAR | MYALM EDUCATION
