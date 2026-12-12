import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  server: {
    fs: { allow: ['..'] }, // allow /data/world/world.json from the repo root in dev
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
