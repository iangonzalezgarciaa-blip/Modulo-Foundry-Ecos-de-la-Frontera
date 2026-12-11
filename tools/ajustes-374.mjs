/**
 * 3.74 · Lectura clara (pedido del autor, 13-nov-2026: «dotes con texto claro y Aspecto propio por técnica»).
 * Idempotente; va al final de catalog:expand.
 *  1. Cada técnica rehace su ficha de lectura con el Aspecto nuevo (forma en la escena, lo que hace a la vista y su
 *     nombre), así cada una tiene el suyo.
 *  2. Las dotes con una nota de automatización vaga («Beneficio de mesa: el DM lo confirma…», «Requisitos y beneficio
 *     registrados…») dicen ahora cómo se usa de verdad: automática (el módulo la aplica: tiene efecto o el código la
 *     mira), uso activo (tiene botón) o en la mesa (el DM la aplica cuando se cumple).
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { readCatalog, writeCatalog, validateCatalog } from './catalog.mjs';
import { fichaLecturaHTML } from '../scripts/verbe-reading.js';

const D = readCatalog();

// 3.90 · Cuerpo de agua: uso activo propio, una vez por Descanso Corto.
const cuerpoDeAgua = D.dotes.find(d => d.id === 'legado-thalos-1-2');
if (cuerpoDeAgua) {
  cuerpoDeAgua.poder = {
    costo: 0,
    tiempo: 'action',
    duracion: 6,
    descansoCorto: true,
    ae: [
      ['system.traits.dr.value', 2, 'bludgeoning'],
      ['system.traits.dr.value', 2, 'piercing'],
      ['system.traits.dr.value', 2, 'slashing']
    ]
  };
}

/* ---------- 1. Fichas de técnica con su Aspecto ---------- */
const CIERRE = '</details></div>';
let fichas = 0;
for (const t of D.tecnicas) {
  const html = String(t.item?.system?.description?.value ?? '');
  if (!html.startsWith('<div class="ev-lectura">')) continue;
  const i = html.indexOf(CIERRE); if (i < 0) continue;
  const nuevo = fichaLecturaHTML(t) + html.slice(i + CIERRE.length);
  if (nuevo !== html) { t.item.system.description.value = nuevo; fichas++; }
}

/* ---------- 2. Dotes: cómo se usa ---------- */
const VAGAS = [
  'Beneficio de mesa: el DM lo confirma al concederla.',
  'Beneficio de mesa salvo integración específica indicada en el panel.',
  'Requisitos y beneficio registrados en el módulo.',
  'Beneficios registrados; confirma en mesa las condiciones descritas.',
  'Actividad nativa, coste, uso diario y efecto registrados. La recuperación consume el presupuesto breve cuando lo indica.',
  'Uso activo: tiene su botón en el panel del Verbe y en los rasgos de tu hoja; lo gastas cuando se cumpla lo que dice y vuelve con un Descanso Largo.'
];
export const COMO = {
  auto: 'Automática: el módulo la aplica sola en tu hoja, en tus tiradas o al usar tus técnicas; no tienes que hacer nada.',
  poder: 'Uso activo: tiene su botón en el panel del Verbe y en los rasgos de tu hoja. El módulo registra su gasto y aplica el efecto descrito; revisa en esta ficha el disparador y el descanso que lo recupera.',
  mesa: 'En la mesa: el módulo no lo puede ver solo. Cuando se cumpla lo que dice, avísale al DM y él lo aplica.',
  parcial: 'Automática parcial: el módulo aplica resistencia al frío; oír el hielo y saber si sostiene una carga sigue siendo una facultad narrativa que se resuelve con el DM.'
};
// Las descripciones parciales nombran el componente aplicado y el que sigue bajo decisión del DM.
const PARCIALES = {
  'legado-nerys-marca': COMO.parcial,
  'legado-ashka-1-1': 'Automática parcial: el módulo suma 3 m (10 ft en fichas configuradas en pies) a tu velocidad caminando. Evitar el ataque de oportunidad de una criatura a la que atacaste este turno sigue siendo una facultad de mesa.',
  'legado-thalos-marca': 'Automática parcial: el módulo te concede velocidad de nado igual a tu velocidad caminando mediante la fórmula dinámica de D&D 5e, sin reducir un nado superior de otra fuente. Respirar bajo el agua sigue siendo una facultad manual en esta versión.'
};
const codigo = readdirSync('scripts').filter(f => f.endsWith('.js')).map(f => readFileSync(`scripts/${f}`, 'utf8')).join('\n');
const enCodigo = id => codigo.includes(`"${id}"`) || codigo.includes(`'${id}'`);
const base = a => String(a ?? '').replace(/\s*Equivale a «[^»]*» de D&D\.\s*$/, '').trim();
let dotes = 0;
for (const d of D.dotes) {
  const actual = base(d.automatizacion);
  if (d.automatizacion && !VAGAS.includes(actual) && !Object.values(COMO).includes(actual) && !Object.values(PARCIALES).includes(actual)) continue;
  const tipo = d.poder ? 'poder' : d.efecto?.parcial ? 'parcial' : (d.efecto && Object.keys(d.efecto).length) || enCodigo(d.id) ? 'auto' : 'mesa';
  const descripcion = tipo === 'parcial' ? (PARCIALES[d.id] ?? COMO.parcial) : COMO[tipo];
  const nueva = `${descripcion}${d.dnd ? ` Equivale a «${d.dnd}» de D&D.` : ''}`;
  if (d.automatizacion !== nueva) { d.automatizacion = nueva; dotes++; }
}

