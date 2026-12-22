import test from "node:test";
import assert from "node:assert/strict";
import {
  ID_MEDICINA_NATURAL_PF2E, ID_MEDICINA_BATALLA_PF2E, ID_EMPATIAVEGETAL_PF2E, ID_MEDICO_SALA_PF2E,
  ID_ESQUIVA_AGIL_PF2E, ID_IMPRESION_GRUPO_PF2E, ID_IMPRESION_PERFORMANCE_PF2E,
  ID_RECUPERACION_ROBUSTA_PF2E, ID_LUCHADOR_TITANICO_PF2E, ID_TRATAMIENTO_COORDINADO, ID_IMPRESION_COLECTIVA_ORIGINAL, ID_MENTIRA_CAUTIVADORA,
  tieneDotePF2e, tieneDoteOriginal, puedeUsarMedicinaNatural, puedeUsarMedicinaBatalla, puedeUsarRecuperacionRobusta,
  puedeUsarProtocoloAntitoxico, puedeUsarResistenciaAntitoxica,
  limiteCategoriasTamanoManiobra, puedeManiobrarPorTamano, maxPacientesMedicoSala,
  objetivoEsVegetal, puedeUsarEmpatiaVegetal, resultadoMedicinaBatalla, bloqueoMedicinaBatallaActivo, habilidadesTratamiento,
  habilidadTratamientoPredeterminada, actorEncumbrado, puedeEsquivaAgil, puedeUsarBalsamoHerbolario,
  marcarBalsamoHerbolario, limiteImpresionGrupo,
  planObjetivosImpresionGrupo, limiteImpresionPerformance, planObjetivosInfluir, acConEsquivaAgil, esImpresionColectivaOriginal, objetivosMentiraCautivadoraUsados, puedeUsarMentiraCautivadora, siguienteActitudMentiraCautivadora, registrarObjetivoMentiraCautivadora
} from "../scripts/dotes-habilidad.js";

const MOD = "ecos-frontera";
const mega = id => ({
  type: "feat",
  name: id,
  flags: { [MOD]: { doteOriginal: { id, aliases: id === "coloso-polimata"
    ? ["presa-de-coloso", "aptitud-polivalente"]
    : ["desvio-instintivo", "herbolaria-de-campana"] } } }
});
function actor({ feats = [], med = 0, nat = 0, ath = 0, per = 0, prf = 0, hp = 20, size = "med", statuses = [], encumbrance = null } = {}) {
  return {
    items: feats.map(id => ({ type: "feat", flags: { [MOD]: { pf2e: { id } } } })),
    system: {
      skills: { med: { value: med, mod: med * 3 }, nat: { value: nat, mod: nat * 3 }, ath: { value: ath, mod: ath * 3 }, per: { value: per, mod: per * 3 }, prf: { value: prf, mod: prf * 3 } },
      traits: { size },
      attributes: { hp: { value: hp }, ...(encumbrance ? { encumbrance } : {}) }
    },
    statuses: new Set(statuses)
  };
}

test("Medicina de batalla requiere su propia dote y Medicina entrenada", () => {
  assert.equal(puedeUsarMedicinaBatalla(actor({ feats: [ID_MEDICINA_BATALLA_PF2E], med: 1 })), true);
  assert.equal(puedeUsarMedicinaBatalla(actor({ feats: [ID_MEDICINA_BATALLA_PF2E] })), false);
  assert.equal(puedeUsarMedicinaBatalla(actor({ med: 1 })), false);
});

test("Empatía vegetal solo se activa ante plantas u hongos y no concede competencia por sí sola", () => {
  const druida = actor({ feats: [ID_EMPATIAVEGETAL_PF2E] });
  const planta = { system: { details: { type: { value: "plant", subtype: "" } } } };
  const hongo = { system: { details: { type: { value: "fungus" } } } };
  const humanoide = { system: { details: { type: { value: "humanoid" } } } };
  assert.equal(objetivoEsVegetal(planta), true);
  assert.equal(objetivoEsVegetal(hongo), true);
  assert.equal(objetivoEsVegetal(humanoide), false);
  assert.equal(puedeUsarEmpatiaVegetal(druida, planta), true);
  assert.equal(puedeUsarEmpatiaVegetal(druida, hongo), true);
  assert.equal(puedeUsarEmpatiaVegetal(actor(), planta), false);
  assert.equal(druida.system.skills.per.value, 0, "no añade un bono ni competencia de Persuasión");
});

