/**
 * Corrige las técnicas antiguas del catálogo que no tienen una fuente modular fuera de data/verbe.txt.
 * Un hito de despertar se exige al adquirir la técnica, no en cada uso una vez aprendida.
 * Mantener esta reparación idempotente dentro de catalog:expand.
 */
import { readCatalog, writeCatalog, validateCatalog } from "./catalog.mjs";

const D = readCatalog();
const cambios = [
  { id: "sangre-uzumaki-pulso-vital", hito: "vitalidad-uzumaki-despertar" }
];

for (const { id, hito } of cambios) {
  const tecnica = D.tecnicas.find(x => x.id === id);
  if (!tecnica) throw new Error(`No existe la técnica hereditaria «${id}» en el catálogo base.`);
  const verbe = tecnica.item?.flags?.["ecos-frontera"]?.verbe;
  if (!verbe) throw new Error(`La técnica «${id}» no contiene metadatos Verbe.`);
  verbe.acceso ??= {};
  if (verbe.acceso.hito && verbe.acceso.hito !== hito) {
    throw new Error(`La técnica «${id}» tiene un hito permanente inesperado: ${verbe.acceso.hito}.`);
  }
  delete verbe.acceso.hito;
  verbe.acceso.hitoAprendizaje = hito;
  tecnica.acceso = verbe.acceso;
}

const errores = validateCatalog(D);
if (errores.length) throw new Error(errores.join("\\n"));
writeCatalog(D);
console.log(`Hitos de aprendizaje hereditarios sincronizados: ${cambios.map(x => x.id).join(", ")}.`);
