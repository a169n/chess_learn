import type { common as en } from '../en/common';

export const common: typeof en = {
  // The English name is a type of its own (`as const` in site.config.ts), hence the two steps.
  siteName: 'Тай' as string as typeof en.siteName,
  nav: {
    learn: 'Сабақтар',
    puzzles: 'Есептер',
    play: 'Ойын',
    review: 'Талдау',
    analysis: 'Тақта',
    settings: 'Баптаулар',
    about: 'Сайт туралы',
  },
  actions: {
    next: 'Келесі',
    back: 'Артқа',
    close: 'Жабу',
    cancel: 'Бас тарту',
    retry: 'Қайталап көру',
    hint: 'Кеңес',
    solution: 'Шешім',
    continue: 'Жалғастыру',
  },
  oldBrowser:
    'Шахмат бағдарламасына жаңарақ браузер керек. iPhone телефонында\u00A0— iOS\u00A016.4 немесе одан жаңасы.',
  needsScripts:
    'Бұл бет JavaScript қосулы болғанда ғана жұмыс істейді. Оны браузеріңізде қосып, бетті қайта жүктеңіз.',
  loading: 'Жүктелуде…',
  error: 'Бірдеңе дұрыс болмай қалды',
  header: {
    sections: 'Бөлімдер',
    skipToContent: 'Негізгі мазмұнға өту',
  },
  footer: {
    promise: 'Барлығына тегін. Жарнама жоқ, тіркелу қажет емес.',
    sourceCode: 'Бастапқы код',
  },
  chooseLanguage: 'Тілді таңдаңыз',
  notFound: {
    title: 'Бет табылмады',
    text: 'Бұл мекенжайда ештеңе жоқ. Бет басқа жерге көшкен немесе мекенжай қате терілген болуы мүмкін.',
    home: 'Басты бетке өту',
  },
};
