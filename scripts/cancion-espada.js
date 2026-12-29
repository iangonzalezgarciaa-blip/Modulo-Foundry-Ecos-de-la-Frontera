/**
 * Canción de la espada (Bladesong, Cantor de la espada 2024) — pedido del autor, 26-dic.
 *
 * Plutonium (con la conversión de Midi) importa el rasgo con una actividad «Midi Save» que pide una salvación de
 * Constitución y no da ningún beneficio. Desde el menú de acciones de Ecos (o la hoja) se usaba esa salvación.
 *
 * - Al cargar (DM activo) y al crear el rasgo, se cambia esa actividad por «Invocar la Canción de la espada»: acción
 *   adicional, gasta un uso, 1 minuto, y pone el efecto «Canción de la espada» en quien la invoca:
 *   CA + mod. de Int (mín. +1), +10 pies de velocidad, ventaja en Acrobacias y + mod. de Int a las salvaciones de
 *   Constitución para mantener la concentración. Usos = mod. de Int (mín. 1) por descanso largo.
 * - Trabajo de espada: mientras dura, las armas con competencia pueden usar Int para atacar y dañar (si es mayor).
 * - Termina sola si queda incapacitada, se equipa armadura o escudo, o ataca con un arma a dos manos.
 *   «Terminar la Canción de la espada» la quita en cualquier momento (sin acción).
 *
 * Vuelta atrás: el arreglo guarda el rasgo tal como estaba; «Deshacer» lo devuelve (y no se vuelve a arreglar solo),
 * «A mano» lo arregla de nuevo cuando el DM quiera. También en game.modules.get("ecos-frontera").api.cancionEspada.
 */
const MOD = "ecos-frontera";
const F = "cancionEspada";
export const ID_USAR = "ecosCancionUsar0";
export const ID_FIN = "ecosCancionFin00";
export const ID_EFECTO = "ecosCancionEfect";
export const VERSION_ARREGLO = 1;
const NOMBRE = "Canción de la espada";
const IMG = "icons/magic/control/buff-flight-wings-runes-blue.webp";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const norm = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/* ---------------- Reglas (puras) ---------------- */

/** ¿Este objeto es el rasgo Canción de la espada? Puro. */
export function esCancion(item) {
  if (!item || item.type !== "feat") return false;
  const id = norm(item.system?.identifier);
  if (id === "bladesong") return true;
  const nombres = [item.name, item.flags?.world?.traduccionOriginal?.name].map(norm);
  return nombres.some(n => n === "bladesong" || n === "cancion de la espada" || n === "cancion de hoja");
}

/** ¿Ya lo arregló el módulo? Puro. */
export const estaArreglado = item => Number(item?.flags?.[MOD]?.[F]?.version) >= VERSION_ARREGLO;

/** ¿Lo arregla solo? No si ya está, ni si el DM lo deshizo. Puro. */
export const necesitaArreglo = item => esCancion(item) && !estaArreglado(item) && !item?.flags?.[MOD]?.[F]?.deshecho;

/** Cambios del efecto (reglas 2024). Puro. */
export function cambiosEfecto() {
  return [
    { key: "system.attributes.ac.bonus", mode: 2, value: "+ max(1, @abilities.int.mod)", priority: 20 },
    { key: "system.attributes.movement.walk", mode: 2, value: "10", priority: 20 },
    { key: "system.skills.acr.roll.mode", mode: 2, value: "1", priority: 20 },
    { key: "system.attributes.concentration.bonuses.save", mode: 2, value: "+ @abilities.int.mod", priority: 20 }
  ];
}

/** El efecto que se copia a la ficha al invocarla. Puro. */
export function datosEfecto(img = IMG) {
  return {
    _id: ID_EFECTO, name: NOMBRE, img, transfer: false, disabled: false,
    description: "<p>Agilidad: CA + mod. de Inteligencia (mín. +1), +10 pies de velocidad y ventaja en Destreza (Acrobacias). Trabajo de espada: Int para atacar y dañar con armas con competencia. Concentración: + mod. de Inteligencia a la salvación de Constitución.</p><p>Termina si quedas incapacitada, te pones armadura o escudo, o atacas con un arma a dos manos; o cuando quieras (sin acción).</p>",
    duration: { seconds: 60, rounds: 10 },
    changes: cambiosEfecto(),
    flags: { [MOD]: { [F]: { efecto: true } }, dae: { showIcon: true } }
  };
}

