import { defineConfig } from 'astro/config';
import { copyFileSync, mkdirSync } from 'node:fs';

// Reutilizamos los recursos del sitio existente sin exponer el repositorio completo.
const files = [
  'malfaland.css', 'malfaland.png', 'malfaland.svg', 'img/profile.jpg',
  'manrope.woff2', 'Manrope-LICENSE.txt', 'robots.txt', 'sitemap.xml',
  'googlec4f77e0a55f6455a.html', ...[2, 6, 11, 13].map(id => 'taller' + id + '.webp')
];
mkdirSync('public/img', { recursive: true });
for (const file of files) copyFileSync('../' + file, 'public/' + file);

export default defineConfig({
  site: 'https://malfaland.cl',
  output: 'static',
  build: { format: 'file', inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } }
});
