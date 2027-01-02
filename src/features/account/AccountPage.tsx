// The account page: signing in, signing up, and who is signed in. It is only built when the site
// has accounts (src/lib/accounts.ts), and no other page asks the server for anything.
import { LogOut } from 'lucide-react';
import { useEffect, useId, useState, type SubmitEvent } from 'react';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import type { AccountsConfig } from '@/lib/accounts';
import { localePath } from '@/lib/paths';
import { AppShell, Button, Card, Spinner, Tabs, Toggle, useToast } from '@/ui';
import styles from './AccountPage.module.css';
import { createAuth, type Auth, type Failure, type Who } from './auth';

/** Supabase asks for six characters unless it is told otherwise. */
const LEAST = 8;

export function AccountPage({ lang, config }: { lang: Lang; config: AccountsConfig }) {
  const [auth] = useState(() => createAuth(config));
  return (
    <AppShell lang={lang}>
      <AccountScreen auth={auth} />
    </AppShell>
  );
}

export function AccountScreen({ auth }: { auth: Auth }) {
  const { t } = useI18n();
  /** undefined until it is known. */
  const [who, setWho] = useState<Who | undefined>(undefined);
  const [failure, setFailure] = useState<Failure | null>(null);

  useEffect(() => {
    let isOver = false;
    const stop = auth.onChange((next) => {
      setWho(next);
      setFailure(null);
    });
    void auth.start().then((found) => {
      if (isOver) return;
      setWho(found.who);
      setFailure(found.failure ?? null);
    });
    return () => {
      isOver = true;
      stop();
    };
  }, [auth]);

  if (who === undefined) return <Spinner label={t.common.loading} />;
  return who === null ? (
    <Forms auth={auth} failure={failure} />
  ) : (
    <SignedIn auth={auth} who={who} />
  );
}

function SignedIn({ auth, who }: { auth: Auth; who: string }) {
  const { lang, t } = useI18n();
  const words = t.account;
  const { show } = useToast();
  const [isBusy, setIsBusy] = useState(false);

  async function signOut() {
    setIsBusy(true);
    await auth.signOut();
    show(words.goodbye, 'success');
  }

  return (
    <Card>
      <div className={styles.stack}>
        <p>
          {words.signedIn} <strong className={styles.email}>{who}</strong>
        </p>
        <p className={styles.note}>
          {words.progress} <a href={localePath(lang, 'settings')}>{words.toSettings}</a>
        </p>
        <div>
          <Button icon={<LogOut />} disabled={isBusy} onClick={() => void signOut()}>
            {words.signOut}
          </Button>
        </div>
      </div>
    </Card>
  );
}

type Way = 'signIn' | 'signUp';

function Forms({ auth, failure: first }: { auth: Auth; failure: Failure | null }) {
  const { t } = useI18n();
  const words = t.account;
  const { show } = useToast();
  const id = useId();
  const [way, setWay] = useState<Way>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isShown, setIsShown] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [failure, setFailure] = useState(first);
  /** The address a letter went to. */
  const [letterTo, setLetterTo] = useState<string | null>(null);

  function turnTo(next: Way) {
    setWay(next);
    setFailure(null);
    setLetterTo(null);
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsBusy(true);
    setFailure(null);
    const address = email.trim();
    const result = await auth[way](address, password);
    setIsBusy(false);
    if (result === null) return show(words.welcome, 'success');
    if (result !== 'letter') return setFailure(result);
    setPassword('');
    setLetterTo(address);
  }

  async function sendAgain(address: string) {
    setIsBusy(true);
    setFailure(null);
    const result = await auth.sendAgain(address);
    setIsBusy(false);
    if (result) setFailure(result);
    else show(words.letter.sent, 'success');
  }

  const again = (address: string) => (
    <Button size="sm" disabled={isBusy} onClick={() => void sendAgain(address)}>
      {words.letter.again}
    </Button>
  );
  const problem = failure && (
    <div className={styles.error} role="alert">
      <p>{words.errors[failure]}</p>
      {failure === 'unconfirmed' && again(email.trim())}
    </div>
  );

  const tabs = (['signIn', 'signUp'] as const).map((each) => ({
    id: each,
    label: words.tabs[each],
  }));

  const form = (
    <form className={styles.stack} onSubmit={(event) => void submit(event)}>
      <div className={styles.field}>
        <label htmlFor={`${id}-email`}>{words.email}</label>
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-password`}>{words.password}</label>
        <input
          id={`${id}-password`}
          type={isShown ? 'text' : 'password'}
          name="password"
          autoComplete={way === 'signIn' ? 'current-password' : 'new-password'}
          autoCapitalize="off"
          spellCheck={false}
          required
          minLength={way === 'signUp' ? LEAST : undefined}
          aria-describedby={way === 'signUp' ? `${id}-hint` : undefined}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {way === 'signUp' && (
          <p className={styles.note} id={`${id}-hint`}>
            {words.passwordHint(LEAST)}
          </p>
        )}
      </div>
      <Toggle label={words.showPassword} checked={isShown} onChange={setIsShown} />
      {problem}
      <Button type="submit" variant="primary" fullWidth disabled={isBusy}>
        {words.submit[way]}
      </Button>
    </form>
  );

  const letter = letterTo !== null && (
    <div className={styles.stack} role="status">
      <h2 className={styles.title}>{words.letter.title}</h2>
      <p className={styles.email}>{words.letter.text(letterTo)}</p>
      {problem}
      <div>{again(letterTo)}</div>
    </div>
  );

  return (
    <Card>
      <div className={styles.stack}>
        <Tabs tabs={tabs} active={way} onChange={(next) => turnTo(next as Way)} />
        {letter || form}
      </div>
    </Card>
  );
}
