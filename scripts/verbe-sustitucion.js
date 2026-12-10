/** Validación espacial de Sustitución. No depende del DOM ni de la hoja de Verbe. */
const MOD = "ecos-frontera";
const FLAG = "senueloSustitucion";

/** Alcance en pies: base 5 ft; máximo dos mejoras (+5 ft cada una). Sustitución lejana fija 30 ft. */
export function alcanceSustitucion({ mejoras = 0, lejana = false } = {}) {
  const distancia = Array.isArray(mejoras)
    ? mejoras.filter(m => m === "sust-distancia").length
    : Math.max(0, Math.trunc(Number(mejoras) || 0));
  const mejorasValidas = Math.min(2, distancia);
  return lejana ? 30 : 5 + 5 * mejorasValidas;
}

const documento = token => token?.document ?? token;
const bandera = doc => doc?.getFlag?.(MOD, FLAG) ?? doc?.flags?.[MOD]?.[FLAG] ?? false;
const idEscena = doc => doc?.parent?.id ?? doc?.sceneId ?? null;
const num = (v, fallback = 1) => Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : fallback;

/** Convierte las unidades habituales de cuadrícula de Foundry a pies. */
export function factorDistanciaAPies(unidad = "ft") {
  const clave = String(unidad ?? "").trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const factores = {
    "": 1, ft: 1, "ft.": 1, foot: 1, feet: 1, pie: 1, pies: 1,
    m: 3.280839895, meter: 3.280839895, meters: 3.280839895, metro: 3.280839895, metros: 3.280839895,
    km: 3280.839895, kilometer: 3280.839895, kilometers: 3280.839895, kilometro: 3280.839895, kilometros: 3280.839895,
    cm: 1 / 30.48, centimeter: 1 / 30.48, centimeters: 1 / 30.48, centimetro: 1 / 30.48, centimetros: 1 / 30.48,
    mm: 1 / 304.8, millimeter: 1 / 304.8, millimeters: 1 / 304.8, milimetro: 1 / 304.8, milimetros: 1 / 304.8,
    in: 1 / 12, inch: 1 / 12, inches: 1 / 12, pulgada: 1 / 12, pulgadas: 1 / 12,
    yd: 3, yard: 3, yards: 3, yarda: 3, yardas: 3,
    mi: 5280, mile: 5280, miles: 5280, milla: 5280, millas: 5280
  };
  // Etiquetas personalizadas sin equivalencia conocida se tratan como pies, coherente con la unidad del sistema.
  return factores[clave] ?? 1;
}

/** Mide centro a centro en pies, siguiendo la regla de distancia y diagonales de la cuadrícula. */
export function medirDistanciaSustitucion(usuario, objeto, {
  tamanoCuadricula = 100, distanciaCuadricula = 5, grid = null
} = {}) {
  const a = usuario?.center ?? centroToken(usuario, tamanoCuadricula);
  const b = objeto?.center ?? centroToken(objeto, tamanoCuadricula);
  if (!a || !b || !(tamanoCuadricula > 0) || !(distanciaCuadricula > 0)) return Infinity;
  const factor = factorDistanciaAPies(grid?.units ?? "ft");
  // Foundry devuelve la distancia en las unidades de la cuadrícula; usarla evita ignorar
  // las reglas diagonales y la topología de cuadrículas hexagonales.
  if (typeof grid?.measurePath === "function") {
    try {
      const medida = Number(grid.measurePath([{ x: a.x, y: a.y }, { x: b.x, y: b.y }])?.distance);
      if (Number.isFinite(medida)) return medida * factor;
    } catch { /* Usa la medición geométrica de respaldo en entornos sin cuadrícula funcional. */ }
  }
  return Math.hypot(b.x - a.x, b.y - a.y) / tamanoCuadricula * distanciaCuadricula * factor;
}

/**
 * Valida un token marcado por el DM como objeto inerte. La marca expresa la decisión de mesa
 * de que es escenografía: el código además impide usar un combatiente, un PJ o un token sin ficha.
 */
