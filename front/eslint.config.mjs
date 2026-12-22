import { defineConfig } from 'eslint/config'
import globals from 'globals'
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import react from '@eslint-react/eslint-plugin'
import reactHooks from 'eslint-plugin-react-hooks'
import { importX } from 'eslint-plugin-import-x'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import prettier from 'eslint-plugin-prettier/recommended'

export default defineConfig([
  { ignores: ['build/**', 'dist/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs,jsx,ts,tsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-console': 'warn',
      'no-unused-vars': ['warn', { ignoreRestSiblings: true }],
    },
  },
  { files: ['*.config.*', '**/*.cjs'], languageOptions: { globals: globals.node } },
  {
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    extends: [importX.flatConfigs.recommended, reactHooks.configs.flat.recommended],
    settings: {
      'import-x/resolver-next': [
        createTypeScriptImportResolver({ project: import.meta.dirname + '/tsconfig.json' }),
      ],
    },
  },
  { files: ['src/**/*.{js,jsx}'], extends: [react.configs.recommended] },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      tseslint.configs.recommendedTypeChecked,
      importX.flatConfigs.typescript,
      react.configs['recommended-type-checked'],
    ],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: { '@typescript-eslint/no-unused-vars': ['warn', { ignoreRestSiblings: true }] },
  },
  {
    // Keep the official React Hooks implementation for overlapping rules.
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    rules: Object.fromEntries(
      Object.keys(react.configs['recommended-type-checked'].rules)
        .filter(
          (rule) =>
            rule.replace('@eslint-react/', 'react-hooks/') in
            reactHooks.configs.flat.recommended.rules,
        )
        .map((rule) => [rule, 'off']),
    ),
  },
  prettier,
])
