/**
 * 3.92.153 · Inmovilizar persona / monstruo: la salvación de Sabiduría al final del turno la decide el DM.
 * Midi-QOL (OverTime «turn end») la tiraba sola. Ahora, al terminar el turno de la criatura afectada, el DM ve una ventana:
 * «Tirar salvación», «Superada (a mano)», «Fallada (a mano)» o «Ahora no». Si la supera, el efecto se quita y en el chat
 * queda «Volver a ponerlo». Regla del autor: lo automático se revierte → ajuste «inmovilizarPreguntar» y la función
 * `api.inmovilizarVolverAMidi()` devuelven la tirada automática de Midi tal como estaba.
 */
const MOD = "ecos-frontera";
const RE_NOMBRE = /^(hold (person|monster)|inmovilizar (persona|monstruo))\b/i;
const RE_OVERTIME = /^flags\.midi-qol\.OverTime/i;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Lee «clave valor, clave valor» de un OverTime de Midi. Puro. */
export function leerOverTime(valor = "") {
  const o = {};
  for (const parte of String(valor).split(",")) {
    const t = parte.trim(), i = t.search(/[\s=]/);
    if (i < 0) { if (t) o[t] = true; continue; }
    o[t.slice(0, i).trim()] = t.slice(i + 1).replace(/^[\s=]+/, "").trim();
  }
  return o;
}
/** ¿Este OverTime es la salvación de fin de turno de Inmovilizar? Puro. */
export function esOverTimeInmovilizar(cambio, nombreEfecto = "") {
  if (!RE_OVERTIME.test(String(cambio?.key ?? ""))) return false;
  const o = leerOverTime(cambio?.value);
  const etiqueta = String(o.label ?? "");
  return /^end$/i.test(String(o.turn ?? "")) && String(o.rollType ?? "save") === "save"
    && (RE_NOMBRE.test(etiqueta) || RE_NOMBRE.test(String(nombreEfecto)));
}
/** ¿El efecto es Inmovilizar persona / monstruo? Puro. */
export const esInmovilizar = ef => RE_NOMBRE.test(String(ef?.name ?? "")) || (ef?.changes ?? []).some(c => esOverTimeInmovilizar(c, ef?.name));
/** Cambios sin el OverTime de Inmovilizar. Puro. */
export const sinOverTime = (changes = [], nombre = "") => changes.filter(c => !esOverTimeInmovilizar(c, nombre));
/** ¿El combate avanzó (no retrocedió)? Puro. */
export function avanzo(prior, current) {
  if (!prior || !current) return false;
  const pr = Number(prior.round) || 0, cr = Number(current.round) || 0;
  return cr > pr || (cr === pr && (Number(current.turn) || 0) > (Number(prior.turn) || 0));
}
/** Texto del resultado. Puro. */
export function resultado(total, cd) {
  if (cd === null || cd === undefined || cd === "" || !Number.isFinite(Number(cd))) return { supera: null, texto: `sacó ${total} (sin CD conocida: decídelo tú)` };
  const supera = Number(total) >= Number(cd);
  return { supera, texto: `sacó ${total} contra CD ${cd}: ${supera ? "la supera" : "falla"}` };
}

/* ---------------- Foundry ---------------- */
const activo = () => { try { return game.settings.get(MOD, "inmovilizarPreguntar") !== false; } catch { return true; } };
const soyDM = () => !!game.users?.activeGM?.isSelf;
const datos = ef => ef?.getFlag?.(MOD, "inmovilizar") ?? null;

