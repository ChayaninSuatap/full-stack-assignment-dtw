import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    passWithNoTests: true,
    root: './',
    projects: [
      { extends: true, test: { name: 'unit', include: ['**/*.spec.ts'] } },
      {
        extends: true,
        test: {
          // Services against a real Postgres (TEST_DATABASE_URL)
          name: 'db',
          include: ['**/*.db-spec.ts'],
          globalSetup: ['test/global-setup.ts'],
          // One file at a time: they share the database and empty it per test
          fileParallelism: false,
        },
      },
    ],
  },
});
