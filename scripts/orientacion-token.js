/**
 * Orientación táctica: frente, flancos y espalda.
 * La rotación nunca escribe coordenadas x/y. Las marcas son trazos discretos, no conos.
 */
import { idEstable } from "./acciones-comunes.js";
import {
  DESENGANCHE, cambiarTurno, datosTurno, movimientoRestante, turnoVacio,
  combateActivo, provocaOportunidad
} from "./turno-tracker.js";

const MOD = "ecos-frontera";
export function normalizarAngulo(grados) { return ((Number(grados) || 0) % 360 + 360) % 360; }
export function diferenciaAngular(a, b) { return ((normalizarAngulo(a) - normalizarAngulo(b) + 540) % 360) - 180; }
export function bearingEntre(a, b) { return normalizarAngulo(Math.atan2(Number(b.y) - Number(a.y), Number(b.x) - Number(a.x)) * 180 / Math.PI); }
export function rotacionHacia(a, b) { return normalizarAngulo(bearingEntre(a, b) - 90); }


/** Ángulo de mirada independiente del giro visual de la miniatura. */
export function rotacionOrientacion(tokenDoc) {
  const doc = tokenDoc?.document ?? tokenDoc;
  const guardado = doc?.getFlag?.(MOD, "orientacionMirada") ?? doc?.flags?.[MOD]?.orientacionMirada;
  return normalizarAngulo(guardado ?? doc?.rotation ?? 0);
}

/** Grosor del anillo de orientación (ajuste del mundo). 1,35 = trazo fino original. */
export function grosorMarcas() {
  try {
    const v = Number(game.settings.get(MOD, "grosorMarcasOrientacion"));
    return Number.isFinite(v) ? Math.max(1, Math.min(10, v)) : 2.5;
  } catch { return 2.5; }
}

/** El cono de visión sigue la mirada táctica (flag), no la rotación de la miniatura. */
export function visionSigueMirada() {
  try {
    return game.settings.get(MOD, "orientacionCombate") !== false
      && game.settings.get(MOD, "visionSigueMirada") !== false;
  } catch { return false; }
}

function instalarVisionPorMirada() {
  const TokenClass = globalThis.foundry?.canvas?.placeables?.Token ?? globalThis.Token;
  const proto = TokenClass?.prototype;
  if (!proto?._getVisionSourceData || proto._ecosVisionMirada) return;
  const original = proto._getVisionSourceData;
  proto._getVisionSourceData = function (...args) {
    const data = original.apply(this, args);
    if (data && visionSigueMirada()) data.rotation = rotacionOrientacion(this.document);
    return data;
  };
  proto._ecosVisionMirada = true;
}

function refrescarVision(token) {
  try {
    if (!token?.initializeVisionSource) return;
    token.initializeVisionSource();
    canvas?.perception?.update?.({ refreshVision: true, refreshLighting: true });
  } catch (error) { console.debug(MOD + " | visión por mirada", error); }
}

const COLA_GIRO_MIRADA = new WeakMap();
/** Gira solo la mirada táctica; nunca cambia rotation, x o y del TokenDocument. */
export async function girarMirada(tokenDoc, deltaY, { paso = 15 } = {}) {
  const doc = tokenDoc?.document ?? tokenDoc;
  const sentido = Math.sign(-Number(deltaY));
  if (!doc?.update || !sentido) return false;
  const incremento = Math.max(1, Math.min(90, Number(paso) || 15));
  const previa = COLA_GIRO_MIRADA.get(doc) ?? Promise.resolve();
  const tarea = Promise.resolve(previa).catch(() => null).then(async () => {
    const siguiente = normalizarAngulo(rotacionOrientacion(doc) + sentido * incremento);
    const key = "flags." + MOD + ".orientacionMirada";
    await doc.update({ [key]: siguiente }, { ecosOrientacion: true });
    return siguiente;
  });
  COLA_GIRO_MIRADA.set(doc, tarea);
  try { return await tarea; }
  finally { if (COLA_GIRO_MIRADA.get(doc) === tarea) COLA_GIRO_MIRADA.delete(doc); }
}

/** 0° de Foundry mira al sur. En cuadrado, frente/espalda abarcan 3 de 8 direcciones; en hex, 1 de 6. */
export function zonaPorAngulo({ rotacion = 0, bearing = 90, hexagonal = false } = {}) {
  const delta = Math.abs(diferenciaAngular(bearing, normalizarAngulo(rotacion + 90)));
  // Hex: frente ±30°, espalda desde 150°. Cuadrado: frente ±67,5°, espalda desde 112,5°.
  const semiancho = hexagonal ? 30 : 67.5;
  if (delta <= semiancho) return "frente";
  if (delta >= 180 - semiancho) return "espalda";
  return "flanco";
}
function centro(doc, grid = globalThis.canvas?.grid) {
  const sx = Number(grid?.sizeX ?? grid?.size) || 100, sy = Number(grid?.sizeY ?? grid?.size) || 100;
  return { x: Number(doc?.x) + (Number(doc?.width) || 1) * sx / 2, y: Number(doc?.y) + (Number(doc?.height) || 1) * sy / 2 };
}
export function zonaEntreTokens(defensor, atacante, { hexagonal = false, grid = globalThis.canvas?.grid } = {}) {
  return zonaPorAngulo({ rotacion: rotacionOrientacion(defensor), bearing: bearingEntre(centro(defensor, grid), centro(atacante, grid)),
    hexagonal: hexagonal || grid?.isHexagonal === true });
}
export function penalizacionPorZona(zona, { flanco = 2, espalda = 5 } = {}) {
  if (zona === "espalda") return Math.max(0, Number(espalda) || 0);
  if (zona === "flanco") return Math.max(0, Number(flanco) || 0);
  return 0;
}
export function aplicarPenalizacionOrientacion(config, defensor, atacante, opciones = {}) {
  if (!config || !defensor || !atacante) return null;
  const zona = zonaEntreTokens(defensor, atacante, opciones), penalizacion = penalizacionPorZona(zona, opciones);
  config.ecosOrientacion = { zona, penalizacion };
  if (!penalizacion) return config.ecosOrientacion;
  const formula = String(penalizacion);
  const rolls = Array.isArray(config.rolls) ? config.rolls : [config];
  for (const roll of rolls) {
    roll.parts ??= [];
    if (!Array.isArray(roll.parts)) roll.parts = [roll.parts];
    if (!roll.parts.includes(formula)) roll.parts.push(formula);
    roll.data ??= {};
    roll.data.ecosOrientacion = penalizacion;
  }
  return config.ecosOrientacion;
}

function tokenDeActor(actor, combat = globalThis.game?.combat) {
  const c = combat?.combatants?.find?.(x => x.actor === actor || x.actorId === actor?.id);
  return c?.token?.object ?? c?.token ?? actor?.getActiveTokens?.()[0] ?? null;
}
function objetivoUnico() {
  const targets = globalThis.game?.user?.targets;
  return targets?.size === 1 ? (targets.first?.() ?? [...targets][0] ?? null) : null;
}
export async function fijarObjetivo(tokenDoc, targetDoc, { combat = globalThis.game?.combat, combatant = null, reaccion = false } = {}) {
  if (!tokenDoc || !targetDoc || !targetDoc.uuid || tokenDoc.uuid === targetDoc.uuid) return false;
  const rotation = rotacionHacia(centro(tokenDoc), centro(targetDoc));
  const quien = combatant ?? combat?.combatants?.find?.(c => c.tokenId === tokenDoc.id || c.actor === tokenDoc.actor);
  const fija = combat?.started && quien ? {
    targetUuid: targetDoc.uuid,
    combatId: combat.id,
    combatantId: quien.id,
    turnStamp: marcaTurno(combat, quien),
    reaction: reaccion === true
  } : null;
  await tokenDoc.update({
    [`flags.${MOD}.orientacionMirada`]: rotation,
    [`flags.${MOD}.objetivoFijado`]: targetDoc.uuid,
    ...(fija ? { [`flags.${MOD}.objetivoFijadoTurno`]: fija } : {})
  }, { ecosOrientacion: true });
  return true;
}
/** Comprueba si quien pulsa T puede actualizar la dirección táctica de este token. */
export function puedeOrientarTokenConT(token, usuario) {
  const doc = getDoc(token), actor = doc?.actor;
  if (!doc?.uuid || !usuario?.id || !actor) return false;
  // El DM puede orientar cualquier token que haya seleccionado.
  if (usuario.isGM === true) return true;
  const propietarioActivo = actor.activeOwner?.id;
  if (propietarioActivo) return propietarioActivo === usuario.id;
  try {
    if (typeof doc.canUserModify === "function") return doc.canUserModify(usuario, "update") === true;
  } catch { /* se prueba la propiedad del actor como compatibilidad */ }
  return actor.isOwner === true;
}

