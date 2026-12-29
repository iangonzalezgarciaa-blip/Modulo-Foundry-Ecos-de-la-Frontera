/**
 * 3.45 · Panel de acciones a la izquierda (pedido del autor). Sigue a la ficha seleccionada (cambia al seleccionar
 * otro token) y muestra el mismo control del turno que la barra de iniciativa —Acción, Adicional, Reacción y movimiento
 * que queda— con las acciones estándar de D&D al lado. Se actualiza solo. Cada marca se quita con un clic (revertir) y
 * el DM puede marcar a mano. Se arrastra desde su cabecera y se pliega; recuerda dónde lo dejaste en este navegador.
 */
import { htmlAcciones, clicAcciones, filtroGuardado } from "./accion-estandar.js";
import { saltar, dispararPreparada, ponerActitud, actitudDe, alternarInspiracion, NOMBRE_ACTITUD } from "./reglas-dnd.js";
import { ACCIONES_DND, cambiarTurno, combateActivo, datosTurno, turnoVacio, movimientoRestante } from "./turno-tracker.js";
import { abrirSelectorUnidad, unidadDeToken } from "./unidades-combate.js";
import { sincronizarBandoSeleccion } from "./balance-encuentro.js";
import { htmlContadorExperiencia } from "./contador-experiencia.js";
import { botonDeshacer } from "./deshacer.js";
import { esDruida } from "./formas-salvajes.js";
const MOD = "ecos-frontera";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ICONO = { atacar: "fa-hand-fist", magia: "fa-wand-sparkles", correr: "fa-person-running", desenganche: "fa-person-walking-arrow-right", esquivar: "fa-shield-halved",
  saltar: "fa-person-running", ayudar: "fa-handshake-angle", esconderse: "fa-user-ninja", buscar: "fa-magnifying-glass", estudiar: "fa-book-open", influir: "fa-comments", objeto: "fa-flask", preparar: "fa-hourglass-half", oportunidad: "fa-bolt" };
