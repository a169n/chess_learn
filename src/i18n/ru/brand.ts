import { SITE } from '../../site.config.ts';
import type { brand as en } from '../en/brand';
import { plural } from '../plural.ts';

// The ranks are written as Russian texts on Kazakh horses write them: кулын, кунан, донен, бесты.
// Tai is neither he nor she: no verb in the past tense and no adjective that would tell.
export const brand: typeof en = {
  name: SITE.names.ru.short,
  fullName: SITE.names.ru.full,
  line: 'Шахматы с\u00A0нуля. Растём вместе',
  accent: 'Растём вместе',
  share: {
    free: 'Бесплатно, без рекламы и\u00A0регистрации',
    picture:
      'Тай, жеребёнок в\u00A0круглых очках и\u00A0зелёной толстовке, за\u00A0шахматной доской.',
  },
  hello: 'Привет! Я\u00A0Тай, жеребёнок в\u00A0очках. Давайте учиться вместе.',
  says: 'Тай говорит:',
  ranks: {
    qulyn: { name: 'кулын', years: 'первый год' },
    tai: { name: 'тай', years: 'второй год' },
    qunan: { name: 'кунан', years: 'третий год' },
    donen: { name: 'донен', years: 'четвёртый год' },
    besti: { name: 'бесты', years: 'пятый год' },
    tulpar: { name: 'тулпар', years: 'крылатый конь из легенд' },
  },
  rank: {
    title: 'Ваша ступень',
    reached: (level, name, years) => `Уровень ${level}, новая ступень: ${name}, ${years}!`,
    next: (name, puzzles) =>
      `Дальше ${name}: ещё ${puzzles}\u00A0${plural('ru', puzzles, { one: 'задача', few: 'задачи', many: 'задач', other: 'задачи' })}`,
    last: 'Выше ступени нет.',
    more: 'Что значат ступени',
    start: 'с\u00A0самого начала',
    from: (puzzles) => `от ${puzzles} решённых задач`,
  },
  about: {
    title: 'Знакомьтесь: Тай',
    who: 'Тай\u00A0— жеребёнок в\u00A0круглых очках и\u00A0зелёной толстовке. Тай учится шахматам вместе с\u00A0вами: здоровается на главной странице, даёт задачи и\u00A0радуется, когда вы их решаете. Вы растёте вместе.',
    word: 'Слово казахское: тай\u00A0— это лошадь старше года, которой ещё нет двух лет.',
    definition: 'Тай\u00A0— бір жастан асқан, екі жасқа толмаған жылқы.',
    notThai:
      'К\u00A0Таиланду и\u00A0тайским шахматам, другой игре со своими правилами, название отношения не имеет.',
    proverb: 'Тай атқа, ат мұратқа жеткізер',
    meaning:
      'Казахская пословица: тай приведёт к\u00A0коню, а\u00A0конь\u00A0— к\u00A0цели. Малые шаги ведут далеко. А\u00A0ещё словом «ат», «конь», по-казахски называют и\u00A0шахматного коня.',
    ranksTitle: 'Возраст коня',
    ranksText:
      'В\u00A0казахском языке у\u00A0каждого года жизни молодой лошади своё слово. Здесь это ваши ступени: чем больше задач вы решили, тем старше ваш конь. Тулпар\u00A0— уже не возраст, а\u00A0крылатый конь из легенд.',
  },
  credits: {
    title: 'Буквы названия: Geologica',
    text: 'Название сайта нарисовано буквами этого шрифта, его авторы\u00A0— Geologica Project Authors. Тая и\u00A0картинки ступеней нарисовали мы сами.',
  },
};
