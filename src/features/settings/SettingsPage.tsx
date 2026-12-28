// The settings page: every setting of src/storage/settings.ts with a small board that shows
// what it does, the languages, and the learner's data: a file to keep, reading one in,
// and a fresh start. A change is saved the moment it is made, so there is no "Save" button.
import { TriangleAlert } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { BOARD_THEMES, squareTexture, PieceIcon } from '@/board';
import { cx } from '@/lib/cx';
import { LANGUAGE_NAMES } from '@/i18n';
import { OFFERED_LOCALES, type Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { switchLang } from '@/lib/paths';
import { useSettings, type Settings } from '@/storage';
import { AppShell, Card, Select, Slider, Toggle } from '@/ui';
import { Choices } from './Choices';
import { DataCard } from './DataCard';
import { NotationSample, Preview, PreviewBoard, usePreview } from './Preview';
import { canSave } from './savedData';
import styles from './SettingsPage.module.css';
import { useIsWide } from './useIsWide';
import { useSample } from './useSample';

export function SettingsPage({ lang }: { lang: Lang }) {
  return (
    <AppShell lang={lang}>
      <SettingsScreen />
    </AppShell>
  );
}

function SettingsScreen() {
  const { t } = useI18n();
  const words = t.settings;
  const [settings, update] = useSettings();
  const preview = usePreview();
  const playSample = useSample();
  const [saves] = useState(canSave);
  const isWide = useIsWide();

  return (
    <div className={styles.page}>
      <div className={styles.start}>
        {!saves && (
          <p className={styles.notice}>
            <TriangleAlert size={20} aria-hidden="true" />
            {words.notSaved}
          </p>
        )}
        <Languages />
      </div>

      {isWide && (
        <div className={styles.preview}>
          <Preview preview={preview} />
        </div>
      )}

      <div className={styles.sections}>
        <Card title={words.board.title}>
          <div className={styles.rows}>
            <Choices
              legend={words.board.theme}
              value={settings.boardTheme}
              options={optionsOf(words.board.themes, (theme) => (
                <Swatch theme={theme} />
              ))}
              onChange={(boardTheme) => update({ boardTheme })}
            />
            <Choices
              legend={words.board.pieces}
              value={settings.pieceSet}
              options={optionsOf(words.board.pieceSets, (set) => (
                <span className={styles.pieces}>
                  {/* On two squares of the board that is chosen, as they will stand on it. */}
                  <span style={squareStyle(settings.boardTheme, 'light')}>
                    <PieceIcon piece="wN" set={set} />
                  </span>
                  <span style={squareStyle(settings.boardTheme, 'dark')}>
                    <PieceIcon piece="bQ" set={set} />
                  </span>
                </span>
              ))}
              onChange={(pieceSet) => update({ pieceSet })}
            />
            {!isWide && <PreviewBoard preview={preview} />}
            <Toggle
              label={words.board.coordinates}
              checked={settings.showCoordinates}
              onChange={(showCoordinates) => update({ showCoordinates })}
            />
            <Toggle
              label={words.board.legalMoves}
              checked={settings.showLegalMoves}
              onChange={(showLegalMoves) => update({ showLegalMoves })}
            />
            <Select
              label={words.board.animation}
              value={settings.animation}
              options={optionsOf(words.board.animations)}
              onChange={(animation) => {
                update({ animation });
                preview.showSpeed();
              }}
            />
          </div>
        </Card>

        <Card title={words.sound.title}>
          <div className={styles.rows}>
            <Toggle
              label={words.sound.on}
              checked={settings.sound}
              onChange={(sound) => {
                update({ sound });
                playSample();
              }}
            />
            <Slider
              label={words.sound.volume}
              // In hundredths: a slider in steps of 0.05 would write 0.15000000000000002.
              value={Math.round(settings.volume * 100)}
              min={0}
              max={100}
              step={5}
              disabled={!settings.sound}
              onChange={(percent) => {
                update({ volume: percent / 100 });
                playSample();
              }}
            />
          </div>
        </Card>

        <Card title={words.moves.title}>
          <div className={styles.rows}>
            <div>
              <Select
                label={words.moves.notation}
                value={settings.notation}
                options={optionsOf(words.moves.notations)}
                onChange={(notation) => update({ notation })}
              />
              <NotationSample />
              <p className={styles.hint}>{words.moves.notationHint}</p>
            </div>
            <Hinted hint={words.moves.autoQueenHint}>
              <Toggle
                label={words.moves.autoQueen}
                checked={settings.autoQueen}
                onChange={(autoQueen) => update({ autoQueen })}
              />
            </Hinted>
          </div>
        </Card>

        <Card title={words.play.title}>
          <Hinted hint={t.sure.settingNote}>
            <Toggle
              label={t.sure.setting}
              checked={settings.asksSure}
              onChange={(asksSure) => update({ asksSure })}
            />
          </Hinted>
        </Card>

        <Card title={words.engine.title}>
          <div className={styles.rows}>
            <Hinted hint={words.engine.depthHint}>
              <Select
                label={words.engine.depth}
                value={settings.reviewDepth}
                options={optionsOf(words.engine.depths)}
                onChange={(reviewDepth) => update({ reviewDepth })}
              />
            </Hinted>
            <Hinted hint={words.engine.hideBetterHint}>
              <Toggle
                label={words.engine.hideBetter}
                checked={settings.hideBetter}
                onChange={(hideBetter) => update({ hideBetter })}
              />
            </Hinted>
            <Select
              label={words.engine.lines}
              value={String(settings.analysisLines)}
              options={['1', '2', '3'].map((value) => ({ value, label: value }))}
              onChange={(lines) =>
                update({ analysisLines: Number(lines) as Settings['analysisLines'] })
              }
            />
          </div>
        </Card>

        <DataCard />
      </div>
    </div>
  );
}

/** The choices of a setting in the order of the dictionary, each with its name and picture. */
function optionsOf<T extends string>(names: Record<T, string>, picture?: (value: T) => ReactNode) {
  return (Object.keys(names) as T[]).map((value) => ({
    value,
    label: names[value],
    picture: picture?.(value),
  }));
}

function Hinted({ hint, children }: { hint: string; children: ReactNode }) {
  return (
    <div className={styles.hinted}>
      {children}
      <p className={styles.hint}>{hint}</p>
    </div>
  );
}

/** A square of a board: its colour, and the wood where the theme has any. */
function squareStyle(theme: Settings['boardTheme'], tone: 'light' | 'dark') {
  const colors = BOARD_THEMES[theme];
  return {
    backgroundColor: colors[tone],
    ...squareTexture(colors, tone === 'light' ? 'd5' : 'e5'),
  };
}

/** Four squares in the colours of a board theme. */
function Swatch({ theme }: { theme: Settings['boardTheme'] }) {
  const { light, dark, texture } = BOARD_THEMES[theme];
  if (texture) {
    return (
      <span className={cx(styles.swatch, styles.wood)}>
        {(['a2', 'b2', 'a1', 'b1'] as const).map((square) => (
          <span key={square} style={squareTexture(BOARD_THEMES[theme], square) ?? undefined} />
        ))}
      </span>
    );
  }
  return (
    <span
      className={styles.swatch}
      style={{
        background: `conic-gradient(${dark} 25%, ${light} 0 50%, ${dark} 0 75%, ${light} 0)`,
      }}
    />
  );
}

/**
 * This page in each language. The script of the language switch in the header (LangSwitch.astro)
 * hears clicks on every link with `data-lang-switch`: it remembers the choice for the next visit.
 */
function Languages() {
  const { lang, t } = useI18n();
  const title = t.settings.language.title;
  return (
    <Card title={title}>
      <ul className={styles.languages} role="list" aria-label={title}>
        {OFFERED_LOCALES.map((other) => (
          <li key={other}>
            <a
              className={styles.language}
              href={switchLang(window.location.pathname, other)}
              hrefLang={other}
              lang={other}
              data-lang-switch={other}
              aria-current={other === lang ? 'true' : undefined}
            >
              {LANGUAGE_NAMES[other]}
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
