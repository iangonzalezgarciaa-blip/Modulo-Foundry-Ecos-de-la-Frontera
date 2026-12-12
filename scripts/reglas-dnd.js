/**
 * 3.50 · Lo que D&D base no hace (auditoría de 3.46; el autor aprobó las 10 propuestas el 12-nov-2026). Cada cosa trae su
 * control del DM para revertirla (regla del autor para todo el módulo):
 *  1. Cobertura automática al atacar (paredes y criaturas en medio): −2 o −5 al ataque, visible y editable en la ventana.
 *  2–3. Terreno difícil, trepar, nadar y arrastrarse: el movimiento cuenta lo que mide Foundry/dnd5e (regiones de terreno
 *     difícil, velocidad de trepar o nadar); el DM marca «En terreno difícil» a mano y devuelve movimiento. (turno-tracker.js)
 *  4. Saltar: calcula el salto largo y alto (con o sin carrera) y pone el token en modo salto.
 *  5. Interacción con un objeto: una gratis por turno, marcada en la barra y en el panel (clic para devolverla).
 *  6. Un solo conjuro con espacio por turno (Manual 2024): aviso antes del segundo, con «Lanzar igual».
 *  7. Preparar: guarda qué acción y qué la dispara; al cumplirse gasta la Reacción; se borra al empezar su turno.
 *  8. Influir: CD según la actitud del PNJ (Amistoso 10, Indiferente 15, Hostil 20); el DM cambia la actitud con botones.
 *  9. Inspiración heroica: «Repetir con Inspiración» en las tiradas de quien la tiene (con Deshacer); el DM la da o la quita.
 * 10. Arrastrar a quien sujetas: cada pie cuesta uno más y el agarrado viene contigo (con Deshacer). (turno-tracker.js)
 */
import { combateActivo, datosTurno, turnoVacio, cambiarTurno, ACCIONES_DND } from "./turno-tracker.js";
import { botonDeshacer, fotografia } from "./deshacer.js";
import { sincronizarBandoActor } from "./balance-encuentro.js";
import { planObjetivosInfluir, limiteImpresionGrupo, limiteImpresionPerformance, esImpresionColectivaOriginal, puedeUsarMentiraCautivadora, siguienteActitudMentiraCautivadora, objetivosMentiraCautivadoraUsados, registrarObjetivoMentiraCautivadora } from "./dotes-habilidad.js";
const MOD = "ecos-frontera";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------------- Puro ---------------- */
/** Salto (Manual 2024): largo = tu Fuerza en pies; alto = 3 + mod. de FUE; sin 10 ft de carrera, la mitad. */
export function salto({ fue = 10, carrera = true } = {}) {
  const f = Math.max(1, Number(fue) || 10), mod = Math.floor((f - 10) / 2), k = carrera ? 1 : 0.5;
  return { largo: Math.floor(f * k), alto: Math.max(0, Math.floor((3 + mod) * k * 2) / 2), casillas: Math.floor((f * k) / 5) };
}
export const CD_ACTITUD = { amistoso: 10, indiferente: 15, hostil: 20 };
export const NOMBRE_ACTITUD = { amistoso: "Amistoso", indiferente: "Indiferente", hostil: "Hostil" };
/** La actitud social del PNJ también determina su clasificación en el balance de encuentro. */
export const BANDO_POR_ACTITUD = Object.freeze({ amistoso: "aliado", indiferente: "neutral", hostil: "enemigo" });
/** Influir: contra la CD de la actitud (o la que fije el DM). */
export function resultadoInfluir(total, actitud = "indiferente", cd = null) {
  const c = Number.isFinite(Number(cd)) && cd !== null && cd !== "" ? Number(cd) : (CD_ACTITUD[actitud] ?? 15);
  return { cd: c, exito: Number(total) >= c, margen: Number(total) - c };
}
/** Clave del turno en curso: el espacio de conjuro se cuenta por turno, sea de quien sea (también con reacciones). */
export const claveTurno = (ronda, turno) => `${Number(ronda) || 0}-${Number(turno) || 0}`;
/** ¿Esta lanzada gasta un espacio? Conjuro de nivel 1+, no como ritual ni sin gastar espacio. */
export function gastaEspacio({ tipo, nivel, consumir = true, ritual = false, metodo = "" } = {}) {
  return tipo === "spell" && Number(nivel) > 0 && consumir !== false && !ritual && !["innate", "atwill", "pact-free"].includes(metodo);
}
/**
 * Cobertura según cuántas líneas (de la esquina de quien ataca a las cuatro esquinas del blanco) cruzan una pared,
 * y si hay una criatura en medio. Quien ataca elige su mejor esquina. Puro.
 * `puntos`: [{paredes: n de 0 a 4, criatura: bool}] (uno por esquina o centro de quien ataca).
 */
