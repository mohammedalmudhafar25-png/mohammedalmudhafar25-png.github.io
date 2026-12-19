import type { Lang } from '../data/catalog';

export const ui = {
  en: {
    'nav.home': 'Home', 'nav.lessons': 'Lessons', 'nav.levels': 'Levels', 'nav.courses': 'Courses',
    'nav.tools': 'Tools', 'nav.about': 'About', 'nav.contact': 'Contact', 'nav.my': 'My learning',
    'nav.menu': 'Menu', 'nav.close': 'Close menu', 'nav.skip': 'Skip to content',
    'lang.switch': 'العربية', 'lang.switchLabel': 'Switch to Arabic',
    'theme.toggle': 'Switch light / dark theme',
    'cta.levelTest': 'Find my level', 'cta.browse': 'Browse lessons', 'cta.open': 'Open lesson',
    'cta.details': 'Details', 'cta.contact': 'Contact Mr. Mohammed', 'cta.whatsapp': 'Message on WhatsApp',
    'cta.email': 'Send an email', 'cta.all': 'See all lessons', 'cta.planner': 'Plan my week',
    'save.add': 'Save', 'save.saved': 'Saved', 'done.mark': 'Mark as done', 'done.done': 'Done',
    'filter.search': 'Search lessons…', 'filter.level': 'Level', 'filter.type': 'Type', 'filter.skill': 'Skill',
    'filter.all': 'All', 'filter.clear': 'Clear filters', 'filter.count': 'lessons', 'filter.none': 'No lessons match these filters.',
    'filter.saved': 'Saved only',
    'lesson.skills': 'Skills', 'lesson.highlights': 'Inside this lesson', 'lesson.more': 'More from this lesson',
    'lesson.related': 'Keep going at this level', 'lesson.inferred': 'Level estimated from the course plan',
    'lesson.works': 'Works on phones, tablets and computers. Install it from your browser to use it offline.',
    'lesson.back': 'All lessons',
    'footer.tagline': 'Interactive English lessons that get you listening and speaking from the very first minute.',
    'footer.explore': 'Explore', 'footer.learn': 'Learn', 'footer.rights': 'All rights reserved.',
    'my.title': 'My learning', 'my.empty': 'Nothing here yet. Open a lesson or save one to start your path.',
  },
  ar: {
    'nav.home': 'الرئيسية', 'nav.lessons': 'الدروس', 'nav.levels': 'المستويات', 'nav.courses': 'الدورات',
    'nav.tools': 'الأدوات', 'nav.about': 'من نحن', 'nav.contact': 'تواصل', 'nav.my': 'تعلّمي',
    'nav.menu': 'القائمة', 'nav.close': 'إغلاق القائمة', 'nav.skip': 'انتقل إلى المحتوى',
    'lang.switch': 'English', 'lang.switchLabel': 'التبديل إلى الإنجليزية',
    'theme.toggle': 'تبديل الوضع الفاتح / الداكن',
    'cta.levelTest': 'اعرف مستواك', 'cta.browse': 'تصفّح الدروس', 'cta.open': 'افتح الدرس',
    'cta.details': 'التفاصيل', 'cta.contact': 'تواصل مع الأستاذ محمد', 'cta.whatsapp': 'راسلنا على واتساب',
    'cta.email': 'أرسل بريدًا إلكترونيًا', 'cta.all': 'كل الدروس', 'cta.planner': 'خطّط أسبوعي',
    'save.add': 'احفظ', 'save.saved': 'محفوظ', 'done.mark': 'أنهيت الدرس', 'done.done': 'مكتمل',
    'filter.search': 'ابحث في الدروس…', 'filter.level': 'المستوى', 'filter.type': 'النوع', 'filter.skill': 'المهارة',
    'filter.all': 'الكل', 'filter.clear': 'مسح الفلاتر', 'filter.count': 'درسًا', 'filter.none': 'لا توجد دروس تطابق هذه الفلاتر.',
    'filter.saved': 'المحفوظة فقط',
    'lesson.skills': 'المهارات', 'lesson.highlights': 'داخل هذا الدرس', 'lesson.more': 'المزيد من هذا الدرس',
    'lesson.related': 'تابع في هذا المستوى', 'lesson.inferred': 'المستوى تقديري حسب خطة الدورة',
    'lesson.works': 'يعمل على الهاتف والجهاز اللوحي والحاسوب. ثبّته من المتصفح لاستخدامه دون إنترنت.',
    'lesson.back': 'كل الدروس',
    'footer.tagline': 'دروس إنجليزية تفاعلية تجعلك تستمع وتتحدث من الدقيقة الأولى.',
    'footer.explore': 'استكشف', 'footer.learn': 'تعلّم', 'footer.rights': 'جميع الحقوق محفوظة.',
    'my.title': 'تعلّمي', 'my.empty': 'لا شيء هنا بعد. افتح درسًا أو احفظه لتبدأ مسارك.',
  },
} as const;

export type UIKey = keyof (typeof ui)['en'];
export const useT = (lang: Lang) => (key: UIKey) => ui[lang][key] ?? ui.en[key];

/** Build an internal link for a language: href('ar', '/lessons/') → '/ar/lessons/' */
export const href = (lang: Lang, path = '/') => {
  const p = path.startsWith('/') ? path : '/' + path;
  return lang === 'ar' ? (p === '/' ? '/ar/' : '/ar' + p) : p;
};

/** The same page in the other language. */
export const altPath = (pathname: string, to: Lang) => {
  const clean = pathname.replace(/^\/ar(\/|$)/, '/');
  return href(to, clean);
};
