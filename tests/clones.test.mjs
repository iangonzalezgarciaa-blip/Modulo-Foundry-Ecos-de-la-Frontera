import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { CLONES, clonDe, limitesClones, repartoClones, PROGRESION_SOMBRA, progresionClon } from '../scripts/verbe-clones.js';
const D = readCatalog();

test('las técnicas de clones existen y los cuerpos elementales pasan al sistema de fichas propias', () => {
  for (const id of Object.keys(CLONES)) assert.ok(D.tecnicas.find(t => t.id === id), id);
  const sombra = D.tecnicas.find(t => t.id === 'forma-clon-sombra');
  assert.equal(sombra.rara, true); assert.equal(sombra.g, 5);
  assert.equal(clonDe(sombra.item.flags['ecos-frontera'].verbe).tipo, 'sombra');
  assert.equal(clonDe({ id: 'forma-replica-solida' }), null);
  assert.deepEqual(D.dotes.filter(d => d.clonDote).map(d => d.id), ['clon-economico', 'clon-multiple', 'clon-legion', 'clon-cuerpo-firme', 'clon-canalizador', 'clon-combatiente', 'clon-veterano', 'clon-verdadero', 'clon-trascendente']);
  assert.ok(D.categoriasDote.some(c => c.id === 'clones' && c.nombre === 'Clones del Verbe'));
  assert.ok(D.dotes.filter(d => d.clonDote).every(d => d.cat === 'clones'));
});

test('copias y Verbe por clon: límites por dotes y por la reserva', () => {
  const c = clonDe({ id: 'forma-clon-sombra' });
  assert.deepEqual(limitesClones(c, {}), { copias: 1, minimo: 2, descuento: 0 });
  assert.deepEqual(limitesClones(c, { dotes: ['clon-economico', 'clon-multiple'], etapa: 2 }), { copias: 1, minimo: 1, descuento: 1 });
  const cadenaMultiple = ['clon-cuerpo-firme','clon-canalizador','clon-economico','clon-multiple'];
  assert.deepEqual(limitesClones(c, { dotes: cadenaMultiple, etapa: 2 }), { copias: 2, minimo: 1, descuento: 1 });
  assert.equal(limitesClones(c, { dotes: ['clon-legion'], competencia: 4, etapa: 5 }).copias, 1, 'Legión sola no salta la cadena de dotes');
  const cadenaLegion = [...cadenaMultiple,'clon-combatiente','clon-veterano','clon-verdadero','clon-legion'];
  assert.equal(limitesClones(c, { dotes: cadenaLegion, competencia: 4, etapa: 5 }).copias, 3);
  assert.equal(limitesClones(clonDe({ id: 'forma-clon-tierra' }), { dotes: ['clon-legion'], competencia: 4 }).copias, 1);
  const masivos = clonDe({ id: 'forma-clones-masivos' });
  assert.equal(limitesClones(masivos, { etapa: 0 }).copias, 1);
  assert.equal(limitesClones(masivos, { etapa: 2, dotes: ['clon-multiple'] }).copias, 1);
  assert.equal(limitesClones(masivos, { etapa: 2, dotes: ['clon-cuerpo-firme','clon-canalizador','clon-economico','clon-multiple'] }).copias, 2);
  assert.equal(limitesClones(masivos, { etapa: 3 }).copias, 2);
  assert.equal(limitesClones(masivos, { etapa: 4, dotes: ['clon-legion'], competencia: 5 }).copias, 2);
  assert.equal(limitesClones(masivos, { etapa: 5, dotes: ['clon-legion'], competencia: 5 }).copias, 2);
  assert.equal(limitesClones(masivos, { etapa: 5, dotes: [...cadenaLegion], competencia: 5 }).copias, 3);
  const limVerdadero = limitesClones(c, { dotes: [...cadenaLegion], etapa: 5 });
  assert.equal(limVerdadero.minimo, 2); assert.equal(limVerdadero.descuento, 0);
  assert.match(repartoClones({ copias: 1, verbe: 1 }, { disponible: 10, limites: limVerdadero }).motivo, /al menos 2/);
  const lim = limitesClones(c, { dotes: ['clon-cuerpo-firme','clon-canalizador','clon-economico','clon-multiple'], etapa: 2 });
  assert.deepEqual(repartoClones({ copias: 2, verbe: 5 }, { disponible: 10, limites: lim }), { ok: true, copias: 2, verbe: 5, total: 10 });
  assert.match(repartoClones({ copias: 2, verbe: 6 }, { disponible: 10, limites: lim }).motivo, /pide 12/);
  assert.match(repartoClones({ copias: 3, verbe: 2 }, { disponible: 10, limites: lim }).motivo, /de 1 a 2/);
  assert.deepEqual(repartoClones({ copias: 1, verbe: 1 }, { disponible: 10, limites: lim }), { ok: true, copias: 1, verbe: 1, total: 1 });
});