test("Primeros auxilios tácticos resuelve pruebas de habilidad D&D solo con éxito o fallo", () => {
  assert.deepEqual(resultadoMedicinaBatalla(11, 12), { exito: false, dados: 0 });
  assert.deepEqual(resultadoMedicinaBatalla(12, 12), { exito: true, dados: 1 });
  assert.deepEqual(resultadoMedicinaBatalla(12, 12, 1), { exito: true, dados: 1 }, "un 1 natural no anula un total suficiente");
  assert.deepEqual(resultadoMedicinaBatalla(11, 12, 20), { exito: false, dados: 0 }, "un 20 natural no supera por sí solo la CD");
});

test("Primeros auxilios tácticos deja un bloqueo por paciente hasta su Descanso Largo", () => {
  assert.equal(bloqueoMedicinaBatallaActivo({ usada: true, version: 2 }), true);
  assert.equal(bloqueoMedicinaBatallaActivo({ sanadorA: 1000 }), true, "el bloqueo antiguo permanece hasta que el paciente descanse");
  assert.equal(bloqueoMedicinaBatallaActivo(false), false);
  assert.equal(bloqueoMedicinaBatallaActivo({}), false);
});

test("Médico de sala exige Pericia en Medicina y limita el tratamiento conjunto a dos pacientes", () => {
  assert.equal(maxPacientesMedicoSala(actor()), 1);
  assert.equal(maxPacientesMedicoSala(actor({ feats: [ID_MEDICO_SALA_PF2E], med: 1 })), 1);
  assert.equal(maxPacientesMedicoSala(actor({ feats: [ID_MEDICO_SALA_PF2E], med: 2 })), 2);
  assert.equal(maxPacientesMedicoSala(actor({ med: 2 })), 1);
  assert.equal(maxPacientesMedicoSala(actor({ feats: [ID_MEDICO_SALA_PF2E, ID_MEDICINA_NATURAL_PF2E], med: 2, nat: 1 })), 2);
  assert.equal(maxPacientesMedicoSala(actor({ feats: [ID_MEDICO_SALA_PF2E, ID_MEDICINA_NATURAL_PF2E], nat: 2 })), 1);
});

test("Medicina natural solo habilita Naturaleza si la dote y el entrenamiento existen", () => {
  const completo = actor({ feats: [ID_MEDICINA_NATURAL_PF2E], nat: 1 });
  assert.equal(tieneDotePF2e(completo, ID_MEDICINA_NATURAL_PF2E), true);
  assert.equal(puedeUsarMedicinaNatural(completo), true);
  assert.deepEqual(habilidadesTratamiento(completo), ["nat"]);

  const sinEntrenamiento = actor({ feats: [ID_MEDICINA_NATURAL_PF2E] });
  assert.equal(puedeUsarMedicinaNatural(sinEntrenamiento), false);
  assert.deepEqual(habilidadesTratamiento(sinEntrenamiento), []);
});

test("Medicina natural no reemplaza Medicina: ofrece ambas opciones cuando corresponden", () => {
  const ambos = actor({ feats: [ID_MEDICINA_NATURAL_PF2E], med: 1, nat: 2 });
  assert.deepEqual(habilidadesTratamiento(ambos), ["med", "nat"]);
  assert.equal(habilidadTratamientoPredeterminada(ambos, ["med", "nat"]), "nat");
  assert.deepEqual(habilidadesTratamiento(actor({ med: 1 })), ["med"]);
  assert.deepEqual(habilidadesTratamiento(actor(), { kit: true }), ["med"]);
  assert.deepEqual(habilidadesTratamiento(
    actor({ feats: [ID_MEDICINA_NATURAL_PF2E], nat: 1 }), { kit: true }
  ), ["med", "nat"], "con kit y Medicina natural el jugador puede elegir cualquiera de las dos vías");
  assert.deepEqual(habilidadesTratamiento(actor(), { nessa: true }), ["med"]);
});

