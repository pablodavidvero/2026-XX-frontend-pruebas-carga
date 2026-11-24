import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import sonarjs from 'eslint-plugin-sonarjs'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import { defineConfig, globalIgnores } from 'eslint/config'

/**
 * Un componente (nombre en mayuscula) cuyo primer parametro lleva el tipo de
 * las props en linea sin `Readonly<>`: lo que SonarQube reporta como S6759 y
 * la version 4.2.2 de eslint-plugin-sonarjs no detecta.
 */
const PROPS_EN_LINEA = '[params.0.typeAnnotation.typeAnnotation.type="TSTypeLiteral"]'
const SELECTOR_PROPS_SIN_READONLY = [
  `FunctionDeclaration[id.name=/^[A-Z]/]${PROPS_EN_LINEA}`,
  `VariableDeclarator[id.name=/^[A-Z]/] > :matches(ArrowFunctionExpression, FunctionExpression)${PROPS_EN_LINEA}`,
].join(', ')

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  {
    // Pruebas de Vitest: describe, it, expect, vi.
    files: ['**/*.test.{ts,tsx}', 'src/test/**/*.ts'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.vitest },
    },
  },
  {
    // Las reglas de SonarQube que corre el pipeline, para verlas aqui antes
    // del push. Algunas necesitan los tipos del proyecto (projectService).
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { sonarjs, 'jsx-a11y': jsxA11y },
    rules: {
      ...sonarjs.configs.recommended.rules,
      'jsx-a11y/prefer-tag-over-role': 'warn',
      'jsx-a11y/no-noninteractive-element-interactions': 'error',
      // S1135: el servidor busca "todo" sin distinguir mayusculas, tambien en espanol.
      'no-warning-comments': ['error', { terms: ['todo', 'fixme'], location: 'anywhere' }],
      // S6759: props de solo lectura cuando el tipo va en linea en un componente.
      'no-restricted-syntax': [
        'error',
        {
          selector: SELECTOR_PROPS_SIN_READONLY,
          message: 'Las props en linea de un componente van como Readonly<{ ... }> (SonarQube S6759).',
        },
      ],
      // Falsos positivos de la version 4.2.2 del plugin: genericos, uniones
      // sin `undefined` y cadenas ya validadas. El servidor no los reporta.
      'sonarjs/argument-type': 'off',
      'sonarjs/null-dereference': 'off',
      'sonarjs/function-return-type': 'off',
      'sonarjs/no-redundant-optional': 'off',
      // S6644: el servidor marca `x ? x : y`; sonarjs 4.2.2 no trae la regla.
      'no-unneeded-ternary': ['error', { defaultAssignment: false }],
    },
  },
])
