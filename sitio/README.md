# Malfaland en Astro

Trabaja desde esta carpeta con Node 26 y npm 11. La raíz conserva la web anterior y sus recursos durante la migración.

1. Instala las dependencias con `npm ci`.
2. Ejecuta `npm run check` para revisar tipos y componentes.
3. Genera las cuatro páginas y el error 404 con `npm run build`.
4. Comprueba el resultado con `npm run preview`. Comprueba en Cloudflare Pages los encabezados, las rutas sin extensión y las redirecciones de los enlaces antiguos.

Sube únicamente el contenido compilado al proyecto de producción, sin las reglas de noindex globales de la copia de prueba. Los subdominios pages.dev tienen su propia regla de noindex. La carpeta de salida es `sitio/dist` desde la raíz del repositorio. La configuración copia a `public` solo los recursos enumerados en `astro.config.mjs`. Edita los originales en la raíz. El formulario usa el envío POST de Formspree. Una prueba real envía correo.

La dependencia indirecta css-what está fijada en 8.1.0 para evitar las alertas de la versión 7. Revisa esta excepción al actualizar SVGO.