test("Desvío instintivo aplica D&D y conserva restricciones de la dote antigua", () => {
  const legado = actor({ feats: [ID_ESQUIVA_AGIL_PF2E] });
  assert.equal(tieneDotePF2e(legado, ID_ESQUIVA_AGIL_PF2E), true);
  assert.equal(puedeEsquivaAgil(legado), true);
  assert.equal(puedeEsquivaAgil(legado, { reaccion: true }), false);
  assert.equal(puedeEsquivaAgil(actor()), false);

  const antiguo = actor({ encumbrance: { value: 101, max: 100 } });
  antiguo.items.push({ type: "feat", name: "Esquiva ágil" });
  assert.equal(puedeEsquivaAgil(antiguo), false, "la dote importada conserva la restricción heredada");

  const nuevo = actor({ encumbrance: { value: 101, max: 100 } });
  nuevo.items.push({ type: "feat", name: "Desvío instintivo", flags: { [MOD]: { doteOriginal: { id: "desvio-instintivo" } } } });
  assert.equal(puedeEsquivaAgil(nuevo), true, "el feat original no importa la regla de carga de PF2e");
  assert.equal(puedeEsquivaAgil(actor({ feats: [ID_ESQUIVA_AGIL_PF2E], statuses: ["surprised"] })), false);
  assert.equal(puedeEsquivaAgil(actor({ feats: [ID_ESQUIVA_AGIL_PF2E], hp: 0 })), false);
});

test("Esquiva ágil aplica el +2 solo al cálculo de CA de la tirada disparadora", () => {
  assert.equal(acConEsquivaAgil(17), 19);
  assert.equal(acConEsquivaAgil(17, 3), 20);
  assert.equal(acConEsquivaAgil(null), null);
  assert.equal(acConEsquivaAgil(17, 0), null);
});

test("el requisito de no estar encumbrado detecta estado y sobrecarga", () => {
  assert.equal(actorEncumbrado(actor({ statuses: ["encumbered"] })), true);
  assert.equal(actorEncumbrado(actor({ encumbrance: { value: 101, max: 100 } })), true);
  assert.equal(actorEncumbrado(actor({ encumbrance: { value: 90, max: 100 } })), false);
});

test("Impresión de grupo requiere Persuasión entrenada y amplía el tope con pericia", () => {
  assert.equal(limiteImpresionGrupo(actor()), 0);
  assert.equal(limiteImpresionGrupo(actor({ feats: [ID_IMPRESION_GRUPO_PF2E] })), 0);
  assert.equal(limiteImpresionGrupo(actor({ feats: [ID_IMPRESION_GRUPO_PF2E], per: 1 })), 10);
  assert.equal(limiteImpresionGrupo(actor({ feats: [ID_IMPRESION_GRUPO_PF2E], per: 2 })), 20);
  assert.equal(limiteImpresionGrupo(actor({ feats: [ID_IMPRESION_GRUPO_PF2E], per: 0, med: 2, nat: 2 })), 0);
});

test("Impresión de grupo limita los objetivos, conserva un único blanco sin la dote y no trunca selecciones excesivas", () => {
  const actorSinDote = actor();
  const actorConDote = actor({ feats: [ID_IMPRESION_GRUPO_PF2E], per: 1 });
  const objetivos = Array.from({ length: 11 }, (_, i) => ({ actor: { id: "npc-" + i } }));
  const sinDote = planObjetivosImpresionGrupo(actorSinDote, objetivos);
  assert.equal(sinDote.ok, true);
  assert.equal(sinDote.usaGrupo, false);
  assert.equal(sinDote.objetivos.length, 1);
  const dos = planObjetivosImpresionGrupo(actorConDote, objetivos.slice(0, 2));
  assert.equal(dos.ok, true);
  assert.equal(dos.usaGrupo, true);
  assert.equal(dos.objetivos.length, 2);
  const excesivo = planObjetivosImpresionGrupo(actorConDote, objetivos);
  assert.deepEqual({ ok: excesivo.ok, motivo: excesivo.motivo, limite: excesivo.limite }, {
    ok: false, motivo: "supera_limite", limite: 10
  });
  const expertise = actor({ feats: [ID_IMPRESION_GRUPO_PF2E], per: 2 });
  assert.equal(planObjetivosImpresionGrupo(expertise, objetivos.concat(
    Array.from({ length: 9 }, (_, i) => ({ actor: { id: "npc-extra-" + i } }))
  )).objetivos.length, 20);
});