export function cobertura(puntos = []) {
  if (!puntos.length) return { nivel: "ninguna", bono: 0 };
  const grado = p => { const n = Number(p.paredes) || 0; const g = n >= 4 ? 3 : n === 3 ? 2 : n >= 1 ? 1 : 0; return Math.max(g, p.criatura ? 1 : 0); };
  const mejor = Math.min(...puntos.map(grado));
  return [{ nivel: "ninguna", bono: 0 }, { nivel: "media", bono: 2 }, { nivel: "tresCuartos", bono: 5 }, { nivel: "total", bono: null }][mejor];
}
export const NOMBRE_COBERTURA = { ninguna: "sin cobertura", media: "cobertura media", tresCuartos: "cobertura de tres cuartos", total: "cobertura total" };
/** ¿Corta el segmento a este rectángulo? (Liang–Barsky). Puro. */
export function cruzaRect(a, b, r) {
  let t0 = 0, t1 = 1;
  const dx = b.x - a.x, dy = b.y - a.y;
  for (const [p, q] of [[-dx, a.x - r.x], [dx, r.x + r.w - a.x], [-dy, a.y - r.y], [dy, r.y + r.h - a.y]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return t0 < t1;
}

/* ---------------- Foundry ---------------- */
const leer = (k, d) => { try { return game.settings.get(MOD, k); } catch { return d; } };
const combatienteDe = actor => combateActivo()?.combatants?.find?.(x => x.actor === actor || x.actorId === actor?.id) ?? null;
const turnoDe = c => { const combat = combateActivo(); return c ? (datosTurno(combat, c.id) ?? turnoVacio(combat.round, combat.turn)) : null; };
const objetivo = () => (game.user?.targets?.size === 1 ? game.user.targets.first() : null);
async function decir(actor, html, { whisper = null, flags = {} } = {}) {
  return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: html, ...(whisper ? { whisper } : {}), flags });
}
const gms = () => game.users.filter(u => u.isGM).map(u => u.id);

/* 1 · Cobertura */
function rectTok(t) { return { x: t.document.x, y: t.document.y, w: t.document.width * canvas.grid.size, h: t.document.height * canvas.grid.size }; }
function esquinas(r, dentro = 0) {
  const d = dentro * Math.min(r.w, r.h);
  return [{ x: r.x + d, y: r.y + d }, { x: r.x + r.w - d, y: r.y + d }, { x: r.x + d, y: r.y + r.h - d }, { x: r.x + r.w - d, y: r.y + r.h - d }];
}
function choca(a, b) {
  try {
    const be = CONFIG.Canvas.polygonBackends?.move ?? foundry.canvas?.geometry?.ClockwiseSweepPolygon;
    return !!be?.testCollision?.(a, b, { type: "move", mode: "any" });
  } catch { return false; }
}
/** Cobertura del blanco frente a quien ataca, en la escena. */
export function coberturaEnEscena(tokA, tokB) {
  if (!tokA || !tokB || !canvas?.ready) return { nivel: "ninguna", bono: 0 };
  const rA = rectTok(tokA), rB = rectTok(tokB);
  const otros = (canvas.tokens?.placeables ?? []).filter(t => t !== tokA && t !== tokB && t.actor && !t.document.hidden
    && !["dead", "defeated"].some(k => t.actor.statuses?.has?.(k))).map(rectTok);
  const origenes = [...esquinas(rA, 0.02), { x: rA.x + rA.w / 2, y: rA.y + rA.h / 2 }];
  const destinos = esquinas(rB, 0.1);
  const puntos = origenes.map(o => ({
    paredes: destinos.filter(d => choca(o, d)).length,
    criatura: otros.some(r => cruzaRect(o, { x: rB.x + rB.w / 2, y: rB.y + rB.h / 2 }, r))
  }));
  return cobertura(puntos);
}

/* 4 · Saltar */
export async function saltar(actor) {
  const fue = Number(actor?.system?.abilities?.str?.value) || 10;
  const con = salto({ fue, carrera: true }), sin = salto({ fue, carrera: false });
  const tok = canvas.tokens?.controlled?.find(t => t.actor === actor) ?? actor?.getActiveTokens?.()[0];
  const r = await foundry.applications.api.DialogV2.wait({ window: { title: `Saltar · ${actor.name}`, icon: "fa-solid fa-person-running" }, position: { width: 440 },
    content: `<div class="ecos-dialogo"><p>Con Fuerza ${fue}:</p><table class="ecos-tabla"><tr><th></th><th>Con 10 ft de carrera</th><th>Sin carrera</th></tr>
      <tr><td><b>Largo</b></td><td>${con.largo} ft (${con.casillas} casillas)</td><td>${sin.largo} ft (${sin.casillas} casillas)</td></tr>
      <tr><td><b>Alto</b></td><td>${con.alto} ft</td><td>${sin.alto} ft</td></tr></table>
      <p><small>Cada pie saltado gasta un pie de movimiento. Más que eso, o caer en mal sitio, pide Atletismo o Acrobacias (lo dice el DM).</small></p></div>`,
    buttons: [{ action: "saltar", label: "Mover el token en modo salto", icon: "fa-solid fa-person-running", default: true }, { action: "no", label: "Cerrar" }], rejectClose: false });
  if (r === "saltar" && tok?.document?.isOwner) await tok.document.update({ movementAction: "jump" }).catch(() => null);
}

