// Whether this build of the site has accounts, and where they are kept. The site itself has no
// server: sign-up and sign-in are done by a Supabase project, named by two variables at build
// time (see .env.example). Without them the site is built with no page and no link for accounts.

export interface AccountsConfig {
  /** The address of the Supabase project, without a slash at the end. */
  url: string;
  /** The public ("publishable" or "anon") key of the project. It is part of the page. */
  key: string;
}

/** What is in the middle part of a key that is a JWT, as the older keys of Supabase are. */
function roleOf(key: string): unknown {
  try {
    const payload = key.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/');
    return (JSON.parse(atob(payload)) as { role?: unknown }).role;
  } catch {
    return undefined;
  }
}

/**
 * The two variables, checked; null when neither is set. Throws, and so stops the build, when one
 * is missing or when the key is a secret one: whatever is given here can be read by every visitor.
 */
export function accountsFrom(url = '', key = ''): AccountsConfig | null {
  const [address, publicKey] = [url.trim().replace(/\/+$/, ''), key.trim()];
  if (!address && !publicKey) return null;
  if (!address || !publicKey) {
    throw new Error('Accounts need both PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_KEY.');
  }
  if (!/^https?:\/\/[^/]+$/.test(address)) {
    throw new Error('PUBLIC_SUPABASE_URL must look like https://name.supabase.co.');
  }
  if (publicKey.startsWith('sb_secret_') || roleOf(publicKey) === 'service_role') {
    throw new Error('PUBLIC_SUPABASE_KEY is a secret key. Use the publishable one.');
  }
  return { url: address, key: publicKey };
}

export const ACCOUNTS = accountsFrom(
  import.meta.env.PUBLIC_SUPABASE_URL,
  import.meta.env.PUBLIC_SUPABASE_KEY,
);