/** Devuelve los tokens controlados y editables que deben mirar al objetivo, sin incluirlo a él. */
export function tokensOrientablesConT(controlados, objetivo, usuario) {
  const targetDoc = getDoc(objetivo);
  if (!targetDoc?.uuid) return [];
  const vistos = new Set();
  const resultado = [];
  for (const token of Array.from(controlados ?? [])) {
    const doc = getDoc(token);
    if (!doc?.uuid || doc.uuid === targetDoc.uuid || vistos.has(doc.uuid)) continue;
    if (!puedeOrientarTokenConT(doc, usuario)) continue;
    vistos.add(doc.uuid);
    resultado.push(doc);
  }
  return resultado;
}

/** Reorienta todos los tokens elegibles a la vez; solo modifica orientacionMirada, no la miniatura. */
export async function orientarTokensControladosConT(controlados, objetivo, usuario, { grid = globalThis.canvas?.grid } = {}) {
  const targetDoc = getDoc(objetivo);
  const docs = tokensOrientablesConT(controlados, targetDoc, usuario);
  if (!targetDoc?.uuid || !docs.length) return [];
  const key = `flags.${MOD}.orientacionMirada`;
  const resultados = await Promise.allSettled(docs.map(async doc => {
    const angulo = rotacionHacia(centro(doc, grid), centro(targetDoc, grid));
    await doc.update({ [key]: angulo }, { ecosOrientacion: true });
    return doc.uuid;
  }));
  return resultados.filter(r => r.status === "fulfilled").map(r => r.value);
}

export async function reorientarActorAObjetivo(actor, targetUuid) {
  if (!actor || !targetUuid) return false;
  let target;
  try { target = await fromUuid(targetUuid); } catch { target = null; }
  const token = tokenDeActor(actor);
  const tokenDoc = token?.document ?? token;
  const targetDoc = target?.document ?? target;
  if (!tokenDoc || targetDoc?.x === undefined || targetDoc?.y === undefined) return false;
  return fijarObjetivo(tokenDoc, targetDoc);
}
export function movimientoLibreDe(actor, combat = globalThis.game?.combat) {
  const c = combat?.combatants?.find?.(x => x.actor === actor || x.actorId === actor?.id);
  const speed = Number(actor?.system?.attributes?.movement?.walk) || 30;
  if (!c) return speed;
  const data = combat.getFlag?.(MOD, "turnoDnD")?.[c.id] ?? {};
  return Math.max(0, speed + (Number(data.extra) || 0) - (Number(data.usado) || 0));
}
const overlaps = (a, b) => a.x < b.x + b.w - 0.01 && a.x + a.w > b.x + 0.01 && a.y < b.y + b.h - 0.01 && a.y + a.h > b.y + 0.01;

/** Busca una casilla vacía contigua al aliado usando los vecinos oficiales de la cuadrícula cuadrada o hexagonal. */
/**
 * Busca una casilla adyacente al atacante y calcula una ruta REAL del token.
 * El pathfinder respeta muros; la medición incorpora costes de movimiento y regiones de Foundry.
 */
export async function buscarPosicionInterponerse(tokenDoc, amenazaDoc, {
  grid = globalThis.canvas?.grid,
  tokens = globalThis.canvas?.tokens?.placeables ?? [],
  movimiento = Infinity,
  token = null
} = {}) {
  if (!tokenDoc || !amenazaDoc || !grid?.getOffset || !grid?.getAdjacentOffsets || !grid?.getCenterPoint) return null;
  const placeable = token ?? globalThis.canvas?.tokens?.get?.(tokenDoc.id)
    ?? (tokens ?? []).find(t => (t.document ?? t)?.uuid === tokenDoc.uuid) ?? null;
  const sx = Number(grid.sizeX ?? grid.size) || 100, sy = Number(grid.sizeY ?? grid.size) || 100;
  const w = Math.max(1, Number(tokenDoc.width) || 1), h = Math.max(1, Number(tokenDoc.height) || 1);
  const amenazaRect = {
    x: Number(amenazaDoc.x), y: Number(amenazaDoc.y),
    w: (Number(amenazaDoc.width) || 1) * sx, h: (Number(amenazaDoc.height) || 1) * sy
  };
  const targetOffsets = amenazaDoc.getOccupiedGridSpaceOffsets?.() ?? [grid.getOffset(centro(amenazaDoc, grid))];
  const candidates = new Map();
  for (const offset of targetOffsets) for (const neighbor of grid.getAdjacentOffsets(offset) ?? []) {
    candidates.set(`${neighbor.i}:${neighbor.j}:${neighbor.k ?? 0}`, neighbor);
  }

  const found = [];
  for (const offset of candidates.values()) {
    const topLeft = grid.getTopLeftPoint?.(offset);
    const center = topLeft ? null : grid.getCenterPoint(offset);
    // Token.x/y anclan la esquina superior izquierda de su huella, no el centro de todo el token.
    // Para tokens 2x2 o mayores, centrar su tamaño completo sobre una sola casilla provoca solapamientos falsos.
    const x = Number(topLeft?.x ?? (Number(center.x) - sx / 2));
    const y = Number(topLeft?.y ?? (Number(center.y) - sy / 2));
    const rect = { x, y, w: w * sx, h: h * sy };

    // Un token grande no puede ocupar la casilla del atacante ni la de otra criatura.
    if (overlaps(rect, amenazaRect)) continue;
    const blocked = (tokens ?? []).some(placeableToken => {
      const doc = placeableToken?.document ?? placeableToken;
      if (!doc || doc.uuid === tokenDoc.uuid || doc.hidden || placeableToken?.visible === false) return false;
      return overlaps(rect, {
        x: Number(doc.x), y: Number(doc.y),
        w: (Number(doc.width) || 1) * sx, h: (Number(doc.height) || 1) * sy
      });
    });
    if (blocked) continue;

    let route = null, cost = NaN;
    if (placeable?.findMovementPath) {
      try {
        const job = placeable.findMovementPath(
          [{ x, y, elevation: Number(tokenDoc.elevation) || 0 }],
          { ignoreWalls: false, ignoreCost: false, history: false }
        );
        route = await job?.promise;
      } catch { route = null; }
      if (!Array.isArray(route) || !route.length) continue;
      const last = route[route.length - 1];
      // Foundry puede devolver rutas parciales cuando un muro bloquea el destino: se rechazan.
      if (Math.abs(Number(last?.x) - x) > 0.5 || Math.abs(Number(last?.y) - y) > 0.5) continue;
      try {
        const pathWithTerrain = placeable.createTerrainMovementPath?.(route) ?? route;
        const measurement = placeable.measureMovementPath?.(pathWithTerrain)
          ?? tokenDoc.measureMovementPath?.(pathWithTerrain);
        cost = Number(measurement?.cost ?? measurement?.distance);
      } catch { cost = NaN; }
    } else {
      // Compatibilidad con pruebas y entornos sin pathfinder: solo mide el tramo directo.
      const origin = centro(tokenDoc, grid), destination = { x: x + w * sx / 2, y: y + h * sy / 2 };
      try {
        const measurement = grid.measurePath?.([origin, destination]);
        cost = Number(measurement?.cost ?? measurement?.distance);
      } catch { cost = NaN; }
      if (!Number.isFinite(cost)) {
        cost = Math.hypot(destination.x - origin.x, destination.y - origin.y)
          / Math.max(sx, sy) * (Number(grid.distance) || 5);
      }
      route = [{ x, y, elevation: Number(tokenDoc.elevation) || 0 }];
    }
    if (!Number.isFinite(cost) || cost < 0 || cost > Number(movimiento) + 0.01) continue;
    found.push({ x, y, coste: cost, offset, ruta: route });
  }
  found.sort((a, b) => a.coste - b.coste);
  return found[0] ?? null;
}
/**
 * La capa de tokens de dnd5e 6 / Foundry 14 solo puede contener Token5e.
 * Las Graphics auxiliares viven en ControlsLayer para no contaminar TokenLayer5e.
 * Se conservan por UUID y un ticker sincroniza su posición durante los arrastres.
 */
