// What the rest of the site sees of the chess core: everything is imported from '@/chess'.
import { describe, expect, test } from 'vitest';
import {
  GameTree,
  LABELS,
  OpeningBook,
  PIECE_VALUE,
  START_FEN,
  applyMove,
  attackers,
  epdOf,
  formatSan,
  hashEpd,
  isPromotion,
  kingSquare,
  legalDests,
  loadOpeningBook,
  materialBalance,
  moveNumberLabel,
  normalizeFen,
  parseGame,
  pieceAt,
  positionStatus,
  sanPiece,
  splitPgn,
  turnOf,
  validateFen,
} from '@/chess';
import type {
  Color,
  Label,
  MoveInput,
  MoveResult,
  NotationStyle,
  OpeningsData,
  ParsedGame,
  PieceSymbol,
  PositionStatus,
  Square,
  TreeNode,
} from '@/chess';

const SCHOLARS_MATE = `[White "Teacher"]
[Black "Pupil"]
[Result "1-0"]

1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0`;

describe('the chess core, as other modules use it', () => {
  test('follows a game from PGN to its last position', () => {
    const [pgn] = splitPgn(SCHOLARS_MATE);
    const game: ParsedGame | null = parseGame(pgn);
    const last: MoveResult | undefined = game?.moves.at(-1);
    expect(last?.san).toBe('Qxf7#');

    const tree = GameTree.fromPgn(pgn);
    const node: TreeNode = tree.mainline().at(-1)!;
    const status: PositionStatus = positionStatus(node.fen);
    const loser: Color = turnOf(node.fen);
    expect(status.isCheckmate).toBe(true);
    expect(loser).toBe('b');
    expect(kingSquare(node.fen, loser)).toBe('e8');
    expect(attackers(node.fen, 'e8', 'w')).toEqual(['f7']);
    expect(legalDests(node.fen).size).toBe(0);
    expect(validateFen(node.fen)).toEqual({ ok: true });
    // White took a pawn.
    expect(materialBalance(node.fen)).toBe(PIECE_VALUE.p);
  });

  test('writes the moves of a game in the reader’s notation', () => {
    const style: NotationStyle = 'russian';
    const written = GameTree.fromPgn(SCHOLARS_MATE)
      .mainline()
      .map((node) => `${moveNumberLabel(node.ply)}${formatSan(node.move!.san, style)}`);
    expect(written.slice(4)).toEqual(['3.Фh5', '3…Кf6', '4.Ф:f7#']);
    const moved: PieceSymbol | null = sanPiece('Qxf7#');
    expect(moved).toBe('q');
  });

  test('plays a move from the board on a position', () => {
    const from: Square = 'e2';
    const move: MoveInput = { from, to: 'e4' };
    expect(isPromotion(START_FEN, move.from, move.to)).toBe(false);
    expect(pieceAt(START_FEN, from)).toEqual({ type: 'p', color: 'w' });
    expect(applyMove(START_FEN, move)?.san).toBe('e4');
  });

  test('writes a FEN from elsewhere the way it may be sent to the engine', () => {
    // 1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. Nc3 O-O 6. O-O, as some page showed it:
    // with no-break spaces, and with "KQkq" although both kings have castled.
    const pasted =
      'r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1\u00a0b\u00a0KQkq\u00a0-\u00a04\u00a06';
    expect(validateFen(pasted)).toEqual({ ok: true });
    expect(normalizeFen(pasted)).toBe(
      'r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 b - - 4 6',
    );
    // A drill without kings is no position, so there is nothing to send.
    expect(normalizeFen('8/8/8/8/3R4/8/8/8 w - - 0 1')).toBeNull();
  });

  test('looks positions up in an opening book', () => {
    const data: OpeningsData = {
      names: { [epdOf(START_FEN)]: ['A00', 'Start'] },
      book: [hashEpd(epdOf(START_FEN))],
    };
    const book = new OpeningBook(data);
    expect(book.nameAt(START_FEN)?.name).toBe('Start');
    expect(loadOpeningBook).toBeTypeOf('function');
  });

  test('describes the labels of a review', () => {
    const label: Label = 'blunder';
    expect(LABELS[label].isError).toBe(true);
  });
});
