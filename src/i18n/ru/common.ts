import { SITE } from '@/site.config';
import type { common as en } from '../en/common';

export const common: typeof en = {
  siteName: SITE.names.ru.full,
  nav: {
    learn: 'Уроки',
    puzzles: 'Задачи',
    play: 'Игра',
    review: 'Разбор',
    analysis: 'Анализ',
    settings: 'Настройки',
    about: 'О\u00A0сайте',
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
  oldBrowser:
    'Для шахматного движка нужен более новый браузер. На iPhone\u00A0— iOS\u00A016.4 или новее.',
  needsScripts:
    'Для этой страницы нужен JavaScript. Включите его в\u00A0браузере и\u00A0обновите страницу.',
  loading: 'Загрузка…',
  error: 'Что-то пошло не так',
  header: {
    sections: 'Разделы',
    skipToContent: 'Перейти к\u00A0содержимому',
  },
  footer: {
    promise: 'Бесплатно для всех. Без рекламы и\u00A0без регистрации.',
    sourceCode: 'Исходный код',
  },
  chooseLanguage: 'Выберите язык',
  notFound: {
    title: 'Страница не найдена',
    text: 'По этому адресу ничего нет. Возможно, страница переехала или в\u00A0адресе опечатка.',
    home: 'На главную',
  },
};
