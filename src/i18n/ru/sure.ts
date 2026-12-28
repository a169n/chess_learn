import type { sure as en } from '../en/sure';
import { plural } from '../plural';

const asks = (n: number) =>
  `Вопрос «Точно?» прозвучал ${n} ${plural('ru', n, { one: 'раз', few: 'раза', other: 'раз' })}`;
const moves = (n: number) =>
  `${n} ${plural('ru', n, { one: 'ход', few: 'хода', many: 'ходов', other: 'хода' })}`;

export const sure: typeof en = {
  actions: {
    back: 'Вернуть ход',
    keep: 'Оставить',
    why: 'Почему?',
    off: 'Не спрашивать',
  },
  escape: 'Клавиша Escape вернёт ход.',
  isOff: 'Вопрос «Точно?» выключен. Включить его можно в\u00A0настройках.',
  setting: 'Вопрос «Точно?»',
  startNote: 'После грубой ошибки Тай предложит вернуть ход.',
  settingNote:
    'После грубой ошибки Тай спросит, уверены ли вы, и\u00A0предложит вернуть ход. Это помощь, поэтому сначала она выключена.',
  result: (asked, back) =>
    asked === 0
      ? 'Вопросов «Точно?» не было.'
      : `${asks(asked)}, ${back === 0 ? 'ходов вы не возвращали' : `${moves(back)} вы вернули`}.`,
  review: (asked, back) =>
    back === 0
      ? `${asks(asked)}. Ходов вы не возвращали.`
      : `${asks(asked)}. ${moves(back)} вы вернули, в\u00A0разборе ${back === 1 ? 'его' : 'их'} нет.`,
};
