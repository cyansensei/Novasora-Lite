// Pemeriksa kesalahan: npx eslint js game/js
const browser =
  'addEventListener cancelAnimationFrame clearTimeout console document getComputedStyle innerHeight innerWidth localStorage location matchMedia performance requestAnimationFrame screen setInterval setTimeout window Event CustomEvent Image navigator THREE';

export default [
  {
    files: ['js/**/*.js', 'game/js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: Object.fromEntries(browser.split(' ').map((n) => [n, 'readonly'])),
    },
    rules: {
      'no-undef': 'error',
      'no-import-assign': 'error',
      'no-redeclare': 'error',
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }],
    },
  },
];
