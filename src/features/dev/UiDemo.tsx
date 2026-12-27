// The UI kit page for developers (/en/dev/ui/, /ru/dev/ui/): every component in every
// state. Headings are component names; the sample words come from the dictionaries, so
// the page also shows how the Russian words fit.
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  FlipVertical2,
  Lightbulb,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import {
  AppShell,
  Badge,
  Button,
  Card,
  IconButton,
  LinkButton,
  Modal,
  ProgressBar,
  Select,
  Slider,
  Spinner,
  Tabs,
  Toggle,
  useToast,
} from '@/ui';
import styles from './UiDemo.module.css';

export default function UiDemo({ lang }: { lang: Lang }) {
  return (
    <AppShell lang={lang}>
      <Demo />
    </AppShell>
  );
}

type Section = 'learn' | 'puzzles' | 'play' | 'review' | 'analysis';
const SECTIONS: Section[] = ['learn', 'puzzles', 'play', 'review', 'analysis'];
type Answer = 'long' | 'short';

function Demo() {
  const { t } = useI18n();
  const { show } = useToast();
  const { nav, actions } = t.common;

  const [tab, setTab] = useState<Section>('learn');
  const [sound, setSound] = useState(true);
  const [hints, setHints] = useState(false);
  const [section, setSection] = useState<Section>('puzzles');
  const [answer, setAnswer] = useState<Answer>('long');
  const [volume, setVolume] = useState(60);
  const [engine, setEngine] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const [modal, setModal] = useState(false);

  const sectionOptions = SECTIONS.map((value) => ({ value, label: nav[value] }));
  // A choice far too long for its place, to show how a Select cuts it.
  const answerOptions: { value: Answer; label: string }[] = [
    { value: 'long', label: t.common.notFound.text },
    { value: 'short', label: t.common.notFound.home },
  ];

  return (
    <div className={`container ${styles.demo}`} data-testid="ui-demo">
      <h1>UI kit</h1>

      <div className={styles.grid}>
        <Card title="Button">
          <div className={styles.stack}>
            <div className={styles.row}>
              <Button variant="primary" data-testid="demo-primary">
                {actions.continue}
              </Button>
              <Button data-testid="demo-secondary">{actions.back}</Button>
              <Button variant="ghost">{actions.cancel}</Button>
              <Button variant="danger">{actions.close}</Button>
            </div>
            <div className={styles.row}>
              <Button variant="primary" disabled>
                {actions.continue}
              </Button>
              <Button disabled>{actions.back}</Button>
              <Button variant="ghost" disabled>
                {actions.cancel}
              </Button>
              <Button variant="danger" disabled>
                {actions.close}
              </Button>
            </div>
            <div className={styles.row}>
              <Button size="sm">{actions.retry}</Button>
              <Button size="md">{actions.retry}</Button>
              <Button size="lg">{actions.retry}</Button>
              <Button size="lg" variant="primary" icon={<ChevronRight />}>
                {actions.next}
              </Button>
            </div>
            <div className={styles.row}>
              <Button icon={<Lightbulb />}>{actions.hint}</Button>
              <Button icon={<Cpu />} aria-pressed={engine} onClick={() => setEngine(!engine)}>
                {nav.analysis}
              </Button>
              <Button variant="ghost" icon={<RotateCcw />} aria-pressed={false}>
                {actions.retry}
              </Button>
              <LinkButton href="#linkbutton" icon={<ChevronLeft />}>
                LinkButton
              </LinkButton>
            </div>
            <Button variant="primary" fullWidth>
              {actions.solution}
            </Button>
          </div>
        </Card>

        <Card
          title="IconButton"
          actions={
            <>
              <IconButton label={actions.back}>
                <ChevronLeft />
              </IconButton>
              <IconButton label={actions.next}>
                <ChevronRight />
              </IconButton>
            </>
          }
        >
          <div className={styles.row}>
            <IconButton label={actions.back}>
              <ChevronLeft />
            </IconButton>
            <IconButton label={actions.next}>
              <ChevronRight />
            </IconButton>
            <IconButton
              label={nav.settings}
              aria-pressed={flipped}
              onClick={() => setFlipped(!flipped)}
            >
              <FlipVertical2 />
            </IconButton>
            <IconButton label={nav.analysis} aria-pressed>
              <Cpu />
            </IconButton>
            <IconButton label={actions.retry} disabled>
              <RotateCcw />
            </IconButton>
          </div>
        </Card>

        <Card title="Tabs" padded={false}>
          <Tabs
            tabs={SECTIONS.map((id) => ({ id, label: nav[id] }))}
            active={tab}
            onChange={(id) => setTab(SECTIONS.find((section) => section === id) ?? 'learn')}
          />
          <p className={styles.panel}>{nav[tab]}</p>
        </Card>

        <Card title="Toggle, Select, Slider">
          <div className={styles.list} data-testid="demo-fields">
            <Toggle
              checked={sound}
              onChange={setSound}
              label={
                <span className={styles.withIcon}>
                  <Volume2 size={18} aria-hidden="true" />
                  {nav.settings}
                </span>
              }
            />
            <Toggle checked={hints} onChange={setHints} label={actions.hint} />
            <Toggle checked onChange={() => {}} label={actions.solution} disabled />
            <Toggle checked={false} onChange={() => {}} label={actions.retry} disabled />
            <Select
              label={nav.learn}
              value={section}
              options={sectionOptions}
              onChange={setSection}
            />
            <Select
              label={nav.review}
              value={section}
              options={sectionOptions}
              onChange={setSection}
              disabled
            />
            <Select
              label={t.common.notFound.title}
              value={answer}
              options={answerOptions}
              onChange={setAnswer}
            />
            <div className={styles.bar}>
              <IconButton label={actions.back}>
                <ChevronLeft />
              </IconButton>
              <Select
                aria-label={t.common.notFound.title}
                value={answer}
                options={answerOptions}
                onChange={setAnswer}
              />
              <IconButton label={actions.next}>
                <ChevronRight />
              </IconButton>
            </div>
            {/* Without a label and alone in a cell of the grid, which stretches it: the
                list is as wide as the cell, with its arrow inside. */}
            <Select
              aria-label={nav.analysis}
              value={section}
              options={sectionOptions}
              onChange={setSection}
            />
            <Slider
              label={`${nav.play}: ${volume}`}
              value={volume}
              min={0}
              max={100}
              onChange={setVolume}
            />
            <Slider label={nav.puzzles} value={30} min={0} max={100} onChange={() => {}} disabled />
          </div>
        </Card>

        <Card title="ProgressBar, Spinner">
          <div className={styles.stack}>
            <ProgressBar value={volume / 100} label={`${nav.analysis}: ${volume} / 100`} />
            <ProgressBar value={1} aria-label={nav.learn} />
            <div className={styles.row}>
              <Spinner />
              <Spinner size={32} />
              <Spinner label={t.common.loading} />
              <Button disabled icon={<Spinner size={16} />}>
                {t.common.loading}
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Badge">
          <div className={styles.row}>
            <Badge>{nav.about}</Badge>
            <Badge tone="ok">{actions.solution}</Badge>
            <Badge tone="warn">{actions.hint}</Badge>
            <Badge tone="danger">{t.common.error}</Badge>
            <Badge tone="info">{nav.analysis}</Badge>
            <Badge tone="ok">+12</Badge>
          </div>
        </Card>

        <Card title="Modal, Toast">
          <div className={styles.row}>
            <Button onClick={() => setModal(true)} data-testid="demo-open-modal">
              Modal
            </Button>
            <Button onClick={() => show(t.common.loading)} data-testid="demo-toast-info">
              Toast: info
            </Button>
            <Button
              onClick={() => show(t.common.footer.promise, 'success')}
              data-testid="demo-toast-success"
            >
              Toast: success
            </Button>
            <Button onClick={() => show(t.common.error, 'error')} data-testid="demo-toast-error">
              Toast: error
            </Button>
          </div>
          <Modal
            open={modal}
            onClose={() => setModal(false)}
            title={t.common.notFound.title}
            actions={
              <>
                <Button onClick={() => setModal(false)}>{actions.cancel}</Button>
                <Button variant="primary" onClick={() => setModal(false)}>
                  {actions.continue}
                </Button>
              </>
            }
          >
            <p>{t.common.notFound.text}</p>
          </Modal>
        </Card>

        <Card title="Text fields">
          <div className={styles.stack}>
            <input type="text" placeholder={nav.puzzles} aria-label={nav.puzzles} />
            <textarea rows={3} placeholder={nav.review} aria-label={nav.review} />
          </div>
        </Card>

        <Card title="Card" actions={<Badge tone="info">{nav.about}</Badge>}>
          <div className="prose" data-prose>
            <h2>{t.common.notFound.title}</h2>
            <p>
              {t.common.notFound.text} <a href="#prose">{t.common.notFound.home}</a>
            </p>
            <h3>{t.common.chooseLanguage}</h3>
            <p>
              <small>{t.common.footer.promise}</small>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
