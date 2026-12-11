/**
 * 3.75 · Automatizaciones nativas de tres beneficios de sangre.
 * Idempotente; se ejecuta después de regenerar los 21 árboles hereditarios.
 *
 * - Nerys: resistencia al frío automática; la percepción especial del hielo sigue siendo contextual.
 * - Ashka: vuelo igual a la velocidad de caminar, mediante la referencia dinámica de dnd5e.
 * - Varro: competencia (no pericia) con las 17 herramientas de artesano.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { readCatalog, writeCatalog, validateCatalog } from './catalog.mjs';

const D = readCatalog();
const HERRAMIENTAS_ARTESANO = [
  'alchemist', 'brewer', 'calligrapher', 'carpenter', 'cartographer',
  'cobbler', 'cook', 'glassblower', 'jeweler', 'leatherworker',
  'mason', 'painter', 'potter', 'smith', 'tinker', 'weaver', 'woodcarver'
];

const DEFINICIONES = [
  {
    id: 'legado-nerys-marca',
    efecto: {
      ae: [['system.traits.dr.value', 2, 'cold']]
    },
    automatizacion: 'Automática parcial: el módulo añade resistencia al frío a la hoja mientras la dote esté activa. Oír el hielo y saber si sostiene tu peso depende del hielo presente y se resuelve en mesa.'
  },
  {
    id: 'legado-ashka-3-1',
    efecto: { vueloIgualCaminar: true },
    automatizacion: 'Automática: el módulo concede velocidad de vuelo igual a tu velocidad de caminar mediante una referencia dinámica de D&D 5e. Una velocidad de vuelo superior de otra fuente se conserva.'
  },
  {
    id: 'legado-varro-1-1',
    efecto: {
      ae: HERRAMIENTAS_ARTESANO.map(id => [`system.tools.${id}.value`, 4, '1'])
    },
    automatizacion: 'Automática: el módulo concede competencia, no pericia, con las 17 herramientas de artesano de D&D 5e. Conserva las competencias y pericias superiores que provengan de otras fuentes.'
  }
];

for (const def of DEFINICIONES) {
  const d = D.dotes.find(x => x.id === def.id);
  if (!d) throw new Error(`Falta el beneficio hereditario ${def.id}; ejecuta catalog:expand antes de 3.75.`);
  d.efecto = { ...(d.efecto ?? {}), ...structuredClone(def.efecto) };
  d.automatizacion = def.automatizacion;
}

// Mantiene el resumen numérico de la auditoría de 3.74 sincronizado con el catálogo final.
D.ajustes374 ??= {};
D.ajustes374.dotes = {
  auto: D.dotes.filter(d => String(d.automatizacion ?? '').startsWith('Automática')).length,
  poder: D.dotes.filter(d => String(d.automatizacion ?? '').startsWith('Uso activo:')).length,
  mesa: D.dotes.filter(d => String(d.automatizacion ?? '').startsWith('En la mesa:')).length
};
D.ajustes375 = {
  beneficios: DEFINICIONES.map(d => d.id),
  herramientasArtesano: HERRAMIENTAS_ARTESANO.length,
  nota: 'Frío que canta automatiza la resistencia; su percepción especial del hielo continúa siendo contextual.'
};

const errores = validateCatalog(D);
if (errores.length) throw Error(errores.join('\\n'));
writeCatalog(D);

// El índice consultable refleja el nombre, coste, requisitos y clasificación actual de cada legado.
const obtencionURL = new URL('../docs/DOTES_Y_OBTENCION.json', import.meta.url);
const obtencion = JSON.parse(readFileSync(obtencionURL, 'utf8'));
const detalles = new Map((obtencion.dotesDetalle ?? []).map(d => [d.id, d]));
const faltan = D.dotes.filter(d => d.legado && !detalles.has(d.id));
if (faltan.length) throw Error('Faltan fichas en DOTES_Y_OBTENCION.json: ' + faltan.map(d => d.id).join(', '));
let sincronizadas = 0;
for (const d of D.dotes) {
  const detalle = detalles.get(d.id);
  if (!detalle) continue;
  const siguiente = {
    nombre: d.nombre,
    trazos: d.trazos,
    requisitos: structuredClone(d.requisitos ?? {}),
    automatizacion: d.automatizacion ?? ''
  };
  if (detalle.nombre !== siguiente.nombre || detalle.trazos !== siguiente.trazos
    || JSON.stringify(detalle.requisitos ?? {}) !== JSON.stringify(siguiente.requisitos)
    || detalle.automatizacion !== siguiente.automatizacion) {
    Object.assign(detalle, siguiente);
    sincronizadas++;
  }
}
writeFileSync(obtencionURL, JSON.stringify(obtencion, null, 2) + '\\n');
console.log(`3.75: ${DEFINICIONES.length} beneficios nativos; ${HERRAMIENTAS_ARTESANO.length} herramientas de artesano; ${sincronizadas} fichas de consulta sincronizadas; resumen ${JSON.stringify(D.ajustes374.dotes)}.`);
