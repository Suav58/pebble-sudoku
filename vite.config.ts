import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { buildInfo } from './tools/buildInfo';
export default defineConfig({
  base: './',
  define: { __BUILD__: JSON.stringify(buildInfo(__dirname)) },
  build: { rollupOptions: { input: { main: resolve(__dirname, 'index.html'), studio: resolve(__dirname, 'studio.html') } } },
});
