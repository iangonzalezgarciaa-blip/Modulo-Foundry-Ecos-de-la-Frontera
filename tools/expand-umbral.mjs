/** 3.92.61 · Tácticas y reglas direccionales de choque de Umbral. Idempotente. */
import { readCatalog, writeCatalog, validateCatalog } from './catalog.mjs';
import { construirShinobi } from './build-shinobi.mjs';
import { NIVEL_GRADO, etapaGrado } from '../scripts/verbe-progression.js';
import { tecnicasUmbral } from './nimerios/umbral.mjs';

const D = readCatalog();
for (const s of tecnicasUmbral) {
  const t = construirShinobi({
    ...s,
    origen: 'Tácticas de Umbral de Nimerios',
    fuente: 'Creación original de la campaña.'
  }, D);
  const m = t.item.flags['ecos-frontera'].verbe;
  delete m.shinobi;
  m.umbralTactica = true;
  if (s.noPuedeContratar) m.noPuedeContratar = true;
  if (s.noPuedeSerChocada) m.noPuedeSerChocada = true;
  if (s.previa) {
    t.previa = s.previa;
    m.req = s.previa;
  }
  t.umbralTactica = true;
  t.nivelMin = NIVEL_GRADO[s.g];
  t.obtencion = { nivel: t.nivelMin, etapa: etapaGrado(s.g), rama: 'umbral' };
  m.obtencion = t.obtencion;
  t.alias = [s.nombre];
  t.origen = { obra: 'Nimerios', nombre: 'Tácticas de Umbral', referencia: 'Creación original.' };
  t.item.system.source = { custom: 'Ecos · Tácticas de Umbral', book: 'Nimerios' };
  t.cambios = [...new Set([...(t.cambios ?? []), '3.92.61: técnica táctica original de Umbral'])];
  const i = D.tecnicas.findIndex(x => x.id === t.id);
  if (i < 0) D.tecnicas.push(t); else D.tecnicas[i] = t;
}

// Choque direccional: una proyección que viaja por el espacio puede enfrentarse;
// una apertura que nace en la guardia o en el destino no se convierte en proyectil.
const REGLAS_CHOQUE = {
  'umbral-flanco': {
    noPuedeContratar: true,
    noPuedeSerChocada: true,
    motivo: 'golpe que aparece directamente en el flanco del blanco; no existe un trayecto de choque.'
  },
  'umbral-puerta-guardia': {
    noPuedeContratar: true,
    motivo: 'la puerta se abre en la guardia del blanco; puede cerrarse/interceptarse, pero no lanzarse como contratécnica.'
  },
  'umbral-puerta-colapso': {
    noPuedeContratar: true,
    noPuedeSerChocada: true,
    motivo: 'técnica Imparable: el colapso ocurre en el punto elegido y conserva su coste obligatorio.'
  },
  'umbral-segundo-paso': {
    noPuedeContratar: true,
    motivo: 'el ataque sigue la trayectoria del arma marcada y su llegada; no es una defensa genérica para un choque.'
  },
  'umbral-kamui-corte': {
    noPuedeContratar: true,
    noPuedeSerChocada: true,
    motivo: 'el corte aparece en el punto elegido, no viaja como una descarga que pueda encontrarse en mitad del trayecto.'
  }
};
for (const [id, regla] of Object.entries(REGLAS_CHOQUE)) {
  const t = D.tecnicas.find(x => x.id === id);
  if (!t) throw Error('No se encontró la técnica de Umbral para su regla de choque: ' + id);
  const m = t.item?.flags?.['ecos-frontera']?.verbe;
  if (!m) throw Error(id + ': metadatos del Verbe ausentes.');
  m.noPuedeContratar = !!regla.noPuedeContratar;
  m.noPuedeSerChocada = !!regla.noPuedeSerChocada;
  t.cambios = [...new Set([...(t.cambios ?? []), '3.92.61: choque direccional: ' + regla.motivo])];
}

D.tecnicas = D.tecnicas.filter(t => !t.umbralTactica || tecnicasUmbral.some(s => s.id === t.id));
D.umbralTacticas = {
  version: 1,
  nuevas: tecnicasUmbral.length,
  niveles: [1, 3, 5, 7],
  choqueDireccional: Object.keys(REGLAS_CHOQUE).length
};
const errores = validateCatalog(D);
if (errores.length) throw Error(errores.join('\n'));
writeCatalog(D);
console.log('Umbral: ' + tecnicasUmbral.length + ' técnicas tácticas; ' + Object.keys(REGLAS_CHOQUE).length + ' reglas de choque direccional; total ' + D.tecnicas.length + ' técnicas.');
