// One self-contained page (no studio, no recordings) for sharing a preview:
//   OUT=some/dir npx vite build --config tools/single.config.ts
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { buildInfo } from './buildInfo';
export default defineConfig({
  root: resolve(__dirname, '..'),
  base: './',
  publicDir: false,
  define: { __BUILD__: JSON.stringify(buildInfo(resolve(__dirname, '..'))) },
  build: { outDir: process.env.OUT ?? 'dist-single', emptyOutDir: true, rollupOptions: { input: resolve(__dirname, '../index.html') } },
});
