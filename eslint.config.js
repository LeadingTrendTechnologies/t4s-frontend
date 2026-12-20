import importPlugin from 'eslint-plugin-import';
import prettier from 'eslint-plugin-prettier';
import eslintConfigPrettier from 'eslint-config-prettier';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default [
  {
    ignores: [
      'build/**',
      'public/**',
      'src/react-app-env.d.ts',
      'src/reportWebVitals.ts',
      'src/service-worker.ts',
      'src/serviceWorkerRegistration.ts',
      'src/sw.ts',
      'src/setupTests.ts',
    ],
  },
  eslintConfigPrettier,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
      },
    },
    plugins: {
      '@typescript-eslint': tseslint.plugin,
      react,
      'react-hooks': reactHooks,
      import: importPlugin,
      prettier,
    },
    settings: {
      react: { version: 'detect' },
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
        },
      },
    },
    rules: {
      'react/jsx-key': 'error',
      'arrow-body-style': 'warn',
      'import/no-duplicates': 'warn',
      'react/self-closing-comp': 'warn',
      '@typescript-eslint/no-shadow': 'off',
      'import/no-useless-path-segments': 'warn',
      'import/no-extraneous-dependencies': 'off',
      '@typescript-eslint/naming-convention': 'off',
      'object-curly-spacing': ['warn', 'always'],
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          args: 'none',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
      'prefer-destructuring': [
        'warn',
        {
          object: true,
          array: false,
        },
      ],
    },
  },
];
