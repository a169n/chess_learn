import { expect, test, type Page } from '@playwright/test';
import { switchLanguage } from './helpers';

// The account page against a made-up server (playwright.config.ts names it): one that wants the
// address confirmed by a letter, and knows one learner.

const USER = { id: 'u1', aud: 'authenticated', email: 'tai@mail.kz', identities: [{}] };
const SESSION = {
  access_token: `e30.${btoa(JSON.stringify({ sub: 'u1', exp: 4102444800 }))}.c2ln`,
  refresh_token: 'refresh',
  token_type: 'bearer',
  expires_in: 3600,
  user: USER,
};

async function server(page: Page) {
  await page.route('https://accounts.test/**', async (route) => {
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*',
      'access-control-allow-methods': '*',
    };
    const request = route.request();
    const say = (json: unknown, status = 200) => route.fulfill({ status, headers, json });
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (request.url().includes('/signup')) return say(USER);
    if (request.url().includes('/logout')) return route.fulfill({ status: 204, headers });
    const { password } = request.postDataJSON() as { password?: string };
    if (password === 'right password') return say(SESSION);
    return say({ error_code: 'invalid_credentials', msg: 'Invalid' }, 400);
  });
}

test('sign in from the header, stay signed in, sign out', async ({ page }) => {
  await server(page);
  await page.goto('./ru/');
  await page.getByRole('banner').getByRole('link', { name: 'Аккаунт' }).click();
  await expect(page).toHaveURL(/\/chess_learn\/ru\/account\/$/);

  await page.getByLabel('Почта').fill('tai@mail.kz');
  await page.getByLabel('Пароль', { exact: true }).fill('wrong password');
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page.getByRole('alert')).toHaveText('Неверная почта или пароль.');

  await page.getByLabel('Пароль', { exact: true }).fill('right password');
  await page.keyboard.press('Enter');
  await expect(page.getByText('tai@mail.kz')).toBeVisible();

  await page.reload();
  await expect(page.getByText('tai@mail.kz')).toBeVisible();
  await switchLanguage(page, 'English');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByLabel('Email')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Email')).toBeVisible();
});

test('sign up asks for a longer password, then for the letter', async ({ page }) => {
  await server(page);
  await page.goto('./kk/account/');
  await page.getByRole('tab', { name: 'Тіркелу' }).click();
  await page.getByLabel('Электрондық пошта').fill('new@mail.kz');
  const password = page.getByLabel('Құпиясөз', { exact: true });
  await password.fill('short');
  const button = page.getByRole('button', { name: 'Тіркелгі ашу' });
  await button.click();
  await expect(password).toBeFocused();
  await password.fill('long enough');
  await button.click();
  await expect(page.getByRole('status').filter({ hasText: 'new@mail.kz' })).toBeVisible();
});