const leerLS = (k, d) => { try { return JSON.parse(localStorage.getItem(`${MOD}.${k}`)) ?? d; } catch { return d; } };
const guardarLS = (k, v) => { try { localStorage.setItem(`${MOD}.${k}`, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
const velocidad = a => Number(a?.system?.attributes?.movement?.walk) || 30;

/** 3.76: qué es cada marca del turno, para la tarjeta al pasar el ratón. */
const PIP_TEXTO = { accion: "Acción: una por turno (atacar, lanzar un conjuro, usar un objeto, Correr…).", adicional: "Acción adicional: una por turno, solo si algo te la da.",
  reaccion: "Reacción: una por ronda, también fuera de tu turno (ataque de oportunidad, conjuros de reacción).", interaccion: "Interacción con un objeto: una gratis por turno (sacar un arma, abrir una puerta); la segunda gasta tu Acción." };
function tokenActual() { return canvas?.tokens?.controlled?.[0] ?? null; }
function actorActual() {
  const t = tokenActual();
  const actor = t?.actor ?? game.user.character ?? null;
  return verMenuDe(actor, game.user, game.users) ? actor : (game.user.character ?? null);
}
/**
 * 26-dic (pedido del autor): ver el menú de acciones de otra ficha es solo del DM. Un jugador no ve el de la ficha que
 * es personaje asignado de otro jugador, aunque también sea dueño. Puro.
 */
export function verMenuDe(actor, user, users = []) {
  if (!actor || !user || user.isGM) return true;
  return ![...(users ?? [])].some(u => u && u.id !== user.id && !u.isGM && (u.character?.id ?? u.character) === actor.id);
}
function html(actor) {
  const experiencia = game.user?.isGM ? htmlContadorExperiencia(combateActivo()) : "";
  if (!actor) return `<header data-arrastre><i class="fa-solid fa-person-rays"></i> Acciones <button type="button" data-plegar data-tooltip="Plegar">–</button></header><p class="ecos-pa-vacio">Selecciona un token.</p>${experiencia}`;
  const combat = combateActivo(), c = combat?.combatants?.find?.(x => x.actor === actor || x.actorId === actor.id);
  const t = c ? (datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn)) : null;
  const pip = k => `<button type="button" class="ecos-pa-pip ${t?.[k] ? "gastada" : ""}" data-pip="${k}" ${c ? "" : "disabled"} data-tooltip="${esc(`${PIP_TEXTO[k] ?? ACCIONES_DND[k]}${c ? (t?.[k] ? " Gastada: clic para devolverla." : " Libre: se marca sola al usar algo que la gasta; clic para marcarla a mano.") : " Fuera de combate no se cuenta."}`)}">${ACCIONES_DND[k]}</button>`;
  const mov = t ? `${movimientoRestante(t, velocidad(actor))} / ${velocidad(actor) + (Number(t.extra) || 0)} ft` : `${velocidad(actor)} ft`;
  const plegado = leerLS("panelPlegado", false);
  const tokenSeleccionado = tokenActual();
  const unidad = tokenSeleccionado?.actor === actor ? unidadDeToken(tokenSeleccionado.document) : null;
  const seleccionControlada = Array.from(canvas?.tokens?.controlled ?? []).map(t => t?.document ?? t).filter(t => t?.uuid);
  const seleccionPNJ = seleccionControlada.filter(t => t.actor?.type === "npc" && t.parent?.id === canvas?.scene?.id);
  const etiquetaEscuadra = seleccionControlada.length > 1
    ? `Asignar ${seleccionControlada.length} tokens a escuadra`
    : (unidad ? "Cambiar escuadra" : "Asignar escuadra");
  return `<header data-arrastre><img src="${esc(actor.img)}" alt=""><b>${esc(actor.name)}</b>${actor.isOwner ? `<button type="button" data-festejo data-tooltip="Tu frase del 20 y del 1 natural (festejo a pantalla completa)"><i class="fa-solid fa-star"></i></button>` : ""}<button type="button" data-plegar data-tooltip="${plegado ? "Desplegar" : "Plegar"}">${plegado ? "+" : "–"}</button></header>
    ${plegado ? "" : `<div class="ecos-pa-turno">${["accion", "adicional", "reaccion", "interaccion"].map(pip).join("")}<span class="ecos-pa-mov" data-tooltip="Movimiento que queda"><i class="fa-solid fa-shoe-prints"></i> ${mov}</span></div>
    ${t?.preparada ? `<div class="ecos-pa-preparada">⏳ <b>${esc(t.preparada.que)}</b>${t.preparada.cuando ? ` cuando ${esc(t.preparada.cuando)}` : ""}<br><button type="button" data-preparada="si" data-tooltip="Se cumplió: gasta tu Reacción">¡Ahora!</button><button type="button" data-preparada="no" data-tooltip="Soltar lo preparado">Soltar</button></div>` : ""}
    ${game.user.isGM ? `<div class="ecos-pa-dm">${actor.type === "character" ? `<button type="button" data-inspiracion data-tooltip="Dar o quitar Inspiración heroica">${actor.system?.attributes?.inspiration ? "★ Inspiración" : "☆ Inspiración"}</button>` : `<span data-tooltip="Su actitud hacia los PJ: la CD de Influir">Actitud:</span>${Object.keys(NOMBRE_ACTITUD).map(k => `<button type="button" data-actitud="${k}" class="${actitudDe(actor, tokenActual()) === k ? "activa" : ""}">${NOMBRE_ACTITUD[k]}</button>`).join("")}`}${seleccionPNJ.length ? `<span class="ecos-pa-unidad-nombre">${seleccionControlada.length > 1 ? `Selección: ${seleccionControlada.length} tokens` : (unidad ? `Escuadra: ${esc(unidad.nombre)}` : "Sin escuadra")}</span><div class="ecos-pa-bando-masivo"><small>Cambiar bando de ${seleccionPNJ.length} PNJ:</small><button type="button" data-bando-masivo="aliado" title="Convertir los seleccionados en aliados">Aliado</button><button type="button" data-bando-masivo="neutral" title="Clasificar los seleccionados como neutrales">Neutral</button><button type="button" data-bando-masivo="enemigo" title="Volver a clasificarlos como hostiles">Hostil</button></div><button type="button" data-escuadra title="Asignar todos los tokens seleccionados a una escuadra"><i class="fa-solid fa-people-group"></i> ${esc(etiquetaEscuadra)}</button>` : ""}</div>` : ""}
    ${c ? "" : `<p class="ecos-pa-nota">Fuera de combate: las acciones se cuentan solo en un combate.</p>`}
    <div class="ecos-pa-saltar"><button type="button" data-accion="saltar" data-tooltip="Saltar · movimiento\nCalcula tu salto largo y alto (con y sin carrera) y pone el token en modo salto."><i class="fa-solid ${ICONO.saltar}"></i> Saltar</button>${actor.isOwner && esDruida(actor) ? `<button type="button" data-ecos-formas="abrir" data-actor="${esc(actor.uuid)}" data-tooltip="Formas salvajes: ver, elegir o cambiar las bestias que conoce"><i class="fa-solid fa-paw"></i> Formas</button>` : ""}</div>
    <div class="ecos-pa-menu">${htmlAcciones(actor, { filtro: filtroGuardado("panelFiltro"), turno: t, enCombate: !!c })}</div>`}${experiencia}`;
}
let panel = null;

/** Evita repintar por actualizaciones de actores que no están mostrando el panel. */
export function esActorSeleccionado(actor, seleccionado = actorActual()) {
  return !!actor && !!seleccionado && (actor === seleccionado || (!!actor.id && actor.id === seleccionado.id));
}

/** Compara UUID de token para no confundir fichas de actores sintéticos distintos. */
export function esTokenSeleccionado(documento, seleccionado = tokenActual()?.document ?? tokenActual()) {
  const actual = documento?.document ?? documento;
  const visible = seleccionado?.document ?? seleccionado;
  return !!actual?.uuid && !!visible?.uuid && actual.uuid === visible.uuid;
}

const CLAVES_GEOMETRIA_TOKEN = new Set(["x", "y", "elevation", "rotation"]);

/** La posición y el giro del token no cambian el contenido del panel de acciones. */
export function esActualizacionRelevanteToken(cambios) {
  const claves = Object.keys(cambios ?? {});
  return claves.length > 0 && claves.some(clave => !CLAVES_GEOMETRIA_TOKEN.has(clave));
}

function pintar() {
  if (!game.settings.get(MOD, "panelAcciones")) { panel?.remove(); panel = null; return; }
  if (!panel) {
    panel = document.createElement("section"); panel.id = "ecos-panel-acciones"; document.body.appendChild(panel);
    const pos = leerLS("panelPos", null); if (pos) { panel.style.left = `${pos.x}px`; panel.style.top = `${pos.y}px`; }
    panel.addEventListener("click", alClic);
    panel.addEventListener("pointerdown", alArrastrar);
  }
  panel.innerHTML = html(actorActual());
}
async function alClic(ev) {
  const masivo = ev.target.closest("[data-bando-masivo]");
  if (masivo) {
    if (!game.user?.isGM) return;
    const seleccion = Array.from(canvas?.tokens?.controlled ?? [])
      .map(t => t?.document ?? t)
      .filter(t => t?.actor?.type === "npc" && t.parent?.id === canvas?.scene?.id);
    const resultado = await sincronizarBandoSeleccion(seleccion, masivo.dataset.bandoMasivo);
    if (!resultado.actores) {
      ui.notifications.warn("Selecciona al menos un PNJ de la escena actual.");
      return;
    }
    const etiqueta = ({ aliado: "Aliado", neutral: "Neutral", enemigo: "Hostil" })[resultado.bando];
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: seleccion[0]?.actor }),
      whisper: game.users.filter(u => u.isGM).map(u => u.id),
      content: `<p><b>Bando masivo actualizado:</b> ${resultado.tokens} tokens seleccionados · ${resultado.actores} actores únicos → <b>${etiqueta}</b>.</p>${resultado.errores.length ? `<p>Errores: ${resultado.errores.map(e => esc(e.actor) + ": " + esc(e.error)).join("; ")}</p>` : ""}${resultado.cambios.length ? botonDeshacer() : ""}`,
      flags: { [MOD]: { deshacer: { cambios: resultado.cambios, borrar: [] } } }
    });
    if (resultado.errores.length) ui.notifications.warn(`Se actualizaron parcialmente los bandos; errores: ${resultado.errores.length}. Revisa el chat del DM.`);
    else ui.notifications.info(`${resultado.tokens} tokens clasificados como ${etiqueta}.`);
    pintar();
    return;
  }
  const actor = actorActual(); if (!actor) return;
  if (ev.target.closest("[data-escuadra]")) return abrirSelectorUnidad(tokenActual()?.document).then(pintar);
  if (ev.target.closest("[data-festejo]")) return game.modules.get(MOD)?.api?.festejo?.frase?.(actor);
  const pl = ev.target.closest("[data-plegar]"); if (pl) { guardarLS("panelPlegado", !leerLS("panelPlegado", false)); return pintar(); }
  const p = ev.target.closest("[data-pip]");
  if (p) { const combat = combateActivo(), c = combat?.combatants?.find?.(x => x.actor === actor || x.actorId === actor.id); if (c) await cambiarTurno(c.id, { op: "alternar", clave: p.dataset.pip }); return; }
  const pr = ev.target.closest("[data-preparada]"); if (pr) return dispararPreparada(actor, { cancelar: pr.dataset.preparada === "no" });
  if (ev.target.closest("[data-inspiracion]")) return alternarInspiracion(actor);
  const ac = ev.target.closest("[data-actitud]"); if (ac) return ponerActitud(actor, ac.dataset.actitud, tokenActual());
  const b = ev.target.closest("[data-accion]");
  if (b?.dataset.accion === "saltar") return saltar(actor);
  // 3.57: el menú de acciones (pestañas Acción / Adicional / Reacción / Fuera de combate y lo de la hoja).
  if (await clicAcciones(actor, ev, { claveFiltro: "panelFiltro" })) return pintar();
}
function alArrastrar(ev) {
  if (!ev.target.closest("[data-arrastre]") || ev.target.closest("button")) return;
  const r = panel.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top;
  const mover = e => { panel.style.left = `${Math.max(0, e.clientX - dx)}px`; panel.style.top = `${Math.max(0, e.clientY - dy)}px`; };
  const soltar = () => { window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", soltar); const q = panel.getBoundingClientRect(); guardarLS("panelPos", { x: q.left, y: q.top }); };
  window.addEventListener("pointermove", mover); window.addEventListener("pointerup", soltar);
}
const repintar = globalThis.foundry?.utils?.debounce ? globalThis.foundry.utils.debounce(pintar, 80) : pintar;
if (globalThis.Hooks) {
  Hooks.once("init", () => game.settings.register(MOD, "panelAcciones", { name: "Panel de acciones a la izquierda", hint: "Muestra el turno (Acción, Adicional, Reacción y movimiento) y las acciones estándar de la ficha seleccionada; se arrastra desde su cabecera.", scope: "client", config: true, type: Boolean, default: true, onChange: () => pintar() }));
  Hooks.once("ready", () => {
    pintar();
    // 3.46: el botón «Acciones disponibles» de la barra izquierda lo muestra u oculta (y lo despliega si estaba plegado).
    const api = game.modules.get(MOD)?.api;
    if (api) api.panelAcciones = { alternar: async () => {
      const ver = !game.settings.get(MOD, "panelAcciones");
      if (ver) guardarLS("panelPlegado", false);
      await game.settings.set(MOD, "panelAcciones", ver);
    }, pintar };
  });
  Hooks.on("controlToken", repintar);
  Hooks.on("canvasReady", repintar);
  Hooks.on("updateActor", actor => {
    if (esActorSeleccionado(actor)) repintar();
  });
  Hooks.on("updateToken", (doc, cambios) => {
    if (esTokenSeleccionado(doc) && esActualizacionRelevanteToken(cambios)) repintar();
  });
  const combatienteSeleccionado = combatiente => esActorSeleccionado(
    combatiente?.actor ?? (combatiente?.actorId ? game.actors?.get?.(combatiente.actorId) : null)
  );
  for (const h of ["createCombatant", "updateCombatant", "deleteCombatant"]) {
    Hooks.on(h, combatiente => {
      if (combatienteSeleccionado(combatiente)) repintar();
    });
  }
  Hooks.on("updateCombat", (_combat, cambios) => {
    if (["turn", "round", "started", "combatantId"].some(clave => Object.prototype.hasOwnProperty.call(cambios ?? {}, clave))) repintar();
  });
  Hooks.on("createCombat", repintar);
  Hooks.on("deleteCombat", repintar);
}
