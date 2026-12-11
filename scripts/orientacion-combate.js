/**
 * Orientación de combate: frente, flancos y espalda.
 * La rotación del documento guarda la mirada; lockRotation mantiene el arte del token inmóvil.
 * La geometría se calcula por vectores y el snapping de Foundry, por lo que sirve en cuadrícula
 * cuadrada y hexagonal sin dibujar conos invasivos.
 */
import {
  DESENGANCHE, combateActivo, cambiarTurno, datosTurno, movimientoRestante, turnoVacio, provocaOportunidad
} from "./turno-tracker.js";

const MOD = "ecos-frontera";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const PENALIZACION_DEFENSA = Object.freeze({ frente: 0, flanco: 2, espalda: 5 });
const RAD = Math.PI / 180;
const OBJETIVOS_PERMITIDOS = new Set();

export function normalizarRotacion(grados) {
  return ((Number(grados) || 0) % 360 + 360) % 360;
}

/** En Foundry rotation=0 mira al sur; el arte no necesita girar para guardar la orientación. */
export function vectorFrente(grados = 0) {
  const a = normalizarRotacion(grados) * RAD;
  const x = -Math.sin(a), y = Math.cos(a);
  return { x: Math.abs(x) < 1e-12 ? 0 : x, y: Math.abs(y) < 1e-12 ? 0 : y };
}

export function rotacionHacia(origen, destino) {
  const dx = Number(destino?.x) - Number(origen?.x);
  const dy = Number(destino?.y) - Number(origen?.y);
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.hypot(dx, dy) < 0.001) return null;
  return normalizarRotacion(Math.atan2(-dx, dy) / RAD);
}

/**
 * Hexágonos: una dirección frontal y una trasera; los cuatro lados son flancos.
 * Cuadrados: frente y espalda abarcan tres de las ocho casillas vecinas.
 */
export function sectorPorOrientacion(rotacion, defensor, atacante, { hexagonal = false } = {}) {
  const dx = Number(atacante?.x) - Number(defensor?.x);
  const dy = Number(atacante?.y) - Number(defensor?.y);
  const distancia = Math.hypot(dx, dy);
  if (!Number.isFinite(distancia) || distancia < 0.001) return "frente";
  const frente = vectorFrente(rotacion);
  const coseno = Math.max(-1, Math.min(1, (frente.x * dx + frente.y * dy) / distancia));
  const angulo = Math.acos(coseno) / RAD;
  if (hexagonal) {
    if (angulo <= 30.001) return "frente";
    if (angulo >= 149.999) return "espalda";
    return "flanco";
  }
  if (angulo <= 67.5) return "frente";
  if (angulo >= 112.5) return "espalda";
  return "flanco";
}

export function bonificadorPorOrientacion(rotacion, defensor, atacante, opciones = {}) {
  const sector = sectorPorOrientacion(rotacion, defensor, atacante, opciones);
  return { sector, bono: PENALIZACION_DEFENSA[sector] ?? 0 };
}

/** Elige el destino adyacente alcanzable de menor coste; recibe un medidor de ruta inyectable. */
export function elegirDestinoAlcanzable(destinos, medirRuta, movimientoDisponible) {
  const disponibles = (destinos ?? []).map(destino => {
    const ruta = medirRuta?.(destino);
    const costo = Number(ruta?.cost ?? ruta?.distance);
    return { ...destino, costo };
  }).filter(x => Number.isFinite(x.costo) && x.costo >= 0 && x.costo <= Number(movimientoDisponible) + 0.001);
  disponibles.sort((a, b) => a.costo - b.costo);
  return disponibles[0] ?? null;
}

const lista = x => Array.from(x?.contents ?? x ?? []);
const activo = () => { try { return game.settings.get(MOD, "orientacionCombate") !== false; } catch { return true; } };
const esGMActivo = () => !!game.user?.isGM && (!game.users?.activeGM || game.users.activeGM.id === game.user.id);
const gridHexagonal = () => !!(canvas?.grid?.isHexagonal || canvas?.grid?.grid?.isHexagonal);
const medidaCasilla = () => Number(canvas?.scene?.grid?.distance) || 5;
const tokenCenter = token => token?.center ?? {
  x: Number(token?.document?.x ?? token?.x ?? 0) + Number(token?.w ?? (token?.document?.width ?? 1) * (canvas?.grid?.size ?? 100)) / 2,
  y: Number(token?.document?.y ?? token?.y ?? 0) + Number(token?.h ?? (token?.document?.height ?? 1) * (canvas?.grid?.size ?? 100)) / 2
};
const tokenDoc = token => token?.document ?? token;
const actorToken = actor => canvas?.tokens?.controlled?.find(t => t.actor === actor)
  ?? actor?.getActiveTokens?.()?.find(t => t?.scene === canvas?.scene)
  ?? null;