test("Interpretación impresionante permite Influir con Performance y públicos por duración", () => {
  const sinDote = actor({ prf: 1 });
  const conDote = actor({ feats: [ID_IMPRESION_PERFORMANCE_PF2E], prf: 1 });
  assert.equal(limiteImpresionPerformance(sinDote, 10), 0);
  assert.equal(limiteImpresionPerformance(actor({ feats: [ID_IMPRESION_PERFORMANCE_PF2E] }), 10), 0);
  assert.equal(limiteImpresionPerformance(conDote, 9), 0);
  assert.equal(limiteImpresionPerformance(conDote, 10), 10);
  assert.equal(limiteImpresionPerformance(conDote, 60), 20);
  assert.equal(limiteImpresionPerformance(conDote, 120), 50);

  const porNombre = actor({ prf: 1 });
  porNombre.items.push({ type: "feat", name: "Interpretación impresionante" });
  assert.equal(limiteImpresionPerformance(porNombre, 10), 10,
    "las fichas antiguas mantienen la función si solo conservan el nombre traducido");

  const porNombreOriginal = actor({ prf: 1 });
  porNombreOriginal.items.push({ type: "feat", name: "Impressive Performance" });
  assert.equal(limiteImpresionPerformance(porNombreOriginal, 10), 10,
    "también reconoce el nombre original inglés exacto");
  const publicos = Array.from({ length: 21 }, (_, i) => ({ actor: { id: "audience-" + i } }));
  assert.equal(planObjetivosInfluir(conDote, publicos.slice(0, 10), { habilidad: "prf", minutos: 10 }).usaGrupo, true);
  assert.equal(planObjetivosInfluir(conDote, publicos.slice(0, 20), { habilidad: "prf", minutos: 60 }).objetivos.length, 20);
  assert.equal(planObjetivosInfluir(conDote, publicos, { habilidad: "prf", minutos: 60 }).motivo, "supera_limite");
  assert.equal(planObjetivosInfluir(conDote, publicos, { habilidad: "per" }).usaGrupo, false);
});


test("Medicina natural reconoce dotes importadas sin metadatos PF2e y conserva el requisito de Naturaleza entrenada", () => {
  const porNombre = actor({ feats: [] , nat: 1 });
  porNombre.items.push({ type: "feat", name: "Medicina natural", system: { identifier: "natural-medicine" } });
  assert.equal(tieneDotePF2e(porNombre, ID_MEDICINA_NATURAL_PF2E), true);
  assert.deepEqual(habilidadesTratamiento(porNombre), ["nat"]);

  const porNombreOriginal = actor({ nat: 1 });
  porNombreOriginal.items.push({ type: "feat", name: "Dote de habilidad", flags: { babele: { originalName: "Natural Medicine" } } });
  assert.equal(puedeUsarMedicinaNatural(porNombreOriginal), true);

  const sinNaturaleza = actor();
  sinNaturaleza.items.push({ type: "feat", name: "Medicina natural" });
  assert.equal(puedeUsarMedicinaNatural(sinNaturaleza), false, "la dote no concede por sí sola competencia en Naturaleza");
  assert.deepEqual(habilidadesTratamiento(sinNaturaleza), []);
});

test("Battle Medicine reconoce el nombre localizado aunque se haya perdido el ID del importador", () => {
  const sanador = actor({ med: 1 });
  sanador.items.push({ type: "feat", name: "Medicina de batalla" });
  assert.equal(puedeUsarMedicinaBatalla(sanador), true);
});

