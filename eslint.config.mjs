import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    'dist',
    'node_modules',
    'coverage',
    '.next',
    'src/app/shared/widgets/base',
    'src/modules/Applications/ThermalCalculation/configs/design/stageConfigProfiles.ts', //NOTE: profile config is long file
    'src/modules/Applications/ThermalCalculation/store/slice.ts', //NOTE: Thermal module statemangement is complicated and long file
    'src/modules/Applications/FastCalc/DesignCases/hooks/useDesignTableRows.ts', //NOTE: FastCalc design table rows hook is complicated to split into smaller files
  ]),

  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    plugins: {
      'simple-import-sort': simpleImportSort,
    },
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // ── TypeScript ────────────────────────────────────────────────
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': ['error', {
        checksVoidReturn: { attributes: false }, // navigate() and similar are fire-and-forget
      }],
      '@typescript-eslint/consistent-type-imports': ['error', {
        prefer: 'type-imports',
        disallowTypeAnnotations: false,
        fixStyle: 'separate-type-imports', // or 'inline-type-imports'
      }],

      // ── React Hooks & Refresh ─────────────────────────────────────
      'react-hooks/exhaustive-deps': 'error',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],

      // ── Import sorting ────────────────────────────────────────────
      'simple-import-sort/imports': ['error', {
        groups: [
          ['^react', '^@?\\w'],  // react first, then external packages
          ['^@/'],               // internal @ alias
          ['^\\.'],              // relative imports
          ['^.+\\.s?css$'],      // styles last
        ],
      }],
      'simple-import-sort/exports': 'error',

      // ── General ───────────────────────────────────────────────────
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      eqeqeq: ['error', 'always'],

      // ── Coding standards ───────────────────────────────────────────────────
      'max-lines': ['warn', { max: 300, skipComments: true, skipBlankLines: true }],
      'max-lines-per-function': ['warn', { max: 300, skipComments: true, skipBlankLines: true }],
      'complexity': ['warn', 45],
    },
  },

  // ── Next.js App Router (metadata, layouts, server components) ─────
  {
    files: ['src/app/**/*.{ts,tsx}', 'src/shared/components/ui/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },

  // ── Config/tooling/script files ───────────────────────────────────
  {
    files: ['**/*.config.{ts,js,mjs}', 'vite.config.*', 'tailwind.config.*', 'src/scripts/**'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      'no-console': 'off',
      'simple-import-sort/imports': 'off',
      'simple-import-sort/exports': 'off',
    },
  },

  // ── Test files ────────────────────────────────────────────────────
  {
    files: ['**/*.{test,spec}.{ts,tsx}', '**/__tests__/**'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'no-console': 'off',
    },
  },
  // ── Generated / third-party files ─────────────────────────────────
  {
    files: ['src/components/theme-provider.tsx'],
    rules: {
      'max-lines': 'off',
      'max-lines-per-function': 'off',
    },
  },
])