/* 5 · Interacción con objeto: es un pip más del turno (ACCIONES_DND.interaccion). */

/* 6 · Un conjuro con espacio por turno */
function usoGastaEspacio(activity, usage = {}) {
  const item = activity?.item;
  return gastaEspacio({ tipo: item?.type, nivel: item?.system?.level, consumir: usage?.consume?.spellSlot ?? true,
    ritual: !!(usage?.spell?.ritual ?? usage?.cast?.ritual), metodo: item?.system?.method ?? item?.system?.preparation?.mode ?? "" });
}
async function preguntarEspacio(activity, usage, dialog, message) {
  const r = await foundry.applications.api.DialogV2.wait({ window: { title: "Un conjuro con espacio por turno", icon: "fa-solid fa-wand-sparkles" }, position: { width: 440 },
    content: `<div class="ecos-dialogo"><p><b>${esc(activity.actor?.name)}</b> ya gastó un espacio de conjuro en este turno.</p><p>Manual 2024: en un mismo turno solo se gasta <b>un</b> espacio de conjuro (los trucos y lo que no gasta espacio sí se pueden lanzar).</p></div>`,
    buttons: [{ action: "igual", label: "Lanzar igual (lo permite el DM)", icon: "fa-solid fa-check" }, { action: "no", label: "No lo lanzo", default: true }], rejectClose: false });
  if (r === "igual") return activity.use({ ...(usage ?? {}), ecosEspacioOk: true }, dialog, message);
}

/* 7 · Preparar */
export async function preparar(actor) {
  const c = combatienteDe(actor), t = turnoDe(c);
  if (t?.accion) return ui.notifications.warn(`${actor.name} ya gastó su ${ACCIONES_DND.accion}.`);
  const r = await foundry.applications.api.DialogV2.wait({ window: { title: `Preparar · ${actor.name}`, icon: "fa-solid fa-hourglass-half" }, position: { width: 460 },
    content: `<div class="ecos-dialogo"><p>Eliges una acción y lo que la dispara. Cuando pasa, la haces con tu <b>Reacción</b> (antes de tu próximo turno). Un conjuro preparado se lanza ahora (gasta el espacio) y pide concentración hasta soltarlo.</p>
      <label>Qué preparas <select name="que"><option>Atacar</option><option>Lanzar un conjuro</option><option>Correr hacia…</option><option>Desengancharme y alejarme</option><option>Usar un objeto</option><option>Otra cosa</option></select></label>
      <label>Cuando… <input name="cuando" placeholder="si el ogro cruza la puerta"></label></div>`,
    buttons: [{ action: "ok", label: "Preparar (gasta tu Acción)", icon: "fa-solid fa-hourglass-half", default: true, callback: (_e, b) => Object.fromEntries(new FormData(b.form)) }, { action: "no", label: "Cancelar" }], rejectClose: false });
  if (!r || r === "no") return;
  if (c) await cambiarTurno(c.id, { op: "gastar", clave: "accion" });
  if (c) await cambiarTurno(c.id, { preparada: { que: String(r.que ?? ""), cuando: String(r.cuando ?? "").slice(0, 120) } });
  await decir(actor, `<p class="ecos-accion-estandar"><b>${esc(actor.name)}</b> prepara <b>${esc(r.que)}</b>${r.cuando ? ` cuando ${esc(r.cuando)}` : ""} (gasta su Acción; la hará con su Reacción).</p>`);
}
export async function dispararPreparada(actor, { cancelar = false } = {}) {
  const c = combatienteDe(actor), t = turnoDe(c);
  if (!c || !t?.preparada) return;
  if (!cancelar && t.reaccion) return ui.notifications.warn(`${actor.name} ya gastó su Reacción.`);
  await cambiarTurno(c.id, cancelar ? { preparada: null } : { preparada: null, reaccion: true });
  await decir(actor, cancelar ? `<p class="ecos-accion-estandar"><b>${esc(actor.name)}</b> suelta lo que tenía preparado.</p>`
    : `<p class="ecos-accion-estandar">⚡ <b>${esc(actor.name)}</b>: ¡se cumple! Hace <b>${esc(t.preparada.que)}</b> con su Reacción.</p>`);
}

