/**
 * Caché del catálogo Verbe. La URL es inmutable dentro de una versión publicada.
 */
export function urlDatosVerbe({ ruta = "modules/ecos-frontera", version = "0" } = {}) {
  const base = String(ruta || "modules/ecos-frontera").replace(/\/+$/, "");
  const revision = String(version ?? "").trim() || "0";
  return `${base}/data/verbe.txt?v=${encodeURIComponent(revision)}`;
}
