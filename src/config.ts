// ─────────────────────────────────────────────────────────────
//  MYALM Education — site settings. Edit this file to update
//  contact details and links shown across the whole website.
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: 'MYALM Education',
  teacher: 'Mr. Mohammed Yahya Al-Mudhafar',
  teacherAr: 'الأستاذ محمد يحيى المظفر',
  /** Optional: a college or employer to name in the footer and search data, e.g. 'CIS College'. Empty = hidden. */
  college: '',
  url: 'https://mohammedalmudhafar25-png.github.io',
  /** Where the interactive lessons are published (existing GitHub Pages project). */
  lessonsBase: 'https://mohammedalmudhafar25-png.github.io/wh-talk/',
};

/**
 * CONTACT — fill these in, then rebuild. Anything left empty is hidden on the site.
 *  whatsapp: international format, digits only, e.g. '9647XXXXXXXXX'
 *  email:    e.g. 'hello@example.com'
 */
export const CONTACT = {
  whatsapp: '9647814164712',
  email: 'mohammedalmudhafar25@gmail.com',
  location: '', // e.g. 'Basra, Iraq' — shown on the Contact page when set
  socials: [] as { label: string; url: string }[],
};

export const lessonUrl = (path: string) => SITE.lessonsBase + path.replace(/^\/+/, '');
