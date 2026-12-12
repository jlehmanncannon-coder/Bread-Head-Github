import { defineConfig } from 'vite';

// Demo page (index.html -> src/demo/main.ts). `npm run dev` then open the printed URL.
export default defineConfig({
  server: { host: '127.0.0.1' },
  build: { outDir: 'dist-demo' },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
} as never);
