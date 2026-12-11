/**
 * Orientación táctica: frente, flancos y espalda.
 * La rotación nunca escribe coordenadas x/y. Las marcas son trazos discretos, no conos.
 */
import { idEstable } from "./acciones-comunes.js";

const MOD = "ecos-frontera";
export function normalizarAngulo(grados) { return ((Number(grados) || 0) % 360 + 360) % 360; }
export function diferenciaAngular(a, b) { return ((normalizarAngulo(a) - normalizarAngulo(b) + 540) % 360) - 180; }
export function bearingEntre(a, b) { return normalizarAngulo(Math.atan2(Number(b.y) - Number(a.y), Number(b.x) - Number(a.x)) * 180 / Math.PI); }
export function rotacionHacia(a, b) { return normalizarAngulo(bearingEntre(a, b) - 90); }

/** 0° de Foundry mira al sur. En hex: seis sectores iguales; en cuadrado: frente de 90°. */
export function zonaPorAngulo({ rotacion = 0, bearing = 90, hexagonal = false } = {}) {
  const delta = Math.abs(diferenciaAngular(bearing, normalizarAngulo(rotacion + 90)));
  if (delta <= (hexagonal ? 60 : 45)) return "frente";
  if (delta >= (hexagonal ? 120 : 135)) return "espalda";
  return "flanco";
}
function centro(doc, grid = globalThis.canvas?.grid) {
  const sx = Number(grid?.sizeX ?? grid?.size) || 100, sy = Number(grid?.sizeY ?? grid?.size) || 100;
  return { x: Number(doc?.x) + (Number(doc?.width) || 1) * sx / 2, y: Number(doc?.y) + (Number(doc?.height) || 1) * sy / 2 };
}
export function zonaEntreTokens(defensor, atacante, { hexagonal = false, grid = globalThis.canvas?.grid } = {}) {
  return zonaPorAngulo({ rotacion: Number(defensor?.rotation) || 0, bearing: bearingEntre(centro(defensor, grid), centro(atacante, grid)),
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
  config.parts ??= [];
  if (!Array.isArray(config.parts)) config.parts = [config.parts];
  config.parts.push(String(-penalizacion));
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
export async function fijarObjetivo(tokenDoc, targetDoc) {
  if (!tokenDoc || !targetDoc || !targetDoc.uuid || tokenDoc.uuid === targetDoc.uuid) return false;
  const rotation = rotacionHacia(centro(tokenDoc), centro(targetDoc));
  await tokenDoc.update({ rotation, [`flags.${MOD}.objetivoFijado`]: targetDoc.uuid }, { ecosOrientacion: true });
  return true;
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
export function buscarPosicionInterponerse(tokenDoc, aliadoDoc, { grid = globalThis.canvas?.grid,
  tokens = globalThis.canvas?.tokens?.placeables ?? [], movimiento = Infinity } = {}) {
  if (!tokenDoc || !aliadoDoc || !grid?.getOffset || !grid?.getAdjacentOffsets || !grid?.getCenterPoint) return null;
  const sx = Number(grid.sizeX ?? grid.size) || 100, sy = Number(grid.sizeY ?? grid.size) || 100;
  const w = Math.max(1, Number(tokenDoc.width) || 1), h = Math.max(1, Number(tokenDoc.height) || 1);
  const targetOffsets = aliadoDoc.getOccupiedGridSpaceOffsets?.() ?? [grid.getOffset(centro(aliadoDoc, grid))];
  const occupiedKeys = new Set(targetOffsets.map(o => `${o.i}:${o.j}:${o.k ?? 0}`)), candidates = new Map();
  for (const o of targetOffsets) for (const n of grid.getAdjacentOffsets(o) ?? []) {
    const k = `${n.i}:${n.j}:${n.k ?? 0}`;
    if (!occupiedKeys.has(k)) candidates.set(k, n);
  }
  const origin = centro(tokenDoc, grid), found = [];
  for (const offset of candidates.values()) {
    const p = grid.getCenterPoint(offset), x = p.x - w * sx / 2, y = p.y - h * sy / 2;
    const rect = { x, y, w: w * sx, h: h * sy };
    const blocked = tokens.some(placeable => {
      const d = placeable?.document ?? placeable;
      if (!d || d.uuid === tokenDoc.uuid || d.uuid === aliadoDoc.uuid || d.hidden) return false;
      return overlaps(rect, { x: Number(d.x), y: Number(d.y), w: (Number(d.width) || 1) * sx, h: (Number(d.height) || 1) * sy });
    });
    if (blocked) continue;
    let cost = NaN;
    try {
      const dest = { x: x + w * sx / 2, y: y + h * sy / 2 };
      const measure = grid.measurePath?.([{ x: origin.x, y: origin.y }, dest]);
      cost = Number(measure?.distance ?? measure?.cost);
    } catch { /* fallback geométrico */ }
    if (!Number.isFinite(cost)) {
      const dest = { x: x + w * sx / 2, y: y + h * sy / 2 };
      cost = Math.hypot(dest.x - origin.x, dest.y - origin.y) / Math.max(sx, sy) * (Number(grid.distance) || 5);
    }
    if (cost <= Number(movimiento) + 0.01) found.push({ x, y, coste: cost, offset });
  }
  found.sort((a, b) => a.coste - b.coste);
  return found[0] ?? null;
}

function dibujar(token) {
  try {
    const enabled = game.settings.get(MOD, "orientacionCombate") !== false && game.settings.get(MOD, "marcasOrientacion") !== false;
    let c = token.ecosOrientacion;
    if (!enabled || !token.visible || !token.document) { if (c && !c.destroyed) c.visible = false; return; }
    if (!c || c.destroyed) {
      c = new PIXI.Container(); c.interactive = false;
      if ("eventMode" in c) c.eventMode = "none";
      c.name = "Ecos · orientación"; c.graphics = new PIXI.Graphics();
      c.addChild(c.graphics); token.addChild(c); token.ecosOrientacion = c;
    }
    const g = c.graphics, cx = token.w / 2, cy = token.h / 2, r = Math.min(token.w, token.h) / 2 + 4;
    const half = (canvas.grid?.isHexagonal ? 60 : 45) * Math.PI / 180, front = Math.PI / 2;
    g.clear();
    const arc = (a, b, color, alpha) => { g.lineStyle(1.5, color, alpha); g.arc(cx, cy, r, a, b); };
    arc(front - half, front + half, 0x62c9c5, 0.40);
    arc(front + half, front + Math.PI - half, 0xc5b178, 0.28);
    arc(front + Math.PI - half, front + Math.PI + half, 0xd77b79, 0.36);
    const leftStart = front + Math.PI + half, leftEnd = front + 2 * Math.PI - half;
    if (leftStart < 2 * Math.PI) arc(leftStart, Math.min(leftEnd, 2 * Math.PI), 0xc5b178, 0.28);
    if (leftEnd > 2 * Math.PI) arc(0, leftEnd - 2 * Math.PI, 0xc5b178, 0.28);
    g.lineStyle(2, 0x75d5d0, 0.45);
    g.moveTo(cx, cy + r - 4); g.lineTo(cx, cy + r + 2);
    const rotation = (Number(token.document.rotation) || 0) * Math.PI / 180;
    c.rotation = token.document.lockRotation ? rotation : rotation - (Number(token.rotation) || 0);
    c.visible = true;
  } catch (error) { console.debug(`${MOD} | marcas de orientación`, error); }
}

function registrarAjustes() {
  const entries = [
    ["orientacionCombate", { name: "Defensa por orientación", hint: "Frente normal; flanco y espalda reducen la CA efectiva. Se puede desactivar.", scope: "world", config: true, type: Boolean, default: true }],
    ["marcasOrientacion", { name: "Marcas discretas de orientación", hint: "Pequeños trazos alrededor del token, sin conos.", scope: "world", config: true, type: Boolean, default: true }],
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
  Hooks.on("refreshToken", dibujar);
  Hooks.on("updateToken", doc => { if (doc?.object) dibujar(doc.object); });
  Hooks.on("canvasReady", () => canvas?.tokens?.placeables?.forEach(dibujar));

  // El objetivo marcado durante tu turno se convierte en foco y orienta el token; x/y no se tocan.
  Hooks.on("targetToken", async (user, target, targeted) => {
    if (!targeted || user?.id !== game.user?.id) return;
    const combat = game.combat, c = combat?.combatant;
    if (!combat?.started || !c?.actor?.isOwner) return;
    const own = c.token?.object ?? tokenDeActor(c.actor, combat);
    const ownDoc = own?.document ?? own, targetDoc = target?.document ?? target;
    if (!ownDoc || !targetDoc?.uuid || ownDoc.uuid === targetDoc.uuid) return;
    try { await fijarObjetivo(ownDoc, targetDoc); }
    catch (error) { console.warn(`${MOD} | fijar objetivo`, error); }
  });

  Hooks.on("dnd5e.preRollAttackV2", (config, _dialog, message) => {
    if (game.system?.id !== "dnd5e" || game.settings.get(MOD, "orientacionCombate") === false) return;
    const attacker = tokenDeActor(config?.subject?.actor), target = objetivoUnico();
    if (!attacker?.document || !target?.document) return;
    const info = aplicarPenalizacionOrientacion(config, target.document, attacker.document, {
      hexagonal: canvas.grid?.isHexagonal === true,
      flanco: Number(game.settings.get(MOD, "penalizacionFlanco")) || 0,
      espalda: Number(game.settings.get(MOD, "penalizacionEspalda")) || 0
    });
    if (info?.penalizacion && message?.data) message.data.flavor =
      `${message.data.flavor ?? ""}<p class="ecos-orientacion-penalizacion">Ataque desde la ${info.zona}: −${info.penalizacion} a la tirada por orientación.</p>`;
  });

  Hooks.on("dnd5e.postUseActivity", async activity => {
    const id = activity?.id;
    const apoyo = id === idEstable("ecos-accion-dex-cubrir-retirada") ? "cubrir-retirada"
      : id === idEstable("ecos-accion-dex-cubrir-esquiva") ? "cubrir-esquiva" : null;
    if (!apoyo || !activity?.item?.flags?.[MOD]?.accionComun) return;
    const targetActor = objetivoUnico()?.actor;
    const combatant = game.combat?.combatants?.find?.(c => c.actor === targetActor || c.actorId === targetActor?.id);
    if (!targetActor || !combatant) return;
    for (const effect of targetActor.effects ?? []) {
      if (effect.getFlag?.(MOD, "accionComunEfecto") === apoyo
        && effect.getFlag?.(MOD, "desapareceAlTerminarTurnoObjetivo")) {
        await effect.setFlag(MOD, "turnCombatantId", combatant.id).catch(() => null);
      }
    }
  });

  // Desenganche y Esquivar concedidos durante una reacción duran hasta que el aliado termina su próximo turno.
  Hooks.on("updateCombat", (combat, changes) => {
    if (!("turn" in changes || "round" in changes)) return;
    const previousId = combat.previous?.combatantId;
    if (!previousId) return;
    for (const actor of game.actors ?? []) for (const effect of actor.effects ?? []) {
      if (effect.getFlag?.(MOD, "desapareceAlTerminarTurnoObjetivo")
        && effect.getFlag?.(MOD, "turnCombatantId") === previousId) effect.delete().catch(() => null);
    }
  });

  Hooks.once("ready", () => {
    game.modules.get(MOD).api.orientacion = {
      zonaPorAngulo, zonaEntreTokens, fijarObjetivo, reorientarActorAObjetivo,
      aplicarPenalizacionOrientacion, buscarPosicionInterponerse, movimientoLibreDe
    };
    canvas?.tokens?.placeables?.forEach(dibujar);
  });
}
if (globalThis.Hooks) instalar();