test("Recuperación robusta heredada conserva la cadena D&D completa con Pericia en Medicina", () => {
  const antigua = actor({ feats: [ID_RECUPERACION_ROBUSTA_PF2E], med: 2 });
  assert.equal(puedeUsarProtocoloAntitoxico(antigua), true,
    "el Item PF2e antiguo concede el equivalente base cuando conserva Pericia");
  assert.equal(puedeUsarResistenciaAntitoxica(antigua), true,
    "el mismo Item antiguo conserva el equivalente avanzado");
  assert.equal(puedeUsarRecuperacionRobusta(antigua), true);

  const sinPericia = actor({ feats: [ID_RECUPERACION_ROBUSTA_PF2E], med: 1 });
  assert.equal(puedeUsarProtocoloAntitoxico(sinPericia), false);
  assert.equal(puedeUsarResistenciaAntitoxica(sinPericia), false);
});

test("Recuperación robusta requiere Pericia en Medicina y no bonifica otras curaciones", () => {
  const medico = actor({ feats: [ID_RECUPERACION_ROBUSTA_PF2E], med: 2 });
  assert.equal(puedeUsarRecuperacionRobusta(medico), true);
  assert.equal(puedeUsarRecuperacionRobusta(actor({ feats: [ID_RECUPERACION_ROBUSTA_PF2E], med: 1 })), false);
  const porNombre = actor({ med: 2 });
  porNombre.items.push({ type: "feat", name: "Medicina robusta" });
  assert.equal(puedeUsarRecuperacionRobusta(porNombre), true);
});

test("Luchador titánico amplía las maniobras a dos tamaños y a tres con Pericia en Atletismo", () => {
  const base = actor({ size: "med" });
  const entrenado = actor({ feats: [ID_LUCHADOR_TITANICO_PF2E], ath: 1, size: "med" });
  const experto = actor({ feats: [ID_LUCHADOR_TITANICO_PF2E], ath: 2, size: "med" });
  assert.equal(limiteCategoriasTamanoManiobra(base), 1);
  assert.equal(limiteCategoriasTamanoManiobra(entrenado), 2);
  assert.equal(limiteCategoriasTamanoManiobra(experto), 3);
  assert.equal(puedeManiobrarPorTamano(entrenado, actor({ size: "huge" })), true);
  assert.equal(puedeManiobrarPorTamano(entrenado, actor({ size: "grg" })), false);
  assert.equal(puedeManiobrarPorTamano(experto, actor({ size: "grg" })), true);
  assert.equal(puedeManiobrarPorTamano(base, actor({ size: "huge" })), false);
  assert.equal(limiteCategoriasTamanoManiobra(actor({ feats: [ID_LUCHADOR_TITANICO_PF2E], size: "med" })), 1,
    "la dote sin Atletismo entrenado no concede el beneficio");
});

test("los cuatro feats originales se reconocen por sus IDs propios, sin metadatos PF2e", () => {
  const herbolario = actor({ nat: 1 });
  herbolario.items.push({ type: "feat", flags: { [MOD]: { doteOriginal: { id: "herbolaria-de-campana" } } } });
  assert.equal(puedeUsarMedicinaNatural(herbolario), true);
  assert.deepEqual(habilidadesTratamiento(herbolario), ["nat"],
    "Herbolaria de campaña debe habilitar Curar con Naturaleza sin Medicina ni kit");
  assert.equal(habilidadTratamientoPredeterminada(herbolario, ["nat"]), "nat");

  const herbolarioSinNaturaleza = actor();
  herbolarioSinNaturaleza.items.push({ type: "feat", flags: { [MOD]: { doteOriginal: { id: "herbolaria-de-campana" } } } });
  assert.equal(puedeUsarMedicinaNatural(herbolarioSinNaturaleza), false);
  assert.deepEqual(habilidadesTratamiento(herbolarioSinNaturaleza), [],
    "la dote no concede competencia en Naturaleza ni sustituye el entrenamiento");

  const sanitario = actor({ med: 1 });
  sanitario.items.push({ type: "feat", flags: { [MOD]: { doteOriginal: { id: "primeros-auxilios-tacticos" } } } });
  assert.equal(puedeUsarMedicinaBatalla(sanitario), true);

  const druida = actor();
  druida.items.push({ type: "feat", flags: { [MOD]: { doteOriginal: { id: "susurros-de-la-hojarasca" } } } });
  const planta = { system: { details: { type: { value: "plant" } } } };
  assert.equal(puedeUsarEmpatiaVegetal(druida, planta), true);
});

