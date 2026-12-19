// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The site lives at the root of the GitHub Pages user site.
// Lessons stay where they already are: https://mohammedalmudhafar25-png.github.io/wh-talk/<lesson>/
export default defineConfig({
  site: 'https://mohammedalmudhafar25-png.github.io',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', ar: 'ar' } },
      filter: (page) => !page.includes('/404'),
    }),
  ],
});
