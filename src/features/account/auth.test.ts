import { afterEach, describe, expect, test, vi } from 'vitest';
import { createAuth, SESSION_KEY } from './auth';

// The real client library against made-up answers of the server.

const CONFIG = { url: 'https://accounts.test', key: 'sb_publishable_test' };
const USER = { id: 'u1', email: 'tai@mail.kz', aud: 'authenticated', identities: [{}] };
const SESSION = {
  access_token: `e30.${btoa(JSON.stringify({ sub: 'u1', exp: 4102444800 }))}.c2ln`,
  refresh_token: 'refresh',
  token_type: 'bearer',
  expires_in: 3600,
  user: USER,
};

function answer(body: unknown, status = 200) {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(body, { status }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

test('signs in with the public key, keeps the session and signs out without a network', async () => {
  const fetch = answer(SESSION);
  const auth = createAuth(CONFIG);
  expect(await auth.start()).toEqual({ who: null });
  const heard: unknown[] = [];
  const stop = auth.onChange((who) => heard.push(who));

  expect(await auth.signIn('tai@mail.kz', 'a long one')).toBeNull();
  const [url, request] = fetch.mock.calls[0]!;
  expect(url).toBe('https://accounts.test/auth/v1/token?grant_type=password');
  expect(new Headers(request?.headers).get('apikey')).toBe(CONFIG.key);
  expect(localStorage.getItem(SESSION_KEY)).not.toContain('a long one');
  expect((await auth.start()).who).toBe('tai@mail.kz');

  vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')));
  await auth.signOut();
  expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  expect(heard).toEqual(['tai@mail.kz', null]);
  stop();
});

describe('signing up', () => {
  test('is at an end when the server gives a session', async () => {
    answer(SESSION);
    expect(await createAuth(CONFIG).signUp('tai@mail.kz', 'a long one')).toBeNull();
  });

  test('waits for the letter when it gives none, and the link leads back to this page', async () => {
    const fetch = answer(USER);
    window.history.replaceState(null, '', '/kk/account/?a=1#b');
    expect(await createAuth(CONFIG).signUp('tai@mail.kz', 'a long one')).toBe('letter');
    const url = new URL(String(fetch.mock.calls[0]![0]));
    expect(url.searchParams.get('redirect_to')).toBe(`${window.location.origin}/kk/account/`);
  });
});

test.each([
  ['invalid_credentials', 400, 'credentials'],
  ['email_not_confirmed', 400, 'unconfirmed'],
  ['user_already_exists', 422, 'taken'],
  ['weak_password', 422, 'weak'],
  ['over_email_send_rate_limit', 429, 'often'],
  ['email_address_not_authorized', 400, 'mail'],
  ['something_new', 400, 'other'],
])('the code %s', async (error_code, status, failure) => {
  answer({ error_code, msg: 'x' }, status);
  expect(await createAuth(CONFIG).signIn('tai@mail.kz', 'x')).toBe(failure);
});

test('a server that does not answer', async () => {
  vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')));
  expect(await createAuth(CONFIG).signIn('tai@mail.kz', 'x')).toBe('offline');
});

test('a link that is too old is told of once and leaves the address', async () => {
  const hash = '#error=access_denied&error_code=otp_expired&error_description=x';
  window.history.replaceState(null, '', `/ru/account/${hash}`);
  expect(await createAuth(CONFIG).start()).toEqual({ who: null, failure: 'link' });
  expect(window.location.hash).toBe('');
});
