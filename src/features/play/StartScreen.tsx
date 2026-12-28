// Before a game: the learner chooses a level and a colour and presses Start. The last
// choices are filled in, so that one click begins the next game.
//
// On a computer the board stands there already and shows what is chosen; when the game
// begins, nothing moves but the panel. A phone has no room for that: there the choices
// have the screen to themselves, with the button in view. Held sideways it has the board as
// well, and all the choices beside it: the tiles of the levels then say little more than their
// number, and the name of the chosen one stands over them.
import { Dices } from 'lucide-react';
import { useEffect, useRef } from 'react';
import {
  Board,
  BOARD_THEMES,
  BoardLayout,
  EvalBar,
  loadPieces,
  MoveText,
  PieceIcon,
  PlayerBar,
  squareTexture,
  useSideBySide,
} from '@/board';
import { START_FEN, turnOf } from '@/chess';
import { BOT_LEVELS } from '@/engine/bot';
import { useI18n } from '@/i18n/react';
import { useSettings } from '@/storage';
import { Button, Toggle } from '@/ui';
import type { Choices } from './choices';
import { otherSide } from './game';
import styles from './StartScreen.module.css';

/** '10… ' or '10. ', the number of the move that led to a position. */
function placeOf(fen: string, color: 'w' | 'b'): string {
  const next = Number(fen.split(' ')[5]);
  return color === 'w' ? `${next}.\u00A0` : `${next - 1}…\u00A0`;
}

const COLORS = ['white', 'random', 'black'] as const;

export interface StartScreenProps {
  choices: Choices;
  onChange: (choices: Choices) => void;
  onStart: () => void;
  /** Whether the heading takes the focus: after "New game", whose button is gone. */
  focus: boolean;
  /**
   * The position to play on from, after an opening: the learner's side is settled then.
   * `onBack` leads back to a game that is not finished; null when there is none.
   */
  from?: {
    fen: string;
    lastMove: { from: string; to: string; san: string; color: 'w' | 'b' } | null;
    /** The opening it came from, in the language of the page. */
    name: string | null;
    onBack: (() => void) | null;
  };
}

