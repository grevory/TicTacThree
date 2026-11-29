import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // The core is plain TypeScript, so tests run in Node. The one React hook test opts into jsdom itself.
    environment: 'node',
    globals: true,
  },
});