function capaMarcasOrientacion() {
  return canvas?.interface?.layers?.controls
    ?? canvas?.layers?.find?.(layer => layer?.constructor?.name === "ControlsLayer")
    ?? canvas?.controls
    ?? null;
}

const MARCAS_ORIENTACION = new Map();
let TICKER_MARCAS_ORIENTACION = null;

function posicionarMarcaOrientacion(token, grafico) {
  if (!token || !grafico || grafico.destroyed) return;
  const x = Number(token.x) || 0;
  const y = Number(token.y) || 0;
  if (grafico.x !== x || grafico.y !== y) {
    if (grafico.position?.set) grafico.position.set(x, y);
    else { grafico.x = x; grafico.y = y; }
  }
}

/**
 * ControlsLayer no hereda la transformación de cada Token. Mantiene cada marca
 * sincronizada con el objeto placeable vigente, incluso durante un drag o cuando
 * Foundry reemplaza el placeable después de actualizar el TokenDocument.
 */
export function sincronizarPosicionesMarcasOrientacion() {
  // Cada Graphics conserva el Placeable vigente. No hace falta recorrer todos los
  // tokens del canvas ni reconstruir un Map en cada frame del ticker.
  for (const [uuid, grafico] of MARCAS_ORIENTACION) {
    if (!grafico || grafico.destroyed) {
      MARCAS_ORIENTACION.delete(uuid);
      continue;
    }
    const token = grafico._ecosTokenPlaceable;
    if (!token || token.destroyed || getDoc(token)?.uuid !== uuid || token.visible === false) {
      grafico.visible = false;
      continue;
    }
    posicionarMarcaOrientacion(token, grafico);
    grafico.visible = true;
  }
}

function instalarSincronizadorMarcasOrientacion() {
  // No mantener un ticker activo cuando la escena no tiene marcas.
  if (!MARCAS_ORIENTACION.size) return;
  const ticker = canvas?.app?.ticker;
  if (!ticker?.add) return;
  if (TICKER_MARCAS_ORIENTACION === ticker) return;
  retirarSincronizadorMarcasOrientacion();
  ticker.add(sincronizarPosicionesMarcasOrientacion);
  TICKER_MARCAS_ORIENTACION = ticker;
}

function retirarSincronizadorMarcasOrientacion() {
  TICKER_MARCAS_ORIENTACION?.remove?.(sincronizarPosicionesMarcasOrientacion);
  TICKER_MARCAS_ORIENTACION = null;
}

function destruirGraficoOrientacion(grafico) {
  if (!grafico || grafico.destroyed) return;
  grafico.parent?.removeChild?.(grafico);
  grafico.destroy?.();
}

/** Limpia también marcas huérfanas de versiones anteriores que ya no tienen Token asociado. */
export function limpiarMarcasOrientacion() {
  retirarSincronizadorMarcasOrientacion();
  const parent = capaMarcasOrientacion();
  const graficos = new Set([
    ...MARCAS_ORIENTACION.values(),
    ...Array.from(parent?.children ?? []).filter(g =>
      g?.name === "Ecos · orientación" || g?._ecosOrientacionMarca === true)
  ]);
  for (const grafico of graficos) destruirGraficoOrientacion(grafico);
  MARCAS_ORIENTACION.clear();
  for (const token of canvas?.tokens?.placeables ?? []) {
    if (token?.ecosOrientacion && graficos.has(token.ecosOrientacion)) token.ecosOrientacion = null;
  }
}

/** Retira el gráfico de un token eliminado o que ha dejado de mostrar orientación. */
function quitarDibujo(token) {
  const doc = getDoc(token);
  const uuid = doc?.uuid;
  const parent = capaMarcasOrientacion();
  const graficos = new Set([
    token?.ecosOrientacion,
    uuid ? MARCAS_ORIENTACION.get(uuid) : null,
    ...Array.from(parent?.children ?? []).filter(g => uuid && g?._ecosTokenUuid === uuid)
  ]);
  for (const grafico of graficos) destruirGraficoOrientacion(grafico);
  if (uuid) MARCAS_ORIENTACION.delete(uuid);
  if (token) token.ecosOrientacion = null;
  if (!MARCAS_ORIENTACION.size) retirarSincronizadorMarcasOrientacion();
}

/** Dibuja los sectores perimetrales y conserva un único Graphics por Token UUID. */
export function dibujarMarcaOrientacion(token) {
  try {
    if (!token) return;
    const doc = getDoc(token);
    const uuid = doc?.uuid;
    const enabled = game.settings.get(MOD, "orientacionCombate") !== false
      && game.settings.get(MOD, "marcasOrientacion") !== false;
    const parent = capaMarcasOrientacion();

    if (!uuid || !enabled || !token.visible || !doc || !parent?.addChild) {
      if (token.ecosOrientacion || (uuid && MARCAS_ORIENTACION.has(uuid))) quitarDibujo(token);
      return;
    }

    let g = MARCAS_ORIENTACION.get(uuid);
    if (!g || g.destroyed) {
      g = token.ecosOrientacion;
      if (!g || g.destroyed) {
        g = Array.from(parent.children ?? []).find(child =>
          child?._ecosTokenUuid === uuid && !child.destroyed) ?? null;
      }
    }
    if (!g || g.destroyed) {
      g = new PIXI.Graphics();
      g.eventMode = "none";
      g.interactive = false;
      g.name = "Ecos · orientación";
    }
    if (g.parent !== parent) {
      g.parent?.removeChild?.(g);
      parent.addChild(g);
    }

    g._ecosOrientacionMarca = true;
    g._ecosTokenUuid = uuid;
    g._ecosTokenPlaceable = token;
    token.ecosOrientacion = g;
    MARCAS_ORIENTACION.set(uuid, g);
    if (!TICKER_MARCAS_ORIENTACION) instalarSincronizadorMarcasOrientacion();

    // ControlsLayer usa coordenadas globales del canvas; la geometría es local al token.
    posicionarMarcaOrientacion(token, g);
    const w = Number(token.w) || 0, h = Number(token.h) || 0;
    const cx = w / 2, cy = h / 2;
    const grosor = grosorMarcas();
    // Deja un margen real entre el borde del token y el trazo, incluido su contorno oscuro.
    const separacion = Math.max(5, Math.min(10, Math.min(w, h) * 0.08));
    const r = Math.min(w, h) / 2 + separacion + (grosor + 1.6) / 2;
    const hex = !!(canvas.grid?.isHexagonal || canvas.grid?.grid?.isHexagonal);
    const orientacion = rotacionOrientacion(doc);
    const geometria = [w, h, orientacion, hex ? 1 : 0, grosor].join(":");

    // La posición se sincroniza durante el movimiento; los arcos solo se reconstruyen si cambia la geometría.
    if (g._ecosGeometria !== geometria) {
      const half = (hex ? 30 : 67.5) * Math.PI / 180;
      const front = (90 + orientacion) * Math.PI / 180;
      g.clear();
      // Grosor configurable: con el valor 1,35 se vuelve al trazo fino original.
      const visible = grosor > 1.35;
      const gap = (hex ? 3 : 2.5) * Math.PI / 180;
      const inicioArco = angulo => ({
        x: cx + Math.cos(angulo) * r,
        y: cy + Math.sin(angulo) * r
      });
      const arc = (a, b, color, alpha) => {
        const inicio = inicioArco(a);
        // Cada sector es una subruta independiente: evita cuerdas diagonales sobre el retrato.
        if (visible) {
          g.lineStyle(grosor + 1.6, 0x111111, 0.72);
          g.moveTo(inicio.x, inicio.y);
          g.arc(cx, cy, r, a, b);
        }
        g.lineStyle(grosor, color, visible ? 0.96 : alpha);
        g.moveTo(inicio.x, inicio.y);
        g.arc(cx, cy, r, a, b);
      };
      arc(front - half + gap, front + half - gap, 0x62c9c5, 0.40);
      arc(front + half + gap, front + Math.PI - half - gap, 0xc5b178, 0.26);
      arc(front + Math.PI - half + gap, front + Math.PI + half - gap, 0xd77b79, 0.36);
      const leftStart = front + Math.PI + half, leftEnd = front + 2 * Math.PI - half;
      if (leftEnd - leftStart > 2 * gap) arc(leftStart + gap, leftEnd - gap, 0xc5b178, 0.26);

      // Punta de orientación exterior: marca el frente sin introducir una línea en el token.
      const ux = Math.cos(front), uy = Math.sin(front), tx = -uy, ty = ux;
      const baseR = r + 3, tipR = r + 11, halfWidth = Math.max(3.5, grosor * 1.2);
      g.lineStyle(Math.max(2, grosor * 0.9), 0x75d5d0, 0.98);
      g.moveTo(cx + ux * baseR + tx * halfWidth, cy + uy * baseR + ty * halfWidth);
      g.lineTo(cx + ux * tipR, cy + uy * tipR);
      g.lineTo(cx + ux * baseR - tx * halfWidth, cy + uy * baseR - ty * halfWidth);
      g._ecosGeometria = geometria;
    }
    g.visible = true;
  } catch (error) { console.debug(MOD + " | marcas de orientación", error); }
}
const OBJETIVOS_PERMITIDOS = new Set();
const lista = x => Array.from(x?.contents ?? x ?? []);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const getDoc = token => token?.document ?? token;

