// The Kazakh titles of the course, by the id of the unit or of the lesson. curriculum.ts puts
// them beside the English and the Russian ones; a title that is not here is shown in Russian.
//
//     'the-rook': 'Тура',
//
// The title of a lesson stands in its own file as well (`title: { en, ru, kk }`): the check of
// the lessons compares the two. docs/lessons/kazakh-guide.md, section 2, lists them all.

export const UNIT_TITLES_KK: Record<string, string> = {
  'board-and-pieces': 'Тақта мен тастар',
  'capture-and-defence': 'Тас алу және қорғаныс',
  'check-and-mate': 'Шах пен мат',
  'special-moves': 'Ерекше жүрістер',
  'values-and-notation': 'Тастардың құны және жүрістерді жазу',
  'real-game': 'Нағыз партия',
  'basic-mates': 'Қарапайым маттар',
  tactics: 'Тактика',
  'opening-principles': 'Дебют қағидалары',
  'winning-won-games': 'Артықшылықты жеңіске айналдыру',
};

export const LESSON_TITLES_KK: Record<string, string> = {
  'the-board': 'Тақта',
  'the-rook': 'Тура',
  'the-bishop': 'Піл',
  'the-queen': 'Уәзір',
  'the-king': 'Патша',
  'the-knight': 'Ат',
  'the-pawn': 'Сарбаз',
  capturing: 'Тас алу',
  'attack-and-defence': 'Шабуыл және қорғаныс',
  check: 'Шах',
  checkmate: 'Мат',
  'mate-in-one': 'Бір жүрісте мат',
  'stalemate-and-draws': 'Пат және тең ойын',
  castling: 'Рокировка',
  'en-passant': 'Өткелде алу',
  promotion: 'Сарбаздың айналуы',
  'piece-values': 'Тастардың құны және айырбас',
  notation: 'Жүрістерді жазу',
  'at-the-board': 'Тақта басында',
  'two-rook-mate': 'Екі турамен мат',
  'queen-mate': 'Уәзірмен мат',
  'rook-mate': 'Турамен мат',
  'back-rank-mate': 'Соңғы көлденең жолдағы мат',
  'mating-patterns': 'Жиі кездесетін маттар',
  'hanging-pieces': 'Қорғаусыз тастар',
  'the-fork': 'Шанышқы',
  'the-pin': 'Байлам',
  'the-skewer': 'Өтпелі соққы',
  'discovered-attack': 'Ашық шабуыл',
  'double-check': 'Қос шах',
  'removing-the-defender': 'Қорғаушыны жою',
  'the-sacrifice': 'Құрбандық',
  'control-the-centre': 'Орталық үшін күрес',
  'develop-your-pieces': 'Тастарды өрістету',
  'king-safety': 'Патшаның қауіпсіздігі',
  'opening-mistakes': 'Дебюттегі жиі қателер',
  'trade-when-ahead': 'Артықшылық кезіндегі айырбас',
  'the-passed-pawn': 'Өтетін сарбаз',
};
