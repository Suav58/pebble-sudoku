import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { buildInfo } from './tools/buildInfo.ts';
export default defineConfig({
  base: './',
  define: { __BUILD__: JSON.stringify(buildInfo(import.meta.dirname)) },
  build: { rollupOptions: { input: { main: resolve(import.meta.dirname, 'index.html'), studio: resolve(import.meta.dirname, 'studio.html') } } },
});