export function manejarRuedaMirada(event) {
  try {
    if (!event?.ctrlKey || !Number(event.deltaY) || game.settings.get(MOD, "orientacionCombate") === false) return;
    const controlados = canvas?.tokens?.controlled ?? [];
    if (controlados.length !== 1) return;
    const token = controlados[0], doc = getDoc(token);
    const etapa = canvas?.stage, renderer = canvas?.app?.renderer, Point = globalThis.PIXI?.Point;
    const sistemaEventos = renderer?.events ?? renderer?.plugins?.interaction;
    if (!etapa?.toLocal || !Point || !token?.bounds?.contains) return;
    const clientX = Number(event.clientX), clientY = Number(event.clientY);
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;

    const punto = new Point();
    if (typeof sistemaEventos?.mapPositionToPoint === "function") {
      // PixiJS normaliza coordenadas DOM -> pantalla con el tamaño CSS y la resolución.
      sistemaEventos.mapPositionToPoint(punto, clientX, clientY);
    } else {
      const vista = renderer?.view ?? canvas?.app?.view ?? renderer?.canvas;
      const rect = vista?.getBoundingClientRect?.(), screen = renderer?.screen;
      const ancho = Number(rect?.width), alto = Number(rect?.height);
      const screenWidth = Number(screen?.width), screenHeight = Number(screen?.height);
      if (!(ancho > 0 && alto > 0 && screenWidth > 0 && screenHeight > 0)) return;
      punto.x = (clientX - Number(rect.left || 0)) * screenWidth / ancho;
      punto.y = (clientY - Number(rect.top || 0)) * screenHeight / alto;
    }
    const local = etapa.toLocal(punto);
    if (!token.bounds.contains(local.x, local.y)) return;
    if (typeof doc?.canUserModify !== "function" || !doc.canUserModify(game.user, "update")) return;

    event.preventDefault?.();
    event.stopPropagation?.();
    event.stopImmediatePropagation?.();
    girarMirada(doc, event.deltaY).catch(error => console.warn(MOD + " | giro de mirada", error));
  } catch (error) { console.warn(MOD + " | control de giro", error); }
}

let vistaRuedaMirada = null;
function retirarControlRuedaMirada() {
  vistaRuedaMirada?.removeEventListener?.("wheel", manejarRuedaMirada, true);
  vistaRuedaMirada = null;
}
function instalarControlRuedaMirada() {
  const vista = canvas?.app?.view ?? canvas?.app?.renderer?.view ?? canvas?.app?.renderer?.canvas;
  if (!vista?.addEventListener || vista === vistaRuedaMirada) return;
  retirarControlRuedaMirada();
  vistaRuedaMirada = vista;
  vista.addEventListener("wheel", manejarRuedaMirada, { capture: true, passive: false });
}

