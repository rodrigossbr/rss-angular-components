import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['projects/rss-state-store/src/test-setup.ts'],
    include: ['projects/rss-state-store/src/lib/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: 'coverage',
      include: ['projects/rss-state-store/src/lib/**/*.ts'],
      exclude: [
        'projects/rss-state-store/src/lib/**/*.spec.ts',
        'projects/rss-state-store/src/lib/models/**',
        'projects/rss-state-store/src/lib/index.ts',
      ],
      thresholds: {
        lines: 95,
        statements: 95,
        functions: 95,
        branches: 90,
      },
    },
  },
});
