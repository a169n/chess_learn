import type { PieceSymbol } from '@/chess';
import type { Named } from '@/content/openings/answers';
import type { WhyTexts } from './en';

const NAME: Record<PieceSymbol, { is: string; whom: string; him: string; behind: string }> = {
  k: { is: 'король', whom: 'короля', him: 'его', behind: 'ним' },
  q: { is: 'ферзь', whom: 'ферзя', him: 'его', behind: 'ним' },
  r: { is: 'ладья', whom: 'ладью', him: 'её', behind: 'ней' },
  b: { is: 'слон', whom: 'слона', him: 'его', behind: 'ним' },
  n: { is: 'конь', whom: 'коня', him: 'его', behind: 'ним' },
  p: { is: 'пешка', whom: 'пешку', him: 'её', behind: 'ней' },
};
const isFeminine = (piece: PieceSymbol) => piece === 'r' || piece === 'p';
const is = ({ piece, square }: Named) => `${NAME[piece].is} ${square}`;
const whom = ({ piece, square }: Named) => `${NAME[piece].whom} ${square}`;
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

// What is still at home is a knight or a bishop, so «ваш» and «сделал» fit.
export const openingWhy: WhyTexts = {
  'king-walks': () => 'После {move} рокироваться уже нельзя: король останется в центре.',
  'rook-leaves': () => 'Ладья ушла с места, и рокировка в эту сторону пропала.',
  'early-queen': () =>
    'Ферзь выходит раньше коней и слонов: соперник будет нападать на него и заодно выводить свои фигуры.',
  'opens-king': () => 'Пешка f прикрывала вашего короля. После {move} диагональ к нему открыта.',
  'blocks-pawn': (piece, pawn) =>
    `${capital(NAME[piece.piece].is)} на ${piece.square} загораживает дорогу пешке ${pawn.square}: в центр она уже не шагнёт.`,
  'blocks-bishop': ({ square }) => `Эта пешка закрывает дорогу вашему слону ${square}.`,
  'back-home': ({ piece }) =>
    `${capital(NAME[piece].is)} возвращается туда, откуда вышел: время потрачено, а на доске ничего не прибавилось.`,
  'same-piece': ({ piece }, home) =>
    `${capital(NAME[piece].is)} ходит снова, а ${is(home)} ещё не сделал ни одного хода.`,
  'pawn-instead': (home) =>
    `{move} — ход пешкой, а ваш ${is(home)} всё ещё дома. Соперник ответит {reply}.`,
  'edge-knight': () => 'С края доски конь видит не больше четырёх полей, а из центра — восемь.',
  'edge-pawn': (home) =>
    `Крайняя пешка не помогает ни центру, ни фигурам: ${is(home)} всё ещё дома.`,
  shield: () => 'Эта пешка прикрывала вашего короля, а назад пешки не ходят.',
  'g-pawn': () => 'Пешка g ушла далеко вперёд, и на этом фланге королю уже не спрятаться.',
  'no-recapture': ({ piece }) =>
    `Соперник только что взял у вас ${NAME[piece].whom}, а {move} ничего не возвращает.`,
  'passes-by': ({ piece }) => `Здесь можно было взять ${NAME[piece].whom}, а {move} проходит мимо.`,
  'king-stays': () => '{move} подождёт: ваш король всё ещё стоит посреди доски.',
  hits: ({ piece }) =>
    `{reply} сразу нападает на ${NAME[piece].whom}, и ${isFeminine(piece) ? 'ей' : 'ему'} снова придётся ходить.`,
  'hits-queen': () => 'Ферзю там не устоять: {reply} нападает на него, и вы теряете ход.',
  'hits-other': (piece) =>
    `{reply} нападает на ${whom(piece)}, и следующий ход уйдёт на ${NAME[piece.piece].him} спасение.`,
  pins: (piece) =>
    `{reply} связывает ${whom(piece)}: за ${NAME[piece.piece].behind} стоит ваш король.`,
  check: () => 'После {reply} придётся отвечать на шах, а не заниматься своим планом.',
  takes: (piece) => `Соперник ответит {reply}, и ${is(piece)} исчезнет с доски.`,
  swaps: (piece) => `Соперник сразу разменяет ${whom(piece)}: {reply}.`,
  castles: () => '{reply} — и король соперника в укрытии, а ваш ещё стоит в центре.',
  centre: () => 'После {move} соперник без помех ставит пешку в центр: {reply}.',
  develops: (home) => `Соперник выводит фигуру ходом {reply}, а ваш ${is(home)} ещё дома.`,
  mates: () => 'На {move} последует {reply}, и это мат.',
  gone: (piece) =>
    `На {move} последует {reply}, и ${is(piece)} ${isFeminine(piece.piece) ? 'потеряна' : 'потерян'}.`,
  'pawn-gone': ({ square }) => `{reply} забирает пешку ${square} даром.`,
  'for-less': ({ piece }) =>
    `После {reply} вы отдаёте ${NAME[piece].whom} и получаете взамен меньше.`,
  'bad-trade': (got, given) =>
    `За ${NAME[got.piece].whom} вы отдали ${NAME[given.piece].whom}: {reply}.`,
  fork: (first, second) =>
    first.piece === 'k'
      ? `{reply} — вилка: шах королю, и под ударом ещё ${is(second)}.`
      : `{reply} нападает сразу на ${whom(first)} и ${whom(second)}: обе фигуры не спасти.`,
  'no-rescue': (piece) =>
    `{reply} нападает на ${whom(piece)}, и спасти ${NAME[piece.piece].him} уже нельзя.`,
  castled: () =>
    'Рокировка здесь тоже хороша: король уходит в укрытие. В этом варианте ход другой.',
  attacks: (piece) =>
    `{move} тоже хорошо: под ударом ${is(piece)}. Но здесь разбирается другой ход.`,
  captures: ({ piece }) =>
    `Взять ${NAME[piece].whom} тоже можно, это не ошибка. Этот вариант идёт другой дорогой.`,
  out: ({ piece }) =>
    `{move} тоже хорошо: ${NAME[piece].is} вступает в игру. В этом варианте на его месте другой ход.`,
  'in-centre': () => '{move} тоже хорошо: пешка встаёт в центр. Только это уже другой вариант.',
  'opens-bishop': ({ square }) =>
    `{move} тоже хорошо: открывается дорога слону ${square}. Но план этого варианта другой.`,
};