/* 8 · Influir */
/** 3.56: la actitud es de cada token (dos bandidos del mismo actor pueden sentir distinto); si el token no la tiene, la del actor. */
const docToken = t => t?.document ?? t ?? null;
export const actitudDe = (a, tok = null) => a?.getFlag?.(MOD, "actitud") ?? a?.flags?.[MOD]?.actitud ?? docToken(tok)?.getFlag?.(MOD, "actitud") ?? "indiferente";
export async function ponerActitud(actor, actitud, token = null) {
  if (!game.user.isGM || !actor || !CD_ACTITUD[actitud]) return;
  const doc = docToken(token) ?? (actor.isToken ? actor.token : null) ?? actor.getActiveTokens?.(false, true)?.[0] ?? null;
  const antes = actitudDe(actor, doc);
  const bando = BANDO_POR_ACTITUD[actitud];
  const bandoAnterior = actor.getFlag?.(MOD, "balanceBando")
    ?? BANDO_POR_ACTITUD[antes]
    ?? (doc ? ((doc.disposition ?? 0) > 0 ? "aliado" : (doc.disposition ?? 0) < 0 ? "enemigo" : "neutral") : "neutral");
  const escena = doc?.parent ?? null;
  // La actitud y el bando son datos del Actor: todas sus apariciones y escenas comparten el mismo estado.
  const cambiosAntes = await sincronizarBandoActor(actor, bando);
  const balanceCambio = bandoAnterior !== bando;
  await decir(actor, `<p><b>${esc(doc?.name ?? actor.name)}</b>: actitud ${NOMBRE_ACTITUD[antes]} → <b>${NOMBRE_ACTITUD[actitud]}</b>.${balanceCambio ? ` Bando del encuentro: <b>${bandoAnterior}</b> → <b>${bando}</b>.` : ""}</p>${botonDeshacer()}`,
    { whisper: gms(), flags: { [MOD]: { deshacer: { cambios: cambiosAntes, borrar: [] } } } });
  if (balanceCambio && escena) {
    const balance = game.modules.get(MOD)?.api?.balance;
    if (typeof balance === "function") await balance({ token: doc, scene: escena }).catch(err => console.error(`${MOD} | balance por cambio de actitud`, err));
  }
}