const combatienteActor = (combat, actor) => combat?.combatants?.find(c => c.actor === actor || c.actorId === actor?.id) ?? null;
const rectToken = token => {
  const d = tokenDoc(token), size = Number(canvas?.grid?.size) || 100;
  return { x: Number(d?.x ?? token?.x ?? 0), y: Number(d?.y ?? token?.y ?? 0),
    w: Number(token?.w ?? ((Number(d?.width) || 1) * size)),
    h: Number(token?.h ?? ((Number(d?.height) || 1) * size)) };
};
const rectsSeCruzan = (a, b) => a.x < b.x + b.w - 1 && a.x + a.w > b.x + 1
  && a.y < b.y + b.h - 1 && a.y + a.h > b.y + 1;

function bando(token) {
  const api = game.modules?.get(MOD)?.api?.tactico;
  try { if (api?.bandoDe) return api.bandoDe(token); } catch { /* usa la disposición básica */ }
  const doc = tokenDoc(token);
  return doc?.flags?.[MOD]?.bando ?? ({ 1: "aliados", 0: "neutrales", "-1": "enemigos", "-2": "secretos" }[String(doc?.disposition ?? 0)] ?? "neutrales");
}
const mismoBando = (a, b) => !!a && !!b && bando(a) === bando(b);

function buscarToken(uuid) {
  return (canvas?.tokens?.placeables ?? []).find(t => t.document?.uuid === uuid || t.document?.id === uuid) ?? null;
}

async function girarToken(token, objetivo, { reaccion = false, fijar = true, marcar = false } = {}) {
  const doc = tokenDoc(token), destino = tokenCenter(objetivo), origen = tokenCenter(token);
  if (!doc || !objetivo || doc.uuid === tokenDoc(objetivo)?.uuid) return false;
  const rotation = rotacionHacia(origen, destino);
  if (rotation == null) return false;
  const combat = combateActivo();
  const payload = {
    targetUuid: tokenDoc(objetivo).uuid,
    reaction: reaccion === true,
    combatId: combat?.id ?? null,
    turnStamp: !reaccion && combat?.combatant?.tokenId === doc.id
      ? `${combat.id}:${combat.round}:${combat.turn}` : null
  };
  await doc.update({
    rotation,
    lockRotation: true,
    ...(fijar ? { [`flags.${MOD}.objetivoFijado`]: payload } : {})
  }, { ecosOrientacion: true });
  if (marcar) {
    OBJETIVOS_PERMITIDOS.add(doc.uuid);
    try {
      if (typeof game.user?.updateTokenTargets === "function") await game.user.updateTokenTargets([objetivo.id]);
      else objetivo.setTarget?.(true, { releaseOthers: true });
    } finally {
      setTimeout(() => OBJETIVOS_PERMITIDOS.delete(doc.uuid), 700);
    }
  }
  return true;
}

function objetivoFijadoActual(doc, combat) {
  const fijo = doc?.getFlag?.(MOD, "objetivoFijado");
  if (!fijo || fijo.combatId !== combat?.id || (fijo.reaction && !fijo.turnStamp)) return null;
  const stamp = combat?.combatant?.tokenId === doc.id ? `${combat.id}:${combat.round}:${combat.turn}` : null;
  return stamp && fijo.turnStamp === stamp ? fijo : null;
}

function refrescarOrientacion(token) {
  try {
    if (!token || token.destroyed) return;
    let graphic = token.ecosOrientacionGraphic;
    if (!activo() || !token.visible || !canvas?.tokens || !globalThis.PIXI?.Graphics) {
      if (graphic && !graphic.destroyed) { graphic.parent?.removeChild?.(graphic); graphic.destroy?.(); }
      token.ecosOrientacionGraphic = null;
      return;
    }
    if (!graphic || graphic.destroyed) {
      graphic = new PIXI.Graphics();
      graphic.eventMode = "none";
      graphic.interactive = false;
      token.ecosOrientacionGraphic = graphic;
      canvas.tokens.addChild(graphic);
    }
    graphic.clear();
    graphic.position.set(token.x, token.y);
    const cx = token.w / 2, cy = token.h / 2;
    const radio = Math.max(token.w, token.h) / 2 + 3;
    const rot = Number(token.document?.rotation) || 0;
    const centro = Math.PI / 2 + rot * RAD;
    const hex = gridHexagonal();
    const frente = (hex ? 30 : 67.5) * RAD;
    const espalda = (hex ? 150 : 112.5) * RAD;
    const arco = (inicio, fin, color, alpha) => {
      graphic.lineStyle(1.7, color, alpha);
      graphic.arc(cx, cy, radio, inicio, fin);
    };
    // Tres tramos finos alrededor del borde del token: no cubren el mapa ni forman conos.
    arco(centro - frente, centro + frente, 0x8db59a, 0.48);
    arco(centro + frente, centro + espalda, 0xd0b47a, 0.34);
    arco(centro - espalda, centro - frente, 0xd0b47a, 0.34);
    arco(centro + espalda, centro + Math.PI * 2 - espalda, 0xb97979, 0.38);
    for (const a of [centro - frente, centro + frente, centro - espalda, centro + espalda]) {
      graphic.lineStyle(1.2, 0xc9c9c9, 0.22);
      graphic.moveTo(cx + Math.cos(a) * (radio - 3), cy + Math.sin(a) * (radio - 3));
      graphic.lineTo(cx + Math.cos(a) * (radio + 2), cy + Math.sin(a) * (radio + 2));
    }
  } catch (error) { console.debug(`${MOD} | orientación visual`, error); }
}

