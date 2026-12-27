import type { skip as en } from '../en/skip';

export const skip: typeof en = {
  canPlay: 'Я\u00A0уже умею играть',
  map: {
    ask: 'Уже умеете играть?',
    rules: 'Пропустить правила',
    after: 'Уроки после правил',
    undo: 'Вернуть правила',
    done: (done, all) => `Пройдено ${done} из ${all} · правила пропущены`,
    status: 'Пропущен',
    end: 'Вы дошли до конца курса.',
  },
  lesson: 'Пропустить урок',
  step: 'Пропустить шаг',
  result: {
    title: 'Конец урока',
    steps: (n) => `пропущено шагов: ${n}`,
  },
};
