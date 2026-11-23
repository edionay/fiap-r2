import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    passWithNoTests: true,
    coverage: {
      enabled: false,
    },
    include: ['tests/**/*.spec.ts'],
    restoreMocks: true,
  },
});