function limpiarOrientacion(token) {
  const graphic = token?.ecosOrientacionGraphic;
  if (graphic && !graphic.destroyed) {
    graphic.parent?.removeChild?.(graphic);
    graphic.destroy?.();
  }
  if (token) token.ecosOrientacionGraphic = null;
}

function prepararLockRotation() {
  if (!esGMActivo()) return;
  for (const token of canvas?.tokens?.placeables ?? []) {
    if (token.document && token.document.lockRotation !== true) {
      token.document.update({ lockRotation: true }, { ecosOrientacionSetup: true }).catch(error =>
        console.warn(`${MOD} | bloquear giro del arte de token`, error));
    }
  }
}

function rutasAAdyacencia(mover, amenaza) {
  const grid = canvas?.grid;
  if (!grid || !mover || !amenaza) return [];
  const a = tokenCenter(amenaza), m = tokenCenter(mover);
  const rm = rectToken(mover), ra = rectToken(amenaza);
  const radio = (Math.max(rm.w, rm.h) + Math.max(ra.w, ra.h)) / 2;
  const direcciones = gridHexagonal()
    ? [0, 60, 120, 180, 240, 300]
    : [0, 45, 90, 135, 180, 225, 270, 315];
  const destinos = [];
  const vistos = new Set();
  for (const grados of direcciones) {
    const angulo = grados * RAD;
    const centroX = a.x + Math.cos(angulo) * radio;
    const centroY = a.y + Math.sin(angulo) * radio;
    let punto;
    try {
      punto = grid.getSnappedPosition(centroX - rm.w / 2, centroY - rm.h / 2, 1, { token: mover });
    } catch { punto = { x: centroX - rm.w / 2, y: centroY - rm.h / 2 }; }
    if (!punto || !Number.isFinite(Number(punto.x)) || !Number.isFinite(Number(punto.y))) continue;
    const key = `${Math.round(punto.x)}:${Math.round(punto.y)}`;
    if (vistos.has(key)) continue;
    vistos.add(key);
    const centroDestino = { x: punto.x + rm.w / 2, y: punto.y + rm.h / 2 };
    const aRuta = grid.measurePath?.([a, centroDestino]);
    const aDistancia = Number(aRuta?.distance ?? aRuta?.cost ?? grid.measureDistance?.(a, centroDestino));
    const limiteAdyacente = medidaCasilla() * Math.max(1, (Math.max(mover.document?.width ?? 1, mover.document?.height ?? 1)
      + Math.max(amenaza.document?.width ?? 1, amenaza.document?.height ?? 1)) / 2);
    if (!Number.isFinite(aDistancia) || aDistancia > limiteAdyacente + 0.05) continue;
    const rect = { x: punto.x, y: punto.y, w: rm.w, h: rm.h };
    const ocupado = (canvas.tokens.placeables ?? []).some(t =>
      t !== mover && t !== amenaza && t.visible && !t.document?.hidden && rectsSeCruzan(rect, rectToken(t)));
    if (ocupado) continue;
    const ruta = grid.measurePath?.([m, centroDestino]);
    const costo = Number(ruta?.cost ?? ruta?.distance ?? grid.measureDistance?.(m, centroDestino));
    if (!Number.isFinite(costo) || costo < 0) continue;
    destinos.push({ x: Number(punto.x), y: Number(punto.y), center: centroDestino, costo });
  }
  return destinos;
}

function reaccionDisponible(actor) {
  const combat = combateActivo(), c = combatienteActor(combat, actor);
  if (!combat || !c) {
    notificar("Esta reacción solo puede usarse durante un combate.");
    return false;
  }
  const turno = datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn);
  if (turno.reaccion) {
    notificar(`${actor.name} ya gastó su reacción y la recupera al comenzar su siguiente turno.`);
    return false;
  }
  return true;
}