/** El DM confirma el avance de actitud concedido por Mentira cautivadora tras una Influencia exitosa con Engaño. */
const mentirosoCautivadorPendientes = new Set();
export async function aplicarMejoraMentiraCautivadora(personaje, token, prueba = {}) {
  if (!globalThis.game?.user?.isGM || !personaje || typeof personaje.setFlag !== "function") return false;
  const total = Number(prueba.total), cd = Number(prueba.cd);
  if (prueba.habilidad !== "dec" || prueba.exito !== true || !Number.isFinite(total) || !Number.isFinite(cd) || total < cd) return false;
  const doc = docToken(token), objetivoNPC = doc?.actor;
  if ((prueba.actorUuid && prueba.actorUuid !== personaje.uuid) || (prueba.targetUuid && prueba.targetUuid !== doc?.uuid)) return false;
  const actitud = actitudDe(objetivoNPC, doc);
  if (!puedeUsarMentiraCautivadora(personaje, objetivoNPC, actitud)) return false;
  const siguiente = siguienteActitudMentiraCautivadora(actitud);
  if (!siguiente) return false;
  const clave = String(personaje.id ?? personaje.uuid) + ":" + String(objetivoNPC.id);
  if (mentirosoCautivadorPendientes.has(clave)) return false;
  mentirosoCautivadorPendientes.add(clave);
  const usadosAntes = objetivosMentiraCautivadoraUsados(personaje);
  try {
    await personaje.setFlag(MOD, "mentiraCautivadoraUsados",
      registrarObjetivoMentiraCautivadora(usadosAntes, objetivoNPC.id));
    await ponerActitud(objetivoNPC, siguiente, doc);
    return true;
  } catch (error) {
    let actitudRestaurada = false;
    try {
      const bandoAnterior = BANDO_POR_ACTITUD[actitud];
      if (!bandoAnterior) throw new Error("La actitud anterior no tiene un bando recuperable.");
      await sincronizarBandoActor(objetivoNPC, bandoAnterior);
      actitudRestaurada = actitudDe(objetivoNPC, doc) === actitud;
    } catch (rollbackActitud) {
      console.error(MOD + " | no se pudo restaurar la actitud de Mentira cautivadora; se conserva el bloqueo para evitar un segundo avance", rollbackActitud);
    }
    // Solo se libera el uso cuando se confirmó que el NPC volvió a su actitud anterior.
    if (actitudRestaurada) {
      try {
        if (usadosAntes.length) await personaje.setFlag(MOD, "mentiraCautivadoraUsados", usadosAntes);
        else await personaje.unsetFlag?.(MOD, "mentiraCautivadoraUsados");
      } catch (rollbackUso) {
        console.error(MOD + " | no se pudo revertir el registro de Mentira cautivadora", rollbackUso);
      }
    }
    throw error;
  } finally {
    mentirosoCautivadorPendientes.delete(clave);
  }
}
export async function influir(actor) {
  const seleccionados = [...(game.user.targets ?? [])].filter(tok => tok?.actor && tok.actor !== actor);
  const primero = seleccionados[0] ?? objetivo();
  const npc = primero?.actor;
  if (!npc || npc === actor) return ui.notifications.warn("Marca (T) a quien quieres convencer.");
  const c = combatienteDe(actor), t = turnoDe(c);
  if (t?.accion) return ui.notifications.warn(`${actor.name} ya gastó su ${ACCIONES_DND.accion}.`);
  const impresionColectivaOriginal = esImpresionColectivaOriginal(actor);
  const limitePersuasion = limiteImpresionGrupo(actor);
  const limitePerformance = limiteImpresionPerformance(actor, 10);
  const incluyeGrupo = seleccionados.length > 1 && (limitePersuasion > 0 || limitePerformance > 0);
  const candidatos = incluyeGrupo ? seleccionados : [primero];
  const actitudes = candidatos.map(tok => ({ tok, actitud: actitudDe(tok.actor, tok) }));
  const detalleActitudes = game.user.isGM
    ? `<ul>${actitudes.map(x => `<li>${esc(x.tok.name)}: ${NOMBRE_ACTITUD[x.actitud]} (CD ${CD_ACTITUD[x.actitud]})</li>`).join("")}</ul>`
    : "<p>El DM sabe qué tan dispuestos están los objetivos.</p>";
  const reglasGrupo = [
    limitePersuasion ? `<li><b>${impresionColectivaOriginal ? "Impresión colectiva" : "Impresión de grupo"}:</b> Persuasión a ${limitePersuasion} objetivos como máximo, con una única tirada.</li>` : "",
    limitePerformance ? "<li><b>Interpretación impresionante:</b> Interpretación a un público presente durante toda la actuación: 10 min (10 objetivos), 1 h (20) o 2 h (50).</li>" : ""
  ].filter(Boolean).join("");
  const descripcionGrupo = incluyeGrupo ? `<p>Has marcado ${candidatos.length} objetivos. ${reglasGrupo ? "Dotes disponibles:" : ""}</p>${reglasGrupo ? `<ul>${reglasGrupo}</ul>` : ""}
    <label class="ecos-check"><input type="checkbox" name="grupo" checked> Aplicar una sola tirada de grupo a los objetivos marcados</label>
    ${impresionColectivaOriginal && limitePersuasion ? '<label class="ecos-check"><input type="checkbox" name="conversacion10">Confirmo que conversé con todos los objetivos durante al menos 10 minutos.</label>' : ""}
    ${limitePerformance ? '<label>Duración de la actuación para Interpretación impresionante <select name="minutos"><option value="10">10 minutos</option><option value="60">1 hora</option><option value="120">2 horas</option></select></label>' : ""}`
    : "";
  const r = await foundry.applications.api.DialogV2.wait({
    window: { title: incluyeGrupo ? `Influir en ${candidatos.length} objetivos` : `Influir en ${primero.name}`, icon: "fa-solid fa-comments" },
    position: { width: 480 },
    content: `<div class="ecos-dialogo"><p>Intentas influir en ${incluyeGrupo ? "los objetivos marcados" : `<b>${esc(primero.name)}</b>`}.</p>${detalleActitudes}${descripcionGrupo}
      <label>Cómo <select name="skill"><option value="per">Persuasión (convencer)</option><option value="dec">Engaño (mentir)</option><option value="itm">Intimidación (amenazar)</option><option value="prf">Interpretación (impresionar)</option><option value="ani">Trato con animales</option></select></label>
      ${incluyeGrupo ? '<p class="ecos-nota">La dote debe corresponder a la habilidad elegida. Interpretación impresionante exige completar toda la actuación y no se puede resolver durante un combate activo. Sin el beneficio correspondiente se usa solo el primer objetivo.</p>' : ""}
      ${game.user.isGM ? `<label>CD común (vacío = la de actitud de cada objetivo) <input type="number" name="cd" min="0" max="40"></label>` : ""}</div>`,
    buttons: [{ action: "ok", label: "Tirar", icon: "fa-solid fa-dice-d20", default: true, callback: (_e, b) => Object.fromEntries(new FormData(b.form)) },
      { action: "no", label: "Cancelar" }], rejectClose: false
  });
  if (!r || r === "no") return;
  let objetivos = [primero], usarGrupo = false, textoGrupo = "";
  if (incluyeGrupo && r.grupo) {
    const minutos = Number(r.minutos) || 10;
    if (impresionColectivaOriginal && r.skill === "per") {
      const usada = actor?.getFlag?.(MOD, "impresionColectivaUsada") ?? actor?.flags?.[MOD]?.impresionColectivaUsada;
      if (usada === true) return ui.notifications.warn("Impresión colectiva ya se utilizó; se recupera tras un Descanso Largo.");
      if (game.combat?.started) return ui.notifications.warn("Impresión colectiva requiere una conversación de 10 minutos y no puede completarse durante un combate activo.");
      if (r.conversacion10 !== "on") return ui.notifications.warn("Confirma que conversaste con todos los objetivos durante al menos 10 minutos.");
    }
    const plan = planObjetivosInfluir(actor, seleccionados, { habilidad: r.skill, minutos });
    if (plan.motivo === "supera_limite") return ui.notifications.warn(`Esta dote permite hasta ${plan.limite} objetivos con esa habilidad y duración. Has marcado ${seleccionados.length}; reduce la selección antes de tirar.`);
    if (!plan.usaGrupo) return ui.notifications.warn("Para influir en grupo necesitas Impresión de grupo con Persuasión o Interpretación impresionante con Interpretación; revisa el requisito y la duración.");
    if (r.skill === "prf" && game.combat?.started) return ui.notifications.warn("Interpretación impresionante requiere una actuación de al menos 10 minutos; no se puede completar durante un combate activo.");
    objetivos = plan.objetivos;
    usarGrupo = true;
    textoGrupo = r.skill === "prf"
      ? `Tras una actuación de ${minutos >= 120 ? "2 horas" : minutos >= 60 ? "1 hora" : "10 minutos"}; ${objetivos.length} miembros del público presentes toda la actuación.`
      : impresionColectivaOriginal
        ? `Impresión colectiva: conversación de 10 minutos con ${objetivos.length} objetivos. Se compara la tirada por separado contra la CD de cada uno.`
        : `Impresión de grupo; ${objetivos.length} objetivos conversados.`;
  }
  if (c) await cambiarTurno(c.id, { op: "gastar", clave: "accion" });
  const rolls = await actor.rollSkill?.({ skill: r.skill }, {}, {}).catch(() => null);
  const total = Array.isArray(rolls) ? rolls[0]?.total : rolls?.total;
  if (!Number.isFinite(total)) return;
  if (usarGrupo && impresionColectivaOriginal && r.skill === "per") {
    try { await actor.setFlag(MOD, "impresionColectivaUsada", true); }
    catch (error) { console.error(`${MOD} | no se pudo registrar Impresión colectiva`, error); return ui.notifications.error("No se pudo registrar el uso de Impresión colectiva; no se aplicó el resultado."); }
  }
  const resultados = objetivos.map(tok => {
    const actitud = actitudDe(tok.actor, tok);
    return { tok, actitud, ...resultadoInfluir(total, actitud, r.cd) };
  });
  const filas = resultados.map(res => `<li><b>${esc(res.tok.name)}</b> (${NOMBRE_ACTITUD[res.actitud]}): ${total} contra CD ${res.cd} → <b>${res.exito ? "lo logras" : "no lo logras"}${!res.exito && res.margen <= -5 ? " y puede empeorar su actitud" : ""}</b>.</li>`).join("");
  const objetivoMentira = resultados.length === 1 ? resultados[0] : null;
  const puedeOfrecerMentira = r.skill === "dec" && objetivoMentira?.exito
    && puedeUsarMentiraCautivadora(actor, objetivoMentira.tok.actor, objetivoMentira.actitud)
    && Boolean(siguienteActitudMentiraCautivadora(objetivoMentira.actitud))
    && Boolean(docToken(objetivoMentira.tok)?.uuid);
  const pruebaMentira = puedeOfrecerMentira ? {
    actorUuid: actor.uuid,
    targetUuid: docToken(objetivoMentira.tok).uuid,
    habilidad: "dec",
    total,
    cd: objetivoMentira.cd,
    exito: true
  } : null;
  const controles = resultados.map(res => {
    const cambioManual = Object.keys(CD_ACTITUD).map(k =>
      `<button type="button" data-ecos-actitud="${docToken(res.tok)?.uuid ?? res.tok.actor.uuid}|${k}">${NOMBRE_ACTITUD[k]}</button>`
    ).join(" ");
    const controlMentira = puedeOfrecerMentira && res === objetivoMentira
      ? `<p><button type="button" data-ecos-mentiroso="${encodeURIComponent(actor.uuid)}|${encodeURIComponent(docToken(res.tok).uuid)}">Mentira cautivadora · mejorar actitud un paso</button></p><p class="ecos-nota">Solo el DM aplica este cambio si la mentira fue importante y creíble para el objetivo. Una vez por NPC hasta el Descanso Largo.</p>`
      : "";
    return `<p><b>${esc(res.tok.name)}</b> · Cambiar actitud: ${cambioManual}</p>${controlMentira}`;
  }).join("");
  const flags = pruebaMentira ? { [MOD]: { mentiraCautivadora: pruebaMentira } } : {};
  await decir(actor, `<div class="ecos-influir"><p><b>${esc(actor.name)}</b> intenta influir con ${r.skill === "per" ? "Persuasión" : r.skill === "dec" ? "Engaño" : r.skill === "itm" ? "Intimidación" : r.skill === "prf" ? "Interpretación" : "Trato con animales"} (${total}):</p><ul>${filas}</ul><p>${usarGrupo ? esc(textoGrupo) + " Una tirada; comparaciones individuales." : "Una sola persona."}</p>${controles}</div>`, { whisper: gms(), flags });
}


