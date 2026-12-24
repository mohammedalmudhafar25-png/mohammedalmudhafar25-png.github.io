import raw from './lessons.json';
import { existsSync } from 'node:fs';
import { lessonUrl, SITE } from '../config';

export type Lang = 'en' | 'ar';
export type LevelId = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type TypeId = 'course' | 'movie' | 'story' | 'talk' | 'grammar' | 'game' | 'listening';
export type SkillId = 'listening' | 'speaking' | 'reading' | 'writing' | 'vocabulary' | 'grammar' | 'pronunciation';

export interface Lesson {
  slug: string;
  path: string;
  title: string;
  titleAr: string;
  unit: string;
  levels: LevelId[];
  levelInferred?: boolean;
  type: TypeId;
  skills: SkillId[];
  summary: string;
  summaryAr: string;
  highlights: string[];
  extras?: { label: string; labelAr: string; path: string }[];
  featured?: boolean;
  /** Download size in MB of the lesson page (shown in the planner). */
  mb?: number;
  course?: string;
  url: string;
  /** Screenshot of the lesson's first screen, if one has been captured (public/covers/<slug>.webp). */
  cover?: string;
}

const hasCover = (slug: string) => existsSync(new URL(`../../public/covers/${slug}.webp`, import.meta.url)) || existsSync(`public/covers/${slug}.webp`);
export const lessons: Lesson[] = (raw as Omit<Lesson, 'url' | 'cover'>[]).map((l) => ({
  ...l,
  url: lessonUrl(l.path),
  cover: hasCover(l.slug) ? `/covers/${l.slug}.webp` : undefined,
}));