export function validarSustituto({
  usuario, objeto, distanciaFt = Infinity, alcanceFt = 5, fueraArea = true,
  enCombate = false
} = {}) {
  const u = documento(usuario), o = documento(objeto);
  if (!usuario || !objeto || !u || !o) return { ok: false, motivo: "No hay un token de usuario y un objeto en escena." };
  if (u === o || u.id === o.id) return { ok: false, motivo: "No puedes sustituirte por tu propio token." };
  if (!bandera(o)) return { ok: false, motivo: "El DM no ha marcado ese token como objeto señuelo." };
  if (objeto.visible === false || o.hidden === true) return { ok: false, motivo: "El objeto señuelo debe estar visible para quien reacciona." };
  if (!objeto.actor || objeto.actor.hasPlayerOwner || objeto.actor.type === "character") {
    return { ok: false, motivo: "El señuelo debe ser escenografía inerte, no un personaje." };
  }
  const hp = objeto.actor.system?.attributes?.hp;
  if (!hp || Number(hp.max ?? 1) <= 0 || Number(hp.value ?? 1) <= 0) return { ok: false, motivo: "El objeto necesita PG disponibles para recibir el impacto." };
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
export function puntoFueraDeArea(plantilla, objeto, tamanoCuadricula = 100) {
  const area = plantilla?.object ?? plantilla;
  const shape = area?.shape ?? plantilla?.shape ?? plantilla?.document?.object?.shape;
  const d = documento(objeto);
  if (!d || !(tamanoCuadricula > 0)) return false;
  const x0 = Number(d.x), y0 = Number(d.y), w = num(d.width) * tamanoCuadricula, h = num(d.height) * tamanoCuadricula;
  if (![x0, y0, w, h].every(Number.isFinite)) return false;
  const contiene = (x, y) => {
    // Foundry v13.338+ exposes testPoint in world coordinates; prefer this public API.
    if (typeof area?.testPoint === "function") return area.testPoint({ x, y });
    if (typeof plantilla?.testPoint === "function") return plantilla.testPoint({ x, y });
    // Older v13 builds expose only the geometry shape. Convert scene coordinates to the
    // template's local coordinate space when the placeable supports that transform.
    if (!shape || typeof shape.contains !== "function") return true;
    const p = typeof area?.toLocal === "function" ? area.toLocal({ x, y }) : { x, y };
    return shape.contains(p.x, p.y);
  };
  // Sample the full footprint, not merely the token centre. Calculate the divisions
  // first so the last sample always touches the right and bottom edges. A 4 px maximum
  // interval prevents a narrow overlap at an edge from slipping between samples.
  const paso = Math.max(1, Math.min(4, tamanoCuadricula / 25));
  const nx = Math.max(1, Math.ceil(w / paso)), ny = Math.max(1, Math.ceil(h / paso));
  for (let iy = 0; iy <= ny; iy++) {
    const y = y0 + h * iy / ny;
    for (let ix = 0; ix <= nx; ix++) {
      const x = x0 + w * ix / nx;
      if (contiene(x, y)) return false;
    }
  }
  return true;
}

/**
 * Comprueba que los dos tokens puedan intercambiarse sin salirse de la escena
 * ni solaparse con otros tokens. Las dos piezas se consideran como rectángulos.
 */
export function validarIntercambioEspacial(usuario, objeto, coordenadas, {
  otrosTokens = [], sceneRect = null, tamanoCuadricula = 100
} = {}) {
  const u = documento(usuario), o = documento(objeto);
  if (!u || !o || !Array.isArray(coordenadas) || coordenadas.length !== 2 || !(tamanoCuadricula > 0)) {
    return { ok: false, motivo: "No se pudo calcular el intercambio." };
  }
  const posicion = doc => coordenadas.find(p => p._id === doc.id);
  const rect = (doc, pos = null) => {
    const p = pos ?? doc;
    return {
      x: Number(p.x), y: Number(p.y),
      w: num(doc.width) * tamanoCuadricula, h: num(doc.height) * tamanoCuadricula
    };
  };
  const ru = rect(u, posicion(u)), ro = rect(o, posicion(o));
  if (![ru.x, ru.y, ro.x, ro.y].every(Number.isFinite)) return { ok: false, motivo: "La posición del señuelo no es válida." };
  const dentro = r => !sceneRect || ![sceneRect.x, sceneRect.y, sceneRect.width, sceneRect.height].every(Number.isFinite)
    || (r.x >= sceneRect.x && r.y >= sceneRect.y
      && r.x + r.w <= sceneRect.x + sceneRect.width
      && r.y + r.h <= sceneRect.y + sceneRect.height);
  if (!dentro(ru) || !dentro(ro)) return { ok: false, motivo: "El intercambio dejaría un token fuera de los límites de la escena." };
  const solapa = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  if (solapa(ru, ro)) return { ok: false, motivo: "Los dos tokens quedarían superpuestos tras el intercambio." };
  for (const token of otrosTokens) {
    const d = documento(token);
    if (!d || d.id === u.id || d.id === o.id) continue;
    const rt = rect(d);
    if (solapa(ru, rt) || solapa(ro, rt)) {
      return { ok: false, motivo: `El espacio de llegada está ocupado por ${token?.name ?? d.name ?? "otro token"}.` };
    }
  }
  return { ok: true, motivo: "" };
}
