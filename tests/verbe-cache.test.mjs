import test from "node:test";
import assert from "node:assert/strict";
import { urlDatosVerbe } from "../scripts/verbe-cache.js";

test("la URL del catálogo Verbe es estable dentro de una versión", () => {
  const ruta = { ruta: "modules/ecos-frontera/", version: "3.92.93" };
  assert.equal(urlDatosVerbe(ruta), "modules/ecos-frontera/data/verbe.txt?v=3.92.93");
  assert.equal(urlDatosVerbe(ruta), urlDatosVerbe(ruta));
});

test("la URL del catálogo invalida la caché cuando cambia la versión publicada", () => {
  assert.notEqual(
    urlDatosVerbe({ version: "3.92.93" }),
    urlDatosVerbe({ version: "3.92.94" })
  );
});

test("la versión se codifica y la configuración incompleta usa valores seguros", () => {
  assert.equal(urlDatosVerbe({ version: "dev build/4" }), "modules/ecos-frontera/data/verbe.txt?v=dev%20build%2F4");
  assert.equal(urlDatosVerbe({ ruta: "", version: "" }), "modules/ecos-frontera/data/verbe.txt?v=0");
});
