import { CircleAlert } from 'lucide-react';
import { useId, useState } from 'react';
import type { GameTree } from '@/chess';
import { useI18n } from '@/i18n/react';
import { Button, Modal } from '@/ui';
import { readLoadText, type LoadProblem } from './load';
import styles from './LoadDialog.module.css';

/** The dialog that takes a FEN or a PGN. It is there while it is open, and empty each time. */
export function LoadDialog({
  onLoad,
  onClose,
}: {
  /** Called with the game to show, and how many games the text held. */
  onLoad: (tree: GameTree, games: number) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const words = t.analysis.load;
  const [text, setText] = useState('');
  const [problem, setProblem] = useState<LoadProblem | null>(null);
  const field = useId();
  const messages: Record<LoadProblem, string> = {
    empty: words.empty,
    fen: words.badFen,
    pgn: words.badPgn,
    neither: words.neither,
  };

  function load(): void {
    const result = readLoadText(text);
    if (result.ok) onLoad(result.tree, result.games);
    else setProblem(result.problem);
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={words.title}
      actions={
        <>
          <Button onClick={onClose}>{t.common.actions.cancel}</Button>
          <Button variant="primary" onClick={load}>
            {t.analysis.actions.load}
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <p id={`${field}-help`}>{words.help}</p>
        <label className={styles.label} htmlFor={field}>
          {words.label}
        </label>
        <textarea
          id={field}
          className={styles.text}
          rows={7}
          value={text}
          autoFocus
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-describedby={`${field}-help`}
          aria-invalid={problem !== null}
          onChange={(event) => {
            setText(event.target.value);
            setProblem(null);
          }}
          onKeyDown={(event) => {
            // Enter begins a new line in a game; with Ctrl or Cmd it loads.
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) load();
          }}
        />
        {problem && (
          <p className={styles.problem} role="alert">
            <CircleAlert size={20} aria-hidden="true" />
            <span>{messages[problem]}</span>
          </p>
        )}
      </div>
    </Modal>
  );
}
