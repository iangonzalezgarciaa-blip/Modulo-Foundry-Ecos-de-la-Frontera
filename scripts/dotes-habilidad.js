/**
 * Adaptaciones de las dotes de habilidad PF2e elegidas por los jugadores.
 * Funciones puras compartidas por los flujos de campaña y el runtime de combate.
 */
const MOD = "ecos-frontera";
export const ID_APTITUD_POLIVALENTE = "aptitud-polivalente";
export const ID_COLOSO_POLIMATA = "coloso-polimata";
export const ID_GUARDIANA_BREZAL = "guardiana-del-brezal";

function itemsDe(actor) {
  const items = actor?.items;
  if (Array.isArray(items)) return items;
  if (Array.isArray(items?.contents)) return items.contents;
  if (typeof items?.values === "function") return [...items.values()];
  return [];
}

const normalizarNombreDote = valor => String(valor ?? "")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const ALIAS_DOTES_PF2E = {
  "WC4xLBGmBsdOdHWu": ["Natural Medicine", "Medicina natural", "Herbolaria de campaña"],
  "wYerMk6F1RZb0Fwt": ["Battle Medicine", "Medicina de batalla", "Primeros auxilios tácticos"],
  "3ZerjLH8ls3JT6cD": ["Robust Recovery", "Recuperación robusta", "Medicina robusta"],
  "KxaYlC50zzHysJj8": ["Titan Wrestler", "Luchador titánico"],
  "dNH8OHEvx3vI9NBQ": ["Nimble Dodge", "Esquiva ágil", "Desvío instintivo"],
  "ahyQpMVDIqhvXkQ4": ["Plant Empathy", "Empatía vegetal", "Susurros de la hojarasca"],
  "8c61nOIr5AM3KxZi": ["Ward Medic", "Médico de sala", "Tratamiento coordinado"],
  "9jGaBxLUtevZYcZO": ["Untrained Improvisation", "Improvisación no entrenada", "Aptitud polivalente"],
  "KpFetnUqTiweypZk": ["Group Impression", "Impresión de grupo"],
  "xqAdXRd2gSQcqp5E": ["Impressive Performance", "Interpretación impresionante"]
};

// Puente de compatibilidad para hojas que ya tenían una dote seleccionada.
// Los feats nuevos guardan solo su ID original de Ecos, nunca el ID ni las reglas de la fuente.
const DND5E_ORIGINALES_POR_PF2E = Object.freeze({
  "WC4xLBGmBsdOdHWu": "herbolaria-de-campana",
  "wYerMk6F1RZb0Fwt": "primeros-auxilios-tacticos",
  "dNH8OHEvx3vI9NBQ": "desvio-instintivo",
  "ahyQpMVDIqhvXkQ4": "susurros-de-la-hojarasca",
  "3ZerjLH8ls3JT6cD": "resistencia-antitoxica",
  "KxaYlC50zzHysJj8": "presa-de-coloso",
  "9jGaBxLUtevZYcZO": ID_APTITUD_POLIVALENTE,
  "8c61nOIr5AM3KxZi": "tratamiento-coordinado"
});

/**
 * Reconoce la identidad de una dote por su ID persistente o, en documentos antiguos
 * que perdieron las banderas del importador, por su nombre/identifier exacto.
 * No usa coincidencias parciales para evitar conceder dotes por texto parecido.
 */
/** Reconoce exclusivamente un feat original de Ecos por su ID persistente. */
export function tieneDoteOriginal(actor, id) {
  if (!actor || !id) return false;
  return itemsDe(actor).some(item => {
    if (item?.type !== "feat") return false;
    const meta = item.flags?.[MOD]?.doteOriginal ?? item.getFlag?.(MOD, "doteOriginal") ?? {};
    return meta.id === id || (Array.isArray(meta.aliases) && meta.aliases.includes(id));
  });
}

