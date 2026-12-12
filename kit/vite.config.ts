import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // scripts/shots.cjs gives each run its own cache so parallel runs do not fight over it.
  cacheDir: process.env.KIT_CACHE_DIR ?? 'node_modules/.vite',
  server: { port: 5273, fs: { allow: ['..'] } },
  build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
});
