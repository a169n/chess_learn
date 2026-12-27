// The learner's data on the settings page: export, import and reset.
import { Download, RotateCcw, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useI18n } from '@/i18n/react';
import { importBackup } from '@/storage';
import { Button, Card, Modal, useToast } from '@/ui';
import { downloadBackup, hasSavedWork, readBackupFile, resetEverything } from './savedData';
import styles from './DataCard.module.css';

interface ChosenFile {
  name: string;
  data: object;
}

export function DataCard() {
  const { t } = useI18n();
  const words = t.settings.data;
  const { show } = useToast();
  const fileInput = useRef<HTMLInputElement>(null);

  /** One thing at a time: while one is under way the three buttons rest. */
  const [isBusy, setIsBusy] = useState(false);
  /** What is wrong with the last file; it stays until the next try. */
  const [error, setError] = useState<string | null>(null);
  /** A backup that waits for the learner's word, because it would replace saved work. */
  const [waiting, setWaiting] = useState<ChosenFile | null>(null);
  const [asksReset, setAsksReset] = useState(false);

  async function whileBusy(work: () => Promise<void>) {
    setIsBusy(true);
    setError(null);
    try {
      await work();
    } finally {
      setIsBusy(false);
    }
  }

  const exportAll = () =>
    whileBusy(async () => {
      try {
        show(words.exported(await downloadBackup()), 'success');
      } catch {
        setError(words.exportFailed);
      }
    });

  async function takeOver({ name, data }: ChosenFile) {
    const result = await importBackup(data);
    if (result.ok) show(words.imported, 'success');
    else setError(words.invalid(name));
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    void whileBusy(async () => {
      // A file that cannot be read (it was removed since, say) counts as one that is damaged.
      const text = await file.text().catch(() => '');
      const data = readBackupFile(text);
      if (!data) setError(words.invalid(file.name));
      else if (await hasSavedWork()) setWaiting({ name: file.name, data });
      else await takeOver({ name: file.name, data });
    });
    // So that choosing the same file again is heard.
    event.target.value = '';
  }

  function replace(file: ChosenFile) {
    setWaiting(null);
    void whileBusy(() => takeOver(file));
  }

  function reset() {
    setAsksReset(false);
    void whileBusy(async () => {
      await resetEverything();
      show(words.resetDone, 'success');
    });
  }

  return (
    <Card title={words.title}>
      <p className={styles.text}>{words.text}</p>
      <div className={styles.buttons}>
        <Button icon={<Download />} disabled={isBusy} onClick={() => void exportAll()}>
          {words.export}
        </Button>
        <Button icon={<Upload />} disabled={isBusy} onClick={() => fileInput.current?.click()}>
          {words.import}
        </Button>
        <Button icon={<RotateCcw />} disabled={isBusy} onClick={() => setAsksReset(true)}>
          {words.reset}
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          hidden
          data-testid="import-file"
          onChange={onFile}
        />
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <Modal
        open={waiting !== null}
        onClose={() => setWaiting(null)}
        title={words.replace.title}
        actions={
          <>
            <Button onClick={() => setWaiting(null)}>{t.common.actions.cancel}</Button>
            <Button variant="danger" onClick={() => waiting && replace(waiting)}>
              {words.replace.confirm}
            </Button>
          </>
        }
      >
        <p>{words.replace.text}</p>
      </Modal>

      <Modal
        open={asksReset}
        onClose={() => setAsksReset(false)}
        title={words.resetQuestion.title}
        actions={
          <>
            <Button onClick={() => setAsksReset(false)}>{t.common.actions.cancel}</Button>
            <Button variant="danger" onClick={reset}>
              {words.reset}
            </Button>
          </>
        }
      >
        <p>{words.resetQuestion.text}</p>
      </Modal>
    </Card>
  );
}
