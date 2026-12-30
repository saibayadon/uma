import { defineConfig } from 'oxfmt';

export default defineConfig({
  printWidth: 100,
  singleQuote: true,
  trailingComma: 'none',
  sortImports: true,
  ignorePatterns: [
    '.agents/**',
    '.claude/**',
    '.codex/**',
    '.cursor/**',
    '.gemini/**',
    '.opencode/**',
    'dist/**',
    'tools/oxlint/anti-slop/**'
  ]
});