export function tieneDotePF2e(actor, id) {
  if (!actor || !id) return false;
  const alias = new Set((ALIAS_DOTES_PF2E[id] ?? []).map(normalizarNombreDote));
  return itemsDe(actor).some(item => {
    if (item?.type !== "feat") return false;
    const metaId = item.flags?.[MOD]?.pf2e?.id
      ?? item.getFlag?.(MOD, "pf2e")?.id;
    const idOriginal = item.flags?.[MOD]?.doteOriginal?.id
      ?? item.getFlag?.(MOD, "doteOriginal")?.id;
    if (metaId === id || (DND5E_ORIGINALES_POR_PF2E[id] && idOriginal === DND5E_ORIGINALES_POR_PF2E[id])) return true;
    const sourceId = item.flags?.core?.sourceId ?? item.flags?.[MOD]?.pf2e?.sourceId;
    if (typeof sourceId === "string" && sourceId.includes(".Item." + id)) return true;
    if (!alias.size) return false;
    const nombres = [
      item.name,
      item.system?.identifier,
      item.system?.slug,
      item.flags?.babele?.originalName,
      item.flags?.babele?.originalName?.name
    ];
    return nombres.some(nombre => alias.has(normalizarNombreDote(nombre)));
  });
}

export const ID_MEDICINA_NATURAL_PF2E = "WC4xLBGmBsdOdHWu";
export const ID_MEDICO_SALA_PF2E = "8c61nOIr5AM3KxZi";
export const ID_MEDICINA_BATALLA_PF2E = "wYerMk6F1RZb0Fwt";
export const ID_EMPATIAVEGETAL_PF2E = "ahyQpMVDIqhvXkQ4";
export const ID_ESQUIVA_AGIL_PF2E = "dNH8OHEvx3vI9NBQ";
export const ID_RECUPERACION_ROBUSTA_PF2E = "3ZerjLH8ls3JT6cD";
export const ID_LUCHADOR_TITANICO_PF2E = "KxaYlC50zzHysJj8";
export const ID_IMPRESION_GRUPO_PF2E = "KpFetnUqTiweypZk";
export const ID_IMPRESION_PERFORMANCE_PF2E = "xqAdXRd2gSQcqp5E";
export const ID_TRATAMIENTO_COORDINADO = "tratamiento-coordinado";
export const ID_IMPRESION_COLECTIVA_ORIGINAL = "impresion-colectiva";
export const ID_MENTIRA_CAUTIVADORA = "mentira-cautivadora";

/** Criaturas a las que este personaje ya aplicó la mejora de actitud antes de su próximo Descanso Largo. */
export function objetivosMentiraCautivadoraUsados(actor) {
  const valores = actor?.getFlag?.(MOD, "mentiraCautivadoraUsados")
    ?? actor?.flags?.[MOD]?.mentiraCautivadoraUsados;
  return [...new Set((Array.isArray(valores) ? valores : []).filter(Boolean).map(String))];
}

/** La mejora solo la puede proponer un personaje con la dote y Engaño competente ante un NPC no amistoso. */
export function puedeUsarMentiraCautivadora(actor, objetivo, actitud = "indiferente") {
  if (actor?.type !== "character" || objetivo?.type !== "npc") return false;
  if (!tieneDoteOriginal(actor, ID_MENTIRA_CAUTIVADORA)) return false;
  if ((Number(actor?.system?.skills?.dec?.value) || 0) < 1) return false;
  if (!["hostil", "indiferente"].includes(actitud)) return false;
  return !objetivosMentiraCautivadoraUsados(actor).includes(String(objetivo.id ?? ""));
}

/** D&D solo permite el avance útil Hostil → Indiferente → Amistoso. */
export function siguienteActitudMentiraCautivadora(actitud) {
  return ({ hostil: "indiferente", indiferente: "amistoso" })[actitud] ?? null;
}

/** Devuelve una lista nueva y sin duplicados; la persistencia queda a cargo del DM que confirma el efecto. */
export function registrarObjetivoMentiraCautivadora(usados, objetivoId) {
  const lista = Array.isArray(usados) ? usados.filter(Boolean).map(String) : [];
  const id = String(objetivoId ?? "");
  return id ? [...new Set([...lista, id])] : [...new Set(lista)];
}

export const ID_HERBOLARIA_DE_CAMPANA = "herbolaria-de-campana";
export const ID_DESVIO_INSTINTIVO = "desvio-instintivo";
export const ID_SUSURROS_HOJARASCA = "susurros-de-la-hojarasca";
export const ID_PRIMEROS_AUXILIOS_TACTICOS = "primeros-auxilios-tacticos";

