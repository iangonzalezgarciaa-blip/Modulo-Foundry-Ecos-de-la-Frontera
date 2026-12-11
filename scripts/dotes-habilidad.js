/**
 * Adaptaciones de las dotes de habilidad PF2e elegidas por los jugadores.
 * Funciones puras compartidas por los flujos de campaña y el runtime de combate.
 */
const MOD = "ecos-frontera";

function itemsDe(actor) {
  const items = actor?.items;
  if (Array.isArray(items)) return items;
  if (Array.isArray(items?.contents)) return items.contents;
  if (typeof items?.values === "function") return [...items.values()];
  return [];
}

export function tieneDotePF2e(actor, id) {
  if (!actor || !id) return false;
  return itemsDe(actor).some(item => item?.type === "feat"
    && (item.flags?.[MOD]?.pf2e?.id ?? item.getFlag?.(MOD, "pf2e")?.id) === id);
}

export const ID_MEDICINA_NATURAL_PF2E = "WC4xLBGmBsdOdHWu";
export const ID_MEDICO_SALA_PF2E = "8c61nOIr5AM3KxZi";
export const ID_MEDICINA_BATALLA_PF2E = "wYerMk6F1RZb0Fwt";
export const ID_EMPATIAVEGETAL_PF2E = "ahyQpMVDIqhvXkQ4";
export const ID_ESQUIVA_AGIL_PF2E = "dNH8OHEvx3vI9NBQ";
export const ID_IMPRESION_GRUPO_PF2E = "KpFetnUqTiweypZk";
export const ID_IMPRESION_PERFORMANCE_PF2E = "xqAdXRd2gSQcqp5E";

/** Capacidad equivalente de Impresión de grupo: entrenado 10 objetivos, pericia/expertise 20 en D&D. */
export function limiteImpresionGrupo(actor) {
  if (!tieneDotePF2e(actor, ID_IMPRESION_GRUPO_PF2E)) return 0;
  const rango = Number(actor?.system?.skills?.per?.value) || 0;
  if (rango < 1) return 0;
  return rango >= 2 ? 20 : 10;
}

/** Impressive Performance: sustituye Diplomacia por Performance y amplía el público según duración. */
export function limiteImpresionPerformance(actor, minutos = 10) {
  if (!tieneDotePF2e(actor, ID_IMPRESION_PERFORMANCE_PF2E)
      || Number(actor?.system?.skills?.prf?.value) < 1) return 0;
  const tiempo = Number(minutos) || 0;
  return tiempo >= 120 ? 50 : tiempo >= 60 ? 20 : tiempo >= 10 ? 10 : 0;
}

/** Selección segura para Influir: sin la dote adecuada conserva un objetivo; no trunca grupos. */
export function planObjetivosInfluir(actor, tokens = [], { habilidad = "per", minutos = 10 } = {}) {
  const seleccionados = [...(tokens ?? [])].filter(token => token?.actor && token.actor !== actor);
  const limite = habilidad === "per" ? limiteImpresionGrupo(actor)
    : habilidad === "prf" ? limiteImpresionPerformance(actor, minutos) : 0;
  if (!seleccionados.length) return { ok: false, motivo: "sin_objetivos", limite, objetivos: [] };
  if (limite > 0 && seleccionados.length > limite) {
    return { ok: false, motivo: "supera_limite", limite, objetivos: [] };
  }
  const usaGrupo = limite > 0 && seleccionados.length > 1;
  return { ok: true, limite, usaGrupo, objetivos: usaGrupo ? seleccionados : [seleccionados[0]] };
}

/** Compatibilidad pública: alias del plan de selección de Impresión de grupo (Persuasión). */
export function planObjetivosImpresionGrupo(actor, tokens = []) {
  return planObjetivosInfluir(actor, tokens, { habilidad: "per" });
}

/** La dote solo habilita Nature en lugar de Medicine si Naturaleza está entrenada. */
export function puedeUsarMedicinaNatural(actor) {
  return tieneDotePF2e(actor, ID_MEDICINA_NATURAL_PF2E)
    && Number(actor?.system?.skills?.nat?.value) >= 1;
}

/** Ward Medic: la adaptación D&D permite tratar dos pacientes con una tirada compartida si el sanador tiene Pericia en Medicina. */
export function maxPacientesMedicoSala(actor) {
  return tieneDotePF2e(actor, ID_MEDICO_SALA_PF2E)
    && Number(actor?.system?.skills?.med?.value) >= 2 ? 2 : 1;
}

