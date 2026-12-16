import { defineConfig } from 'astro/config';
import sharp from 'sharp';
import { copyFileSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';

// Reutilizamos los recursos del sitio existente sin exponer el repositorio completo.
const files = [
  'malfaland.svg',
  'manrope.woff2', 'Manrope-LICENSE.txt', 'robots.txt',
  'googlec4f77e0a55f6455a.html'
];
mkdirSync('public/img', { recursive: true });
for (const file of files) copyFileSync('../' + file, 'public/' + file);

// Generar solo los tamaños que usan las páginas. Nunca modificar los originales.
for (const id of [2, 6, 11, 13]) {
  const file = 'taller' + id;
  const widths = id === 2 ? [480, 768, 1024, 1450] : [400, 720];
  for (const width of widths) {
    const photo = sharp('../' + file + '.webp').resize(width);
    await photo.clone().avif({ quality: 52, effort: 4 }).toFile('public/' + file + '-' + width + '.avif');
    if (width === widths.at(-1)) copyFileSync('../' + file + '.webp', 'public/' + file + '.webp');
    else await photo.webp({ quality: 79 }).toFile('public/' + file + '-' + width + '.webp');
  }
}
await sharp('../taller2.webp').resize(1200).jpeg({quality: 83}).toFile('public/malfaland-social.jpg');
await sharp('../img/profile.jpg').webp({quality: 84}).toFile('public/img/profile.webp');
await sharp('../img/profile.jpg').avif({quality: 60}).toFile('public/img/profile.avif');
await sharp('../malfaland.png').resize(180).png().toFile('public/malfaland.png');
await sharp('../malfaland.png').resize(48).png().toFile('public/favicon.png');
writeFileSync('public/malfaland.css', readFileSync('../malfaland.css', 'utf8') +
  readFileSync('src/accesibilidad.css', 'utf8'));
copyFileSync('_headers', 'public/_headers');
copyFileSync('sitemap.xml', 'public/sitemap.xml');

export default defineConfig({
  site: 'https://malfaland.cl',
  output: 'static',
  build: { format: 'file', inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } }
});
