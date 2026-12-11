import { readCatalog, writeCatalog, validateCatalog, deduplicarHerenciasExactas } from "./catalog.mjs";

const D = readCatalog();
const eliminadas = deduplicarHerenciasExactas(D);
const errores = validateCatalog(D);
if (errores.length) throw new Error(errores.join("\n"));
writeCatalog(D);
console.log(`Herencias exactas duplicadas retiradas: ${eliminadas}; registros conservados: ${D.herencias?.length ?? 0}.`);
