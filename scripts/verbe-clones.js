/**
 * Clones del Verbe (tarea 3.5, decisiones D2 y 3 del autor). Reglas puras.
 *
 * Al usar una técnica de clones, quien la usa elige (si quiere) cuántas copias crea y cuánto Verbe le da a cada una.
 * Cada copia es una ficha nueva «Clon de <nombre>» en el campo, con 1 PG (o los PG que diga su técnica) y el Verbe
 * transferido; puede usar sus técnicas. Si la destruyen, ese Verbe se pierde. Si su creador la disipa a voluntad,
 * le vuelve el Verbe que le quede. Al desaparecer, deja una tarjeta de recuerdos (lo que vio, oyó, sintió y aprendió),
 * que el DM redacta o aprueba. Nunca da experiencia.
 * Los clones sólidos se pueden infundir con una naturaleza; el de sombras es Verbe puro y es raro.
 * «Réplica sólida» y «Doble perfecto» siguen siendo réplicas (saldo dividido y una acción compartida, con sus dotes);
 * los cuerpos elementales duplicados y los de sombra son clones con ficha propia.
 */
export const CLONES = {
  "forma-clon-sombra": { copias: 1, pg: 1, tipo: "sombra" },
  "forma-clones-masivos": { copias: 5, pg: 1, tipo: "sombra" },
  "forma-clon-agua": { copias: 1, pg: 1, tipo: "solido", nat: "agua" },
  "forma-clon-rayo": { copias: 1, pg: 1, tipo: "solido", nat: "rayo" },
  "forma-clon-tierra": { copias: 1, pg: 10, ca: 13, tipo: "solido", nat: "tierra" },
  "forma-clon-arena": { copias: 1, pg: 10, ca: 13, tipo: "solido" },
  "forma-clon-madera": { copias: 1, pg: 15, ca: 14, tipo: "solido", nat: "madera" }
};
/** Progresión de clon de sombra. Los umbrales se comprueban además de la dote: una dote nunca adelanta nivel ni rango. */
export const PROGRESION_SOMBRA = [
  { etapa: 0, nombre: "Sombra efímera", nivel: 11, rango: 3, pg: 1, penalizacionCA: 8, grado: -1, clase: false, permanencia: "Un único golpe con arma; desaparece inmediatamente." },
  { etapa: 1, dote: "clon-cuerpo-firme", nombre: "Sombra corpórea", nivel: 12, rango: 3, fraccionPG: 0.25, penalizacionCA: 5, grado: -1, clase: false, permanencia: "Puede permanecer hasta el final de la ronda y ejecutar acciones físicas." },
  { etapa: 2, dote: "clon-canalizador", nombre: "Sombra canalizadora", nivel: 13, rango: 3, fraccionPG: 0.4, penalizacionCA: 4, grado: 2, clase: false, permanencia: "Puede gastar el Verbe que recibe en técnicas de grado 0–2." },
  { etapa: 3, dote: "clon-combatiente", nombre: "Sombra combatiente", nivel: 15, rango: 3, fraccionPG: 0.6, penalizacionCA: 3, grado: 4, clase: false, permanencia: "Puede usar técnicas hasta grado 4 y sostener un combate breve." },
  { etapa: 4, dote: "clon-veterano", nombre: "Sombra veterana", nivel: 16, rango: 3, fraccionPG: 0.7, penalizacionCA: 2, grado: 8, clase: false, permanencia: "Puede usar técnicas de Verbe hasta grado 8, respetando el presupuesto compartido de poderes mayores." },
  { etapa: 5, dote: "clon-verdadero", nombre: "Clon verdadero", nivel: 18, rango: 4, fraccionPG: 0.8, penalizacionCA: 1, grado: 9, clase: true, permanencia: "Cuerpo autónomo ligeramente inferior al original; usa técnicas de Verbe y rasgos de clase con recursos compartidos." },
  { etapa: 6, dote: "clon-trascendente", nombre: "Clon trascendente", nivel: 20, rango: 5, fraccionPG: 0.9, penalizacionCA: 1, grado: 11, clase: true, permanencia: "Copia casi completa del creador; puede usar técnicas de grado 11 y rasgos de clase con recursos compartidos." }
];
/** Valor común de un recurso: el menor saldo evita duplicarlo; solo el descanso del creador repone el grupo. */
/** Solo el hook de descanso completado del creador puede propagar una reposición. */
export function puedeReponerRecursosClon({ descansoCompletado = false, actorEsCreador = false } = {}) {
  return descansoCompletado === true && actorEsCreador === true;
}
/** Un cambio manual de un miembro se reduce al saldo menor. Un descanso real refleja el saldo post-descanso del creador. */
export function valorRecursoCompartido(valores, { descansoCompletado = false, actorEsCreador = false, valorCreador = null } = {}) {
  if (puedeReponerRecursosClon({ descansoCompletado, actorEsCreador }) && valorCreador != null && Number.isFinite(Number(valorCreador)))
    return Math.max(0, Number(valorCreador));
  const validos = (valores ?? []).map(Number).filter(n => Number.isFinite(n) && n >= 0);
  return validos.length ? Math.min(...validos) : null;
}
/** Un uso activado por cualquier cuerpo queda gastado en todos; solo un descanso real del creador copia su mapa ya restaurado. */
export function usosCompartidos(mapas, { descansoCompletado = false, actorEsCreador = false, usosCreador = null } = {}) {
  if (puedeReponerRecursosClon({ descansoCompletado, actorEsCreador }) && usosCreador && typeof usosCreador === "object")
    return { ...usosCreador };
  const ids = new Set((mapas ?? []).flatMap(m => Object.keys(m ?? {})));
  return Object.fromEntries([...ids].map(id => [id, (mapas ?? []).some(m => !!m?.[id])]));
}
/** Actividades permitidas según el cuerpo desbloqueado. */
export function actividadPermitidaPorEtapa({ etapa = 0, tipoItem = "", esTecnicaVerbe = false, grado = -1 } = {}) {
  const nivel = Math.max(0, Math.min(6, Math.trunc(Number(etapa) || 0)));
  if (nivel >= 5) return true;
  if (tipoItem === "weapon") return true;
  const maximo = ({ 2: 2, 3: 4, 4: 8 })[nivel];
  return maximo !== undefined && esTecnicaVerbe === true && Number.isFinite(Number(grado)) && Number(grado) >= 0 && Number(grado) <= maximo;
}
export const DOTES_CLON = ["clon-cuerpo-firme", "clon-canalizador", "clon-combatiente", "clon-veterano", "clon-verdadero", "clon-trascendente", "clon-economico", "clon-multiple", "clon-legion"];
/** Calcula el escalón real del clon: nivel, rango y dote deben coincidir. */
export function progresionClon({ nivel = 1, rango = 0, dotes = [], pgMax = 1, ca = 10, gradoMax = 11 } = {}) {
  const posee = new Set(dotes);
  let etapa = PROGRESION_SOMBRA[0];
  let cadenaCompleta = true;
  for (const x of PROGRESION_SOMBRA.slice(1)) {
    cadenaCompleta = cadenaCompleta && posee.has(x.dote);
    if (cadenaCompleta && nivel >= x.nivel && rango >= x.rango) etapa = x;
  }
  const pg = etapa.fraccionPG ? Math.max(1, Math.ceil(Math.max(1, Number(pgMax) || 1) * etapa.fraccionPG)) : etapa.pg;
  const clase = Math.max(8, (Number(ca) || 10) - etapa.penalizacionCA);
  return { etapa: etapa.etapa, nombre: etapa.nombre, pg, ca: clase, grado: etapa.grado < 0 ? -1 : Math.min(etapa.grado, Number(gradoMax) || 0), clase: etapa.clase, permanencia: etapa.permanencia };
}
export const clonDe = meta => CLONES[meta?.id] ?? (meta?.clon ? { copias: 1, pg: 1, tipo: "solido", ...meta.clon } : null);