function candidatosInterponerse(actor, aliado) {
  const combat = combateActivo();
  const combatiente = combatienteActor(combat, actor);
  if (!combat || !combatiente) return [];
  const turno = datosTurno(combat, combatiente.id) ?? turnoVacio(combat.round, combat.turn);
  if (turno.reaccion) return [];
  const token = actorToken(actor);
  if (!token) return [];
  const movimiento = movimientoRestante(turno, velocidad(actor));
  if (movimiento <= 0) return [];
  const grid = canvas?.grid;
  const distAliado = grid?.measurePath?.([tokenCenter(token), tokenCenter(aliado)])?.distance
    ?? grid?.measureDistance?.(tokenCenter(token), tokenCenter(aliado));
  if (!Number.isFinite(Number(distAliado)) || Number(distAliado) > medidaCasilla() * 1.5) return [];
  return (canvas?.tokens?.placeables ?? []).filter(t => t !== token && t !== aliado && t.visible && !t.document?.hidden && t.actor
    && !mismoBando(t, token) && !t.actor.statuses?.has?.("dead") && !t.actor.statuses?.has?.("incapacitated"))
    .map(amenaza => {
      const destino = elegirDestinoAlcanzable(rutasAAdyacencia(token, amenaza), candidate =>
        ({ cost: candidate.costo }), movimiento);
      return destino ? { amenaza, destino } : null;
    }).filter(Boolean);
}

function velocidad(actor) {
  const m = actor?.system?.attributes?.movement ?? {};
  return Number(m.walk ?? m.speeds?.walk) || 0;
}

function notificar(texto) {
  ui.notifications?.warn?.(texto);
}

function targetUnico() {
  const targets = Array.from(game.user?.targets ?? []);
  return targets.length === 1 ? targets[0] : null;
}

function validarObjetivoAliado(activity, { exigeCercania = true } = {}) {
  const actor = activity?.actor, aliado = targetUnico();
  const token = actorToken(actor);
  if (!actor || !token || !aliado?.actor || aliado.actor === actor || !mismoBando(token, aliado)) {
    notificar("Marca con T a un aliado válido antes de usar esta reacción.");
    return null;
  }
  if (exigeCercania) {
    const dist = canvas.grid.measurePath?.([tokenCenter(token), tokenCenter(aliado)])?.distance
      ?? canvas.grid.measureDistance?.(tokenCenter(token), tokenCenter(aliado));
    if (!Number.isFinite(Number(dist)) || Number(dist) > medidaCasilla() * 1.5) {
      notificar("El aliado debe estar a 5 ft de ti para recibir esta reacción.");
      return null;
    }
  }
  return aliado;
}

function validarActividadPrevia(activity) {
  if (!activity?.item?.flags?.[MOD]?.accionComun) return;
  if (activity.name === "Interponerse") {
    if (!reaccionDisponible(activity.actor)) return false;
    const aliado = validarObjetivoAliado(activity);
    if (!aliado) return false;
    if (!candidatosInterponerse(activity.actor, aliado).length) {
      notificar("No tienes movimiento suficiente para alcanzar una posición junto a quien amenaza a tu aliado.");
      return false;
    }
  }
  if (activity.name === "Cubrir la retirada") {
    if (!reaccionDisponible(activity.actor) || !validarObjetivoAliado(activity)) return false;
  }
  if (activity.name === "Cambiar objetivo fijado") {
    const token = actorToken(activity.actor), combat = combateActivo();
    const c = combatienteActor(combat, activity.actor);
    const turno = c ? datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn) : null;
    if (!token || !combat || !c || turno?.reaccion) {
      notificar("Necesitas una reacción disponible en combate para cambiar tu objetivo fijado.");
      return false;
    }
    const enemigos = (canvas?.tokens?.placeables ?? []).filter(t => t !== token && t.visible && !t.document.hidden && t.actor && !mismoBando(t, token));
    if (!enemigos.length) { notificar("No hay otro objetivo visible al que fijar tu atención."); return false; }
  }
}

async function esperarDialogo(config) {
  const D = foundry?.applications?.api?.DialogV2;
  if (!D?.wait) return null;
  return D.wait(config);
}

async function reembolsarReaccion(actor) {
  const combat = combateActivo(), c = combatienteActor(combat, actor);
  if (!c) return;
  await new Promise(resolve => setTimeout(resolve, 120));
  const turno = datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn);
  if (turno.reaccion) await cambiarTurno(c.id, { op: "alternar", clave: "reaccion" });
}

