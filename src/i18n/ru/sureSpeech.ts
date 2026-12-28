import type { PieceSymbol } from '@/chess';
import type { Loses, SureSpeech } from '../en/sureSpeech';

// The names of the pieces are in explain.ts as well, which only the review loads.
const PIECES: Record<PieceSymbol, { who: string; what: string; it: string }> = {
  k: { who: 'король', what: 'короля', it: 'его' },
  q: { who: 'ферзь', what: 'ферзя', it: 'его' },
  r: { who: 'ладья', what: 'ладью', it: 'её' },
  b: { who: 'слон', what: 'слона', it: 'его' },
  n: { who: 'конь', what: 'коня', it: 'его' },
  p: { who: 'пешка', what: 'пешку', it: 'её' },
};
const who = (piece: PieceSymbol) => PIECES[piece].who;
const what = (piece: PieceSymbol) => PIECES[piece].what;
const it = (piece: PieceSymbol) => PIECES[piece].it;
const cap = (text: string) => text[0].toUpperCase() + text.slice(1);

// About Tai nothing in the past tense and no adjective: Tai is neither he nor she.
const NBSP = '\u00A0';
const takes = ({ by, piece }: Loses) => `${cap(who(by))} возьмёт ${what(piece)}`;

export const sureSpeech: SureSpeech = {
  ask: {
    moved: [
      'Точно? Посмотрите, что теперь может взять компьютер.',
      'Не спешите. Там, куда вы пошли, безопасно?',
      'Уверены? Кто теперь смотрит на это поле?',
    ],
    another: [
      'Точно? Одна из ваших фигур осталась под ударом.',
      'Уверены? Что компьютер возьмёт первым делом?',
    ],
    defence: {
      free: 'Подождите. Все ли фигуры под защитой?',
      cheaper: 'Подождите. Не грозит ли вашей фигуре кто-то дешевле?',
      outnumbered: 'Подождите. Хватает ли защитников?',
    },
    fork: [
      'Точно? Поищите у\u00A0компьютера двойной удар.',
      'Не спешите. Один ответ заденет сразу две цели.',
      'Уверены? Какой ход компьютера вам неприятнее всего?',
    ],
    mate: [
      'Точно? Посмотрите, спокойно ли вашему королю.',
      'Не спешите. Сначала проверьте короля.',
    ],
    mateByCheck: 'Подождите. Куда уйдёт ваш король, если будет шах?',
    queening: [
      'Точно? Посмотрите, куда идёт чужая пешка.',
      'Не спешите. Одной пешке до цели совсем близко.',
    ],
    stalemate: [
      'Точно? А\u00A0компьютеру есть чем пойти?',
      'Подождите. Какой ход останется у\u00A0компьютера?',
    ],
  },
  why: {
    piece: {
      free: [
        (loses) => `${takes(loses)}, а${NBSP}взять в${NBSP}ответ нечем.`,
        ({ by, piece, square }) =>
          `За ${what(piece)} на ${square} некому заступиться: ${who(by)} возьмёт ${it(piece)}.`,
        ({ by, piece, square }) =>
          `${cap(who(piece))} пропадёт даром: ${who(by)} возьмёт на ${square}.`,
      ],
      cheaper: [
        (loses) => `${takes(loses)}: размен не в${NBSP}вашу пользу.`,
        ({ by, piece }) => `Защита не спасёт: ${who(by)} дешевле, чем ${who(piece)}.`,
        ({ by, piece }) => `Взамен за ${what(piece)} вы получите только ${what(by)}.`,
      ],
      little: [
        (loses) => `${takes(loses)}: за${NBSP}${what(loses.took)} это дорого.`,
        ({ by, piece, took }) =>
          `Отдать ${what(piece)} за ${what(took)}? ${cap(who(by))} просто возьмёт ${it(piece)}.`,
        ({ piece, took }) => `Вы берёте ${what(took)}, но теряете ${what(piece)}.`,
      ],
      outnumbered: [
        (loses) => `${takes(loses)}: защитников не хватает.`,
        ({ square }) => `На ${square} нападающих больше, чем защитников.`,
      ],
    },
    forkByCheck: (_own, piece) => `Двойной удар: ${what(piece)} спасти уже не успеть.`,
    fork: (_own, one, other) =>
      `Двойной удар на ${what(one)} и${NBSP}${what(other)}: спасти можно только что-то одно.`,
    forkOfTwo: 'Двойной удар на две фигуры: спасти можно только одну.',
    mateNext: 'Следующим ходом компьютер поставит мат.',
    mateLater: 'С\u00A0этого хода начинается мат: от него уже не уйти.',
    queening: 'Пешка станет ферзём, и\u00A0её уже не остановить.',
    stalemate: 'Ходить нечем, шаха нет: это пат, и\u00A0партия вничью.',
  },
  after: {
    piece: {
      free: [
        'Ищите ход, после которого всё под защитой.',
        'Перед ходом проверьте: всё ли под защитой?',
        'Сначала представьте ответ компьютера, потом ходите.',
      ],
      cheaper: [
        'Защиты мало: берегите фигуру от тех, кто дешевле.',
        'Перед ходом проверьте: не возьмёт ли фигуру кто-то дешевле?',
      ],
      little: [
        'Посчитайте: что вы берёте и\u00A0что отдаёте?',
        'Берите только то, что того стоит.',
      ],
      outnumbered: [
        'Посчитайте, кто нападает и\u00A0кто защищает.',
        'Ищите ход, после которого защитников хватает.',
      ],
    },
    fork: 'Ищите ход, после которого двойного удара нет.',
    mate: 'Сначала защитите короля.',
    queening: 'Сначала остановите пешку.',
    stalemate: 'Оставьте компьютеру хотя бы один ход.',
  },
  good: ['Так надёжнее.', 'Вот это другое дело.', 'Теперь всё на месте.'],
  least: 'Так лучше, хотя одну фигуру уже не спасти.',
  last: 'Это был последний вопрос за партию. Дальше сами!',
};
