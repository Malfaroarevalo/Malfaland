import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    open: true,
  },
  build: {
    rollupOptions: {
      input: ['index.html', 'services.html', 'about.html', 'pagemaker.html'].map(
        (page) => fileURLToPath(new URL(page, import.meta.url)),
      ),
    },
  },
});