async function aplicarEfectoProtegido(actor, fuente) {
  const existente = actor.effects?.find?.(e => e.getFlag?.(MOD, "interponerse")?.fuente === fuente.uuid && !e.disabled);
  if (existente) return true;
  const datos = [{
    name: "Protegido por Interponerse",
    img: "systems/dnd5e/icons/svg/checked-shield.svg",
    duration: { rounds: 1, turns: 1 },
    changes: [{ key: "system.attributes.ac.bonus", mode: globalThis.CONST?.ACTIVE_EFFECT_MODES?.ADD ?? 2, value: "1", priority: 20 }],
    transfer: false,
    flags: { [MOD]: { interponerse: { fuente: fuente.uuid } } },
    description: "<p>Un aliado se interpuso y te protege: +1 a la CA hasta el inicio de tu siguiente turno.</p>"
  }];
  try {
    const creados = await actor.createEmbeddedDocuments("ActiveEffect", datos);
    return !!creados?.length;
  } catch { return false; }
}

async function marcarDesenganchePendiente(objetivo) {
  const combat = combateActivo(), c = combatienteActor(combat, objetivo);
  if (combat && c && combat.combatant?.id !== c.id) {
    await objetivo.setFlag(MOD, "reaccionDesenganchePendiente", true);
  }
}

async function aplicarEstadoAliado(actor, objetivo, estado) {
  try {
    if (estado === DESENGANCHE) await marcarDesenganchePendiente(objetivo);
    await objetivo.toggleStatusEffect(estado, { active: true });
    return true;
  } catch {
    const token = objetivo.getActiveTokens?.()?.[0]?.document;
    if (token) {
      game.socket.emit(`module.${MOD}`, {
        orientacionCombate: true, op: "estadoAliado",
        actorUuid: actor.uuid, objetivoUuid: objetivo.uuid, tokenUuid: token.uuid,
        estado, userId: game.user.id
      });
      ui.notifications?.info?.("He pedido al DM que aplique la protección al aliado.");
    }
    return false;
  }
}

async function pedirEfectoAlDM(actor, objetivo) {
  const token = objetivo.getActiveTokens?.()?.[0]?.document;
  if (!token) return false;
  game.socket.emit(`module.${MOD}`, {
    orientacionCombate: true, op: "protegerAliado",
    actorUuid: actor.uuid, objetivoUuid: objetivo.uuid, tokenUuid: token.uuid,
    userId: game.user.id
  });
  ui.notifications?.info?.("He pedido al DM que aplique la protección al aliado.");
  return true;
}