/** Cuántas copias puede crear como mucho y el Verbe mínimo por copia, según sus dotes y su competencia. */
export function limitesClones(c, { dotes = [], competencia = 2, etapa = 0 } = {}) {
  if (!c) return null;
  const d = new Set(dotes);
  let copias = c.copias;
  const canalizador = d.has("clon-canalizador") && d.has("clon-cuerpo-firme");
  const multiple = etapa >= 2 && canalizador && d.has("clon-economico") && d.has("clon-multiple");
  const legion = etapa >= 5 && d.has("clon-veterano") && d.has("clon-verdadero")
    && d.has("clon-economico") && d.has("clon-multiple") && d.has("clon-legion");
  if (multiple) copias += 1;
  if (legion && c.tipo === "sombra") copias = Math.max(copias, Math.min(3, competencia));
  // La cantidad de cuerpos también progresa: la técnica masiva no entrega cinco turnos adicionales al nivel 13.
  if (c.tipo === "sombra") {
    const tope = etapa >= 5 ? (legion ? 3 : 2) : etapa >= 3 ? 2 : etapa >= 2 && multiple ? 2 : 1;
    copias = Math.min(copias, tope);
  }
  const economico = d.has("clon-economico") && etapa < 5;
  return { copias: Math.max(1, copias), minimo: economico ? 1 : 2, descuento: economico ? 1 : 0 };
}
/** Valida el reparto pedido. */
export function repartoClones({ copias, verbe }, { disponible, limites }) {
  const n = Math.trunc(Number(copias)), v = Math.trunc(Number(verbe));
  if (!limites) return { ok: false, motivo: "No es una técnica de clones." };
  if (!Number.isFinite(n) || n < 1 || n > limites.copias) return { ok: false, motivo: `Puedes crear de 1 a ${limites.copias} copia${limites.copias === 1 ? "" : "s"}.` };
  if (!Number.isFinite(v) || v < limites.minimo) return { ok: false, motivo: `Cada clon necesita al menos ${limites.minimo} de Verbe.` };
  if (n * v > disponible) return { ok: false, motivo: `Repartir ${n} × ${v} pide ${n * v} de Verbe y tienes ${disponible}.` };
  return { ok: true, copias: n, verbe: v, total: n * v };
}