const base = (img) => ({
  img, sort: 0, description: { chatFlavor: "" },
  range: { units: "self", special: "", override: false },
  target: { affects: { type: "self", count: "", choice: false, special: "" }, template: { count: "", contiguous: false, type: "", size: "", width: "", height: "", units: "ft", stationary: false }, override: false, prompt: false },
  roll: { formula: "", name: "", prompt: false, visible: false },
  uses: { spent: 0, max: "", recovery: [] }
});

/** Actividades nuevas: invocar (adicional, gasta un uso, aplica el efecto) y terminar (sin acción). Puro. */
export function actividadesNuevas(img = IMG) {
  return {
    [ID_USAR]: {
      ...base(img), _id: ID_USAR, type: "utility", name: "Invocar la Canción de la espada",
      activation: { type: "bonus", value: 1, condition: "Sin armadura ni escudo", override: false },
      consumption: { scaling: { allowed: false, max: "" }, spellSlot: true, targets: [{ type: "itemUses", target: "", value: "1", scaling: { mode: "", formula: "" } }] },
      duration: { value: "1", units: "minute", special: "", concentration: false, override: false },
      effects: [{ _id: ID_EFECTO }]
    },
    [ID_FIN]: {
      ...base(img), _id: ID_FIN, type: "utility", name: "Terminar la Canción de la espada",
      activation: { type: "special", value: null, condition: "Cuando quieras, sin acción", override: false },
      consumption: { scaling: { allowed: false, max: "" }, spellSlot: true, targets: [] },
      duration: { value: "", units: "inst", special: "", concentration: false, override: false },
      effects: []
    }
  };
}

/** ¿Termina la canción con este objeto equipado? Armadura (ligera, media, pesada) o escudo. Puro. */
export function rompeCancion(item) {
  if (item?.type !== "equipment" || !item.system?.equipped) return false;
  return ["light", "medium", "heavy", "shield"].includes(item.system?.type?.value);
}

/** ¿Ataca a dos manos? Arma con la propiedad «a dos manos». Puro. */
export function aDosManos(item) {
  const p = item?.system?.properties;
  return item?.type === "weapon" && !!(p?.has?.("two") || (Array.isArray(p) && p.includes("two")));
}

/* ---------------- Foundry ---------------- */

const gmActivo = () => game.users?.activeGM ?? null;
const soyGMActivo = () => !!game.user?.isGM && game.user === gmActivo();
const susurroDM = () => game.users.filter(u => u.isGM).map(u => u.id);
export const efectoActivo = actor => [...(actor?.effects ?? [])].find(e => e.flags?.[MOD]?.[F]?.efecto && !e.disabled) ?? null;

/** Cambia la actividad importada por las nuevas. Guarda lo de antes en el rasgo. */
export async function arreglar(item, { aviso = true } = {}) {
  if (!esCancion(item)) return false;
  if (estaArreglado(item)) return false;
  const src = item.toObject();
  const antes = { activities: src.system.activities ?? {}, effects: src.effects ?? [], uses: src.system.uses ?? {} };
  const borrar = Object.fromEntries(Object.keys(antes.activities).filter(k => ![ID_USAR, ID_FIN].includes(k)).map(k => [`-=${k}`, null]));
  await item.update({
    "system.activities": { ...borrar, ...actividadesNuevas(item.img || IMG) },
    "system.uses.max": "max(1, @abilities.int.mod)",
    "system.uses.recovery": [{ period: "lr", type: "recoverAll" }],
    [`flags.${MOD}.${F}`]: { version: VERSION_ARREGLO, antes: JSON.stringify(antes), deshecho: false }
  });
  const viejos = item.effects.filter(e => e.id === ID_EFECTO).map(e => e.id);
  if (viejos.length) await item.deleteEmbeddedDocuments("ActiveEffect", viejos);
  await item.createEmbeddedDocuments("ActiveEffect", [datosEfecto(item.img || IMG)], { keepId: true });
  if (aviso) await avisar([item]);
  return true;
}

/** Devuelve el rasgo como estaba antes del arreglo y lo marca para no arreglarlo solo. */
export async function deshacer(item) {
  const d = item?.flags?.[MOD]?.[F];
  if (!d?.antes) { ui.notifications.warn(`${item?.name ?? "Ese rasgo"}: no hay un arreglo que deshacer.`); return false; }
  const antes = JSON.parse(d.antes);
  const actor = item.actor;
  const ef = efectoActivo(actor); if (ef) await ef.delete();
  const nuestros = item.effects.filter(e => e.id === ID_EFECTO).map(e => e.id);
  if (nuestros.length) await item.deleteEmbeddedDocuments("ActiveEffect", nuestros);
  await item.update({
    "system.activities": { [`-=${ID_USAR}`]: null, [`-=${ID_FIN}`]: null, ...antes.activities },
    "system.uses": antes.uses,
    [`flags.${MOD}.${F}`]: { version: 0, antes: null, deshecho: true }
  });
  const ids = new Set(item.effects.map(e => e.id));
  const volver = (antes.effects ?? []).filter(e => !ids.has(e._id));
  if (volver.length) await item.createEmbeddedDocuments("ActiveEffect", volver, { keepId: true });
  ui.notifications.info(`${actor?.name ?? ""}: ${item.name} vuelve a como estaba importada.`);
  return true;
}

