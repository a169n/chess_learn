// The accounts as the page sees them: who is signed in, and the four things that can be done.
// Passwords go straight to Supabase and are never kept; the session is kept in this browser.
import { AuthClient, isAuthRetryableFetchError, type AuthError } from '@supabase/auth-js';
import type { AccountsConfig } from '@/lib/accounts';

/** Where the session is kept. "Reset everything" in the settings leaves it alone. */
export const SESSION_KEY = 'cl.account';

/** What went wrong, as the dictionary knows it (`account.errors`). */
export type Failure =
  | 'credentials'
  | 'unconfirmed'
  | 'taken'
  | 'weak'
  | 'email'
  | 'link'
  | 'often'
  | 'mail'
  | 'closed'
  | 'offline'
  | 'other';

const FAILURES: Record<string, Failure> = {
  invalid_credentials: 'credentials',
  email_not_confirmed: 'unconfirmed',
  user_already_exists: 'taken',
  email_exists: 'taken',
  weak_password: 'weak',
  email_address_invalid: 'email',
  validation_failed: 'email',
  otp_expired: 'link',
  over_request_rate_limit: 'often',
  over_email_send_rate_limit: 'often',
  email_address_not_authorized: 'mail',
  signup_disabled: 'closed',
  email_provider_disabled: 'closed',
};

export function failureOf(error: AuthError): Failure {
  if (isAuthRetryableFetchError(error)) return 'offline';
  // The error of a link in a letter has its code in the details.
  const { details } = error as { details?: { code?: string } | null };
  return FAILURES[details?.code ?? error.code ?? ''] ?? 'other';
}

/** The address of the learner who is signed in; null when nobody is. */
export type Who = string | null;

export interface Auth {
  /** Who is signed in. Also takes the session out of the address after a link in a letter. */
  start(): Promise<{ who: Who; failure?: Failure }>;
  /** Tells of every change, also of one in another tab. Returns what ends it. */
  onChange(listener: (who: Who) => void): () => void;
  signIn(email: string, password: string): Promise<Failure | null>;
  /** 'letter': the address has to be confirmed by the link in a letter first. The answer is the
      same for an address that has an account already: Supabase does not say so. */
  signUp(email: string, password: string): Promise<Failure | 'letter' | null>;
  sendAgain(email: string): Promise<Failure | null>;
  signOut(): Promise<void>;
}

export function createAuth({ url, key }: AccountsConfig): Auth {
  const client = new AuthClient({
    url: `${url}/auth/v1`,
    headers: { apikey: key },
    storageKey: SESSION_KEY,
  });
  const failed = (error: AuthError | null) => error && failureOf(error);
  /** The link in the letter leads back to this page, without what is after its address. */
  const emailRedirectTo = window.location.origin + window.location.pathname;

  return {
    async start() {
      const { error: linkError } = await client.initialize();
      // The library leaves a failed link in the address, where a reload would find it again.
      if (linkError) window.history.replaceState(null, '', window.location.pathname);
      const { data, error } = await client.getSession();
      const failure = failed(linkError ?? error);
      return { who: data.session?.user.email ?? null, ...(failure && { failure }) };
    },
    onChange(listener) {
      const { data } = client.onAuthStateChange((event, session) => {
        // The first one only repeats what `start` says.
        if (event !== 'INITIAL_SESSION') listener(session?.user.email ?? null);
      });
      return () => data.subscription.unsubscribe();
    },
    async signIn(email, password) {
      return failed((await client.signInWithPassword({ email, password })).error);
    },
    async signUp(email, password) {
      const { data, error } = await client.signUp({
        email,
        password,
        options: { emailRedirectTo },
      });
      return failed(error) ?? (data.session ? null : 'letter');
    },
    async sendAgain(email) {
      const options = { emailRedirectTo };
      return failed((await client.resend({ type: 'signup', email, options })).error);
    },
    async signOut() {
      // Of this device only, and also without a network: the session is removed here first.
      await client.signOut({ scope: 'local' });
    },
  };
}