async function resolverInterponerse(activity) {
  const actor = activity.actor, aliadoToken = validarObjetivoAliado(activity);
  if (!aliadoToken) return reembolsarReaccion(actor);
  const candidatos = candidatosInterponerse(actor, aliadoToken);
  if (!candidatos.length) {
    notificar("El movimiento disponible ya no alcanza a quien amenaza a tu aliado.");
    return reembolsarReaccion(actor);
  }
  const token = actorToken(actor);
  const options = candidatos.map((x, i) =>
    `<option value="${i}">${esc(x.amenaza.name)} · mover ${Math.round(x.destino.costo * 100) / 100} ft</option>`
  ).join("");
  const elegido = await esperarDialogo({
    window: { title: "Interponerse · elegir amenaza", icon: "fa-solid fa-shield-halved" },
    position: { width: 430 },
    content: `<p>Te desplazas a una casilla libre junto a quien amenaza a <b>${esc(aliadoToken.name)}</b>. El movimiento se descuenta de lo que te queda.</p><label>Amenaza<select name="amenaza">${options}</select></label>`,
    buttons: [
      { action: "ok", label: "Moverme e interponerme", default: true, callback: (_e, b) => Number(b.form.elements.amenaza.value) },
      { action: "cancel", label: "Cancelar" }
    ],
    rejectClose: false
  });
  if (!Number.isInteger(elegido) || !candidatos[elegido]) return reembolsarReaccion(actor);
  const seleccionado = candidatos[elegido];
  const combat = combateActivo(), c = combatienteActor(combat, actor);
  const estado = c ? datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn) : null;
  const disponibles = movimientoRestante(estado, velocidad(actor));
  if (!estado || seleccionado.destino.costo > disponibles + 0.001) {
    notificar("Tu movimiento cambió y ya no alcanza para interponerte.");
    return reembolsarReaccion(actor);
  }
  try {
    // Interponerse también puede abandonar el alcance de otros enemigos. Conservamos sus
    // ataques de oportunidad, igual que en un movimiento normal, antes de cambiar de casilla.
    const amenazas = (canvas?.tokens?.placeables ?? []).filter(t =>
      t !== token && t.actor && !t.document?.hidden && !mismoBando(t, token)
      && !t.actor.statuses?.has?.("dead") && !t.actor.statuses?.has?.("incapacitated")
      && !t.actor.statuses?.has?.("unconscious")
    ).map(t => {
      const enemigoCombatiente = combatienteActor(combat, t.actor);
      const turnoEnemigo = enemigoCombatiente
        ? datosTurno(combat, enemigoCombatiente.id) ?? turnoVacio(combat.round, combat.turn)
        : null;
      return {
        id: t.id,
        nombre: t.document?.name ?? t.name,
        rect: rectToken(t),
        alcance: Number(t.actor.getFlag?.(MOD, "alcance")) || 5,
        reaccionLibre: !turnoEnemigo?.reaccion && !t.actor.statuses?.has?.("surprised")
      };
    });
    const oportunidades = provocaOportunidad(
      rectToken(token),
      { ...rectToken(token), x: seleccionado.destino.x, y: seleccionado.destino.y },
      amenazas,
      { gridPx: Number(canvas?.grid?.size) || 100, gridPies: medidaCasilla() }
    );
    if (oportunidades.length) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<p class="ecos-oportunidad">⚔ Al interponerte, ${oportunidades.map(e => `<b>${esc(e.nombre)}</b>`).join(", ")} ${oportunidades.length > 1 ? "pueden" : "puede"} hacerte un <b>ataque de oportunidad</b> con su reacción.</p>`
      });
      game.modules.get(MOD)?.api?.pedirAtaqueOportunidad?.(oportunidades.map(e => e.id), token.document.uuid);
    }
    await token.document.update({ x: seleccionado.destino.x, y: seleccionado.destino.y }, {
      ecosMovOk: true, ecosArrastre: true, ecosInterponerse: true
    });
    await cambiarTurno(c.id, { op: "mover", pies: seleccionado.destino.costo });
    const aplicado = await aplicarEfectoProtegido(aliadoToken.actor, actor);
    if (!aplicado) await pedirEfectoAlDM(actor, aliadoToken.actor);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<p><b>${esc(actor.name)}</b> se interpone junto a <b>${esc(seleccionado.amenaza.name)}</b> y protege a <b>${esc(aliadoToken.name)}</b>. Ha gastado ${Math.round(seleccionado.destino.costo * 100) / 100} ft de movimiento; el aliado recibe +1 a la CA hasta el inicio de su siguiente turno.</p>`,
      flags: { [MOD]: { orientacionCombate: { accion: "interponerse", fuente: actor.uuid, objetivo: aliadoToken.actor.uuid } } }
    });
  } catch (error) {
    console.error(`${MOD} | Interponerse`, error);
    notificar("No pude completar el desplazamiento para Interponerse.");
    await reembolsarReaccion(actor);
  }
}

async function resolverCubrirRetirada(activity) {
  const aliado = validarObjetivoAliado(activity);
  if (!aliado) return reembolsarReaccion(activity.actor);
  const resultado = await esperarDialogo({
    window: { title: "Cubrir la retirada", icon: "fa-solid fa-shield" },
    content: `<p>Elige cómo ayudas a <b>${esc(aliado.name)}</b>. La reacción es tuya; el aliado no gasta su Acción ni su reacción.</p>`,
    buttons: [
      { action: "desenganche", label: "Permitirle Desengancharse", default: true },
      { action: "esquivar", label: "Permitirle Esquivar" },
      { action: "cancel", label: "Cancelar" }
    ],
    rejectClose: false
  });
  if (!["desenganche", "esquivar"].includes(resultado)) return reembolsarReaccion(activity.actor);
  const estado = resultado === "desenganche" ? DESENGANCHE : "dodging";
  const aplicado = await aplicarEstadoAliado(activity.actor, aliado.actor, estado);
  if (aplicado) {
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: activity.actor }),
      content: `<p><b>${esc(activity.actor.name)}</b> cubre a <b>${esc(aliado.name)}</b>: ${resultado === "desenganche" ? "puede Desengancharse" : "puede Esquivar"} sin gastar su Acción. La reacción la gasta quien lo protege.</p>`,
      flags: { [MOD]: { orientacionCombate: { accion: "cubrir-retirada", estado, aliado: aliado.actor.uuid } } }
    });
  }
}

