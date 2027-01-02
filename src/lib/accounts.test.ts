import { describe, expect, test } from 'vitest';
import { accountsFrom } from './accounts';

const URL = 'https://name.supabase.co';
const jwt = (role: string) => `e30.${btoa(JSON.stringify({ role }))}.x`;

describe('accountsFrom', () => {
  test('without the variables there are no accounts', () => {
    expect(accountsFrom()).toBeNull();
    // An unset variable of GitHub Actions arrives as an empty text.
    expect(accountsFrom('', '')).toBeNull();
  });

  test('takes a public key of either kind', () => {
    expect(accountsFrom(`${URL}/`, ' sb_publishable_1 ')).toEqual({
      url: URL,
      key: 'sb_publishable_1',
    });
    expect(accountsFrom(URL, jwt('anon'))?.key).toBe(jwt('anon'));
  });

  test.each([
    ['only the address', URL, '', /both/],
    ['only the key', '', 'sb_publishable_1', /both/],
    ['an address with a path', `${URL}/auth/v1`, 'sb_publishable_1', /must look like/],
    ['a secret key', URL, 'sb_secret_1', /secret/],
    ['an older secret key', URL, jwt('service_role'), /secret/],
  ])('stops the build for %s', (_what, url, key, message) => {
    expect(() => accountsFrom(url, key)).toThrow(message);
  });
});
