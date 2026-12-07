/** Validación espacial de Sustitución. No depende del DOM ni de la hoja de Verbe. */
const MOD = "ecos-frontera";
const FLAG = "senueloSustitucion";

/** Alcance en pies: base de 10 ft (3 m), +5 ft por cada mejora de distancia, tope 30 ft. */
export function alcanceSustitucion({ mejoras = 0, lejana = false } = {}) {
  const distancia = Array.isArray(mejoras)
    ? mejoras.filter(m => m === "sust-distancia").length
    : Math.max(0, Math.trunc(Number(mejoras) || 0));
  return lejana ? 30 : Math.min(30, 10 + 5 * distancia);
}

const documento = token => token?.document ?? token;
const bandera = doc => doc?.getFlag?.(MOD, FLAG) ?? doc?.flags?.[MOD]?.[FLAG] ?? false;
const idEscena = doc => doc?.parent?.id ?? doc?.sceneId ?? null;
const num = (v, fallback = 1) => Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : fallback;

/** Mide distancia centro a centro en las unidades de la cuadrícula. */
export function medirDistanciaSustitucion(usuario, objeto, { tamanoCuadricula = 100, distanciaCuadricula = 5 } = {}) {
  const a = usuario?.center, b = objeto?.center;
  if (!a || !b || !(tamanoCuadricula > 0) || !(distanciaCuadricula > 0)) return Infinity;
  return Math.hypot(b.x - a.x, b.y - a.y) / tamanoCuadricula * distanciaCuadricula;
}

/**
 * Valida un token marcado por el DM como objeto inerte. La marca expresa la decisión de mesa
 * de que es escenografía: el código además impide usar un combatiente, un PJ o un token sin ficha.
 */
export function validarSustituto({
  usuario, objeto, distanciaFt = Infinity, alcanceFt = 10, fueraArea = true,
  enCombate = false
} = {}) {
  const u = documento(usuario), o = documento(objeto);
  if (!usuario || !objeto || !u || !o) return { ok: false, motivo: "No hay un token de usuario y un objeto en escena." };
  if (u === o || u.id === o.id) return { ok: false, motivo: "No puedes sustituirte por tu propio token." };
  if (!bandera(o)) return { ok: false, motivo: "El DM no ha marcado ese token como objeto señuelo." };
  if (!objeto.actor || objeto.actor.hasPlayerOwner || objeto.actor.type === "character") {
    return { ok: false, motivo: "El señuelo debe ser escenografía inerte, no un personaje." };
  }
  if (!objeto.actor.system?.attributes?.hp) return { ok: false, motivo: "El objeto necesita una ficha con PG para recibir el impacto." };
  if (enCombate || o.combatant || objeto.combatant) return { ok: false, motivo: "Una criatura o token incorporado al combate no puede ser señuelo." };
  const su = idEscena(u), so = idEscena(o);
  if (!su || !so || su !== so) return { ok: false, motivo: "Usuario y señuelo deben estar en la misma escena." };
  if (num(o.width) > num(u.width) || num(o.height) > num(u.height)) {
    return { ok: false, motivo: "El objeto debe ser de tu tamaño o menor." };
  }
  if (!Number.isFinite(Number(distanciaFt)) || Number(distanciaFt) > Number(alcanceFt)) {
    return { ok: false, motivo: `El objeto está fuera de alcance (máximo ${alcanceFt} ft).` };
  }
  if (!fueraArea) return { ok: false, motivo: "El punto de llegada sigue dentro del área afectada." };
  return { ok: true, motivo: "" };
}

/** Centro geométrico de un token colocado en la cuadrícula. */
export function centroToken(token, tamanoCuadricula = 100) {
  const d = documento(token);
  if (!d || !(tamanoCuadricula > 0)) return null;
  return {
    x: Number(d.x) + num(d.width) * tamanoCuadricula / 2,
    y: Number(d.y) + num(d.height) * tamanoCuadricula / 2
  };
}

/** Calcula una sustitución centrada en el objeto y deposita el objeto en el centro original. */
export function coordenadasIntercambio(usuario, objeto, tamanoCuadricula = 100) {
  const u = documento(usuario), o = documento(objeto);
  const cu = centroToken(u, tamanoCuadricula), co = centroToken(o, tamanoCuadricula);
  if (!u || !o || !cu || !co) return null;
  const x = (c, ancho) => Math.round((c - num(ancho) * tamanoCuadricula / 2) / tamanoCuadricula) * tamanoCuadricula;
  return [
    { _id: u.id, x: x(co.x, u.width), y: x(co.y, u.height) },
    { _id: o.id, x: x(cu.x, o.width), y: x(cu.y, o.height) }
  ];
}

/** Comprueba si el centro del objeto cae fuera de la geometría real de la plantilla. */
export function puntoFueraDeArea(plantilla, objeto) {
  const shape = plantilla?.object?.shape ?? plantilla?.shape ?? plantilla?.document?.object?.shape;
  const c = objeto?.center;
  if (!shape || typeof shape.contains !== "function" || !c) return false;
  return !shape.contains(c.x, c.y);
}