async function cdDe(ef, overTime) {
  const n = Number(overTime?.saveDC);
  if (/^\d+$/.test(String(overTime?.saveDC ?? "").trim()) && n > 0) return n;
  const item = ef?.origin ? await fromUuid(ef.origin).catch(() => null) : null;
  const act = item?.system?.activities?.find?.(a => a.type === "save");
  const v = Number(act?.save?.dc?.value) || Number(item?.actor?.system?.attributes?.spell?.dc);
  return Number.isFinite(v) && v > 0 ? v : null;
}
/** Quita el OverTime de Midi del efecto y guarda lo que había. */
export async function convertir(ef) {
  if (!ef || datos(ef) || !esInmovilizar(ef)) return false;
  const ot = (ef.changes ?? []).find(c => esOverTimeInmovilizar(c, ef.name));
  if (!ot) return false;
  const o = leerOverTime(ot.value);
  const cd = await cdDe(ef, o);
  await ef.update({ changes: sinOverTime(ef.changes.map(c => ({ ...c })), ef.name),
    [`flags.${MOD}.inmovilizar`]: { antes: ef.changes.map(c => ({ ...c })), cd, habilidad: String(o.saveAbility || "wis").split("|")[0] } });
  return true;
}
/** Devuelve el OverTime de Midi a todos los efectos convertidos. */
export async function volverAMidi() {
  let n = 0;
  for (const a of actoresVisibles()) for (const ef of [...(a.effects ?? [])]) {
    const d = datos(ef);
    if (!d?.antes) continue;
    await ef.update({ changes: d.antes, [`flags.${MOD}.-=inmovilizar`]: null }).catch(() => null);
    n++;
  }
  return n;
}
function actoresVisibles() {
  const set = new Set(game.actors?.contents ?? []);
  for (const t of canvas?.tokens?.placeables ?? []) if (t.actor) set.add(t.actor);
  for (const c of game.combat?.combatants ?? []) if (c.actor) set.add(c.actor);
  return [...set];
}
async function quitarEstadosSueltos(actor, statuses) {
  await new Promise(r => setTimeout(r, 400));
  for (const s of statuses) {
    const otra = actor.effects.some(e => !e.getFlag?.("dae", "autoCreated") && e.statuses?.has?.(s));
    if (otra) continue;
    for (const e of actor.effects.filter(e => e.getFlag?.("dae", "autoCreated") && e.statuses?.has?.(s))) await e.delete().catch(() => null);
  }
}
async function liberar(actor, ef, texto) {
  const copia = ef.toObject();
  const statuses = [...(ef.statuses ?? [])];
  await ef.delete();
  await quitarEstadosSueltos(actor, statuses);
  await ChatMessage.create({ whisper: ChatMessage.getWhisperRecipients("GM"), speaker: ChatMessage.getSpeaker({ actor }),
    content: `<p><b>${esc(actor.name)}</b> ${esc(texto)} y se libera de <b>${esc(ef.name)}</b>.</p><p><button type="button" data-ecos-inmovilizar-volver><i class="fa-solid fa-rotate-left"></i> Volver a ponerlo</button></p>`,
    flags: { [MOD]: { inmovilizarVolver: { actor: actor.uuid, efecto: copia } } } });
}
async function avisar(actor, texto) {
  await ChatMessage.create({ whisper: ChatMessage.getWhisperRecipients("GM"), speaker: ChatMessage.getSpeaker({ actor }), content: `<p><b>${esc(actor.name)}</b> ${esc(texto)}: sigue inmovilizado.</p>` });
}
/** Ventana del DM al final del turno de la criatura. */
export async function preguntar(actor, ef) {
  const d = datos(ef) ?? {};
  const cd = d.cd, hab = d.habilidad || "wis";
  const nombreHab = CONFIG.DND5E?.abilities?.[hab]?.label ?? "Sabiduría";
  const r = await foundry.applications.api.DialogV2.wait({ window: { title: `${ef.name} · fin del turno de ${actor.name}`, icon: "fa-solid fa-person-rays" },
    content: `<p>Termina el turno de <b>${esc(actor.name)}</b>. ¿Tiro su salvación de ${esc(nombreHab)}${Number.isFinite(cd) ? ` (CD ${cd})` : ""} contra <b>${esc(ef.name)}</b>?</p>`,
    buttons: [{ action: "tirar", label: "Tirar salvación", icon: "fa-solid fa-dice-d20", default: true },
      { action: "supera", label: "Superada (a mano)", icon: "fa-solid fa-hand" },
      { action: "falla", label: "Fallada (a mano)", icon: "fa-solid fa-hand" },
      { action: "no", label: "Ahora no" }], rejectClose: false }).catch(() => "no");
  if (!actor.effects.get(ef.id)) return;
  if (r === "supera") return liberar(actor, ef, "la da por superada el DM");
  if (r === "falla") return avisar(actor, "falla la salvación (lo decidió el DM)");
  if (r !== "tirar") return;
  const tiradas = await actor.rollSavingThrow?.({ ability: hab, target: Number.isFinite(cd) ? cd : undefined }, {}, {}).catch(err => { console.error(`${MOD} | inmovilizar`, err); return null; });
  const total = (Array.isArray(tiradas) ? tiradas[0] : tiradas)?.total;
  if (!Number.isFinite(total)) return;
  const res = resultado(total, cd);
  if (res.supera) return liberar(actor, ef, res.texto);
  if (res.supera === false) return avisar(actor, res.texto);
}
async function finDeTurno(combat, prior, current, forzar = false) {
  if (!activo() || (!forzar && !soyDM()) || !avanzo(prior, current)) return;
  const actor = combat.combatants.get(prior.combatantId)?.actor;
  if (!actor) return;
  for (const ef of [...actor.effects]) {
    if (!esInmovilizar(ef) || ef.disabled) continue;
    if (!datos(ef)) await convertir(ef).catch(() => null);
    const vivo = actor.effects.get(ef.id);
    if (vivo && datos(vivo)) await preguntar(actor, vivo);
  }
}
async function volverAPoner(mensaje) {
  const v = mensaje?.getFlag?.(MOD, "inmovilizarVolver");
  const actor = v?.actor ? await fromUuid(v.actor).catch(() => null) : null;
  if (!actor || !game.user.isGM) return;
  if (actor.effects.get(v.efecto?._id)) return ui.notifications.info("Ya lo tiene puesto.");
  await actor.createEmbeddedDocuments("ActiveEffect", [v.efecto], { keepId: true });
  await mensaje.update({ content: `${mensaje.content}<p><i>Vuelto a poner.</i></p>` }).catch(() => null);
}
/** Engancha todo. `forzar` = corre en este navegador aunque no sea el DM activo (arreglo en vivo por macro). */
export function instalarInmovilizar({ forzar = false } = {}) {
  const ids = [];
  const on = (h, fn) => ids.push([h, Hooks.on(h, fn)]);
  on("createActiveEffect", ef => { if (activo() && (forzar || soyDM()) && ef.parent?.documentName === "Actor") convertir(ef).catch(err => console.error(`${MOD} | inmovilizar`, err)); });
  on("combatTurnChange", (combat, prior, current) => finDeTurno(combat, prior, current, forzar).catch(err => console.error(`${MOD} | inmovilizar`, err)));
  on("renderChatMessageHTML", (mensaje, html) => {
    const b = html?.querySelector?.("[data-ecos-inmovilizar-volver]");
    if (!b) return;
    if (!game.user.isGM) { b.remove(); return; }
    b.addEventListener("click", ev => { ev.preventDefault(); volverAPoner(mensaje).catch(err => console.error(`${MOD} | inmovilizar`, err)); });
  });
  if (activo() && (forzar || soyDM())) for (const a of actoresVisibles()) for (const ef of [...(a.effects ?? [])]) convertir(ef).catch(() => null);
  return () => { for (const [h, id] of ids) Hooks.off(h, id); };
}
if (globalThis.Hooks) {
  Hooks.once("init", () => game.settings.register(MOD, "inmovilizarPreguntar", { name: "Inmovilizar persona: preguntar la salvación al DM", scope: "world", config: true, type: Boolean, default: true,
    hint: "Al final del turno de quien está Inmovilizado (persona o monstruo), el DM decide si se tira la salvación de Sabiduría o la da por superada o fallada. Apagado, vuelve la tirada automática de Midi.",
    onChange: v => { if (!v && soyDM()) volverAMidi().catch(() => null); } }));
  Hooks.once("ready", () => {
    instalarInmovilizar();
    const api = game.modules.get(MOD)?.api;
    if (api) { api.inmovilizarVolverAMidi = volverAMidi; api.inmovilizarPreguntar = preguntar; }
  });
}