/** Recupera los usos por objetivo de Mentira cautivadora al completar un Descanso Largo. */
export async function restablecerMentiraCautivadoraEnDescanso(actor, resultado = {}, config = {}, { isGM = globalThis.game?.user?.isGM === true } = {}) {
  const largo = resultado?.longRest === true || resultado?.type === "long"
    || config?.type === "long" || config?.longRest === true;
  if (!largo || !actor || !(isGM || actor.isOwner)) return false;
  if (!objetivosMentiraCautivadoraUsados(actor).length || typeof actor.unsetFlag !== "function") return false;
  await actor.unsetFlag(MOD, "mentiraCautivadoraUsados");
  return true;
}

/** Recupera Impresión colectiva solo al completar un Descanso Largo. */
export async function restablecerImpresionColectivaEnDescanso(actor, resultado = {}, config = {}, { isGM = globalThis.game?.user?.isGM === true } = {}) {
  const largo = resultado?.longRest === true || resultado?.type === "long"
    || config?.type === "long" || config?.longRest === true;
  if (!largo || !actor || !(isGM || actor.isOwner)) return false;
  const usada = actor.getFlag?.(MOD, "impresionColectivaUsada")
    ?? actor.flags?.[MOD]?.impresionColectivaUsada;
  if (usada !== true || typeof actor.unsetFlag !== "function") return false;
  await actor.unsetFlag(MOD, "impresionColectivaUsada");
  return true;
}

