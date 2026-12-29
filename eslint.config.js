import js from '@eslint/js';
import globals from 'globals';

export default [
  // Directorios que ESLint debe ignorar.
  {
    ignores: ['**/node_modules/**', '**/docs/**'],
  },

  // Reglas generales de JavaScript.
  js.configs.recommended,

  // Backend: Node.js con módulos ESM.
  {
    files: ['backend/**/*.{js,mjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.nodeBuiltin,
    },
    rules: {
      'no-console': 'off',
      'no-unused-vars': [
        'warn',
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
        {
          vars: 'all',
          args: 'after-used',
          caughtErrors: 'all',
        },
      ],
    },
  },

  // Frontend: entorno de navegador.
  {
    files: ['frontend/**/*.{js,mjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
    },
    rules: {
      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
    },
  },
];