const tokenCentro = token => centro(getDoc(token));
const actoresEnEscena = () => (canvas?.tokens?.placeables ?? []).filter(t => t?.visible && !t.document?.hidden && t.actor);
const combatanteActor = (combat, actor) => combat?.combatants?.find(c => c.actor === actor || c.actorId === actor?.id) ?? null;
const tokenActor = actor => {
  const combatant = combatanteActor(combateActivo(), actor);
  return combatant?.token?.object ?? actor?.getActiveTokens?.()?.find(t => t?.scene === canvas?.scene) ?? null;
};
function bandoToken(token) {
  const api = game.modules?.get(MOD)?.api?.tactico;
  try { if (typeof api?.bandoDe === "function") return api.bandoDe(token); } catch { /* fallback */ }
  const doc = getDoc(token);
  return doc?.flags?.[MOD]?.bando ?? doc?.getFlag?.(MOD, "bando")
    ?? ({ 1: "aliados", 0: "neutrales", "-1": "enemigos", "-2": "secretos" }[String(doc?.disposition ?? 0)] ?? "neutrales");
}
const mismoBando = (a, b) => !!a && !!b && bandoToken(a) === bandoToken(b);
function offsetsOcupados(token) {
  const grid = canvas?.grid, doc = getDoc(token);
  if (!grid || !doc) return [];
  const offsets = doc.getOccupiedGridSpaceOffsets?.();
  return offsets?.length ? offsets : [grid.getOffset?.(tokenCentro(token))].filter(Boolean);
}
function tokensAdyacentes(a, b) {
  const grid = canvas?.grid;
  if (!grid?.getAdjacentOffsets) return false;
  const bOffsets = offsetsOcupados(b), keys = new Set(bOffsets.map(o => `${o.i}:${o.j}:${o.k ?? 0}`));
  for (const offset of offsetsOcupados(a)) {
    for (const vecino of grid.getAdjacentOffsets(offset) ?? []) {
      if (keys.has(`${vecino.i}:${vecino.j}:${vecino.k ?? 0}`)) return true;
    }
  }
  return false;
}
const medidaCasilla = () => Number(canvas?.scene?.grid?.distance ?? canvas?.grid?.distance) || 5;
function reaccionDisponible(actor) {
  const combat = combateActivo(), c = combatanteActor(combat, actor);
  if (!combat?.started || !c) {
    ui.notifications?.warn?.("Esta reacción solo se puede usar durante un combate activo.");
    return false;
  }
  const turno = datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn);
  if (turno.reaccion) {
    ui.notifications?.warn?.(`${actor.name} ya gastó su reacción; la recuperará al comenzar su siguiente turno.`);
    return false;
  }
  if (actor.statuses?.has?.("incapacitated") || actor.statuses?.has?.("acechado") || actor.statuses?.has?.("dead")) {
    ui.notifications?.warn?.(`${actor.name} no puede reaccionar mientras está incapacitado.`);
    return false;
  }
  return true;
}
function aliadosCercanos(actor) {
  const token = tokenActor(actor), combat = combateActivo();
  if (!token || !combat) return [];
  return actoresEnEscena().filter(t => t !== token && t.actor && mismoBando(t, token)
    && combatanteActor(combat, t.actor)
    && !t.actor.statuses?.has?.("dead") && !t.actor.statuses?.has?.("incapacitated")
    && tokensAdyacentes(token, t));
}
function amenazasDeAliado(aliado, tokenFuente) {
  const combat = combateActivo();
  if (!combat) return [];
  return actoresEnEscena().filter(t => t !== aliado && t !== tokenFuente && t.actor
    && combatanteActor(combat, t.actor)
    && !mismoBando(t, aliado) && !t.actor.statuses?.has?.("dead")
    && !t.actor.statuses?.has?.("incapacitated")
    && tokensAdyacentes(t, aliado));
}
async function opcionesInterponerse(actor) {
  const combat = combateActivo(), c = combatanteActor(combat, actor);
  const token = tokenActor(actor);
  if (!combat || !c || !token) return [];
  const turno = datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn);
  const velocidad = Number(actor.system?.attributes?.movement?.walk) || 0;
  const disponible = movimientoRestante(turno, velocidad);
  if (disponible <= 0) return [];
  const opciones = [];
  for (const aliado of aliadosCercanos(actor)) {
    for (const amenaza of amenazasDeAliado(aliado, token)) {
      const destino = await buscarPosicionInterponerse(getDoc(token), getDoc(amenaza), {
        grid: canvas.grid,
        tokens: canvas.tokens.placeables,
        movimiento: disponible,
        token
      });
      if (destino) opciones.push({ aliado, amenaza, destino });
    }
  }
  return opciones.sort((a, b) => a.destino.coste - b.destino.coste);
}
function tokenRect(token) {
  const d = getDoc(token), grid = canvas.grid;
  const sx = Number(grid?.sizeX ?? grid?.size) || 100, sy = Number(grid?.sizeY ?? grid?.size) || 100;
  return { x: Number(d.x), y: Number(d.y), w: (Number(d.width) || 1) * sx, h: (Number(d.height) || 1) * sy };
}
function enemigosQuePuedenAtacarOportunidad(tokenFuente) {
  const combat = combateActivo();
  if (!combat) return [];
  return actoresEnEscena().filter(t => t !== tokenFuente && t.actor && combatanteActor(combat, t.actor)
    && !mismoBando(t, tokenFuente)
    && !t.actor.statuses?.has?.("dead") && !t.actor.statuses?.has?.("incapacitated")
    && !t.actor.statuses?.has?.("acechado")).map(t => {
      const c = combatanteActor(combat, t.actor);
      const turno = c ? datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn) : null;
      return { id: t.id, nombre: t.document?.name ?? t.name, rect: tokenRect(t),
        alcance: Number(t.actor.getFlag?.(MOD, "alcance")) || 5,
        reaccionLibre: !turno?.reaccion && !t.actor.statuses?.has?.("surprised") };
    });
}
async function esperarDialogo(config) {
  const Dialog = foundry?.applications?.api?.DialogV2;
  return Dialog?.wait ? Dialog.wait(config) : null;
}
async function reembolsarReaccion(actor) {
  const combat = combateActivo(), c = combatanteActor(combat, actor);
  if (!c) return;
  await new Promise(resolve => setTimeout(resolve, 150));
  const turno = datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn);
  if (turno.reaccion) await cambiarTurno(c.id, { op: "alternar", clave: "reaccion" });
}
async function aplicarProteccion(aliado, fuente) {
  const marca = e => e.getFlag?.(MOD, "orientacionProtegido")?.fuente === getDoc(fuente).uuid && !e.disabled;
  if (aliado.effects?.some?.(marca)) return true;
  const combat = combateActivo(), c = combatanteActor(combat, aliado);
  const datos = [{
    name: "Protegido por Interponerse",
    img: "systems/dnd5e/icons/svg/checked-shield.svg",
    changes: [{ key: "system.attributes.ac.bonus", mode: globalThis.CONST?.ACTIVE_EFFECT_MODES?.ADD ?? 2, value: "1", priority: 20 }],
    transfer: false, disabled: false,
    flags: { [MOD]: { orientacionProtegido: { fuente: getDoc(fuente).uuid, combatId: combat?.id ?? null, expiresCombatantId: c?.id ?? null } } },
    description: "<p>Un aliado se interpuso: +1 a la CA hasta el inicio de tu siguiente turno.</p>"
  }];
  try {
    const creados = await aliado.createEmbeddedDocuments("ActiveEffect", datos);
    return !!creados?.length;
  } catch { return false; }
}
async function marcarDesenganchePendiente(aliado) {
  const combat = combateActivo(), c = combatanteActor(combat, aliado);
  if (combat && c && combat.combatant?.id !== c.id) {
    await aliado.setFlag(MOD, "reaccionDesenganchePendiente", true);
  }
}
async function aplicarAyudaAliado(aliado, tipo) {
  try {
    if (tipo === "desenganche") {
      await marcarDesenganchePendiente(aliado);
      if (!aliado.statuses?.has?.(DESENGANCHE)) await aliado.toggleStatusEffect(DESENGANCHE, { active: true });
    } else {
      if (!aliado.statuses?.has?.("dodging")) await aliado.toggleStatusEffect("dodging", { active: true });
    }
    return true;
  } catch { return false; }
}
function solicitarAlDM(op, fuente, objetivo, extra = {}) {
  const token = objetivo?.getActiveTokens?.()?.[0]?.document;
  if (!token) return false;
  game.socket?.emit?.(`module.${MOD}`, {
    orientacionCombate: true, op,
    fuenteUuid: fuente.uuid, objetivoUuid: objetivo.uuid, tokenUuid: token.uuid,
    userId: game.user.id, ...extra
  });
  return true;
}
async function resolverInterponerse(activity) {
  const actor = activity.actor, opciones = await opcionesInterponerse(actor);
  if (!opciones.length) {
    ui.notifications?.warn?.("No queda movimiento suficiente para llegar a una casilla libre junto a quien amenaza a un aliado.");
    await reembolsarReaccion(actor);
    return;
  }
  const html = opciones.map((o, i) =>
    `<option value="${i}">${esc(o.aliado.name)} · amenaza: ${esc(o.amenaza.name)} · mover ${Number(o.destino.coste.toFixed(2))} ft</option>`
  ).join("");
  const elegido = await esperarDialogo({
    window: { title: "Interponerse · elegir a quién proteger", icon: "fa-solid fa-shield-halved" },
    position: { width: 480 },
    content: `<p>Elige el aliado amenazado y la criatura a la que debes alcanzar. La casilla disponible más cercana que queda dentro de tu movimiento se selecciona automáticamente.</p><label>Protección<select name="opcion">${html}</select></label>`,
    buttons: [
      { action: "ok", label: "Moverme e interponerme", default: true, callback: (_e, b) => Number(b.form.elements.opcion.value) },
      { action: "cancel", label: "Cancelar" }
    ],
    rejectClose: false
  });
  if (!Number.isInteger(elegido) || !opciones[elegido]) {
    await reembolsarReaccion(actor);
    return;
  }
  const seleccionado = opciones[elegido], combat = combateActivo(), c = combatanteActor(combat, actor);
  const token = tokenActor(actor);
  if (!token || !c) { await reembolsarReaccion(actor); return; }
  const turno = datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn);
  const disponible = movimientoRestante(turno, Number(actor.system?.attributes?.movement?.walk) || 0);
  const destino = await buscarPosicionInterponerse(getDoc(token), getDoc(seleccionado.amenaza), {
    grid: canvas.grid, tokens: canvas.tokens.placeables, movimiento: disponible, token
  });
  if (!destino || destino.coste > disponible + 0.01) {
    ui.notifications?.warn?.("Tu movimiento cambió y ya no alcanza para interponerte.");
    await reembolsarReaccion(actor);
    return;
  }
  try {
    const amenazas = enemigosQuePuedenAtacarOportunidad(token);
    const antes = tokenRect(token), despues = { ...antes, x: destino.x, y: destino.y };
    const oportunidades = provocaOportunidad(antes, despues, amenazas, {
      gridPx: Number(canvas.grid?.size) || 100, gridPies: medidaCasilla()
    });
    if (oportunidades.length) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<p class="ecos-oportunidad">⚔ Al interponerte, ${oportunidades.map(e => `<b>${esc(e.nombre)}</b>`).join(", ")} ${oportunidades.length > 1 ? "pueden" : "puede"} hacerte un <b>ataque de oportunidad</b> con su reacción.</p>`
      });
      game.modules.get(MOD)?.api?.pedirAtaqueOportunidad?.(oportunidades.map(e => e.id).filter(Boolean), getDoc(token).uuid);
    }
    const doc = getDoc(token);
    if (typeof doc.move === "function" && Array.isArray(destino.ruta) && destino.ruta.length) {
      const movido = await doc.move(destino.ruta, {
        autoRotate: false,
        showRuler: false,
        method: "api",
        pan: false,
        ecosMovOk: true,
        ecosInterponerse: true,
        constrainOptions: { ignoreWalls: false, ignoreCost: false }
      });
      if (!movido) throw new Error("Foundry interrumpió o impidió la ruta hacia el atacante.");
      // moveToken pasa ecosInterponerse al rastreador para cobrar este movimiento aunque sea fuera de turno.
    } else {
      await doc.update({ x: destino.x, y: destino.y }, { ecosMovOk: true, ecosArrastre: true, ecosInterponerse: true });
      await cambiarTurno(c.id, { op: "mover", pies: destino.coste });
    }
    const protegido = await aplicarProteccion(seleccionado.aliado.actor, actor);
    if (!protegido) solicitarAlDM("protegerAliado", actor, seleccionado.aliado.actor);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<p><b>${esc(actor.name)}</b> se interpone junto a <b>${esc(seleccionado.amenaza.name)}</b> y protege a <b>${esc(seleccionado.aliado.name)}</b>. Gasta ${Number(destino.coste.toFixed(2))} ft de movimiento; el aliado recibe +1 a la CA hasta el inicio de su siguiente turno.</p>`,
      flags: { [MOD]: { orientacionCombate: { accion: "interponerse", fuente: actor.uuid, aliado: seleccionado.aliado.actor.uuid } } }
    });
  } catch (error) {
    console.error(`${MOD} | Interponerse`, error);
    ui.notifications?.error?.("No pude completar el desplazamiento para Interponerse.");
    await reembolsarReaccion(actor);
  }
}
async function resolverCubrirRetirada(activity) {
  const actor = activity.actor, aliados = aliadosCercanos(actor);
  if (!aliados.length) {
    ui.notifications?.warn?.("No tienes un aliado a 5 ft al que puedas ayudar.");
    await reembolsarReaccion(actor);
    return;
  }
  const opciones = aliados.map((a, i) => `<option value="${i}">${esc(a.name)}</option>`).join("");
  const elegido = await esperarDialogo({
    window: { title: "Cubrir la retirada · aliado", icon: "fa-solid fa-shield" },
    content: `<p>Elige a quién ayudas. Tu reacción permite al aliado Desengancharse o Esquivar sin gastar Acción ni reacción.</p><label>Aliado<select name="aliado">${opciones}</select></label>`,
    buttons: [{ action: "ok", label: "Continuar", default: true, callback: (_e, b) => Number(b.form.elements.aliado.value) },
      { action: "cancel", label: "Cancelar" }],
    rejectClose: false
  });
  if (!Number.isInteger(elegido) || !aliados[elegido]) {
    await reembolsarReaccion(actor);
    return;
  }
  const resultado = await esperarDialogo({
    window: { title: "Cubrir la retirada · ayuda", icon: "fa-solid fa-shield-halved" },
    content: `<p>¿Qué ayuda recibe <b>${esc(aliados[elegido].name)}</b>?</p>`,
    buttons: [
      { action: "desenganche", label: "Desengancharse gratis", default: true },
      { action: "esquivar", label: "Esquivar gratis" },
      { action: "cancel", label: "Cancelar" }
    ],
    rejectClose: false
  });
  if (!["desenganche", "esquivar"].includes(resultado)) {
    await reembolsarReaccion(actor);
    return;
  }
  const objetivo = aliados[elegido].actor, estado = resultado;
  const aplicado = await aplicarAyudaAliado(objetivo, estado);
  if (!aplicado) {
    solicitarAlDM("estadoAliado", actor, objetivo, { estado });
  }
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<p><b>${esc(actor.name)}</b> cubre a <b>${esc(aliados[elegido].name)}</b>: puede ${estado === "desenganche" ? "Desengancharse" : "Esquivar"} sin gastar su Acción ni su reacción. La reacción la gasta quien le ayuda.</p>`,
    flags: { [MOD]: { orientacionCombate: { accion: "cubrir-retirada", estado, aliado: objetivo.uuid } } }
  });
}
async function resolverCambioObjetivo(activity) {
  const actor = activity.actor, token = tokenActor(actor), combat = combateActivo(), combatant = combatanteActor(combat, actor);
  if (!token || !combatant) { await reembolsarReaccion(actor); return; }
  const doc = getDoc(token);
  const fijo = doc.getFlag?.(MOD, "objetivoFijadoTurno");
  const targetUuid = fijo?.targetUuid ?? doc.getFlag?.(MOD, "objetivoFijado");
  const enemigos = actoresEnEscena().filter(t => t !== token && !mismoBando(t, token)
    && getDoc(t).uuid !== targetUuid);
  if (!enemigos.length) {
    ui.notifications?.warn?.("No hay otro objetivo visible al que puedas dirigir tu atención.");
    await reembolsarReaccion(actor);
    return;
  }
  const html = enemigos.map((t, i) => `<option value="${i}">${esc(t.name)}</option>`).join("");
  const elegido = await esperarDialogo({
    window: { title: "Cambiar objetivo fijado", icon: "fa-solid fa-eye" },
    content: `<p>Como reacción, cambias tu atención hacia otra criatura. El token gira sin desplazarse y mantiene el nuevo objetivo fijado hasta que empiece tu siguiente turno.</p><label>Nuevo objetivo<select name="objetivo">${html}</select></label>`,
    buttons: [
      { action: "ok", label: "Fijar atención", default: true, callback: (_e, b) => Number(b.form.elements.objetivo.value) },
      { action: "cancel", label: "Cancelar" }
    ],
    rejectClose: false
  });
  if (!Number.isInteger(elegido) || !enemigos[elegido]) {
    await reembolsarReaccion(actor);
    return;
  }
  const nuevo = enemigos[elegido], nuevoDoc = getDoc(nuevo);
  try {
    await fijarObjetivo(doc, nuevoDoc, { combat, combatant, reaccion: true });
    OBJETIVOS_PERMITIDOS.add(doc.uuid);
    try {
      const resultado = game.user?.updateTokenTargets?.([nuevo.id]);
      if (resultado?.finally) resultado.finally(() => setTimeout(() => OBJETIVOS_PERMITIDOS.delete(doc.uuid), 700));
      else setTimeout(() => OBJETIVOS_PERMITIDOS.delete(doc.uuid), 700);
    } catch { OBJETIVOS_PERMITIDOS.delete(doc.uuid); }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<p><b>${esc(actor.name)}</b> cambia su objetivo fijado y gira hacia <b>${esc(nuevo.name)}</b> como reacción.</p>`,
      flags: { [MOD]: { orientacionCombate: { accion: "cambiar-objetivo-fijado", objetivo: nuevoDoc.uuid } } }
    });
  } catch (error) {
    console.error(`${MOD} | cambiar objetivo fijado`, error);
    await reembolsarReaccion(actor);
  }
}
function validarActividadOrientacion(activity) {
  const action = activity?.name;
  if (!["Interponerse", "Cubrir la retirada", "Cambiar objetivo fijado"].includes(action)) return;
  if (!activity?.item?.flags?.[MOD]?.accionComun) return;
  if (!reaccionDisponible(activity.actor)) return false;
  if (action === "Interponerse") {
    const combat = combateActivo(), combatant = combatanteActor(combat, activity.actor);
    const turno = combatant ? datosTurno(combat, combatant.id) ?? turnoVacio(combat.round, combat.turn) : null;
    const velocidad = Number(activity.actor.system?.attributes?.movement?.walk) || 0;
    const token = tokenActor(activity.actor);
    const hayAmenaza = token && aliadosCercanos(activity.actor).some(a => amenazasDeAliado(a, token).length);
    if (!combatant || movimientoRestante(turno, velocidad) <= 0 || !hayAmenaza) {
      ui.notifications?.warn?.("Necesitas movimiento y un aliado adyacente amenazado por una criatura del combate.");
      return false;
    }
  }
  if (action === "Cubrir la retirada" && !aliadosCercanos(activity.actor).length) {
    ui.notifications?.warn?.("Necesitas un aliado a 5 ft para cubrir su retirada.");
    return false;
  }
  if (action === "Cambiar objetivo fijado") {
    const token = tokenActor(activity.actor), doc = getDoc(token);
    const fijo = doc?.getFlag?.(MOD, "objetivoFijadoTurno");
    const targetUuid = fijo?.targetUuid ?? doc?.getFlag?.(MOD, "objetivoFijado");
    if (!targetUuid) {
      ui.notifications?.warn?.("Primero debes fijar un objetivo durante tu turno; después podrás cambiarlo gastando tu reacción.");
      return false;
    }
    if (!actoresEnEscena().some(t => t !== token && !mismoBando(t, token) && getDoc(t).uuid !== targetUuid)) {
      ui.notifications?.warn?.("No hay otro objetivo visible al que puedas dirigir tu atención.");
      return false;
    }
  }
}
function manejarSolicitudDM(data) {
  if (!esGMActivo() || !data?.orientacionCombate || !["estadoAliado", "protegerAliado"].includes(data.op)) return;
  (async () => {
    const fuente = await fromUuid(data.fuenteUuid).catch(() => null);
    const objetivo = await fromUuid(data.objetivoUuid).catch(() => null);
    const tokenObjetivo = await fromUuid(data.tokenUuid).catch(() => null);
    const usuario = game.users?.get?.(data.userId);
    if (!fuente || !objetivo || !tokenObjetivo || !usuario || !fuente.testUserPermission(usuario, "OWNER")) return;
    const tokenFuente = tokenActor(fuente);
    if (!tokenFuente || !mismoBando(tokenFuente, tokenObjetivo)) return;
    if (data.op === "estadoAliado") {
      if (!["desenganche", "esquivar"].includes(data.estado)) return;
      await aplicarAyudaAliado(objetivo, data.estado);
    } else {
      await aplicarProteccion(objetivo, fuente);
    }
    ChatMessage.create({
      whisper: [data.userId, ...lista(game.users).filter(u => u.isGM).map(u => u.id)],
      content: `<p>El DM aplicó la protección solicitada a <b>${esc(objetivo.name)}</b>.</p>`
    }).catch(() => null);
  })().catch(error => console.error(`${MOD} | solicitud del jugador`, error));
}
async function aplicarBloqueoRotacion(enabled) {
  if (!game.user?.isGM || (game.users?.activeGM && game.users.activeGM.id !== game.user.id)) return;
  for (const token of canvas?.tokens?.placeables ?? []) {
    const doc = getDoc(token);
    if (!doc) continue;
    try {
      let original = doc.getFlag?.(MOD, "orientacionLockOriginal");
      if (enabled) {
        if (original === undefined) {
          original = doc.lockRotation === true;
          await doc.setFlag(MOD, "orientacionLockOriginal", original);
        }
        if (doc.lockRotation !== true) await doc.update({ lockRotation: true }, { ecosOrientacionSetup: true });
      } else {
        if (original !== undefined && doc.lockRotation !== original) {
          await doc.update({ lockRotation: original === true }, { ecosOrientacionSetup: true });
        }
        if (original !== undefined) await doc.unsetFlag(MOD, "orientacionLockOriginal");
      }
    } catch (error) { console.warn(`${MOD} | lockRotation`, error); }
  }
}
function marcaTurno(combat, combatant) {
  return `${combat?.id}:${combat?.round}:${combat?.turn}:${combatant?.id}`;
}