export function StartScreen({ choices, onChange, onStart, focus, from }: StartScreenProps) {
  const { t } = useI18n();
  const [{ pieceSet, boardTheme, asksSure }, updateSettings] = useSettings();
  const theme = BOARD_THEMES[boardTheme];
  const wide = useSideBySide();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focus) heading.current?.focus({ preventScroll: true });
  }, [focus]);

  // On a phone the board comes only after "Start": its pictures are fetched before.
  useEffect(() => loadPieces(pieceSet), [pieceSet]);

  /** The last level has no rating of its own: it is the engine at its best. */
  const ratingOf = (level: number) =>
    `${BOT_LEVELS[level - 1].approxRating}${level === BOT_LEVELS.length ? '+' : ''}`;

  const words = t.openingTrainer.play;
  const [beforePlace, behindPlace] = words.after.split('{place}');
  const bottom = choices.color === 'black' ? 'black' : 'white';
  const board = (
    <Board
      fen={from?.fen ?? START_FEN}
      lastMove={from?.lastMove}
      orientation={bottom}
      movable="none"
      userDrawing={false}
    />
  );

  const form = (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        onStart();
      }}
    >
      <h1 className={styles.title} ref={heading} tabIndex={-1}>
        {from ? words.title : t.play.title}
      </h1>
      {from && (
        <div className={styles.from} data-testid="play-from">
          <div className={styles.position}>
            {/* Where the board does not stand beside the choices, a small one shows it. */}
            {!wide && (
              <div className={styles.small} aria-hidden="true" data-testid="small-board">
                {board}
              </div>
            )}
            <p>
              <strong>{from.name ?? words.position}</strong>
              {from.lastMove && (
                <>
                  , {beforePlace}
                  {placeOf(from.fen, from.lastMove.color)}
                  <MoveText san={from.lastMove.san} />
                  {behindPlace}
                </>
              )}
              . {words.text[bottom]}{' '}
              {words.first[turnOf(from.fen) === bottom[0] ? 'you' : 'opponent']}
            </p>
          </div>
          {from.onBack && (
            <p className={styles.waiting}>
              {words.waiting}{' '}
              <button type="button" className={styles.goBack} onClick={from.onBack}>
                {words.goBack}
              </button>
            </p>
          )}
        </div>
      )}

      <div className={styles.choices}>
        <fieldset className={styles.group}>
          <legend className={styles.legend}>
            {t.play.setup.level}
            <span className={styles.chosen} aria-hidden="true">
              {t.play.levels[choices.level - 1]}, {t.play.setup.rating(ratingOf(choices.level))}
            </span>
          </legend>
          <div className={styles.levels}>
            {BOT_LEVELS.map(({ level }) => (
              <label className={styles.option} key={level}>
                <input
                  type="radio"
                  name="level"
                  value={level}
                  className={styles.input}
                  checked={choices.level === level}
                  onChange={() => onChange({ ...choices, level })}
                />
                <span className={styles.number} aria-hidden="true">
                  {level}
                </span>
                <span className={styles.about}>
                  <span className={styles.name}>{t.play.levels[level - 1]}</span>{' '}
                  <span className={styles.rating}>{t.play.setup.rating(ratingOf(level))}</span>
                  <span className={styles.short} aria-hidden="true">
                    ~{ratingOf(level)}
                  </span>
                </span>
              </label>
            ))}
          </div>
          <p className={styles.note}>
            {t.play.setup.newcomer}{' '}
            <span className={styles.ratingNote}>{t.play.setup.ratingNote}</span>
          </p>
        </fieldset>

        <fieldset className={styles.group} hidden={!!from}>
          <legend className={styles.legend}>{t.play.setup.color}</legend>
          <div className={styles.colors}>
            {COLORS.map((color) => (
              <label className={styles.option} key={color}>
                <input
                  type="radio"
                  name="color"
                  value={color}
                  className={styles.input}
                  checked={choices.color === color}
                  onChange={() => onChange({ ...choices, color })}
                />
                {color === 'random' ? (
                  <span className={styles.icon} aria-hidden="true">
                    <Dices />
                  </span>
                ) : (
                  // On a square of the board: the black king does not show on the tile itself.
                  <span
                    className={styles.icon}
                    aria-hidden="true"
                    style={{ backgroundColor: theme.light, ...squareTexture(theme, 'e2') }}
                  >
                    <PieceIcon piece={color === 'white' ? 'wK' : 'bK'} set={pieceSet} />
                  </span>
                )}
                <span className={styles.name}>{t.play.setup[color]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={styles.switches}>
          {/* The same switch as on the settings page. */}
          <div>
            <Toggle
              checked={asksSure}
              onChange={(asks) => updateSettings({ asksSure: asks })}
              label={t.sure.setting}
            />
            <p className={styles.note}>{t.sure.startNote}</p>
          </div>
          <div>
            <Toggle
              checked={choices.evalBar}
              onChange={(evalBar) => onChange({ ...choices, evalBar })}
              label={t.play.setup.evalBar}
            />
            <p className={styles.note}>{t.play.setup.evalBarNote}</p>
          </div>
        </div>
      </div>

      <div className={styles.foot}>
        <Button type="submit" variant="primary" size="lg" fullWidth className={styles.start}>
          {t.play.setup.start}
        </Button>
      </div>
      {/* On a phone held sideways the notes under the switches have no room, and this one alone has a
          line at the end: the name of the switch does not explain itself. */}
      <p className={styles.lowNote}>{t.sure.startNote}</p>
    </form>
  );

  if (!wide) return <div className={styles.narrow}>{form}</div>;

  const player = (name: string, color: 'white' | 'black') => (
    <div className={styles.player}>
      <PlayerBar name={name} color={color} />
    </div>
  );
  return (
    <BoardLayout
      above={player(t.play.players.computer(choices.level), otherSide(bottom))}
      below={player(t.play.players.you, bottom)}
      evalBar={choices.evalBar ? <EvalBar score={null} orientation={bottom} /> : undefined}
      board={board}
      side={form}
    />
  );
}
