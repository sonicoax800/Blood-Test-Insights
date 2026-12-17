import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'node_modules'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      // Privacy architecture: app code must never make network requests.
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'No network calls: health data must stay on device.' },
        { name: 'XMLHttpRequest', message: 'No network calls: health data must stay on device.' },
        { name: 'WebSocket', message: 'No network calls: health data must stay on device.' },
        { name: 'EventSource', message: 'No network calls: health data must stay on device.' },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'navigator', property: 'sendBeacon', message: 'No beacons.' },
        { object: 'window', property: 'fetch', message: 'No network calls.' },
        { object: 'location', property: 'reload', message: 'Update state reactively instead of reloading.' },
      ],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
);
