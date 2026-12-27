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
  PieceIcon,
  PlayerBar,
  squareTexture,
  useSideBySide,
} from '@/board';
import { START_FEN } from '@/chess';
import { BOT_LEVELS } from '@/engine/bot';
import { useI18n } from '@/i18n/react';
import { useSettings } from '@/storage';
import { Button, Toggle } from '@/ui';
import type { Choices } from './choices';
import { otherSide } from './game';
import styles from './StartScreen.module.css';

const COLORS = ['white', 'random', 'black'] as const;

export interface StartScreenProps {
  choices: Choices;
  onChange: (choices: Choices) => void;
  onStart: () => void;
  /** Whether the heading takes the focus: after "New game", whose button is gone. */
  focus: boolean;
}

export function StartScreen({ choices, onChange, onStart, focus }: StartScreenProps) {
  const { t } = useI18n();
  const [{ pieceSet, boardTheme }] = useSettings();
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

  const form = (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        onStart();
      }}
    >
      <h1 className={styles.title} ref={heading} tabIndex={-1}>
        {t.play.title}
      </h1>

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
            {t.play.setup.newcomer} {t.play.setup.ratingNote}
          </p>
        </fieldset>

        <fieldset className={styles.group}>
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

        <div className={styles.evalBar}>
          <Toggle
            checked={choices.evalBar}
            onChange={(evalBar) => onChange({ ...choices, evalBar })}
            label={t.play.setup.evalBar}
          />
          <p className={styles.note}>{t.play.setup.evalBarNote}</p>
        </div>
      </div>

      <Button type="submit" variant="primary" size="lg" fullWidth className={styles.start}>
        {t.play.setup.start}
      </Button>
    </form>
  );

  if (!wide) return <div className={styles.narrow}>{form}</div>;

  const bottom = choices.color === 'black' ? 'black' : 'white';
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
      board={<Board fen={START_FEN} orientation={bottom} movable="none" userDrawing={false} />}
      side={form}
    />
  );
}