/** Medicina de batalla requiere la dote PF2e y competencia real en Medicina. El kit se valida aparte. */
export function puedeUsarMedicinaBatalla(actor) {
  return tieneDotePF2e(actor, ID_MEDICINA_BATALLA_PF2E)
    && Number(actor?.system?.skills?.med?.value) >= 1;
}

/** Reconoce solo tipos vegetales u hongos declarados en la ficha, no nombres ni apariencia del token. */
export function objetivoEsVegetal(objetivo) {
  const actor = objetivo?.actor ?? objetivo;
  if (!actor) return false;
  const tipoBruto = actor.system?.details?.type ?? actor.system?.type ?? {};
  const tipo = typeof tipoBruto === "string" ? { value: tipoBruto } : tipoBruto;
  const valores = [
    tipoBruto, tipo?.value, tipo?.subtype, tipo?.custom, actor.system?.details?.creatureType
  ].filter(Boolean).join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return /(^|[^a-z])(plant|plants|vegetal|vegetales|fungus|fungi|hongo|hongos|mushroom|mushrooms)([^a-z]|$)/.test(valores);
}

/** Plant Empathy solo habilita comunicación narrativa con plantas y hongos. No añade un bono a Persuasión. */
export function puedeUsarEmpatiaVegetal(actor, objetivo) {
  return tieneDotePF2e(actor, ID_EMPATIAVEGETAL_PF2E) && objetivoEsVegetal(objetivo);
}

/** Resolución de la adaptación D&D: un fallo crítico no cura; +5 o 20 natural es éxito crítico. */
export function resultadoMedicinaBatalla(total, cd, natural = null) {
  const t = Number(total), dificultad = Number(cd), n = Number(natural);
  if (!Number.isFinite(t) || !Number.isFinite(dificultad)) {
    return { exito: false, critico: false, dados: 0 };
  }
  // En D&D 5e un 1 natural no falla automáticamente una prueba de habilidad.
  const exito = t >= dificultad;
  const critico = exito && (n === 20 || t >= dificultad + 5);
  return { exito, critico, dados: exito ? (critico ? 2 : 1) : 0 };
}

/** El bloqueo se almacena por pareja sanador/paciente, con hora de juego en segundos. */
export function bloqueoMedicinaBatallaActivo(bloqueos, sanadorId, ahora) {
  const vence = Number(bloqueos?.[sanadorId]) || 0;
  return vence > (Number(ahora) || 0);
}

/** Opciones para el procedimiento de tratamiento de heridas de la campaña. */
export function habilidadesTratamiento(actor, { nessa = false, kit = false } = {}) {
  const resultado = [];
  if (Number(actor?.system?.skills?.med?.value) >= 1 || nessa || kit) resultado.push("med");
  if (puedeUsarMedicinaNatural(actor)) resultado.push("nat");
  return resultado;
}

export function habilidadTratamientoPredeterminada(actor, opciones = []) {
  const disponibles = Array.isArray(opciones) ? opciones : [];
  return [...disponibles].sort((a, b) =>
    Number(actor?.system?.skills?.[b]?.total ?? actor?.system?.skills?.[b]?.mod ?? 0)
      - Number(actor?.system?.skills?.[a]?.total ?? actor?.system?.skills?.[a]?.mod ?? 0)
  )[0] ?? "med";
}

export function actorEncumbrado(actor) {
  if (actor?.statuses?.has?.("encumbered")) return true;
  const carga = actor?.system?.attributes?.encumbrance;
  if (carga?.encumbered === true) return true;
  const valor = Number(carga?.value), maximo = Number(carga?.max);
  return Number.isFinite(valor) && Number.isFinite(maximo) && maximo > 0 && valor > maximo;
}

/** Esquiva ágil exige dote, no estar encumbered y conservar la capacidad de reaccionar. */
export function puedeEsquivaAgil(actor, turno = null) {
  if (!tieneDotePF2e(actor, ID_ESQUIVA_AGIL_PF2E) || actorEncumbrado(actor)) return false;
  const estados = actor?.statuses;
  if (["surprised", "acechado", "incapacitated", "unconscious", "stunned", "paralyzed"]
    .some(estado => estados?.has?.(estado))) return false;
  if (Number(actor?.system?.attributes?.hp?.value) <= 0) return false;
  return turno?.reaccion !== true;
}

/** Aumenta la CA solo para la resolución del ataque que disparó la reacción. */
export function acConEsquivaAgil(ca, bonus = 2) {
  if (ca === null || ca === undefined || ca === "") return null;
  const valor = Number(ca), extra = Number(bonus);
  if (!Number.isFinite(valor) || !Number.isFinite(extra) || extra <= 0) return null;
  return valor + extra;
}
