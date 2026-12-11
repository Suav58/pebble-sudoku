// One self-contained page (no studio, no recordings) for sharing a preview:
//   OUT=some/dir npx vite build --config tools/single.config.ts
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { buildInfo } from './buildInfo.ts';
export default defineConfig({
  root: resolve(import.meta.dirname, '..'),
  base: './',
  publicDir: false,
  define: { __BUILD__: JSON.stringify(buildInfo(resolve(import.meta.dirname, '..'))) },
  // The typefaces go inside the one page too.
  build: { assetsInlineLimit: 100_000, outDir: process.env.OUT ?? 'dist-single', emptyOutDir: true, rollupOptions: { input: resolve(import.meta.dirname, '../index.html') } },
});
