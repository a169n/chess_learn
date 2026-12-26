import { SITE } from '@/site.config';
import type { common as en } from '../en/common';

export const common: typeof en = {
  siteName: SITE.name,
  nav: {
    learn: 'Уроки',
    puzzles: 'Задачи',
    play: 'Игра',
    review: 'Разбор',
    analysis: 'Анализ',
    settings: 'Настройки',
    about: 'О сайте',
  },
  actions: {
    next: 'Далее',
    back: 'Назад',
    close: 'Закрыть',
    cancel: 'Отмена',
    retry: 'Повторить',
    hint: 'Подсказка',
    solution: 'Решение',
    continue: 'Продолжить',
  },
  loading: 'Загрузка…',
  error: 'Что-то пошло не так',
  header: {
    sections: 'Разделы',
    skipToContent: 'Перейти к содержимому',
  },
  footer: {
    promise: 'Бесплатно для всех. Без рекламы и без регистрации.',
    sourceCode: 'Исходный код',
  },
  chooseLanguage: 'Выберите язык',
  notFound: {
    title: 'Страница не найдена',
    text: 'По этому адресу ничего нет. Возможно, страница переехала или в адресе опечатка.',
    home: 'На главную',
  },
};