test('4.3: veinte formas sin elemento, grados 0 a 5, para quien no tiene naturaleza', () => {
  const fp = D.tecnicas.filter(t => t.formaPura);
  assert.equal(fp.length, 20);
  assert.ok(fp.every(t => t.rama === 'forma' && !t.nat && t.g >= 0 && t.g <= 5));
  assert.ok(new Set(fp.map(t => t.g)).size === 6);
});

test('4.7: cada técnica genérica recibe un icono claro de dnd5e y las dotes uno por categoría', async () => {
  const { iconoTecnica, iconoDote, esGenerico } = await import('../scripts/verbe-iconos.js');
  const genericas = D.tecnicas.filter(t => esGenerico(t.item.img));
  assert.ok(genericas.length > 400);
  const sin = genericas.filter(t => !iconoTecnica(t.item));
  assert.equal(sin.length, 0, sin.slice(0, 5).map(t => t.id).join(', '));
  assert.match(iconoTecnica(D.tecnicas.find(t => t.id === 'cuerpo-palma-desvia').item), /checked-shield/);
  assert.match(iconoTecnica(D.tecnicas.find(t => t.id === 'forma-pura-dardo').item), /force/);
  assert.match(iconoDote({ cat: 'defensa' }), /checked-shield/);
  assert.equal(esGenerico('systems/dnd5e/icons/svg/damage/fire.svg'), false);
});

test("3.39 · el entrenamiento de los clones cuenta días con tope diario", async () => {
  const { creditoEntrenamiento, usarBancoClones, HORAS_DIA_ENTRENO } = await import("../scripts/verbe-clones.js");
  assert.equal(HORAS_DIA_ENTRENO, 8);
  assert.deepEqual(creditoEntrenamiento({ horas: 8, tope: 2 }), { dias: 1, recortados: 0, sobranHoras: 0, hoy: 1, tope: 2 });
  // Horas sueltas se guardan y completan un día después.
  assert.equal(creditoEntrenamiento({ horas: 5, tope: 2 }).dias, 0);
  assert.equal(creditoEntrenamiento({ horas: 5, tope: 2 }).sobranHoras, 5);
  assert.equal(creditoEntrenamiento({ horas: 3, horasPrevias: 5, tope: 2 }).dias, 1);
  // Tope diario: competencia del Verbe; lo que pasa se pierde.
  const r = creditoEntrenamiento({ horas: 40, yaHoy: 1, tope: 3 });
  assert.equal(r.dias, 2); assert.equal(r.recortados, 3); assert.equal(r.hoy, 3);
  assert.equal(creditoEntrenamiento({ horas: 16, yaHoy: 3, tope: 3 }).dias, 0);
  assert.equal(creditoEntrenamiento({ horas: -4, tope: 2 }).dias, 0);
  // El banco cubre días enteros de un entrenamiento.
  assert.deepEqual(usarBancoClones(3, 2), { usa: 2, queda: 1, faltan: 0 });
  assert.deepEqual(usarBancoClones(1, 2.5), { usa: 1, queda: 0, faltan: 1.5 });
  assert.equal(usarBancoClones(0, 4).usa, 0);
});