/** Pone (o renueva) el efecto en la ficha. */
export async function invocar(actor, item) {
  if (!actor || !item) return null;
  const plantilla = item.effects.get(ID_EFECTO)?.toObject() ?? datosEfecto(item.img || IMG);
  const viejos = [...actor.effects].filter(e => e.flags?.[MOD]?.[F]?.efecto).map(e => e.id);
  if (viejos.length) await actor.deleteEmbeddedDocuments("ActiveEffect", viejos);
  const combat = game.combat?.started ? game.combat : null;
  delete plantilla._id;
  plantilla.transfer = false;
  plantilla.origin = item.uuid;
  plantilla.duration = { ...plantilla.duration, startTime: game.time.worldTime, ...(combat ? { combat: combat.id, startRound: combat.round, startTurn: combat.turn } : {}) };
  const [ef] = await actor.createEmbeddedDocuments("ActiveEffect", [plantilla]);
  return ef ?? null;
}

/** Quita el efecto. `motivo` sale en el chat. */
export async function terminar(actor, motivo = "") {
  const efs = [...(actor?.effects ?? [])].filter(e => e.flags?.[MOD]?.[F]?.efecto);
  if (!efs.length) return false;
  await actor.deleteEmbeddedDocuments("ActiveEffect", efs.map(e => e.id));
  if (motivo) await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<p><b>${NOMBRE}</b> termina: ${esc(motivo)}.</p>` });
  return true;
}

async function avisar(items) {
  if (!items.length) return;
  const lis = items.map(i => `<li><b>${esc(i.actor?.name ?? "")}</b>: ${esc(i.name)} <button type="button" data-ecos-cancion="deshacer" data-item="${i.uuid}"><i class="fa-solid fa-rotate-left"></i> Deshacer</button> <button type="button" data-ecos-cancion="ficha" data-item="${i.uuid}"><i class="fa-solid fa-hand"></i> A mano</button></li>`).join("");
  await ChatMessage.create({ whisper: susurroDM(), content: `<p><b>${NOMBRE}</b>: la importación pedía una salvación de Constitución. Ahora se invoca como acción adicional y da sus beneficios (CA, velocidad, Acrobacias, Int con armas y concentración) durante 1 minuto.</p><ul>${lis}</ul>` });
}

/** Revisa todas las fichas del mundo (y de los tokens sin enlace de la escena). Solo el DM activo. */
export async function revisarMundo() {
  const hechos = [];
  const actores = [...game.actors, ...(canvas?.scene?.tokens?.filter(t => !t.actorLink && t.actor).map(t => t.actor) ?? [])];
  for (const a of actores) for (const i of a.items.filter(necesitaArreglo)) {
    try { if (await arreglar(i, { aviso: false })) hechos.push(i); } catch (err) { console.error(`${MOD} | canción de la espada`, a.name, err); }
  }
  await avisar(hechos);
  return hechos.length;
}

/** Trabajo de espada: con la canción activa, las armas con competencia suman Int a las características posibles. */
export function parchearTrabajoEspada() {
  const W = CONFIG.Item?.dataModels?.weapon;
  if (!W || W.prototype.__ecosCancion) return;
  let p = W.prototype, d = null;
  while (p && !(d = Object.getOwnPropertyDescriptor(p, "availableAbilities"))) p = Object.getPrototypeOf(p);
  if (!d?.get) return;
  const original = d.get;
  Object.defineProperty(W.prototype, "availableAbilities", {
    configurable: true,
    get() {
      const set = original.call(this);
      try {
        const actor = this.parent?.actor;
        if (!set || !actor || !efectoActivo(actor) || !(Number(this.proficiencyMultiplier) >= 1)) return set;
        return new Set([...set, "int"]);
      } catch { return set; }
    }
  });
  W.prototype.__ecosCancion = true;
}

async function clic(ev) {
  const b = ev.target.closest?.("[data-ecos-cancion]"); if (!b) return;
  ev.preventDefault(); ev.stopPropagation();
  const item = await fromUuid(b.dataset.item).catch(() => null);
  if (!item) return ui.notifications.warn("No encuentro ese rasgo.");
  const que = b.dataset.ecosCancion;
  if (!game.user.isGM && que !== "terminar") return ui.notifications.warn("Solo el DM.");
  if (que === "deshacer") return deshacer(item);
  if (que === "ficha") {
    if (!estaArreglado(item)) { await item.unsetFlag(MOD, `${F}.deshecho`).catch(() => null); await arreglar(item, { aviso: false }); ui.notifications.info(`${item.name}: arreglada a mano.`); }
    return item.sheet?.render(true);
  }
}

if (globalThis.Hooks) {
  Hooks.once("ready", () => {
    if (game.system?.id !== "dnd5e") return;
    parchearTrabajoEspada();
    document.addEventListener("click", ev => { clic(ev).catch(err => console.error(`${MOD} | canción de la espada`, err)); }, true);
    const api = game.modules.get(MOD)?.api;
    if (api) api.cancionEspada = { arreglar, deshacer, invocar, terminar, revisarMundo, esCancion };
    if (soyGMActivo()) revisarMundo().catch(err => console.error(`${MOD} | canción de la espada`, err));
  });
  Hooks.on("createItem", (item, _o, userId) => {
    if (userId !== game.user.id || !item.actor || !necesitaArreglo(item)) return;
    arreglar(item).catch(err => console.error(`${MOD} | canción de la espada`, err));
  });
  // Al invocar o terminar desde el menú de acciones de Ecos, la hoja o el HUD: lo hace quien la usó.
  Hooks.on("dnd5e.postUseActivity", activity => {
    const que = activity?.id === ID_USAR ? "usar" : activity?.id === ID_FIN ? "terminar" : null;
    if (!que || !esCancion(activity.item) || !activity.actor?.isOwner) return;
    const actor = activity.actor, item = activity.item;
    if (que === "terminar") return terminar(actor, "la termina a voluntad").catch(err => console.error(`${MOD} | canción`, err));
    if (que !== "usar") return;
    const malo = actor.items.find(rompeCancion);
    if (malo) ui.notifications.warn(`${actor.name} lleva ${malo.name}: la Canción de la espada no funciona con armadura ni escudo.`);
    // Midi o el botón del chat pueden aplicar el efecto; si no, se pone aquí. Nunca queda doble (ver createActiveEffect).
    setTimeout(() => { if (!efectoActivo(actor)) invocar(actor, item).catch(err => console.error(`${MOD} | canción`, err)); }, 1200);
  });
  // Un efecto nuevo de la canción reemplaza al anterior (renovar) y nunca quedan dos.
  Hooks.on("createActiveEffect", (ef, _o, userId) => {
    if (userId !== game.user.id || !ef.flags?.[MOD]?.[F]?.efecto) return;
    const actor = ef.parent; if (!(actor instanceof Actor)) return;
    const otros = [...actor.effects].filter(e => e.id !== ef.id && e.flags?.[MOD]?.[F]?.efecto).map(e => e.id);
    if (otros.length) actor.deleteEmbeddedDocuments("ActiveEffect", otros).catch(() => null);
  });
  // Termina sola: armadura o escudo equipados.
  Hooks.on("updateItem", (item, cambios, _o, userId) => {
    if (userId !== game.user.id || !item.actor || !foundry.utils.hasProperty(cambios ?? {}, "system.equipped")) return;
    if (rompeCancion(item) && efectoActivo(item.actor)) terminar(item.actor, `se equipa ${item.name}`).catch(() => null);
  });
  // Termina sola: queda incapacitada (también paralizada, aturdida, inconsciente o petrificada).
  const revisarIncapacitada = (ef, userId) => {
    const actor = ef?.parent;
    if (userId !== game.user.id || !(actor instanceof Actor) || !efectoActivo(actor)) return;
    if (["incapacitated", "paralyzed", "stunned", "unconscious", "petrified"].some(s => actor.statuses?.has?.(s)))
      terminar(actor, "queda incapacitada").catch(() => null);
  };
  Hooks.on("createActiveEffect", (ef, _o, userId) => revisarIncapacitada(ef, userId));
  Hooks.on("updateActiveEffect", (ef, _c, _o, userId) => revisarIncapacitada(ef, userId));
  // Termina sola: ataca con un arma a dos manos.
  Hooks.on("dnd5e.postUseActivity", activity => {
    if (activity?.type !== "attack" || !activity.actor?.isOwner || !efectoActivo(activity.actor)) return;
    if (aDosManos(activity.item)) terminar(activity.actor, `ataca a dos manos con ${activity.item.name}`).catch(() => null);
  });
}