/* 9 · Inspiración heroica */
export async function alternarInspiracion(actor) {
  if (!game.user.isGM || actor?.type !== "character") return;
  const antes = !!actor.system?.attributes?.inspiration;
  await actor.update({ "system.attributes.inspiration": !antes });
  await decir(actor, `<p><b>${esc(actor.name)}</b> ${antes ? "pierde" : "gana"} <b>Inspiración heroica</b>${antes ? "" : ": puede repetir un dado justo después de tirarlo"}.</p>`);
}
async function repetirConInspiracion(msg) {
  const actor = ChatMessage.getSpeakerActor?.(msg.speaker), roll = Array.from(msg.rolls ?? [])[0];
  if (!actor?.isOwner || !roll || !actor.system?.attributes?.inspiration || msg.getFlag(MOD, "inspiracionUsada")) return;
  const foto = fotografia(actor, ["system.attributes.inspiration"]);
  await actor.update({ "system.attributes.inspiration": false });
  const nueva = await roll.reroll();
  const m = await nueva.toMessage({ speaker: msg.speaker, flavor: `${msg.flavor ?? ""} · <b>repetida con Inspiración heroica</b>`, flags: { [MOD]: { inspiracionRepetida: msg.id } } });
  if (msg.isOwner) await msg.setFlag(MOD, "inspiracionUsada", true).catch(() => null);
  await decir(actor, `<p><b>${esc(actor.name)}</b> gasta su Inspiración heroica y repite la tirada (${roll.total} → <b>${nueva.total}</b>). Vale la nueva.</p>${botonDeshacer()}`,
    { flags: { [MOD]: { deshacer: { cambios: [foto], borrar: m?.uuid ? [m.uuid] : [] } } } });
}