/** Identidad D&D original; no confunde la dote jugable con el Item PF2e heredado. */
export function esImpresionColectivaOriginal(actor) {
  return tieneDoteOriginal(actor, ID_IMPRESION_COLECTIVA_ORIGINAL);
}

/** D&D Impresión colectiva: Persuasión entrenada, PB + Carisma y un uso por Descanso Largo. */
export function limiteImpresionGrupo(actor) {
  const rango = Number(actor?.system?.skills?.per?.value) || 0;
  if (rango < 1) return 0;
  if (esImpresionColectivaOriginal(actor)) {
    const usada = actor?.getFlag?.(MOD, "impresionColectivaUsada") ?? actor?.flags?.[MOD]?.impresionColectivaUsada;
    if (usada === true) return 0;
    const pb = Number(actor?.system?.attributes?.prof);
    const carisma = Number(actor?.system?.abilities?.cha?.mod) || 0;
    if (!Number.isFinite(pb) || pb < 0) return 0;
    return Math.max(1, pb + carisma);
  }
  // Compatibilidad temporal para Items PF2e antiguos; no se usa esta escala en feats D&D nuevos.
  if (!tieneDotePF2e(actor, ID_IMPRESION_GRUPO_PF2E)) return 0;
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
  const megaDon = tieneDoteOriginal(actor, ID_GUARDIANA_BREZAL)
    || tieneDoteOriginal(actor, "herbolaria-de-campana");
  return (megaDon || tieneDotePF2e(actor, ID_MEDICINA_NATURAL_PF2E))
    && Number(actor?.system?.skills?.nat?.value) >= 1;
}

/** Cataplasma del Brezal: una preparación diaria para reforzar un tratamiento de heridas. */
export function puedeUsarBalsamoHerbolario(actor, worldTime = globalThis.game?.time?.worldTime) {
  if (!tieneDoteOriginal(actor, ID_GUARDIANA_BREZAL)) return false;
  const dia = Math.floor(Math.max(0, Number(worldTime) || 0) / 86400);
  const usado = Number(actor?.flags?.[MOD]?.balsamoHerbolarioDia);
  return !Number.isFinite(usado) || usado !== dia;
}

/** Registra el uso diario después de que la tirada de tratamiento se haya resuelto. */
export async function marcarBalsamoHerbolario(actor, worldTime = globalThis.game?.time?.worldTime) {
  if (!actor?.setFlag || !puedeUsarBalsamoHerbolario(actor, worldTime)) return false;
  const dia = Math.floor(Math.max(0, Number(worldTime) || 0) / 86400);
  await actor.setFlag(MOD, "balsamoHerbolarioDia", dia);
  return true;
}

/** Tratamiento coordinado exige Pericia en Medicina. Naturaleza no activa el beneficio. */
export function maxPacientesMedicoSala(actor, habilidad = "med") {
  if (habilidad === "nat") {
    const herbolariaAvanzada = tieneDoteOriginal(actor, ID_GUARDIANA_BREZAL)
      && Number(actor?.system?.skills?.nat?.value) >= 2;
    return herbolariaAvanzada ? 2 : 1;
  }
  if (habilidad !== "med" || Number(actor?.system?.skills?.med?.value) < 2) return 1;
  const original = tieneDoteOriginal(actor, ID_TRATAMIENTO_COORDINADO);
  const legado = tieneDotePF2e(actor, ID_MEDICO_SALA_PF2E);
  return original || legado ? 2 : 1;
}

/** Medicina de batalla requiere la dote PF2e y competencia real en Medicina. El kit se valida aparte. */
export function puedeUsarMedicinaBatalla(actor) {
  return tieneDotePF2e(actor, ID_MEDICINA_BATALLA_PF2E)
    && Number(actor?.system?.skills?.med?.value) >= 1;
}

/** Protocolo antitóxico requiere Medicina entrenada; el Item antiguo Robust Recovery conserva la cadena completa si hay Pericia. */
export function puedeUsarProtocoloAntitoxico(actor) {
  const medicina = Number(actor?.system?.skills?.med?.value) || 0;
  if (tieneDoteOriginal(actor, "protocolo-antitoxico")) return medicina >= 1;
  // Robust Recovery antiguo ya representaba la mejora avanzada. La adaptación D&D
  // concede también su base (PB al siguiente TS) cuando se conserva el requisito
  // antiguo de Pericia en Medicina; no se modifica ni se borra el Item del jugador.
  return medicina >= 2 && tieneDotePF2e(actor, ID_RECUPERACION_ROBUSTA_PF2E);
}