test("Protocolo antitóxico y Resistencia antitóxica reconocen los feats originales y respetan la cadena", () => {
  const medica = actor({ med: 1 });
  medica.items.push({ type: "feat", flags: { [MOD]: { doteOriginal: { id: "protocolo-antitoxico" } } } });
  assert.equal(tieneDoteOriginal(medica, "protocolo-antitoxico"), true);
  assert.equal(puedeUsarProtocoloAntitoxico(medica), true);
  assert.equal(puedeUsarResistenciaAntitoxica(medica), false);

  const avanzadaSinBase = actor({ med: 2 });
  avanzadaSinBase.items.push({ type: "feat", flags: { [MOD]: { doteOriginal: { id: "resistencia-antitoxica" } } } });
  assert.equal(puedeUsarResistenciaAntitoxica(avanzadaSinBase), false);

  avanzadaSinBase.items.push({ type: "feat", flags: { [MOD]: { doteOriginal: { id: "protocolo-antitoxico" } } } });
  assert.equal(puedeUsarResistenciaAntitoxica(avanzadaSinBase), true);

  const sinPericia = actor({ med: 1 });
  sinPericia.items.push(...avanzadaSinBase.items);
  assert.equal(puedeUsarResistenciaAntitoxica(sinPericia), false);
});

test("Presa de coloso y Dominio de colosos solo amplían apresar y empujar", () => {
  const base = actor({ ath: 1, size: "med" });
  base.items.push({ type: "feat", flags: { [MOD]: { doteOriginal: { id: "presa-de-coloso" } } } });
  assert.equal(limiteCategoriasTamanoManiobra(base), 2);
  assert.equal(puedeManiobrarPorTamano(base, actor({ size: "huge" }), "grapple"), true);
  assert.equal(puedeManiobrarPorTamano(base, actor({ size: "huge" }), "shove"), true);
  assert.equal(puedeManiobrarPorTamano(base, actor({ size: "huge" }), "trip"), false);
  assert.equal(puedeManiobrarPorTamano(base, actor({ size: "huge" }), "disarm"), false);
  assert.equal(puedeManiobrarPorTamano(base, actor({ size: "grg" }), "grapple"), false);

  base.items.push({ type: "feat", flags: { [MOD]: { doteOriginal: { id: "dominio-de-colosos" } } } });
  base.system.skills.ath.value = 2;
  assert.equal(limiteCategoriasTamanoManiobra(base), 3);
  assert.equal(puedeManiobrarPorTamano(base, actor({ size: "grg" }), "grapple"), true);
});



test("Tratamiento coordinado solo amplía a dos pacientes con Medicina y Pericia", () => {
  const medicoDnd = actor({ med: 2 });
  medicoDnd.items.push({ type: "feat", flags: { [MOD]: { doteOriginal: { id: ID_TRATAMIENTO_COORDINADO } } } });
  assert.equal(maxPacientesMedicoSala(medicoDnd, "med"), 2);
  assert.equal(maxPacientesMedicoSala(medicoDnd, "nat"), 1,
    "Herbolaria de campaña no habilita tratar a dos pacientes con Naturaleza");
  assert.equal(maxPacientesMedicoSala(actor({ med: 1, feats: [ID_MEDICO_SALA_PF2E] }), "med"), 1,
    "el Item Ward Medic heredado conserva el requisito de Pericia");
  assert.equal(maxPacientesMedicoSala(actor({ med: 2, feats: [ID_MEDICO_SALA_PF2E] }), "med"), 2,
    "compatibilidad temporal con el Item Ward Medic ya concedido");
  assert.equal(maxPacientesMedicoSala(actor({ med: 2 }), "med"), 1);
});

