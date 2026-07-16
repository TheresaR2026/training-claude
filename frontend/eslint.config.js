import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // Reine Fast-Refresh-DX-Regel (wie im Vite-React-Template) nur als Hinweis:
      // Sie feuert auch bei legitimen Mustern (ShadCN-Varianten wie
      // `buttonVariants`, colokierte Hooks/Utilities) und soll den Build nicht
      // blockieren.
      "react-refresh/only-export-components": "warn",
    },
  },
])
