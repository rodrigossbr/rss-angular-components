import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['projects/rss-audio/src/test-setup.ts'],
    include: ['projects/rss-audio/src/lib/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: 'coverage/rss-audio',
      include: ['projects/rss-audio/src/lib/**/*.ts'],
      exclude: [
        'projects/rss-audio/src/lib/**/*.spec.ts',
        'projects/rss-audio/src/lib/models/**',
        'projects/rss-audio/src/lib/index.ts',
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