test("Impresión colectiva usa PB + Carisma, exige Persuasión y se recupera por flag", () => {
  const actorDnd = {
    items: [{ type: "feat", flags: { [MOD]: { doteOriginal: { id: ID_IMPRESION_COLECTIVA_ORIGINAL } } } }],
    system: { skills: { per: { value: 1 } }, attributes: { prof: 4 }, abilities: { cha: { mod: 2 } } },
    flags: {},
    getFlag(mod, key) { return this.flags?.[mod]?.[key]; }
  };
  assert.equal(esImpresionColectivaOriginal(actorDnd), true);
  assert.equal(limiteImpresionGrupo(actorDnd), 6);
  const tokens = Array.from({ length: 6 }, (_, i) => ({ actor: { id: "npc-" + i } }));
  const plan = planObjetivosInfluir(actorDnd, tokens, { habilidad: "per" });
  assert.equal(plan.ok, true);
  assert.equal(plan.usaGrupo, true);
  assert.equal(plan.objetivos.length, 6);
  const demasiados = planObjetivosInfluir(actorDnd, [...tokens, { actor: { id: "npc-6" } }], { habilidad: "per" });
  assert.equal(demasiados.ok, false);
  assert.equal(demasiados.motivo, "supera_limite");

  actorDnd.flags[MOD] = { impresionColectivaUsada: true };
  assert.equal(limiteImpresionGrupo(actorDnd), 0,
    "el beneficio original no se puede volver a usar antes del Descanso Largo");
  assert.equal(planObjetivosInfluir(actorDnd, tokens, { habilidad: "per" }).limite, 0);

  const nombreLocalizado = actor({ per: 1 });
  nombreLocalizado.items.push({ type: "feat", name: "Impresión de grupo" });
  assert.equal(tieneDotePF2e(nombreLocalizado, ID_IMPRESION_GRUPO_PF2E), true,
    "la ficha antigua debe conservar la detección aunque solo quede el nombre traducido");
  assert.equal(limiteImpresionGrupo(nombreLocalizado), 10);

  const legacy = actor({ feats: [ID_IMPRESION_GRUPO_PF2E], per: 1 });
  assert.equal(limiteImpresionGrupo(legacy), 10,
    "el Item PF2e antiguo mantiene compatibilidad sin convertir su escala a PB + Carisma");
  const legacyExpert = actor({ feats: [ID_IMPRESION_GRUPO_PF2E], per: 2 });
  assert.equal(limiteImpresionGrupo(legacyExpert), 20);
});


test("Mentira cautivadora requiere el feat D&D, Engaño competente y un NPC no usado", () => {
  const personaje = {
    type: "character",
    items: [{ type: "feat", flags: { [MOD]: { doteOriginal: { id: ID_MENTIRA_CAUTIVADORA } } } }],
    system: { skills: { dec: { value: 1 } } },
    flags: {},
    getFlag(mod, key) { return this.flags?.[mod]?.[key]; }
  };
  const npc = { id: "guardia-1", type: "npc" };
  assert.deepEqual(objetivosMentiraCautivadoraUsados(personaje), []);
  assert.equal(puedeUsarMentiraCautivadora(personaje, npc, "hostil"), true);
  assert.equal(puedeUsarMentiraCautivadora(personaje, npc, "indiferente"), true);
  assert.equal(puedeUsarMentiraCautivadora(personaje, npc, "amistoso"), false);
  assert.equal(puedeUsarMentiraCautivadora(personaje, { ...npc, type: "character" }, "hostil"), false);

  personaje.system.skills.dec.value = 0;
  assert.equal(puedeUsarMentiraCautivadora(personaje, npc, "hostil"), false,
    "la dote no concede competencia en Engaño");
  personaje.system.skills.dec.value = 1;
  personaje.flags[MOD] = { mentiraCautivadoraUsados: ["guardia-1"] };
  assert.deepEqual(objetivosMentiraCautivadoraUsados(personaje), ["guardia-1"]);
  assert.equal(puedeUsarMentiraCautivadora(personaje, npc, "hostil"), false,
    "no se aplica dos veces al mismo NPC antes del Descanso Largo");

  const sinDatoDeEngano = { ...personaje, system: { skills: {} }, flags: {} };
  assert.equal(puedeUsarMentiraCautivadora(sinDatoDeEngano, npc, "hostil"), false,
    "un registro de competencia ausente no debe interpretarse como competente");
  const sinDote = { ...personaje, items: [], flags: {} };
  assert.equal(puedeUsarMentiraCautivadora(sinDote, npc, "hostil"), false);
});

