import { expect, test } from '@playwright/test';

// The opening book is a data file that pages fetch (src/chess/openings.ts), so it has to be
// served under the base path like everything else.
test('the opening data is served under the base path', async ({ request }) => {
  const response = await request.get('./data/openings.json');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  const data = await response.json();
  expect(Object.keys(data.names).length).toBeGreaterThan(3000);
  expect(data.book.length).toBeGreaterThan(3000);
});
