import { defineConfig } from 'vite';

// Library build used by the game client, the render script and gen-events.
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    minify: false,
    lib: {
      entry: 'src/index.ts',
      name: 'OTRAudio',
      formats: ['es', 'iife'],
      fileName: (format) => (format === 'es' ? 'otr-audio.js' : 'otr-audio.iife.js'),
    },
  },
});