test("Mentira cautivadora solo sube un escalón y registra objetivos sin duplicarlos", () => {
  assert.equal(siguienteActitudMentiraCautivadora("hostil"), "indiferente");
  assert.equal(siguienteActitudMentiraCautivadora("indiferente"), "amistoso");
  assert.equal(siguienteActitudMentiraCautivadora("amistoso"), null);
  assert.equal(siguienteActitudMentiraCautivadora("desconocido"), null);
  assert.deepEqual(registrarObjetivoMentiraCautivadora([], "guardia-1"), ["guardia-1"]);
  assert.deepEqual(registrarObjetivoMentiraCautivadora(["guardia-1"], "guardia-1"), ["guardia-1"]);
  assert.deepEqual(registrarObjetivoMentiraCautivadora(["guardia-1"], "mercader-2"), ["guardia-1", "mercader-2"]);
});

test("Coloso Polímata conserva la maniobra de tamaño y la aptitud versátil en una sola dote D&D", () => {
  const actorBase = actor({ ath: 1 });
  actorBase.items.push(mega("coloso-polimata"));
  assert.equal(limiteCategoriasTamanoManiobra(actorBase), 2);
  assert.equal(puedeManiobrarPorTamano(actorBase, { system: { traits: { size: "huge" } } }, "grapple"), true);
  assert.equal(puedeManiobrarPorTamano(actorBase, { system: { traits: { size: "grg" } } }, "shove"), false);
  actorBase.system.skills.ath.value = 2;
  assert.equal(limiteCategoriasTamanoManiobra(actorBase), 3);
  assert.equal(puedeManiobrarPorTamano(actorBase, { system: { traits: { size: "grg" } } }, "grapple"), true);
  assert.equal(tieneDoteOriginal(actorBase, "presa-de-coloso"), true);
  assert.equal(tieneDoteOriginal(actorBase, "aptitud-polivalente"), true);
});

test("Guardiana del Brezal conserva evasión y Herbolaria y añade tratamiento conjunto", () => {
  const odonata = actor({ nat: 2, encumbrance: { encumbered: true, value: 90, max: 60 } });
  odonata.items.push(mega("guardiana-del-brezal"));
  assert.equal(puedeEsquivaAgil(odonata), true, "la dote nueva mantiene el desvío aunque la ficha esté encumbrada");
  assert.equal(puedeUsarMedicinaNatural(odonata), true);
  assert.deepEqual(habilidadesTratamiento(odonata), ["nat"]);
  assert.equal(maxPacientesMedicoSala(odonata, "nat"), 2, "Pericia en Naturaleza permite tratar dos pacientes con una prueba");
  assert.equal(tieneDoteOriginal(odonata, "desvio-instintivo"), true);
  assert.equal(tieneDoteOriginal(odonata, "herbolaria-de-campana"), true);
});

test("el cataplasma del Brezal solo puede gastarse una vez por día de campaña", async () => {
  const odonata = actor({ nat: 1 });
  odonata.items.push(mega("guardiana-del-brezal"));
  odonata.flags = { [MOD]: {} };
  odonata.setFlag = async (scope, key, value) => {
    odonata.flags[scope] ??= {};
    odonata.flags[scope][key] = value;
  };
  assert.equal(puedeUsarBalsamoHerbolario(odonata, 86400), true);
  assert.equal(await marcarBalsamoHerbolario(odonata, 86400), true);
  assert.equal(puedeUsarBalsamoHerbolario(odonata, 86400 + 3600), false);
  assert.equal(puedeUsarBalsamoHerbolario(odonata, 172800), true);
});