/** Solo el dueño activo del token puede fijar su mirada desde este cliente. */
export function puedeFijarObjetivoLocal(actor, usuario) {
  if (!actor || !usuario?.id) return false;
  const propietarioActivo = actor.activeOwner?.id;
  if (propietarioActivo) return propietarioActivo === usuario.id;
  if (usuario.isGM) return actor.hasPlayerOwner !== true;
  return actor.isOwner === true;
}
function esGMActivo() {
  return !!game.user?.isGM && (!game.users?.activeGM || game.users.activeGM.id === game.user.id);
}

function registrarAjustes() {
  const entries = [
    ["orientacionCombate", { name: "Defensa por orientación", hint: "Frente normal; flanco y espalda reducen la CA efectiva. Se puede desactivar.", scope: "world", config: true, type: Boolean, default: true,
      onChange: enabled => {
        if (!enabled) limpiarMarcasOrientacion();
        else (canvas?.tokens?.placeables ?? []).forEach(dibujarMarcaOrientacion);
        aplicarBloqueoRotacion(enabled === true).catch(() => null);
      } }],
    ["marcasOrientacion", { name: "Marcas discretas de orientación", hint: "Pequeños trazos alrededor del token, sin conos. Selecciona un token, coloca el cursor sobre él y usa Ctrl + rueda para girar solo la mirada.", scope: "world", config: true, type: Boolean, default: true,
      onChange: enabled => {
        if (!enabled) limpiarMarcasOrientacion();
        else {
          (canvas?.tokens?.placeables ?? []).forEach(dibujarMarcaOrientacion);
          instalarSincronizadorMarcasOrientacion();
        }
      } }],
    ["grosorMarcasOrientacion", { name: "Grosor del anillo de orientación", hint: "Ancho del anillo exterior (1 a 10). Predeterminado recomendado: 2,5; 1,35 conserva un trazo muy fino.", scope: "world", config: true, type: Number, default: 2.5,
      onChange: () => (canvas?.tokens?.placeables ?? []).forEach(dibujarMarcaOrientacion) }],
    ["visionSigueMirada", { name: "La visión sigue la mirada", hint: "El cono de visión del token gira junto con el anillo (T, Ctrl + rueda). Desactívalo para que la visión use la rotación normal del token.", scope: "world", config: true, type: Boolean, default: true,
      onChange: () => (canvas?.tokens?.placeables ?? []).forEach(refrescarVision) }],
    ["penalizacionFlanco", { name: "Penalización desde el flanco", hint: "Puntos que pierde la CA frente a ataques desde el flanco. Predeterminado: 2.", scope: "world", config: true, type: Number, default: 2 }],
    ["penalizacionEspalda", { name: "Penalización desde la espalda", hint: "Puntos que pierde la CA frente a ataques desde la espalda. Predeterminado: 5.", scope: "world", config: true, type: Number, default: 5 }]
  ];
  for (const [key, data] of entries) try {
    if (!game.settings.settings.has(`${MOD}.${key}`)) game.settings.register(MOD, key, data);
  } catch { /* ya registrado */ }
}