async function resolverCambioObjetivo(activity) {
  const actor = activity.actor, token = actorToken(actor);
  const combat = combateActivo(), c = combatienteActor(combat, actor);
  const enemigos = (canvas?.tokens?.placeables ?? []).filter(t => t !== token && t.visible && !t.document.hidden && t.actor && !mismoBando(t, token));
  if (!token || !c || !enemigos.length) return reembolsarReaccion(actor);
  const opciones = enemigos.map((t, i) => `<option value="${i}">${esc(t.name)}</option>`).join("");
  const elegido = await esperarDialogo({
    window: { title: "Cambiar objetivo fijado", icon: "fa-solid fa-eye" },
    content: `<p>Como reacción, cambias tu atención hacia otra criatura. Tu token gira hacia ella y queda como nuevo objetivo fijado.</p><label>Nuevo objetivo<select name="objetivo">${opciones}</select></label>`,
    buttons: [
      { action: "ok", label: "Fijar atención", default: true, callback: (_e, b) => Number(b.form.elements.objetivo.value) },
      { action: "cancel", label: "Cancelar" }
    ],
    rejectClose: false
  });
  if (!Number.isInteger(elegido) || !enemigos[elegido]) return reembolsarReaccion(actor);
  try {
    await girarToken(token, enemigos[elegido], { reaccion: true, fijar: true, marcar: true });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<p><b>${esc(actor.name)}</b> cambia su objetivo fijado y gira hacia <b>${esc(enemigos[elegido].name)}</b> como reacción.</p>`,
      flags: { [MOD]: { orientacionCombate: { accion: "cambiar-objetivo", objetivo: tokenDoc(enemigos[elegido]).uuid } } }
    });
  } catch (error) {
    console.error(`${MOD} | cambiar objetivo fijado`, error);
    await reembolsarReaccion(actor);
  }
}

async function manejarSolicitudDM(data) {
  if (!esGMActivo() || !data?.orientacionCombate || !["estadoAliado", "protegerAliado"].includes(data.op)) return;
  const fuente = await fromUuid(data.actorUuid).catch(() => null);
  const objetivo = await fromUuid(data.objetivoUuid).catch(() => null);
  const tokenObjetivo = await fromUuid(data.tokenUuid).catch(() => null);
  const usuario = game.users?.get?.(data.userId);
  if (!fuente || !objetivo || !tokenObjetivo || !usuario || !fuente.testUserPermission(usuario, "OWNER")) return;
  const tokenFuente = fuente.getActiveTokens?.()?.[0];
  if (!tokenFuente || !mismoBando(tokenFuente, tokenObjetivo)) return;
  if (data.op === "estadoAliado") {
    if (![DESENGANCHE, "dodging"].includes(data.estado)) return;
    if (data.estado === DESENGANCHE) await marcarDesenganchePendiente(objetivo);
    await objetivo.toggleStatusEffect(data.estado, { active: true });
  } else {
    await aplicarEfectoProtegido(objetivo, fuente);
  }
  ChatMessage.create({
    whisper: [data.userId, ...lista(game.users).filter(u => u.isGM).map(u => u.id)],
    content: `<p>El DM aplicó la protección solicitada a <b>${esc(objetivo.name)}</b>.</p>`
  }).catch(() => null);
}

function instalarGanchos() {
  Hooks.once("init", () => {
    try {
      game.settings.register(MOD, "orientacionCombate", {
        name: "Orientación: frente, flancos y espalda",
        hint: "Activa las zonas de orientación, la defensa direccional y las reacciones de guardia. El arte del token no gira.",
        scope: "world", config: true, type: Boolean, default: true,
        onChange: enabled => {
          (canvas?.tokens?.placeables ?? []).forEach(refrescarOrientacion);
          if (esGMActivo()) for (const token of canvas?.tokens?.placeables ?? []) {
            if (token.document) token.document.update({ lockRotation: enabled === true }, { ecosOrientacionSetup: true }).catch(() => null);
          }
        }
      });
    } catch { /* el ajuste ya existe */ }
  });

  Hooks.on("preCreateToken", (_doc, data) => { if (activo()) data.lockRotation = true; });
  Hooks.on("preUpdateToken", (_doc, cambios) => {
    if (activo() && Object.prototype.hasOwnProperty.call(cambios ?? {}, "rotation")) cambios.lockRotation = true;
  });
  Hooks.on("refreshToken", refrescarOrientacion);
  Hooks.on("deleteToken", doc => {
    const token = canvas?.tokens?.get?.(doc.id);
    if (token) limpiarOrientacion(token);
  });
  Hooks.on("canvasReady", () => {
    if (!activo()) return;
    prepararLockRotation();
    (canvas?.tokens?.placeables ?? []).forEach(refrescarOrientacion);
  });
  Hooks.on("updateToken", (doc, cambios) => {
    if (!activo() || !("rotation" in cambios || "x" in cambios || "y" in cambios)) return;
    const token = canvas?.tokens?.get?.(doc.id);
    if (token) refrescarOrientacion(token);
  });

  Hooks.on("targetToken", (user, token, targeted) => {
    if (!activo() || user?.id !== game.user?.id || !targeted || !token?.actor) return;
    const combat = combateActivo();
    const c = combat?.combatant;
    const mio = c?.tokenId ? canvas?.tokens?.get?.(c.tokenId) : null;
    if (!mio?.actor?.isOwner || mio.document.id === token.document.id || OBJETIVOS_PERMITIDOS.has(mio.document.uuid)) return;
    const fijo = objetivoFijadoActual(mio.document, combat);
    if (fijo && fijo.targetUuid !== token.document.uuid) {
      const anterior = buscarToken(fijo.targetUuid);
      if (anterior) {
        OBJETIVOS_PERMITIDOS.add(mio.document.uuid);
        try {
          const actualizado = game.user.updateTokenTargets?.([anterior.id]);
          if (actualizado?.finally) actualizado.finally(() => OBJETIVOS_PERMITIDOS.delete(mio.document.uuid));
          else setTimeout(() => OBJETIVOS_PERMITIDOS.delete(mio.document.uuid), 700);
        } catch {
          OBJETIVOS_PERMITIDOS.delete(mio.document.uuid);
        }
      }
      notificar("Ya fijaste tu atención en otro objetivo este turno. Para cambiarlo debes gastar tu reacción: «Cambiar objetivo fijado».");
      return;
    }
    girarToken(mio, token, { fijar: true }).catch(error => console.error(`${MOD} | fijar objetivo`, error));
  });

  Hooks.on("updateCombat", (combat, cambios) => {
    if (!activo() || !("turn" in cambios || "round" in cambios) || !combat.started) return;
    const c = combat.combatant, token = c?.tokenId ? canvas?.tokens?.get?.(c.tokenId) : null;
    if (!token?.actor?.isOwner) return;
    const fijo = token.document.getFlag(MOD, "objetivoFijado");
    if (fijo?.reaction) {
      token.document.unsetFlag(MOD, "objetivoFijado").catch(() => null);
      const marcado = targetUnico();
      if (marcado) girarToken(token, marcado, { fijar: true }).catch(() => null);
    } else {
      const marcado = targetUnico();
      const objetivo = marcado ?? (fijo?.targetUuid ? buscarToken(fijo.targetUuid) : null);
      if (objetivo) girarToken(token, objetivo, { fijar: true }).catch(() => null);
    }
  });

  Hooks.on("dnd5e.preRollAttackV2", (config, _dialog, message) => {
    if (!activo()) return;
    const actor = config?.subject?.actor;
    const atacante = actorToken(actor);
    const objetivos = Array.from(game.user?.targets ?? []);
    if (!atacante || objetivos.length !== 1 || !objetivos[0]?.actor) return;
    const blanco = objetivos[0];
    const resultado = bonificadorPorOrientacion(
      blanco.document.rotation,
      tokenCenter(blanco), tokenCenter(atacante),
      { hexagonal: gridHexagonal() }
    );
    if (!resultado.bono) {
      config.ecosOrientacion = resultado;
      return;
    }
    for (const roll of config.rolls ?? []) {
      roll.parts ??= [];
      if (!roll.parts.includes("@ecosOrientacion")) {
        roll.parts.push("@ecosOrientacion");
        roll.data ??= {};
        roll.data.ecosOrientacion = resultado.bono;
      }
    }
    const flavor = `<p class="ecos-orientacion-motivo"><b>Defensa de ${resultado.sector}:</b> +${resultado.bono} al ataque (la CA del objetivo se reduce ${resultado.bono}).</p>`;
    const anterior = message?.data?.flavor ?? "";
    if (message?.data) message.data.flavor = anterior + flavor;
    config.ecosOrientacion = resultado;
  });

  Hooks.on("dnd5e.preUseActivity", activity => validarActividadPrevia(activity));
  Hooks.on("dnd5e.postUseActivity", activity => {
    if (!activo() || !activity?.item?.flags?.[MOD]?.accionComun || !activity.actor?.isOwner) return;
    if (activity.name === "Interponerse") resolverInterponerse(activity).catch(error => console.error(`${MOD} | Interponerse`, error));
    if (activity.name === "Cubrir la retirada") resolverCubrirRetirada(activity).catch(error => console.error(`${MOD} | cubrir la retirada`, error));
    if (activity.name === "Cambiar objetivo fijado") resolverCambioObjetivo(activity).catch(error => console.error(`${MOD} | cambiar objetivo`, error));
  });

  Hooks.once("ready", () => {
    game.socket?.on?.(`module.${MOD}`, data => {
      manejarSolicitudDM(data).catch(error => console.error(`${MOD} | solicitud de orientación`, error));
    });
    const api = game.modules.get(MOD)?.api ?? (game.modules.get(MOD).api = {});
    api.orientacionCombate = {
      sectorPorOrientacion, bonificadorPorOrientacion, vectorFrente, rotacionHacia,
      elegirDestinoAlcanzable, girar: girarToken
    };
  });
}

if (globalThis.Hooks) instalarGanchos();
