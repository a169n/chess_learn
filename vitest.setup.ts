// Runs before every unit-test file (see vitest.config.ts).
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Testing Library unmounts rendered components by itself only when test globals are on.
// They are off here, so do it after each test.
afterEach(() => {
  cleanup();
});
