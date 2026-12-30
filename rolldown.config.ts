import { defineConfig, type RolldownOptions } from 'rolldown';

const bundle = (name: string): RolldownOptions => ({
  input: `src/${name}/index.ts`,
  platform: 'node',
  output: {
    file: `dist/${name}/index.mjs`,
    codeSplitting: false
  }
});

export default defineConfig([bundle('api'), bundle('worker')]);
