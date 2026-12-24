# The Copybook: MYALM Education design guide

Read this before adding or changing a page. The values live in
[`src/styles/global.css`](src/styles/global.css); if the two ever disagree, the CSS is right and this file needs an update.

## The idea
The site is a school copybook: white paper, ink-blue writing, one red margin line, ruled lines and a gold nib.
The gold pen on the home page is the one bold thing. Everything around it stays quiet.

## Colours
Five colours. Everything else is mixed from them. Use the names, never a new hex code.

| Name | Light | Dark | Job |
| --- | --- | --- | --- |
| `--paper` | `#FFFFFF` | `#111937` | Background |
| `--ink` | `#1B2A6B` | `#E6EBFA` | Writing, main button |
| `--red` | `#C8324A` | `#FF8C9E` | Margin line, link underline, focus ring, current page |
| `--gold` | `#C9971C` | `#E8B93A` | Decoration only. For words and icons use `--gold-ink` (`#86620A` / `#E8B93A`) |
| `--rule` | `#CBD5E6` | `#34416F` | Ruled lines and quiet borders |

Mixed: `--ink-2` (second-level text), `--tint` (hover). The header is always light, so the logo stays readable.

## Letters
- **Andika** for English: made for people learning to read, with clear a, g, l and I.
- **Scheherazade New** for Arabic (named `Copybook Naskh` in the CSS, enlarged to 128% to match Andika).
- Weights: 400 and 700 only. No all-capitals, except the brand line in the footer.
- Sizes: `--step--1` 15 px, `--step-0` 17 px (body), then `--step-1` to `--step-4` (h3, small h2, h2, h1). The footer brand line is 14 px; nothing is smaller.
- Line height: use `--lh` and `--lh-h`. Arabic gets taller lines by itself. Never add letter-spacing to Arabic.

## Page
- Widest content 1200 px. Side space 1rem on phones, 2rem from 700 px.
- The red margin line runs down every page. Writing starts after it.
- From 1081 px the margin is wide enough to hold a level (`A1`, `B2`): use `.lv.hang`. On phones the level sits above the title.
- Lists are `.rows`: one ruled line each. No cards, boxes or shadows.
- Corners 6 px. Main breakpoints: 560, 760, 900 and 1081 px, and 1240 px for the home page pen.
- Logo top right on every page, in both languages.

## Parts
| Part | Use |
| --- | --- |
| `.btn` | The one main action in a section |
| `.btn .btn-line` | Any other action |
| `.link` | A link on its own line |
| `.field` | Inputs, always with a visible label above |
| `LessonCard.astro` | Every lesson in a list |
| `PenSheet.astro` | The pen. Home page only |

Everything you can tap is at least 44 px high, except the short lesson links on the Levels page from 1081 px (36 px).

## Photos of Mr. Mohammed
`Portrait.astro` holds five photos in `public/mohammed/`, one per page so none repeats: About `navy`, Home `grey`,
Contact `coat`, Courses `hall-blue`, Levels `hall-wood`.
- The three without a background stand on a ruled line. Nothing behind them: no circle, blob or shadow.
- The two hall photos are square prints with a `--rule` border.
- Never mirror a photo, put words on it, or change the face. The words beside a hall photo must not claim an event.

## Movement
- The pen writes; the ruled lines draw in from the margin. Nothing else moves on its own.
- Hover changes colour or underline only. No bounce, no fade-in on scroll.
- With `prefers-reduced-motion`, everything stands still and the pen is a picture.
- The 3D pen also stays a picture on slow lines, on phones with 2 GB of memory or less, and without WebGL.

## The pen
- `src/scene/pen.ts` has three layouts: `wide`, `wideAr`, `phone`. `longest` is how wide a word may be, so the pen always has room.
- The pictures in `public/pen/` come from the same scene: 3 words × 3 layouts × light and dark = 18. Redraw all of them if the words, ink colours or pen change.

## Words
- Short and plain, for learners. Say what a thing does: "Open lesson", "Find my level".
- English and Arabic must make the same claims. Change both together.
- Only claims Mr. Mohammed has confirmed. No invented numbers or reviews.

## Not in this design
Gradients (the CSS uses them only to draw ruled lines), glass, shadows, blobs, icon tiles, emoji as icons, small capital labels above headings, arrows on
buttons, and rows of identical boxes.

## Before publishing
1. `npm run build`, then `npm run check:links`.
2. Look at 320, 400, 768, 1280 and 1920 px, in English and Arabic, light and dark. Nothing may scroll sideways.
3. Text contrast at least 4.5:1; icons and borders that carry meaning 3:1.
4. Go through the page with Tab only: the ring is always visible, and the phone menu closes with Esc.
