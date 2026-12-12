import { defineConfig } from 'vitest/config';

import { fileURLToPath } from 'node:url';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  base: './',
  // scripts/lab.cjs gives each run its own cache so parallel runs do not fight over it.
  cacheDir: process.env.GAME_CACHE_DIR ?? 'node_modules/.vite',
  resolve: {
    alias: {
      '@rules': here('../rules/src'), // pure gameplay logic
      '@kit': here('../kit/src'), // procedural models
      '@audio': here('../audio/src'), // synthesised sound
    },
    // sibling packages have their own node_modules; make sure there is only ever one three.js
    dedupe: ['three'],
  },
  server: {
    fs: { allow: ['..'] }, // allow /data/world/world.json from the repo root in dev
    // headless lab runs (scripts/lab.cjs sets GAME_CACHE_DIR) must not be reloaded mid-check by other people's edits
    ...(process.env.GAME_CACHE_DIR ? { hmr: false } : {}),
  },
  worker: { format: 'es' },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 6000,
    sourcemap: true,
  },
  test: {
    include: ['tests/**/*.test.ts', 'bench/**/*.perf.ts'],
    environment: 'node',
  },
});