/**
 * 3.39 · Entrenamiento de los clones (decisión del autor, 11-nov-2026): lo que un clon entrena le cuenta a su creador
 * al disiparse o deshacerse. 8 horas de entrenamiento = 1 día. Las horas sueltas se guardan para la próxima vez.
 * Tope: en un mismo día de juego, los clones le acreditan como mucho tantos días como su competencia del Verbe;
 * lo que pase del tope se pierde (el cuerpo de origen no da para más).
 */
export const HORAS_DIA_ENTRENO = 8;
export function creditoEntrenamiento({ horas = 0, horasPrevias = 0, yaHoy = 0, tope = 2 } = {}) {
  const h = Math.max(0, Math.floor(Number(horas) || 0)), previas = Math.max(0, Number(horasPrevias) || 0);
  const total = h + previas, dias = Math.floor(total / HORAS_DIA_ENTRENO);
  const libre = Math.max(0, Math.trunc(Number(tope) || 0) - Math.max(0, Number(yaHoy) || 0));
  const dados = Math.min(dias, libre);
  return { dias: dados, recortados: dias - dados, sobranHoras: total - dias * HORAS_DIA_ENTRENO, hoy: (Number(yaHoy) || 0) + dados, tope: Math.trunc(Number(tope) || 0) };
}
/** Gasta días del banco de los clones en un entrenamiento que pide `dias`. Devuelve cuántos cubre y lo que queda. Puro. */
export function usarBancoClones(banco, dias) {
  const b = Math.max(0, Number(banco) || 0), d = Math.max(0, Number(dias) || 0);
  const usa = Math.min(b, Math.floor(d));
  return { usa, queda: b - usa, faltan: d - usa };
}

/** Acciones D&D compartidas por el creador y sus clones verdaderos durante una ronda. */
export const ACCIONES_COMPARTIDAS_CLON = Object.freeze(["accion", "adicional", "reaccion"]);
export function estadoAccionesCompartidasClon(actual, { combate, ronda } = {}) {
  if (!combate) return { combate: null, ronda: null, accion: false, adicional: false, reaccion: false, registro: [] };
  if (actual?.combate === combate && Number(actual.ronda) === Number(ronda))
    return { combate, ronda: Number(ronda) || 0, accion: !!actual.accion, adicional: !!actual.adicional,
      reaccion: !!actual.reaccion, registro: [...(actual.registro ?? [])] };
  return { combate, ronda: Number(ronda) || 0, accion: false, adicional: false, reaccion: false, registro: [] };
}
export function puedeUsarAccionCompartidaClon(actual, tipo) {
  return ACCIONES_COMPARTIDAS_CLON.includes(tipo) && !actual?.[tipo];
}
export function consumirAccionCompartidaClon(actual, tipo, actor = "") {
  if (!puedeUsarAccionCompartidaClon(actual, tipo)) return { ok: false, estado: actual };
  return { ok: true, estado: { ...actual, [tipo]: true,
    registro: [...(actual.registro ?? []), { tipo, actor: String(actor || "") }].slice(-12) } };
}
