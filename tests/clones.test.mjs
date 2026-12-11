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
  assert.deepEqual(limitesClones(c, { dotes: ['clon-economico', 'clon-cuerpo-firme', 'clon-canalizador', 'clon-multiple'], etapa: 2 }), { copias: 2, minimo: 1, descuento: 1 });
  assert.deepEqual(limitesClones(c, { dotes: ['clon-economico', 'clon-multiple'], etapa: 2, competencia: 3 }), { copias: 1, minimo: 1, descuento: 1 });
  assert.deepEqual(limitesClones(c, { dotes: ['clon-economico'], etapa: 5 }), { copias: 1, minimo: 2, descuento: 0 });
  const sendaLegion = ['clon-cuerpo-firme','clon-canalizador','clon-combatiente','clon-veterano','clon-verdadero','clon-economico','clon-multiple','clon-legion'];
  assert.equal(limitesClones(c, { dotes: sendaLegion, competencia: 4, etapa: 5 }).copias, 3);
  assert.equal(limitesClones(c, { dotes: ['clon-legion'], competencia: 4, etapa: 5 }).copias, 1, 'Legión no salta los requisitos previos');
  assert.equal(limitesClones(clonDe({ id: 'forma-clon-tierra' }), { dotes: ['clon-legion'], competencia: 4, etapa: 5 }).copias, 1);
  const masivos = clonDe({ id: 'forma-clones-masivos' });
  assert.equal(limitesClones(masivos, { etapa: 0 }).copias, 1);
  assert.equal(limitesClones(masivos, { etapa: 2, dotes: ['clon-cuerpo-firme','clon-canalizador','clon-economico','clon-multiple'] }).copias, 2);
  assert.equal(limitesClones(masivos, { etapa: 3 }).copias, 2);
  assert.equal(limitesClones(masivos, { etapa: 4, dotes: ['clon-legion'], competencia: 5 }).copias, 2);
  assert.equal(limitesClones(masivos, { etapa: 5, dotes: [...sendaLegion], competencia: 5 }).copias, 3);
  const limVerdadero = limitesClones(c, { dotes: ['clon-economico','clon-multiple'], etapa: 5 });
  assert.equal(limVerdadero.minimo, 2); assert.equal(limVerdadero.descuento, 0);
  assert.match(repartoClones({ copias: 1, verbe: 1 }, { disponible: 10, limites: limVerdadero }).motivo, /al menos 2/);
  const lim = limitesClones(c, { dotes: ['clon-cuerpo-firme','clon-canalizador','clon-economico','clon-multiple'], etapa: 2 });
  assert.deepEqual(repartoClones({ copias: 2, verbe: 5 }, { disponible: 10, limites: lim }), { ok: true, copias: 2, verbe: 5, total: 10 });
  assert.match(repartoClones({ copias: 2, verbe: 6 }, { disponible: 10, limites: lim }).motivo, /pide 12/);
  assert.match(repartoClones({ copias: 3, verbe: 2 }, { disponible: 10, limites: lim }).motivo, /de 1 a 2/);
  assert.deepEqual(repartoClones({ copias: 1, verbe: 1 }, { disponible: 10, limites: lim }), { ok: true, copias: 1, verbe: 1, total: 1 }, 'Clon económico reduce el mínimo a 1 antes de la etapa verdadera');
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
  const { valorRecursoCompartido, usosCompartidos, puedeReponerRecursosClon, actividadPermitidaPorEtapa } = await import('../scripts/verbe-clones.js');
  assert.equal(valorRecursoCompartido([4, 2, 3]), 2);
  assert.equal(valorRecursoCompartido([0, 2, 3]), 0);
  // Poner un recurso al máximo manualmente nunca repone los clones: prevalece el saldo menor.
  assert.equal(valorRecursoCompartido([5, 2, 3], { valorCreador: 5 }), 2);
  assert.equal(puedeReponerRecursosClon({ descansoCompletado: false, actorEsCreador: true }), false);
  assert.equal(puedeReponerRecursosClon({ descansoCompletado: true, actorEsCreador: false }), false);
  assert.equal(puedeReponerRecursosClon({ descansoCompletado: true, actorEsCreador: true }), true);
  assert.equal(valorRecursoCompartido([1, 0], { descansoCompletado: true, actorEsCreador: true, valorCreador: 4 }), 4);
  assert.equal(valorRecursoCompartido([1, 0], { descansoCompletado: true, actorEsCreador: false, valorCreador: 4 }), 0);
  assert.deepEqual(usosCompartidos([{ a: true, b: false }, { a: false, c: true }]), { a: true, b: false, c: true });
  assert.deepEqual(usosCompartidos([{ a: false }, { a: true, b: true }]), { a: true, b: true });
  assert.deepEqual(usosCompartidos([{ a: true }, { a: true, b: true }], { descansoCompletado: true, actorEsCreador: true, usosCreador: { a: false, b: false } }), { a: false, b: false });
  assert.equal(actividadPermitidaPorEtapa({ etapa: 0, tipoItem: "weapon" }), true);
  assert.equal(actividadPermitidaPorEtapa({ etapa: 0, tipoItem: "feat", esTecnicaVerbe: true, grado: 0 }), false);
  assert.equal(actividadPermitidaPorEtapa({ etapa: 1, tipoItem: "weapon" }), true);
  assert.equal(actividadPermitidaPorEtapa({ etapa: 1, tipoItem: "spell", esTecnicaVerbe: true, grado: 0 }), false);
  assert.equal(actividadPermitidaPorEtapa({ etapa: 2, tipoItem: "feat", esTecnicaVerbe: true, grado: 2 }), true);
  assert.equal(actividadPermitidaPorEtapa({ etapa: 2, tipoItem: "feat", esTecnicaVerbe: true, grado: 3 }), false);
  assert.equal(actividadPermitidaPorEtapa({ etapa: 4, tipoItem: "feat", esTecnicaVerbe: true, grado: 8 }), true);
  assert.equal(actividadPermitidaPorEtapa({ etapa: 4, tipoItem: "feat", esTecnicaVerbe: true, grado: 9 }), false);
  assert.equal(actividadPermitidaPorEtapa({ etapa: 5, tipoItem: "feat" }), true);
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
  const maximo = progresionClon({ nivel: 20, rango: 5, dotes: ['clon-cuerpo-firme','clon-canalizador','clon-combatiente','clon-veterano','clon-verdadero','clon-trascendente'], pgMax: 80, ca: 18, gradoMax: 11 });
  assert.equal(maximo.etapa, 6); assert.equal(maximo.pg, 72); assert.equal(maximo.ca, 17); assert.equal(maximo.grado, 11); assert.equal(maximo.clase, true);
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

test('la progresión de sombra exige nivel, rango y toda la cadena previa', async () => {
  const { progresionClon } = await import('../scripts/verbe-clones.js');
  const dotes = ['clon-cuerpo-firme','clon-canalizador','clon-combatiente','clon-veterano','clon-verdadero','clon-trascendente'];
  const full = (nivel, rango, owned) => progresionClon({ nivel, rango, dotes: owned, pgMax: 40, ca: 18, gradoMax: 11 });
  assert.equal(full(20, 5, dotes).etapa, 6);
  assert.equal(full(20, 5, dotes.slice(1)).etapa, 0, 'no salta Cuerpo de sombra');
  assert.equal(full(20, 5, dotes.slice(0, 4)).etapa, 4, 'sin Clon verdadero no copia rasgos de clase');
  assert.equal(full(17, 5, dotes).etapa, 4, 'no adelanta nivel 18');
  assert.equal(full(20, 3, dotes).etapa, 4, 'no adelanta rango Legendario');
  assert.equal(full(12, 3, dotes).etapa, 1);
});
