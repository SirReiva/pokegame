/**
 * Resuelve rutas de `public/` contra el `base` de Vite.
 *
 * En GitHub Pages el sitio se sirve desde `/<repo>/`, no desde la raíz del
 * dominio. Cualquier ruta absoluta del tipo `/models/pm0001/pm0001.glb`
 * acabaría en `https://<usuario>.github.io/models/...` (404). Por eso las rutas
 * que vienen de JSON (manifiesto, mapas...) deben pasar por aquí.
 *
 * Se dejan intactas las URLs absolutas (`http:`, `https:`, `data:`, `blob:`,
 * `//cdn...`) y las rutas ya relativas.
 */
const BASE_URL = import.meta.env.BASE_URL;

export function publicUrl(path: string): string {
  if (/^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(path)) return path;
  return `${BASE_URL}${path.replace(/^\/+/, '')}`;
}