test('los recursos de clones verdaderos comparten el saldo menor y solo el creador los repone', async () => {
  const { valorRecursoCompartido, usosCompartidos } = await import('../scripts/verbe-clones.js');
  assert.equal(valorRecursoCompartido([4, 2, 3]), 2);
  assert.equal(valorRecursoCompartido([0, 2, 3]), 0);
  assert.equal(valorRecursoCompartido([1, 0], { reponer: true, maximo: 5, valorCreador: 4 }), 4);
  assert.equal(valorRecursoCompartido([1, 0], { reponer: true, maximo: 5 }), 5);
  assert.equal(valorRecursoCompartido([1, 0], { reponer: false, maximo: 5 }), 0);
  assert.equal(valorRecursoCompartido([1, 0], { reponer: true }), 0);
  assert.deepEqual(usosCompartidos([{ a: true, b: false }, { a: false, c: true }]), { a: true, b: false, c: true });
  assert.deepEqual(usosCompartidos([{ a: true }, { a: true, b: true }], { reponer: true }), { a: false, b: false });
  assert.deepEqual(usosCompartidos([{ a: true }, { a: true, b: true }], { reponer: true, usosCreador: { a: false, b: true } }), { a: false, b: true });
});
test('progresión de clones: nivel, rango y dote deben coincidir', () => {
  assert.equal(PROGRESION_SOMBRA.at(-1).nivel, 20);
  const base = progresionClon({ nivel: 11, rango: 3, dotes: [], pgMax: 80, ca: 18 });
  assert.deepEqual(base, { etapa: 0, nombre: 'Sombra efímera', pg: 1, ca: 10, grado: -1, clase: false, permanencia: 'Un único golpe con arma; desaparece inmediatamente.' });
  const sinRango = progresionClon({ nivel: 20, rango: 2, dotes: ['clon-cuerpo-firme','clon-canalizador','clon-combatiente','clon-veterano','clon-verdadero','clon-trascendente'], pgMax: 80, ca: 18 });
  assert.equal(sinRango.etapa, 0);
  const firme = progresionClon({ nivel: 12, rango: 3, dotes: ['clon-cuerpo-firme'], pgMax: 80, ca: 18 });
  assert.equal(firme.etapa, 1); assert.equal(firme.pg, 20); assert.equal(firme.ca, 13);
  const medio = progresionClon({ nivel: 13, rango: 3, dotes: ['clon-cuerpo-firme','clon-canalizador'], pgMax: 80, ca: 18 });
  assert.equal(medio.etapa, 2); assert.equal(medio.pg, 32); assert.equal(medio.ca, 14); assert.equal(medio.grado, 2);
  const combatiente = progresionClon({ nivel: 15, rango: 3, dotes: ['clon-cuerpo-firme','clon-canalizador','clon-combatiente'], pgMax: 80, ca: 18, gradoMax: 7 });
  assert.equal(combatiente.etapa, 3); assert.equal(combatiente.pg, 48); assert.equal(combatiente.ca, 15); assert.equal(combatiente.grado, 4);
  const veterano = progresionClon({ nivel: 16, rango: 3, dotes: ['clon-cuerpo-firme','clon-canalizador','clon-combatiente','clon-veterano'], pgMax: 80, ca: 18, gradoMax: 8 });
  assert.equal(veterano.etapa, 4); assert.equal(veterano.pg, 56); assert.equal(veterano.ca, 16); assert.equal(veterano.grado, 8); assert.equal(veterano.clase, false);
  const verdadero = progresionClon({ nivel: 18, rango: 4, dotes: ['clon-cuerpo-firme','clon-canalizador','clon-combatiente','clon-veterano','clon-verdadero'], pgMax: 80, ca: 18, gradoMax: 9 });
  assert.equal(verdadero.etapa, 5); assert.equal(verdadero.pg, 64); assert.equal(verdadero.ca, 17); assert.equal(verdadero.grado, 9); assert.equal(verdadero.clase, true);
  const sinAscension = progresionClon({ nivel: 20, rango: 5, dotes: ['clon-cuerpo-firme','clon-canalizador','clon-combatiente','clon-veterano','clon-verdadero','clon-trascendente'], pgMax: 80, ca: 18, gradoMax: 11 });
  assert.equal(sinAscension.etapa, 5, 'Clon trascendente requiere Ascensión trascendente');
  const maximo = progresionClon({ nivel: 20, rango: 5, dotes: ['clon-cuerpo-firme','clon-canalizador','clon-combatiente','clon-veterano','clon-verdadero','clon-trascendente','ascension-trascendente'], pgMax: 80, ca: 18, gradoMax: 11 });
  assert.equal(maximo.etapa, 6); assert.equal(maximo.pg, 72); assert.equal(maximo.ca, 17); assert.equal(maximo.grado, 11); assert.equal(maximo.clase, true);
  const saltoFinal = progresionClon({ nivel: 20, rango: 5, dotes: ['clon-trascendente'], pgMax: 80, ca: 18 });
  assert.equal(saltoFinal.etapa, 0, 'la dote final no puede saltarse la cadena');
  const faltaIntermedia = progresionClon({ nivel: 20, rango: 5,
    dotes: ['clon-cuerpo-firme','clon-canalizador','clon-veterano','clon-verdadero','clon-trascendente'], pgMax: 80, ca: 18 });
  assert.equal(faltaIntermedia.etapa, 2, 'una dote intermedia ausente bloquea todos los escalones posteriores');
});

test('clones verdaderos y creador comparten una Acción, una Acción adicional y una Reacción por ronda', async () => {
  const {
    estadoAccionesCompartidasClon, puedeUsarAccionCompartidaClon, consumirAccionCompartidaClon
  } = await import('../scripts/verbe-clones.js');
  let e = estadoAccionesCompartidasClon(null, { combate: 'combate-a', ronda: 1 });
  assert.equal(puedeUsarAccionCompartidaClon(e, 'accion'), true);
  let r = consumirAccionCompartidaClon(e, 'accion', 'creador');
  assert.equal(r.ok, true); e = r.estado;
  assert.equal(puedeUsarAccionCompartidaClon(e, 'accion'), false);
  assert.equal(puedeUsarAccionCompartidaClon(e, 'adicional'), true);
  r = consumirAccionCompartidaClon(e, 'adicional', 'clon-1');
  assert.equal(r.ok, true); e = r.estado;
  assert.equal(puedeUsarAccionCompartidaClon(e, 'adicional'), false);
  r = consumirAccionCompartidaClon(e, 'reaccion', 'clon-2');
  assert.equal(r.ok, true); e = r.estado;
  assert.equal(puedeUsarAccionCompartidaClon(e, 'reaccion'), false);
  assert.equal(estadoAccionesCompartidasClon(e, { combate: 'combate-a', ronda: 2 }).accion, false);
  assert.equal(estadoAccionesCompartidasClon(e, { combate: 'combate-b', ronda: 1 }).accion, false);
  assert.equal(estadoAccionesCompartidasClon(e, {}).accion, false);
  assert.equal(consumirAccionCompartidaClon(e, 'accion', 'clon-3').ok, false);
});