const cuenta = {
  auto: D.dotes.filter(d => base(d.automatizacion).startsWith('Automática:')).length,
  poder: D.dotes.filter(d => base(d.automatizacion).startsWith('Uso activo:')).length,
  mesa: D.dotes.filter(d => base(d.automatizacion).startsWith('En la mesa:')).length,
  parcial: D.dotes.filter(d => base(d.automatizacion).startsWith('Automática parcial:')).length
};
D.ajustes374 = { aspectos: D.tecnicas.filter(t => !t.retirada).length, dotes: cuenta };
const errores = validateCatalog(D); if (errores.length) throw Error(errores.join('\n'));
writeCatalog(D);
// Mantén el índice de consulta sincronizado con el catálogo final, también para los legados
// regenerados después de evolve-catalog. Antes solo se actualizaba «Cuerpo de agua» y las 230
// fichas restantes conservaban requisitos antiguos (sin sangre/fuerza/permiso del DM).
const obtencionURL = new URL('../docs/DOTES_Y_OBTENCION.json', import.meta.url);
const obtencion = JSON.parse(readFileSync(obtencionURL, 'utf8'));
const detalles = new Map((obtencion.dotesDetalle ?? []).map(d => [d.id, d]));
const legadosSinDetalle = D.dotes.filter(d => d.legado && !detalles.has(d.id));
if (legadosSinDetalle.length) {
  throw Error('Faltan fichas en DOTES_Y_OBTENCION.json: ' + legadosSinDetalle.map(d => d.id).join(', '));
}
let detallesSincronizados = 0;
for (const d of D.dotes) {
  const detalle = detalles.get(d.id);
  if (!detalle) continue;
  const siguiente = {
    nombre: d.nombre,
    trazos: d.trazos,
    requisitos: structuredClone(d.requisitos ?? {}),
    automatizacion: d.automatizacion ?? ''
  };
  if (detalle.nombre !== siguiente.nombre
    || detalle.trazos !== siguiente.trazos
    || JSON.stringify(detalle.requisitos ?? {}) !== JSON.stringify(siguiente.requisitos)
    || detalle.automatizacion !== siguiente.automatizacion) {
    Object.assign(detalle, siguiente);
    detallesSincronizados++;
  }
}
writeFileSync(obtencionURL, JSON.stringify(obtencion, null, 2) + '\n');
console.log(`3.74: ${fichas} fichas con su Aspecto rehechas; ${dotes} notas de dote reescritas; ${detallesSincronizados} fichas de consulta sincronizadas (${JSON.stringify(cuenta)}).`);