/** Resistencia antitóxica exige Protocolo y Pericia; conserva el ID PF2e para migraciones antiguas. */
export function puedeUsarResistenciaAntitoxica(actor) {
  if (Number(actor?.system?.skills?.med?.value) < 2) return false;
  if (tieneDoteOriginal(actor, "resistencia-antitoxica")) return tieneDoteOriginal(actor, "protocolo-antitoxico");
  return tieneDotePF2e(actor, ID_RECUPERACION_ROBUSTA_PF2E);
}

export function puedeUsarRecuperacionRobusta(actor) {
  return puedeUsarResistenciaAntitoxica(actor);
}

/** Presa de coloso amplía Grapple/Shove; Dominio de colosos exige Atletismo experto. */
export function limiteCategoriasTamanoManiobra(actor) {
  const atletismo = Number(actor?.system?.skills?.ath?.value) || 0;
  const megaDon = tieneDoteOriginal(actor, ID_COLOSO_POLIMATA);
  if (megaDon && atletismo >= 1) return atletismo >= 2 ? 3 : 2;
  const base = tieneDoteOriginal(actor, "presa-de-coloso");
  const avanzada = tieneDoteOriginal(actor, "dominio-de-colosos");
  if (base && avanzada && atletismo >= 2) return 3;
  if (base && atletismo >= 1) return 2;
  // Compatibilidad temporal para Items PF2e ya importados.
  if (!base && tieneDotePF2e(actor, ID_LUCHADOR_TITANICO_PF2E) && atletismo >= 1) return atletismo >= 2 ? 3 : 2;
  return 1;
}

const INDICE_TAMANO_DND5E = { tiny: 0, sm: 1, med: 2, lg: 3, huge: 4, grg: 5 };

/** Solo se amplían apresar y empujar; trip y disarm mantienen sus límites propios. */
export function puedeManiobrarPorTamano(actor, objetivo, maniobra = "grapple") {
  if (!["grapple", "shove"].includes(maniobra)) return false;
  const origen = INDICE_TAMANO_DND5E[actor?.system?.traits?.size];
  const destino = INDICE_TAMANO_DND5E[(objetivo?.actor ?? objetivo)?.system?.traits?.size];
  if (origen === undefined || destino === undefined) return false;
  return destino - origen <= limiteCategoriasTamanoManiobra(actor);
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

/** Prueba de Medicina con la resolución binaria normal de D&D: solo se compara el total con la CD. */
export function resultadoMedicinaBatalla(total, cd) {
  const t = Number(total), dificultad = Number(cd);
  if (!Number.isFinite(t) || !Number.isFinite(dificultad)) return { exito: false, dados: 0 };
  const exito = t >= dificultad;
  return { exito, dados: exito ? 1 : 0 };
}

/** Un paciente no puede beneficiarse de nuevo hasta completar su próximo Descanso Largo. */
export function bloqueoMedicinaBatallaActivo(bloqueo) {
  if (bloqueo === true) return true;
  if (!bloqueo || typeof bloqueo !== "object") return false;
  return bloqueo.usada === true || Object.keys(bloqueo).length > 0;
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

/** Desvío instintivo aplica la regla D&D; la dote PF2e importada conserva la restricción de carga. */
export function puedeEsquivaAgil(actor, turno = null) {
  const megaDon = tieneDoteOriginal(actor, ID_GUARDIANA_BREZAL);
  if (!megaDon && !tieneDotePF2e(actor, ID_ESQUIVA_AGIL_PF2E)
      && !tieneDoteOriginal(actor, ID_DESVIO_INSTINTIVO)) return false;
  const tieneDesvioOriginal = megaDon || itemsDe(actor).some(item =>
    item?.type === "feat" && item.flags?.[MOD]?.doteOriginal?.id === ID_DESVIO_INSTINTIVO
  );
  if (!tieneDesvioOriginal && actorEncumbrado(actor)) return false;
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
