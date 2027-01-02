// @ts-check
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/**', 'coverage/**', '.angular/**', 'node_modules/**', 'scripts/**'],
  },
  {
    files: [
      'projects/rss-state-store/src/**/*.ts',
      'projects/rss-audio/src/**/*.ts',
      'projects/rss-image-viewer/src/**/*.ts',
      'projects/rss-camera/src/**/*.ts',
      'projects/rss-credit-card/src/**/*.ts',
      'projects/rss-i18n-translate/src/**/*.ts',
      'projects/rss-media-query/src/**/*.ts',
      'projects/rss-drag-drop/src/**/*.ts',
    ],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      ...angular.configs.tsRecommended,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/explicit-member-accessibility': [
        'error',
        { accessibility: 'explicit' },
      ],
      '@typescript-eslint/member-ordering': [
        'error',
        {
          default: [
            'public-static-field',
            'protected-static-field',
            'private-static-field',
            'public-instance-field',
            'protected-instance-field',
            'private-instance-field',
            'constructor',
            'public-get',
            'public-set',
            'public-abstract-method',
            'public-instance-method',
            'protected-instance-method',
            'private-instance-method',
            'public-static-method',
            'protected-static-method',
            'private-static-method',
          ],
        },
      ],
      '@typescript-eslint/no-extraneous-class': 'off',
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true, allowBoolean: true },
      ],
    },
  },
  {
    files: ['src/**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      ...angular.configs.tsRecommended,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-extraneous-class': 'off',
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true, allowBoolean: true },
      ],
    },
  },
  {
    files: [
      'projects/rss-state-store/src/**/*.spec.ts',
      'projects/rss-audio/src/**/*.spec.ts',
      'projects/rss-image-viewer/src/**/*.spec.ts',
      'projects/rss-camera/src/**/*.spec.ts',
      'projects/rss-credit-card/src/**/*.spec.ts',
      'projects/rss-i18n-translate/src/**/*.spec.ts',
      'projects/rss-media-query/src/**/*.spec.ts',
      'projects/rss-drag-drop/src/**/*.spec.ts',
      'src/**/*.spec.ts',
    ],
    rules: {
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/unbound-method': 'off',
    },
  },
);