function instalar() {
  if (!globalThis.Hooks) return;
  Hooks.once("init", registrarAjustes);
  Hooks.once("setup", instalarVisionPorMirada);
  Hooks.on("preCreateToken", (doc, data) => {
    if (game.settings.get(MOD, "orientacionCombate") === false) return;
    // Auditoría 23-dic: en Foundry 13–14 cambiar `data` aquí no llega al documento; hay que usar updateSource.
    const original = (data?.lockRotation ?? doc.lockRotation) === true;
    doc.updateSource({ lockRotation: true, [`flags.${MOD}.orientacionLockOriginal`]: original });
  });
  Hooks.on("preUpdateToken", (_doc, cambios) => {
    if (game.settings.get(MOD, "orientacionCombate") !== false
      && Object.prototype.hasOwnProperty.call(cambios ?? {}, "rotation")) cambios.lockRotation = true;
  });
  Hooks.on("refreshToken", dibujarMarcaOrientacion);
  Hooks.on("updateToken", (doc, cambios) => {
    if (doc?.object) dibujarMarcaOrientacion(doc.object);
    if (doc?.object && cambios?.flags?.[MOD] && "orientacionMirada" in cambios.flags[MOD]) refrescarVision(doc.object);
  });
  Hooks.on("deleteToken", doc => quitarDibujo(doc?.object ?? doc));
  Hooks.on("canvasTearDown", () => {
    retirarControlRuedaMirada();
    retirarSincronizadorMarcasOrientacion();
    limpiarMarcasOrientacion();
  });
  Hooks.on("canvasReady", () => {
    // Retira Graphics antiguos/huérfanos antes de reconstruir una marca por token.
    limpiarMarcasOrientacion();
    instalarControlRuedaMirada();
    (canvas?.tokens?.placeables ?? []).forEach(dibujarMarcaOrientacion);
    instalarSincronizadorMarcasOrientacion();
    if (game.settings.get(MOD, "orientacionCombate") !== false) aplicarBloqueoRotacion(true).catch(() => null);
  });

  // La primera marca de objetivo fija la mirada durante ese turno.
  // Al pulsar T, todos los tokens controlados y editables miran hacia el objetivo.
  // El combatiente activo conserva además su regla de objetivo fijado por turno.
  Hooks.on("targetToken", async (user, target, targeted) => {
    if (!targeted || user?.id !== game.user?.id
      || game.settings.get(MOD, "orientacionCombate") === false) return;
    const targetDoc = getDoc(target);
    if (!targetDoc?.uuid) return;

    const combat = combateActivo(), combatant = combat?.combatant;
    const puedeFijarTurnoActivo = !!combat?.started
      && puedeFijarObjetivoLocal(combatant?.actor, user)
      && !combatant.actor.statuses?.has?.("incapacitated");
    const own = puedeFijarTurnoActivo ? tokenDeActor(combatant.actor, combat) : null;
    const ownDoc = getDoc(own);
    if (ownDoc && OBJETIVOS_PERMITIDOS.has(ownDoc.uuid)) return;

    // No se permite saltarse la regla del objetivo fijado del combatiente activo.
    // Si ya está bloqueado en otro blanco, restaura la selección antes de girar a los demás.
    if (puedeFijarTurnoActivo && ownDoc?.uuid && ownDoc.uuid !== targetDoc.uuid) {
      const stamp = marcaTurno(combat, combatant);
      const fijo = ownDoc.getFlag?.(MOD, "objetivoFijadoTurno");
      if (fijo?.combatId === combat.id && fijo?.combatantId === combatant.id && fijo?.turnStamp === stamp
        && fijo?.targetUuid && fijo.targetUuid !== targetDoc.uuid) {
        const anterior = (canvas?.tokens?.placeables ?? []).find(t => getDoc(t)?.uuid === fijo.targetUuid);
        if (anterior) {
          OBJETIVOS_PERMITIDOS.add(ownDoc.uuid);
          try {
            const p = game.user?.updateTokenTargets?.([anterior.id]);
            if (p?.finally) p.finally(() => setTimeout(() => OBJETIVOS_PERMITIDOS.delete(ownDoc.uuid), 700));
            else setTimeout(() => OBJETIVOS_PERMITIDOS.delete(ownDoc.uuid), 700);
          } catch { OBJETIVOS_PERMITIDOS.delete(ownDoc.uuid); }
        }
        ui.notifications?.warn?.("Ya fijaste tu atención en otra criatura este turno. Para cambiar el objetivo debes gastar la reacción «Cambiar objetivo fijado».");
        return;
      }
    }

    const docs = tokensOrientablesConT(canvas?.tokens?.controlled, targetDoc, user);
    // Mantiene el comportamiento anterior: el token del combatiente activo también mira
    // al objetivo aunque no esté dentro de la selección manual del jugador.
    if (puedeFijarTurnoActivo && ownDoc?.uuid && ownDoc.uuid !== targetDoc.uuid
      && !docs.some(doc => doc.uuid === ownDoc.uuid)) docs.unshift(ownDoc);

    const tareas = docs.map(async doc => {
      if (puedeFijarTurnoActivo && ownDoc?.uuid === doc.uuid) {
        return fijarObjetivo(doc, targetDoc, { combat, combatant });
      }
      const key = `flags.${MOD}.orientacionMirada`;
      const angulo = rotacionHacia(centro(doc), centro(targetDoc));
      await doc.update({ [key]: angulo }, { ecosOrientacion: true });
      return true;
    });
    const resultados = await Promise.allSettled(tareas);
    for (const resultado of resultados) {
      if (resultado.status === "rejected") console.warn(`${MOD} | mirar al objetivo con T`, resultado.reason);
    }
  });

  // El cambio de objetivo añade el bono a la parte real de la tirada dnd5e.
  Hooks.on("dnd5e.preRollAttackV2", (config, _dialog, message) => {
    if (game.system?.id !== "dnd5e" || game.settings.get(MOD, "orientacionCombate") === false) return;
    const attacker = tokenDeActor(config?.subject?.actor), target = objetivoUnico();
    if (!attacker?.document || !target?.document) return;
    const info = aplicarPenalizacionOrientacion(config, target.document, attacker.document, {
      hexagonal: !!(canvas.grid?.isHexagonal || canvas.grid?.grid?.isHexagonal),
      flanco: Number(game.settings.get(MOD, "penalizacionFlanco")) || 0,
      espalda: Number(game.settings.get(MOD, "penalizacionEspalda")) || 0
    });
    if (info?.penalizacion && message?.data) message.data.flavor =
      `${message.data.flavor ?? ""}<p class="ecos-orientacion-penalizacion">Ataque desde ${info.zona}: +${info.penalizacion} a la tirada (defensa reducida).</p>`;
  });

  // Validación previa: estas reacciones consumen la reacción del usuario que las activa.
  Hooks.on("dnd5e.preUseActivity", activity => validarActividadOrientacion(activity));
  Hooks.on("dnd5e.postUseActivity", async activity => {
    if (!activity?.item?.flags?.[MOD]?.accionComun || !activity.actor?.isOwner) return;
    if (activity.name === "Interponerse") resolverInterponerse(activity).catch(error => console.error(`${MOD} | Interponerse`, error));
    if (activity.name === "Cubrir la retirada") resolverCubrirRetirada(activity).catch(error => console.error(`${MOD} | cubrir retirada`, error));
    if (activity.name === "Cambiar objetivo fijado") resolverCambioObjetivo(activity).catch(error => console.error(`${MOD} | cambio de objetivo`, error));

    // Compatibilidad con efectos antiguos separados de cobertura/desenganche que ya puedan tener las fichas.
    const id = activity.id;
    const apoyo = id === idEstable("ecos-accion-dex-cubrir-retirada") ? "cubrir-retirada"
      : id === idEstable("ecos-accion-dex-cubrir-esquiva") ? "cubrir-esquiva" : null;
    if (!apoyo) return;
    const targetActor = objetivoUnico()?.actor;
    const combatant = combateActivo()?.combatants?.find?.(c => c.actor === targetActor || c.actorId === targetActor?.id);
    if (!targetActor || !combatant) return;
    for (const effect of targetActor.effects ?? []) {
      if (effect.getFlag?.(MOD, "accionComunEfecto") === apoyo
        && effect.getFlag?.(MOD, "desapareceAlTerminarTurnoObjetivo")) {
        await effect.setFlag(MOD, "turnCombatantId", combatant.id).catch(() => null);
      }
    }
  });

  Hooks.on("updateCombat", async (combat, cambios) => {
    if (!("turn" in cambios || "round" in cambios) || !combat.started) return;
    const actual = combat.combatant;
    let doc = null;
    if (actual) {
      const token = actual.token?.object ?? tokenDeActor(actual.actor, combat);
      doc = getDoc(token);
      const fijo = doc?.getFlag?.(MOD, "objetivoFijadoTurno");
      if (fijo?.combatantId === actual.id && doc && esGMActivo()) {
        // Evita que una limpieza asíncrona borre la nueva marca del turno recién iniciado.
        await doc.unsetFlag(MOD, "objetivoFijadoTurno").catch(() => null);
        await doc.unsetFlag(MOD, "objetivoFijado").catch(() => null);
      }

      // Si ya había exactamente un blanco marcado, se adopta como objetivo de este turno.
      if (doc && puedeFijarObjetivoLocal(actual.actor, game.user)) {
        const marcadoDoc = getDoc(objetivoUnico());
        if (marcadoDoc?.uuid && marcadoDoc.uuid !== doc.uuid) {
          await fijarObjetivo(doc, marcadoDoc, { combat, combatant: actual })
            .catch(error => console.warn(`${MOD} | fijar objetivo al iniciar turno`, error));
        }
      }
    }

    // Auditoría 23-dic: borrar efectos solo lo hace el DM activo (antes competían todos los clientes con permiso).
    if (!esGMActivo()) return;
    // Incluir Actors sintéticos de tokens no vinculados al expirar la protección.
    const actores = new Set([
      ...(game.actors ?? []),
      ...(combat.combatants ?? []).map(c => c.actor).filter(Boolean)
    ]);
    for (const actor of actores) for (const effect of actor.effects ?? []) {
      const marca = effect.getFlag?.(MOD, "orientacionProtegido");
      if (marca?.combatId === combat.id && marca?.expiresCombatantId === actual?.id) {
        await effect.delete().catch(() => null);
      }
    }

    const previousId = combat.previous?.combatantId;
    if (previousId) for (const actor of actores) for (const effect of actor.effects ?? []) {
      if (effect.getFlag?.(MOD, "desapareceAlTerminarTurnoObjetivo")
        && effect.getFlag?.(MOD, "turnCombatantId") === previousId) {
        await effect.delete().catch(() => null);
      }
    }
  });
  Hooks.once("ready", () => {
    game.socket?.on?.(`module.${MOD}`, data => {
      if (data?.orientacionCombate) manejarSolicitudDM(data);
    });
    const api = game.modules.get(MOD)?.api ?? (game.modules.get(MOD).api = {});
    api.orientacion = {
      zonaPorAngulo, zonaEntreTokens, rotacionOrientacion, girarMirada, puedeOrientarTokenConT,
      tokensOrientablesConT, orientarTokensControladosConT, fijarObjetivo, reorientarActorAObjetivo,
      aplicarPenalizacionOrientacion, buscarPosicionInterponerse, movimientoLibreDe
    };
    canvas?.tokens?.placeables?.forEach(dibujarMarcaOrientacion);
  });
}
if (globalThis.Hooks) instalar();