if (globalThis.Hooks) {
  Hooks.on("dnd5e.restCompleted", (actor, resultado, config) => {
    restablecerImpresionColectivaEnDescanso(actor, resultado, config)
      .catch(error => console.warn(`${MOD} | recuperar Impresión colectiva`, error));
    restablecerMentiraCautivadoraEnDescanso(actor, resultado, config)
      .catch(error => console.warn(`${MOD} | recuperar Mentira cautivadora`, error));
  });
  Hooks.once("init", () => {
    const reg = (k, o) => game.settings.register(MOD, k, { scope: "world", config: true, type: Boolean, default: true, ...o });
    reg("coberturaAuto", { name: "Cobertura automática al atacar", hint: "Mira paredes y criaturas entre quien ataca y el blanco: −2 (media) o −5 (tres cuartos) al ataque. Se ve en la ventana de la tirada y se puede quitar." });
    reg("unConjuroPorTurno", { name: "Un conjuro con espacio por turno (aviso)", hint: "Manual 2024: avisa antes de gastar un segundo espacio de conjuro en el mismo turno, con «Lanzar igual»." });
    reg("inspiracionBoton", { name: "Inspiración heroica: botón «Repetir»", hint: "En las tiradas de quien tiene Inspiración heroica aparece «Repetir con Inspiración» (con Deshacer para el DM)." });
  });
  // 1 · Cobertura: en la tirada de ataque (después de la ventaja por estados).
  Hooks.on("dnd5e.preRollAttackV2", (config, dialog, message) => {
    if (!leer("coberturaAuto", true) || config?.ecosSinCobertura) return;
    const actor = config?.subject?.actor, tokB = objetivo();
    const tokA = canvas.tokens?.controlled?.find(t => t.actor === actor) ?? actor?.getActiveTokens?.()[0];
    if (!actor || !tokA || !tokB) return;
    try {
      const cob = coberturaEnEscena(tokA, tokB);
      const ya = ["coverThreeQuarters", "coverHalf"].find(k => tokB.actor?.statuses?.has?.(k));
      const yaBono = ya === "coverThreeQuarters" ? 5 : ya === "coverHalf" ? 2 : 0;
      if (cob.nivel === "ninguna") return;
      let nota;
      if (cob.nivel === "total") nota = `<b>Cobertura total</b>: no hay línea libre hasta ${esc(tokB.name)}; no se le puede atacar directamente (el DM decide).`;
      else if (cob.bono <= yaBono) nota = `<i>${esc(tokB.name)} ya está a cubierto (${yaBono === 5 ? "tres cuartos" : "media"}); no se suma otra cobertura.</i>`;
      else {
        const parte = String(-(cob.bono - yaBono));
        config.rolls?.[0] && (config.rolls[0].parts = [...(config.rolls[0].parts ?? []), parte]);
        nota = `<b>${NOMBRE_COBERTURA[cob.nivel][0].toUpperCase()}${NOMBRE_COBERTURA[cob.nivel].slice(1)}</b> (paredes o criaturas en medio): ${parte} al ataque (es lo mismo que +${cob.bono} a su CA). Si no corresponde, bórralo en la ventana de la tirada.`;
      }
      foundry.utils.setProperty(message, "data.flavor", `${message?.data?.flavor ?? ""}<div class="ecos-ventaja-motivo">${nota}</div>`);
    } catch (err) { console.error(`${MOD} | cobertura`, err); }
  });
  // 6 · Un conjuro con espacio por turno
  Hooks.on("dnd5e.preUseActivity", (activity, usage, dialog, message) => {
    if (!leer("unConjuroPorTurno", true) || usage?.ecosEspacioOk) return;
    const combat = combateActivo(), c = combatienteDe(activity?.actor), t = turnoDe(c);
    if (!combat || !t || !usoGastaEspacio(activity, usage)) return;
    if (t.espacio !== claveTurno(combat.round, combat.turn)) return;
    preguntarEspacio(activity, usage, dialog, message).catch(err => console.error(`${MOD} | espacio`, err));
    return false;
  });
  Hooks.on("dnd5e.postUseActivity", (activity, usage) => {
    const combat = combateActivo(), c = combatienteDe(activity?.actor);
    if (!combat || !c || !usoGastaEspacio(activity, usage) || !activity.actor?.isOwner) return;
    cambiarTurno(c.id, { espacio: claveTurno(combat.round, combat.turn) }).catch(() => null);
  });
  // 8 y 9 · Botones del chat
  Hooks.on("renderChatMessageHTML", (msg, html) => {
    const raiz = html instanceof HTMLElement ? html : html?.[0];
    if (!raiz) return;
    for (const b of raiz.querySelectorAll("button[data-ecos-actitud]")) {
      if (!game.user.isGM) { b.remove(); continue; }
      b.addEventListener("click", async ev => { ev.preventDefault(); const [uuid, k] = b.dataset.ecosActitud.split("|"); const d = await fromUuid(uuid); if (d instanceof Actor) await ponerActitud(d, k); else if (d?.actor) await ponerActitud(d.actor, k, d); });
    }
    for (const b of raiz.querySelectorAll("button[data-ecos-mentiroso]")) {
      if (!game.user.isGM) { b.remove(); continue; }
      b.addEventListener("click", async ev => {
        ev.preventDefault();
        b.disabled = true;
        try {
          const [actorUuid, tokenUuid] = b.dataset.ecosMentiroso.split("|").map(decodeURIComponent);
          const [personaje, token] = await Promise.all([fromUuid(actorUuid), fromUuid(tokenUuid)]);
          const prueba = msg.getFlag(MOD, "mentiraCautivadora");
          const aplicado = await aplicarMejoraMentiraCautivadora(personaje, token, prueba);
          if (!aplicado) {
            b.disabled = false;
            ui.notifications.warn("No se puede aplicar: revisa la dote, el éxito de Engaño, la actitud y si ya se usó en este NPC desde el último Descanso Largo.");
            return;
          }
          b.textContent = "Actitud mejorada por el DM";
        } catch (error) {
          b.disabled = false;
          console.error(MOD + " | Mentira cautivadora", error);
          ui.notifications.error("No se pudo aplicar Mentira cautivadora. Revisa la ficha del personaje y el NPC.");
        }
      });
    }
    if (!leer("inspiracionBoton", true) || msg.getFlag(MOD, "inspiracionUsada") || msg.getFlag(MOD, "inspiracionRepetida")) return;
    const actor = ChatMessage.getSpeakerActor?.(msg.speaker), roll = Array.from(msg.rolls ?? [])[0];
    if (!actor?.isOwner || actor.type !== "character" || !actor.system?.attributes?.inspiration || !roll?.dice?.some?.(d => d.faces === 20)) return;
    if (Date.now() - (msg.timestamp ?? 0) > 5 * 60 * 1000) return; // solo justo después de tirar
    const p = document.createElement("p");
    p.innerHTML = `<button type="button" class="ecos-inspiracion"><i class="fa-solid fa-star"></i> Repetir con Inspiración heroica</button>`;
    p.querySelector("button").addEventListener("click", ev => { ev.preventDefault(); repetirConInspiracion(msg).catch(err => console.error(`${MOD} | inspiración`, err)); });
    (raiz.querySelector(".message-content") ?? raiz).appendChild(p);
  });
  Hooks.once("ready", () => {
    const api = game.modules.get(MOD)?.api;
    if (api) Object.assign(api, { saltar, preparar, dispararPreparada, influir, ponerActitud, alternarInspiracion, coberturaEnEscena, aplicarMejoraMentiraCautivadora });
  });
}
