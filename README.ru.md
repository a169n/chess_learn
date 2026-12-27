# Chess Learn

[English version](README.md)

Бесплатный сайт для обучения шахматам на русском и английском языках. Без оплаты, без рекламы и без
регистрации.

- **Уроки:** интерактивные, от ходов фигур до первых тактических приёмов и матов.
- **Задачи:** по темам и уровням, сколько угодно.
- **Игра:** партии с компьютером на восьми уровнях.
- **Разбор:** движок проходит партию ход за ходом, а сайт простыми словами объясняет ошибки.
- **Анализ:** доска с движком для любой позиции.

Сайт состоит из статических файлов. Шахматный движок работает в браузере посетителя, там же хранятся
и его успехи. Нет ни сервера, ни базы данных, и за хостинг платить не нужно.

После публикации сайт открывается по адресу <https://a169n.github.io/chess_learn/>.

## Запуск на своём компьютере

Нужен [Node.js](https://nodejs.org/) версии 22.23.4 или новее.

```sh
npm ci
npm run dev
```

Откройте <http://localhost:4321/>.

## Проверка

| Команда                 | Что она делает                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------- |
| `npm run verify`        | Проверяет стиль и типы, запускает модульные тесты и сборку. Запускайте перед коммитом |
| `npm test`              | Только модульные тесты                                                                |
| `npm run test:engine`   | Тесты с настоящим шахматным движком                                                   |
| `npm run test:e2e`      | Тесты в браузере, на экране компьютера и телефона                                     |
| `npm run lessons:check` | Проверяет уроки: ходы, тексты и мнение движка                                         |
| `npm run format`        | Форматирует код                                                                       |

Для тестов в браузере нужен Chromium. Установите его один раз: `npx playwright install chromium`.

## Сборка

```sh
npm run build
npm run preview
```

Готовый сайт появится в папке `dist/`. Две переменные окружения говорят, где он будет размещён:

| Переменная  | Что она означает                                     | По умолчанию              |
| ----------- | ---------------------------------------------------- | ------------------------- |
| `SITE_URL`  | Адрес хоста без пути                                 | `https://a169n.github.io` |
| `BASE_PATH` | Путь, по которому открывается сайт, с обеими чертами | `/`                       |

Например, для GitHub Pages: `BASE_PATH=/chess_learn/ npm run build`. Подойдёт любой хостинг для
статических файлов. Если сайт переезжает, поменяйте адрес и в `public/robots.txt`.

## Публикация

`.github/workflows/deploy.yml` проверяет, собирает и публикует сайт на GitHub Pages после каждой
отправки изменений в ветку `main`, а также при запуске вручную (Actions, Deploy, Run workflow).

Владелец репозитория включает публикацию один раз:

1. Сделайте репозиторий публичным (Settings, General, Danger Zone). Бесплатный GitHub Pages работает
   только с публичными репозиториями; пока репозиторий закрыт, публикация пропускается.
2. Выберите источник страниц: Settings, Pages, Build and deployment, Source: **GitHub Actions**.
3. Запустите публикацию вручную или отправьте изменения в `main`.

## Обновление данных

Результаты этих скриптов уже лежат в репозитории, и для обычной сборки они не нужны.

| Команда                           | Что она записывает                                                                 |
| --------------------------------- | ---------------------------------------------------------------------------------- |
| `node scripts/build-puzzles.mjs`  | `public/data/puzzles/` из базы задач Lichess (скачивает около 300 МБ)              |
| `node scripts/build-openings.mjs` | `public/data/openings.json` из набора дебютов Lichess                              |
| `node scripts/vendor-engine.mjs`  | `public/engine/` из пакета `stockfish` в npm                                       |
| `node scripts/build-licenses.mjs` | `public/licenses.txt`. Нужен, когда меняются зависимости; об этом напомнит тест    |
| `node scripts/build-og-image.mjs` | `public/og.png`, картинку, которая видна рядом со ссылками на сайт. Нужен Chromium |

Если вы работаете через прокси, поставьте `NODE_USE_ENV_PROXY=1` перед командами, которые что-то
скачивают.

## Что где лежит

- `src/pages/` — страницы, `src/features/` — экраны, `src/i18n/` — все тексты на всех языках сайта.
- `src/content/lessons/data/` — уроки, по одному файлу на урок.
  [Как писать уроки](docs/lessons/writing-guide.md) (на английском).
- [Описание проекта](docs/superpowers/specs/2026-12-26-chess-learn-design.md) (на английском): что
  делает сайт и почему он так устроен.

## Благодарности

Сайт построен на том, чем другие люди делятся свободно:

- [Stockfish](https://stockfishchess.org/) в сборке [Stockfish.js](https://github.com/nmrugg/stockfish.js/tree/v19.0.2), GPL-3.0
- [шахматные фигуры Kaneo](https://github.com/Kadagaden/chess-pieces), автор Kadagaden, CC BY 4.0; стандартный набор сделан на их основе
- [база задач Lichess](https://database.lichess.org/#puzzles), CC0
- [набор дебютов chess-openings от Lichess](https://github.com/lichess-org/chess-openings), CC0
- шрифт [Inter](https://rsms.me/inter/), SIL Open Font License 1.1
- [Astro](https://astro.build/), [React](https://react.dev/),
  [react-chessboard](https://github.com/Clariity/react-chessboard),
  [chess.js](https://github.com/jhlywa/chess.js), [idb](https://github.com/jakearchibald/idb) и
  [Lucide](https://lucide.dev/)

Подробности — в [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), лицензии библиотек — в
[public/licenses.txt](public/licenses.txt).

## Лицензия

Собственный код сайта распространяется по [лицензии MIT](LICENSE). У чужих работ остаются их лицензии.
