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
