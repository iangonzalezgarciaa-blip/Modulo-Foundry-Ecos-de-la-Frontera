/**
 * Resolución acotada de Sustitución con trampa.
 * Solo se arma contra un ataque directo; requiere impacto real sobre el señuelo y atacante adyacente.
 */
export const RADIO_TRAMPA_SUSTITUCION_FT = 5;
export const FORMULA_TRAMPA_SUSTITUCION = "2d6";

export function disponibilidadTrampaSustitucion({ tieneDote = false, usada = false, area = false } = {}) {
  if (!tieneDote) return { ok: false, motivo: "No conoce Sustitución con trampa." };
  if (usada) return { ok: false, motivo: "Ya activó la trampa desde su último Descanso Corto." };
  if (area) return { ok: false, motivo: "La trampa solo se arma contra un ataque dirigido a un señuelo." };
  return { ok: true };
}

export function evaluarDisparoTrampaSustitucion({
  armada = false, tieneDote = false, usada = false, tipoActividad = null,
  impactoSenuelo = false, distanciaFt = Infinity, radioFt = RADIO_TRAMPA_SUSTITUCION_FT
} = {}) {
  if (!armada || !tieneDote || usada) return { dispara: false, consume: false, motivo: "La trampa no está disponible." };
  if (tipoActividad !== "attack") return { dispara: false, consume: false, motivo: "No es un ataque directo." };
  if (!impactoSenuelo) return { dispara: false, consume: false, motivo: "El ataque no alcanzó el señuelo." };
  if (!Number.isFinite(Number(distanciaFt)) || Number(distanciaFt) > radioFt) {
    return { dispara: false, consume: false, motivo: "El atacante estaba fuera del radio de 5 ft." };
  }
  return { dispara: true, consume: true, motivo: "El señuelo recibió un impacto y el atacante estaba a 5 ft o menos." };
}

/** Construye una Active Effect para una condición nativa de Foundry/dnd5e. */
export function efectoCondicionNativa({
  id = "prone",
  statusEffects = globalThis.CONFIG?.statusEffects ?? [],
  localize = globalThis.game?.i18n?.localize?.bind(globalThis.game.i18n) ?? (value => value),
  rounds = 1
} = {}) {
  const estado = Array.from(statusEffects ?? []).find(e => e?.id === id);
  const nombre = estado?.name ? localize(estado.name) : (id === "prone" ? "Derribado" : id);
  return {
    name: nombre || (id === "prone" ? "Derribado" : id),
    img: estado?.icon ?? estado?.img ?? "icons/svg/falling.svg",
    statuses: [id],
    transfer: false,
    disabled: false,
    duration: { rounds: Math.max(1, Math.trunc(Number(rounds) || 1)) },
    flags: { core: { statusId: id } }
  };
}

export function resultadoTrampaSustitucion({ salvacion = null, cd = 0, dano = 0 } = {}) {
  const total = Number(salvacion);
  const objetivo = Number(cd);
  const valor = Math.max(0, Math.trunc(Number(dano) || 0));
  if (!Number.isFinite(total) || !Number.isFinite(objetivo) || objetivo <= 0) {
    return { ok: false, motivo: "Faltan datos válidos de la salvación." };
  }
  const exito = total >= objetivo;
  return { ok: true, exito, dano: exito ? Math.floor(valor / 2) : valor, derribado: !exito };
}