export const LEVEL_ORDER: LevelId[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const levels: Record<LevelId, { en: string; ar: string; canDo: { en: string; ar: string }; focus: { en: string; ar: string } }> = {
  A0: {
    en: 'Starter', ar: 'تمهيدي',
    canDo: { en: 'I can say hello, introduce myself and understand very simple words and questions.', ar: 'أستطيع أن أحيّي وأعرّف بنفسي وأفهم كلمات وأسئلة بسيطة جدًا.' },
    focus: { en: 'Sounds, letters, greetings, WH questions', ar: 'الأصوات والحروف والتحيات وأسئلة WH' },
  },
  A1: {
    en: 'Beginner', ar: 'مبتدئ',
    canDo: { en: 'I can talk about my day, ask for directions, order food and describe where things are.', ar: 'أستطيع التحدث عن يومي، والسؤال عن الطريق، وطلب الطعام، ووصف أماكن الأشياء.' },
    focus: { en: 'Everyday dialogues, present tenses, prepositions', ar: 'حوارات يومية، الأزمنة الحاضرة، حروف الجر' },
  },
  A2: {
    en: 'Elementary', ar: 'أساسي',
    canDo: { en: 'I can tell a short story, describe past events and take part in simple conversations.', ar: 'أستطيع رواية قصة قصيرة، ووصف أحداث ماضية، والمشاركة في محادثات بسيطة.' },
    focus: { en: 'Stories, film scenes, past forms, routines', ar: 'القصص ومشاهد الأفلام وصيغ الماضي والروتين' },
  },
  B1: {
    en: 'Intermediate', ar: 'متوسط',
    canDo: { en: 'I can give my opinion, explain plans and keep a conversation going on familiar topics.', ar: 'أستطيع إبداء رأيي، وشرح خططي، ومواصلة محادثة في مواضيع مألوفة.' },
    focus: { en: 'Opinions, presentations, present perfect', ar: 'الآراء والعروض التقديمية والمضارع التام' },
  },
  B2: {
    en: 'Upper-intermediate', ar: 'فوق المتوسط',
    canDo: { en: 'I can follow talks and films, debate ideas and speak with confidence on many topics.', ar: 'أستطيع متابعة المحاضرات والأفلام، ومناقشة الأفكار، والتحدث بثقة في مواضيع كثيرة.' },
    focus: { en: 'News, TED-style talks, all 12 tenses, debate', ar: 'الأخبار والمحاضرات والأزمنة الاثنا عشر والمناظرة' },
  },
  C1: {
    en: 'Advanced', ar: 'متقدم',
    canDo: { en: 'I can express ideas fluently, use natural expressions and present to an audience.', ar: 'أستطيع التعبير بطلاقة، واستخدام تعابير طبيعية، والتقديم أمام جمهور.' },
    focus: { en: 'Public speaking, native expressions, nuance', ar: 'فن الإلقاء والتعابير الأصلية ودقة المعنى' },
  },
  C2: {
    en: 'Mastery', ar: 'إتقان',
    canDo: { en: 'I can understand almost everything and argue a case precisely and persuasively.', ar: 'أستطيع فهم كل شيء تقريبًا وعرض حجتي بدقة وإقناع.' },
    focus: { en: 'Investigation games, persuasion, free projects', ar: 'ألعاب التحقيق والإقناع والمشاريع الحرة' },
  },
};

export const types: Record<TypeId, { en: string; ar: string }> = {
  course: { en: 'Course lesson', ar: 'درس المنهج' },
  movie: { en: 'Movie & TV scene', ar: 'مشهد فيلم أو مسلسل' },
  story: { en: 'Story', ar: 'قصة' },
  talk: { en: 'Talks & news', ar: 'محاضرات وأخبار' },
  grammar: { en: 'Grammar', ar: 'قواعد' },
  game: { en: 'Class game', ar: 'لعبة صفية' },
  listening: { en: 'Listening pack', ar: 'حزمة استماع' },
};

export const skills: Record<SkillId, { en: string; ar: string }> = {
  listening: { en: 'Listening', ar: 'الاستماع' },
  speaking: { en: 'Speaking', ar: 'التحدث' },
  reading: { en: 'Reading', ar: 'القراءة' },
  writing: { en: 'Writing', ar: 'الكتابة' },
  vocabulary: { en: 'Vocabulary', ar: 'المفردات' },
  grammar: { en: 'Grammar', ar: 'القواعد' },
  pronunciation: { en: 'Pronunciation', ar: 'النطق' },
};

/** Programmes taught by Mr. Mohammed (descriptive — taken from the curriculum library). */
export const courses = [
  {
    id: 'conversational', icon: 'chat', levels: 'A0–C2',
    en: { name: 'Conversational English', text: 'The core MYALM path from first words to fluent discussion. Every lesson trains listening and speaking through stories, film scenes, talks and class games, with reading and writing built in.' },
    ar: { name: 'المحادثة الإنجليزية', text: 'مسار MYALM الأساسي من الكلمات الأولى حتى النقاش بطلاقة. كل درس يدرّب الاستماع والتحدث عبر القصص ومشاهد الأفلام والمحاضرات والألعاب الصفية، مع القراءة والكتابة.' },
  },
  {
    id: 'business', icon: 'briefcase', levels: 'B1–C2',
    en: { name: 'Business English', text: 'Meetings, self-introductions, presentations, structure and improvisation for professionals who use English at work.' },
    ar: { name: 'الإنجليزية للأعمال', text: 'الاجتماعات والتعريف بالنفس والعروض التقديمية والارتجال للمهنيين الذين يستخدمون الإنجليزية في العمل.' },
  },
  {
    id: 'ielts', icon: 'target', levels: 'B1–C1',
    en: { name: 'IELTS Preparation', text: 'Focused preparation for all four IELTS papers, with exam strategies, timed practice and speaking feedback.' },
    ar: { name: 'التحضير لاختبار IELTS', text: 'تحضير مركّز لأقسام IELTS الأربعة، مع استراتيجيات الاختبار وتدريب موقوت وتقييم للمحادثة.' },
  },
  {
    id: 'accents', icon: 'wave', levels: 'B2–C2',
    en: { name: 'Accent Training for Professionals', text: 'Clear, confident pronunciation in British and American English: sounds, stress, rhythm, intonation and connected speech.' },
    ar: { name: 'تدريب اللكنة للمهنيين', text: 'نطق واضح وواثق باللكنتين البريطانية والأمريكية: الأصوات والنبر والإيقاع والتنغيم والكلام المتصل.' },
  },
  {
    id: 'esp', icon: 'anchor', levels: 'A2–C1',
    en: { name: 'English for Specific Purposes', text: 'Workplace English for the energy, oil & gas and marine industries, built around real tasks, dialogues and vocabulary from the job.' },
    ar: { name: 'الإنجليزية لأغراض خاصة', text: 'إنجليزية العمل لقطاعات الطاقة والنفط والغاز والقطاع البحري، مبنية على مهام وحوارات ومفردات حقيقية من بيئة العمل.' },
  },
  {
    id: 'kids', icon: 'rocket', levels: 'Kids',
    en: { name: 'Technical English for Kids', text: 'Tech Explorers: young learners build English through technology, AI, feelings and adjectives, with all four skills in every lesson.' },
    ar: { name: 'الإنجليزية التقنية للأطفال', text: 'مستكشفو التقنية: يتعلم الصغار الإنجليزية عبر التكنولوجيا والذكاء الاصطناعي والمشاعر والصفات، بالمهارات الأربع في كل درس.' },
  },
] as const;

export const tools = {
  student: [
    {
      id: 'level-test', icon: 'gauge', path: 'myalm-level-test/',
      en: { name: 'English Level Test (A0–C2)', text: 'A 15-minute adaptive placement test: listening, reading, spelling and speaking. You get a CEFR certificate, a skills radar and a recommended MYALM level.' },
      ar: { name: 'اختبار تحديد المستوى (A0–C2)', text: 'اختبار تكيّفي لتحديد المستوى في 15 دقيقة: استماع وقراءة وتهجئة وتحدث، مع شهادة CEFR ومخطط للمهارات ومستوى MYALM المقترح.' },
    },
    {
      id: 'study-planner', icon: 'calendar', path: 'study-planner/', page: '/planner/',
      en: { name: 'English Study Planner', text: 'Find your level and follow a 7-day plan with MYALM lessons, practice ideas and what to watch and listen to. English and Arabic, works offline.' },
      ar: { name: 'مخطط الدراسة', text: 'اعرف مستواك واتبع خطة لسبعة أيام مع دروس MYALM وأفكار للتدريب وما تشاهده وتستمع إليه. بالعربية والإنجليزية، ويعمل دون إنترنت.' },
    },
  ],
  teacher: [
    {
      id: 'evaluation', icon: 'clipboard', path: 'final-evaluation-studio/',
      en: { name: 'Final Evaluation Studio', text: 'Evaluate presentations on a 15-criterion rubric, write remarks, print 3-page reports with a skills radar and export a class dashboard.' },
      ar: { name: 'استوديو التقييم النهائي', text: 'قيّم العروض التقديمية وفق 15 معيارًا، واكتب الملاحظات، واطبع تقارير من 3 صفحات، وصدّر لوحة بيانات الصف.' },
    },
  ],
  extras: [
    {
      id: 'temple', icon: 'cube', path: 'white-temple-uruk/',
      en: { name: 'Ancient Temple Complex (3D)', text: 'An interactive 3D model of a temple on its terrace: rotate, zoom and download for 3D printing.' },
      ar: { name: 'مجمّع المعبد القديم (ثلاثي الأبعاد)', text: 'نموذج تفاعلي ثلاثي الأبعاد لمعبد على مصطبته: دوّره وكبّره ونزّله للطباعة ثلاثية الأبعاد.' },
    },
  ],
};

export const byLevel = (lv: LevelId) => lessons.filter((l) => l.levels.includes(lv));
export const lessonTitle = (l: Lesson, lang: Lang) => (lang === 'ar' ? l.titleAr : l.title);
/** What search engines read about a lesson */
export const lessonJsonLd = (l: Lesson, lang: Lang) => ({
  '@context': 'https://schema.org',
  '@type': 'LearningResource',
  name: lang === 'ar' ? l.titleAr : l.title,
  description: lang === 'ar' ? l.summaryAr : l.summary,
  url: l.url,
  inLanguage: lang,
  educationalLevel: l.levels.map((x) => `CEFR ${x}`).join(', '),
  learningResourceType: 'Interactive lesson',
  isAccessibleForFree: true,
  author: { '@type': 'Person', name: lang === 'ar' ? SITE.teacherAr : SITE.teacher },
  publisher: { '@type': 'EducationalOrganization', name: SITE.name, url: SITE.url },
});
export const lessonSummary = (l: Lesson, lang: Lang) => (lang === 'ar' ? l.summaryAr : l.summary);
export const levelRange = (l: Lesson) => (l.levels.length > 1 ? `${l.levels[0]}–${l.levels[l.levels.length - 1]}` : l.levels[0]);
