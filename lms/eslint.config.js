// 团队推荐的ESLint配置 - 平衡代码质量和开发效率
import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  { ignores: ['dist'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    settings: { react: { version: '18.3' } },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      'react/jsx-no-target-blank': 'off',
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],

      // 🔧 针对现有代码库的优化配置
      'react/prop-types': 'warn',                // PropTypes 检查降级为警告
      'no-unused-vars': ['warn', {
        argsIgnorePattern: '^_',                 // 忽略下划线开头的参数
        varsIgnorePattern: '^_'                  // 忽略下划线开头的变量
      }],
      'react-hooks/exhaustive-deps': 'warn',     // useEffect 依赖警告
      'no-console': 'off',                       // 允许console.log（开发时常用）
      'react/no-unknown-property': ['error', {   // 忽略SVG属性
        ignore: ['stroke-width', 'stroke-miterlimit', 'stroke-linecap', 'stroke-linejoin']
      }],
      'react/no-unescaped-entities': 'warn',     // HTML实体转义警告
      'no-undef': 'error',                       // 保持未定义变量检查
      'no-unreachable': 'warn',                  // 不可达代码警告
    },
  },
]
