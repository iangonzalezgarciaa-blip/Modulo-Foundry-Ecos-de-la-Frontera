/**
 * Formas salvajes del druida (pedido del autor, 24-dic).
 *
 * - Cada druida guarda sus formas conocidas en la ficha (flags.ecos-frontera.formasSalvajes).
 * - «Forma salvaje», desde el menú de acciones de Ecos o desde la hoja, ya no abre el buscador con todas las bestias:
 *   abre la lista de las formas del druida, con su VD, y lo transforma en la elegida. Las que todavía superan su VD
 *   máximo salen apagadas con el nivel en que se abren.
 * - Al subir de nivel (con Plutonium o con la flecha de la hoja), si le tocan más formas o un VD mayor, se le abre
 *   la ventana para elegir las nuevas o cambiar alguna por una más fuerte.
 * - Las formas que vienen de un compendio se copian a «Formas salvajes / <druida>», con el dueño del druida, y se les
 *   pone un anillo lunar al token. El arte propio (Tokenizer, worlds/…) no se toca.
 * - Jugadores: permiso para cambiar la imagen de su ficha y su token y usar Tokenizer (ajuste del mundo).
 *
 * Todo tiene vuelta atrás: «Deshacer» en cada aviso, «A mano» para el DM, y el ajuste de permisos se apaga igual.
 * Reglas de 2024: 4 formas desde nivel 2, 6 desde el 4 y 8 desde el 8; VD ¼, ½ y 1; volar desde el nivel 8.
 * Círculo de la Luna: VD máximo = nivel de druida ÷ 3 (redondeando hacia abajo), si es mayor.
 */
const MOD = "ecos-frontera";
const F = "formasSalvajes";
const CARPETA_RAIZ = "Formas salvajes";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const norm = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/* ---------------- Reglas (puras) ---------------- */

/** Formas que conoce, VD máximo y si puede elegir bestias que vuelan, por nivel de druida. Puro. */
export function reglasForma(nivel, luna = false) {
  const n = Number(nivel) || 0;
  if (n < 2) return { nivel: n, conocidas: 0, crMax: 0, vuelo: false, luna: !!luna };
  const conocidas = n >= 8 ? 8 : n >= 4 ? 6 : 4;
  const base = n >= 8 ? 1 : n >= 4 ? 0.5 : 0.25;
  const crMax = luna && n >= 3 ? Math.max(base, Math.floor(n / 3)) : base;
  return { nivel: n, conocidas, crMax, vuelo: n >= 8, luna: !!luna };
}

/** Primer nivel de druida en que una forma de ese VD (y con vuelo o no) se puede usar. Puro. */
export function nivelParaForma(cr, vuela = false, luna = false) {
  for (let n = 2; n <= 20; n++) {
    const r = reglasForma(n, luna);
    if (Number(cr) <= r.crMax && (!vuela || r.vuelo)) return n;
  }
  return null;
}

/** VD en texto: 0,25 → «1/4». Puro. */
export function textoCR(cr) {
  const n = Number(cr);
  if (!Number.isFinite(n)) return "?";
  return ({ 0.125: "1/8", 0.25: "1/4", 0.5: "1/2" })[n] ?? String(n);
}

/** ¿Puede usar esta forma ahora? Puro. */
export function formaUsable(forma, reglas, luna = reglas?.luna) {
  const cr = Number(forma?.cr) || 0;
  if (cr > (reglas?.crMax ?? 0)) {
    const n = nivelParaForma(cr, forma?.vuela, luna);
    return { ok: false, motivo: n ? `VD ${textoCR(cr)}: se abre en el nivel ${n}` : `VD ${textoCR(cr)}: demasiado alto` };
  }
  if (forma?.vuela && !reglas?.vuelo) return { ok: false, motivo: "Vuela: se abre en el nivel 8" };
  return { ok: true, motivo: "" };
}

/** ¿Es el rasgo Forma salvaje? Por identificador o por nombre (también traducido). Puro. */
export function esFormaSalvaje(item) {
  if (!item) return false;
  if (String(item.system?.identifier ?? "") === "wild-shape") return true;
  const n = norm(item.name);
  return /\bwild\s*shape\b/.test(n) || /\bforma\s+salvaje\b/.test(n) || /\bformas\s+salvajes\b/.test(n);
}

const ES_DRUIDA = /\bdruid|\bdruida/;
const ES_LUNA = /\bmoon\b|\bluna\b/;

/** Nivel de druida y si es del Círculo de la Luna, a partir de sus objetos {type, name, system}. Puro. */
export function datosDruida(items) {
  let nivel = 0, luna = false;
  for (const it of items ?? []) {
    const id = norm(it?.system?.identifier), n = norm(it?.name);
    if (it?.type === "class" && (id === "druid" || ES_DRUIDA.test(n))) nivel = Math.max(nivel, Number(it.system?.levels) || 0);
    if (it?.type === "subclass" && (ES_LUNA.test(id) || ES_LUNA.test(n)) && (norm(it.system?.classIdentifier) === "druid" || !it.system?.classIdentifier || ES_DRUIDA.test(n))) luna = true;
  }
  return { nivel, luna };
}

/**
 * Carpeta de formas de un druida que ya existía en el mundo. Puro.
 * @param {string} nombre  Nombre del druida.
 * @param {{id:string, name:string, padre?:string, bestias:number, fichas:number}[]} carpetas
 * @returns {string|null}
 */
export function carpetaDeFormas(nombre, carpetas) {
  const primero = norm(nombre).split(/\s+/)[0];
  if (!primero || primero.length < 2) return null;
  const palabra = new RegExp(`(^|[^a-z0-9])${primero.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`);
  const pista = /forma|transform|bestia|salvaj|lunar|wild|shape|animal/;
  let mejor = null, puntos = 0;
  for (const c of carpetas ?? []) {
    if (!c?.fichas) continue;
    const propio = norm(c.name), padre = norm(c.padre);
    if (!palabra.test(propio) && !(palabra.test(padre) && pista.test(propio))) continue;
    const p = (pista.test(propio) || pista.test(padre) ? 2 : 0) + (c.bestias === c.fichas ? 2 : c.bestias ? 1 : 0) + (palabra.test(propio) ? 1 : 0);
    if (p >= 2 && p > puntos) { mejor = c.id; puntos = p; }
  }
  return mejor;
}

/** Permisos del mundo con el rol Jugador añadido; devuelve también los roles de antes. Puro. */
export function permisosConJugador(permisos, claves, rol = 1) {
  const nuevos = { ...(permisos ?? {}) }, antes = {};
  for (const k of claves) {
    const actual = Array.isArray(nuevos[k]) ? [...nuevos[k]] : [];
    antes[k] = actual;
    if (!actual.includes(rol)) nuevos[k] = [...actual, rol].sort((a, b) => a - b);
  }
  return { nuevos, antes };
}

/* ---------------- Foundry ---------------- */

const PERMISOS_TOKEN = ["FILES_BROWSE", "FILES_UPLOAD", "TOKEN_CONFIGURE"];
const ELEGIDAS = new Map();
const SIN_FORMAS = new Set();
const claveAct = a => a?.uuid ?? `${a?.item?.uuid}.${a?.id}`;
const gmActivo = () => game.users?.activeGM ?? null;
const soyGMActivo = () => !!game.user?.isGM && game.user === gmActivo();
const leer = (k, d) => { try { return game.settings.get(MOD, k); } catch { return d; } };
const susurroDM = () => game.users.filter(u => u.isGM).map(u => u.id);

export function esDruida(actor) {
  return datosDruida(actor?.items ?? []).nivel >= 2;
}
export function reglasDe(actor) {
  const { nivel, luna } = datosDruida(actor?.items ?? []);
  return reglasForma(nivel, luna);
}
export const formasDe = actor => [...(actor?.getFlag?.(MOD, F)?.formas ?? [])];

/** Datos que guardamos de una ficha de bestia. */
function datosForma(doc) {
  const mov = doc?.system?.attributes?.movement ?? {};
  return { uuid: doc.uuid, nombre: doc.name, cr: Number(doc.system?.details?.cr) || 0, img: doc.prototypeToken?.texture?.src || doc.img || "",
    vuela: Number(mov.fly) > 0 };
}

async function guardarFormas(actor, formas, origen) {
  const antes = actor.getFlag(MOD, F) ?? null;
  const reglas = reglasDe(actor);
  await actor.setFlag(MOD, F, { formas, origen, crVisto: reglas.crMax, conocidasVisto: reglas.conocidas, antes: antes ? { formas: antes.formas ?? [], origen: antes.origen ?? "" } : null });
}

async function deshacerFormas(actor) {
  const d = actor?.getFlag(MOD, F);
  if (!d?.antes) return ui.notifications.warn(`${actor?.name ?? "Esa ficha"}: no hay un cambio de formas que deshacer.`);
  await actor.setFlag(MOD, F, { ...d, formas: d.antes.formas ?? [], origen: d.antes.origen ?? "", antes: null });
  ui.notifications.info(`${actor.name}: se devolvieron las formas de antes.`);
}

/* ---------- Elegir bestias ---------- */

const navegador = () => globalThis.dnd5e?.applications?.CompendiumBrowser;

/** Buscador del sistema limitado a bestias de su VD (y sin vuelo antes del nivel 8). */
async function buscarBestia(reglas) {
  const CB = navegador();
  if (!CB?.selectOne) { ui.notifications.warn("El buscador de compendios de dnd5e no está disponible."); return null; }
  const additional = { cr: { max: reglas.crMax }, type: { beast: 1 } };
  if (!reglas.vuelo) additional.movement = { fly: -1 };
  return CB.selectOne({ filters: { locked: { documentClass: "Actor", types: new Set(["npc"]), additional } } });
}

async function carpetaDe(actor) {
  let raiz = game.folders.find(f => f.type === "Actor" && f.name === CARPETA_RAIZ && !f.folder);
  if (!raiz) raiz = await Folder.create({ name: CARPETA_RAIZ, type: "Actor", color: "#2b3a67" });
  let sub = game.folders.find(f => f.type === "Actor" && f.name === actor.name && f.folder?.id === raiz.id);
  if (!sub) sub = await Folder.create({ name: actor.name, type: "Actor", folder: raiz.id });
  return sub;
}

/** Dueños del druida (jugadores) como dueños de su forma, para que la vean y la puedan editar. */
function dueñosDe(actor) {
  const own = { default: 0 };
  for (const [id, n] of Object.entries(actor.ownership ?? {})) if (id !== "default" && n >= 3) own[id] = 3;
  return own;
}

const artePropio = src => /^(worlds\/|tokenizer\/|ecos-arte\/|assets\/ecos-frontera\/arte)/.test(String(src ?? ""));
const imagenVacia = src => !src || /icons\/svg\/mystery-man\.svg$/.test(src);

/** Anillo lunar en el token de la forma. No toca el arte propio; guarda lo de antes para deshacer. Solo DM. */
export async function embellecerForma(doc) {
  if (!game.user.isGM || !doc || doc.pack || doc.getFlag(MOD, "formaEmbellecida")) return false;
  const pt = doc.prototypeToken;
  if (pt?.ring?.enabled) return false;
  const tex = pt?.texture?.src ?? "";
  // El arte hecho a mano (como las formas lunares de Blake) se deja tal cual.
  if (artePropio(tex)) return false;
  let nueva = tex;
  if (imagenVacia(tex)) {
    const ingles = doc.flags?.babele?.originalName ?? null;
    const arte = game.modules.get(MOD)?.api?.resolverArte;
    if (arte && (ingles || doc.name)) nueva = (await arte(`XMM/${ingles ?? doc.name}`).catch(() => null)) ?? tex;
  }
  const antes = { ring: pt?.ring?.toObject?.() ?? foundry.utils.deepClone(pt?.ring ?? {}), src: tex };
  await doc.update({
    "prototypeToken.ring": { enabled: true, colors: { ring: "#cfe0ff", background: "#162544" }, effects: 1 | 4 | 8, subject: { scale: artePropio(nueva) ? 1 : 1.1 } },
    ...(nueva !== tex ? { "prototypeToken.texture.src": nueva } : {}),
    [`flags.${MOD}.formaEmbellecida`]: antes
  });
  return true;
}

async function quitarEmbellecido(doc) {
  const a = doc?.getFlag(MOD, "formaEmbellecida");
  if (!a || a.quitado) return false;
  // Queda la marca «quitado» para que el anillo no vuelva al recargar el mundo.
  await doc.update({ "prototypeToken.ring": a.ring ?? { enabled: false }, "prototypeToken.texture.src": a.src, [`flags.${MOD}.formaEmbellecida`]: { quitado: true } });
  return true;
}

/** DM: copia al mundo las formas que vienen de un compendio, con el dueño del druida, y les pone el anillo. */
export async function prepararFormas(actor, { avisar = true } = {}) {
  if (!game.user.isGM || !actor) return { copiadas: 0, embellecidas: [] };
  const formas = formasDe(actor);
  let copiadas = 0, cambio = false;
  const embellecidas = [];
  for (const [i, f] of formas.entries()) {
    let doc = await fromUuid(f.uuid).catch(() => null);
    if (!doc) continue;
    if (doc.pack) {
      const carpeta = await carpetaDe(actor);
      const datos = game.actors.fromCompendium(doc);
      doc = await Actor.implementation.create({ ...datos, folder: carpeta.id, ownership: dueñosDe(actor) });
      formas[i] = datosForma(doc);
      copiadas++; cambio = true;
    }
    if (await embellecerForma(doc)) { embellecidas.push(doc.id); formas[i] = datosForma(doc); cambio = true; }
  }
  if (cambio) {
    const d = actor.getFlag(MOD, F) ?? {};
    await actor.setFlag(MOD, F, { ...d, formas });
  }
  if (avisar && (copiadas || embellecidas.length)) {
    await ChatMessage.create({ whisper: susurroDM(), content: `<p><b>Formas salvajes de ${esc(actor.name)}</b>: ${copiadas ? `${copiadas} copiada(s) a la carpeta «${CARPETA_RAIZ} / ${esc(actor.name)}». ` : ""}${embellecidas.length ? `${embellecidas.length} token(s) con anillo lunar.` : ""}</p>
<p>${embellecidas.length ? `<button type="button" data-ecos-formas="quitar-anillo" data-ids="${embellecidas.join(",")}"><i class="fa-solid fa-rotate-left"></i> Deshacer anillos</button> ` : ""}<button type="button" data-ecos-formas="abrir" data-actor="${actor.uuid}"><i class="fa-solid fa-paw"></i> A mano</button></p>` });
  }
  return { copiadas, embellecidas };
}

/* ---------- Ventana de formas conocidas ---------- */

function filaForma(f, i, reglas, editar) {
  const u = formaUsable(f, reglas);
  return `<li class="ecos-fs-f ${u.ok ? "" : "no"}"><img src="${esc(f.img || "icons/svg/mystery-man.svg")}" alt=""><span><b>${esc(f.nombre)}</b><small>VD ${textoCR(f.cr)}${f.vuela ? " · vuela" : ""}${u.ok ? "" : ` · ${esc(u.motivo)}`}</small></span>${editar ? `<button type="button" data-cambiar="${i}" data-tooltip="Cambiar por otra bestia"><i class="fa-solid fa-arrows-rotate"></i></button><button type="button" data-quitar="${i}" data-tooltip="Quitar"><i class="fa-solid fa-xmark"></i></button>` : ""}</li>`;
}

function carpetasMundo() {
  return game.folders.filter(f => f.type === "Actor").map(f => {
    const fichas = f.contents?.length ?? 0;
    const bestias = (f.contents ?? []).filter(a => norm(a.system?.details?.type?.value) === "beast").length;
    return { id: f.id, name: f.name, padre: f.folder?.name ?? "", bestias, fichas };
  });
}

/**
 * Ventana para elegir, cambiar o quitar las formas conocidas. El DM además puede tomar una carpeta entera.
 * @returns {Promise<boolean>} true si se guardó algo.
 */
export async function abrirFormas(actor, { motivo = "" } = {}) {
  if (!actor) return false;
  if (!actor.isOwner) { ui.notifications.warn("Solo el dueño de la ficha o el DM pueden elegir sus formas."); return false; }
  const reglas = reglasDe(actor);
  if (!reglas.conocidas && !game.user.isGM) { ui.notifications.info(`${actor.name} todavía no tiene Forma salvaje (llega en el nivel 2 de druida).`); return false; }
  let formas = formasDe(actor);
  const carpetas = game.user.isGM ? carpetasMundo().filter(c => c.fichas).sort((a, b) => a.name.localeCompare(b.name, "es")) : [];
  const cuerpo = () => `${motivo ? `<p class="ecos-fs-motivo">${esc(motivo)}</p>` : ""}
<p>Nivel ${reglas.nivel} de druida${reglas.luna ? " (Círculo de la Luna)" : ""}: conoce <b>${reglas.conocidas}</b> formas de hasta <b>VD ${textoCR(reglas.crMax)}</b>${reglas.vuelo ? ", también voladoras" : ", sin vuelo"}. Tiene ${formas.length}.</p>
<ul class="ecos-fs-lista">${formas.map((f, i) => filaForma(f, i, reglas, true)).join("")}</ul>
${formas.length < Math.max(reglas.conocidas, game.user.isGM ? 99 : 0) ? `<p><button type="button" data-agregar><i class="fa-solid fa-plus"></i> Elegir bestia${reglas.conocidas > formas.length ? ` (${reglas.conocidas - formas.length} libre${reglas.conocidas - formas.length === 1 ? "" : "s"})` : ""}</button></p>` : ""}
${carpetas.length ? `<div class="form-group"><label>DM · tomar una carpeta</label><select name="carpeta"><option value="">—</option>${carpetas.map(c => `<option value="${c.id}">${esc(c.padre ? `${c.padre} / ${c.name}` : c.name)} (${c.fichas})</option>`).join("")}</select><button type="button" data-carpeta>Usar</button></div>` : ""}`;
  let cambiado = false;
  const accion = await foundry.applications.api.DialogV2.wait({
    window: { title: `Formas salvajes · ${actor.name}`, icon: "fa-solid fa-paw" },
    position: { width: 480 },
    content: `<div class="ecos-fs">${cuerpo()}</div>`,
    render: (_ev, dialogo) => {
      const raiz = (dialogo.element ?? dialogo).querySelector(".ecos-fs");
      const repintar = () => { raiz.innerHTML = cuerpo(); };
      raiz.addEventListener("click", async ev => {
        const b = ev.target.closest("button"); if (!b) return;
        ev.preventDefault();
        if (b.dataset.quitar !== undefined) { formas.splice(Number(b.dataset.quitar), 1); cambiado = true; return repintar(); }
        if (b.dataset.cambiar !== undefined || b.dataset.agregar !== undefined) {
          const uuid = await buscarBestia(reglas); if (!uuid) return;
          const doc = await fromUuid(uuid).catch(() => null); if (!doc) return;
          if (formas.some(f => f.uuid === doc.uuid)) return ui.notifications.info(`${doc.name} ya está en la lista.`);
          const d = datosForma(doc);
          if (b.dataset.cambiar !== undefined) formas[Number(b.dataset.cambiar)] = d; else formas.push(d);
          cambiado = true; return repintar();
        }
        if (b.dataset.carpeta !== undefined) {
          const id = raiz.querySelector("select[name=carpeta]")?.value;
          const f = game.folders.get(id); if (!f) return;
          formas = (f.contents ?? []).filter(a => a.type === "npc").map(datosForma);
          cambiado = true; return repintar();
        }
      });
    },
    buttons: [
      { action: "guardar", label: "Guardar", icon: "fa-solid fa-check", default: true },
      { action: "deshacer", label: "Deshacer el último cambio", icon: "fa-solid fa-rotate-left" },
      { action: "cancelar", label: "Cancelar", icon: "fa-solid fa-xmark" }
    ],
    rejectClose: false
  });
  if (accion === "deshacer") { await deshacerFormas(actor); return true; }
  if (accion !== "guardar" || !cambiado) return false;
  if (!game.user.isGM && formas.length > reglas.conocidas) formas = formas.slice(0, reglas.conocidas);
  await guardarFormas(actor, formas, game.user.isGM ? "mano" : "elegidas");
  if (game.user.isGM) await prepararFormas(actor);
  else if (gmActivo()) game.socket.emit(`module.${MOD}`, { formas: "preparar", actorUuid: actor.uuid });
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), whisper: [...new Set([game.user.id, ...susurroDM()])],
    content: `<p><b>${esc(actor.name)}</b> conoce estas formas salvajes: ${formas.map(f => `${esc(f.nombre)} (VD ${textoCR(f.cr)})`).join(", ") || "ninguna"}.</p><p><button type="button" data-ecos-formas="deshacer" data-actor="${actor.uuid}"><i class="fa-solid fa-rotate-left"></i> Deshacer</button> <button type="button" data-ecos-formas="abrir" data-actor="${actor.uuid}"><i class="fa-solid fa-paw"></i> Cambiar</button></p>` });
  return true;
}

/* ---------- Transformarse ---------- */

/** Ventana con solo las formas del druida. Devuelve el UUID, «otra» (DM: buscador del sistema) o null. */
export async function elegirFormaParaUsar(actor) {
  const reglas = reglasDe(actor);
  const formas = formasDe(actor);
  let elegida = null;
  const tarjetas = formas.map(f => {
    const u = formaUsable(f, reglas);
    return `<button type="button" class="ecos-fs-carta ${u.ok ? "" : "no"}" ${u.ok ? `data-forma="${esc(f.uuid)}"` : 'disabled aria-disabled="true"'} data-tooltip="${esc(u.ok ? `Transformarse en ${f.nombre}` : u.motivo)}"><img src="${esc(f.img || "icons/svg/mystery-man.svg")}" alt=""><b>${esc(f.nombre)}</b><small>VD ${textoCR(f.cr)}${u.ok ? "" : ` · ${esc(u.motivo)}`}</small></button>`;
  }).join("");
  const botones = [{ action: "cambiar", label: "Cambiar mis formas", icon: "fa-solid fa-paw" }];
  if (game.user.isGM) botones.push({ action: "otra", label: "Otra bestia (a mano)", icon: "fa-solid fa-magnifying-glass" });
  botones.push({ action: "cancelar", label: "Cancelar", icon: "fa-solid fa-xmark", default: true });
  const accion = await foundry.applications.api.DialogV2.wait({
    window: { title: `Forma salvaje · ${actor.name}`, icon: "fa-solid fa-paw" },
    position: { width: 520 },
    content: `<p>Elige una de sus formas (VD máximo ${textoCR(reglas.crMax)}).</p><div class="ecos-fs-cartas">${tarjetas}</div>`,
    render: (_ev, dialogo) => {
      (dialogo.element ?? dialogo).querySelector(".ecos-fs-cartas")?.addEventListener("click", ev => {
        const b = ev.target.closest("[data-forma]"); if (!b) return;
        ev.preventDefault(); elegida = b.dataset.forma; dialogo.close();
      });
    },
    buttons: botones,
    rejectClose: false
  });
  if (elegida) return elegida;
  if (accion === "otra") return "otra";
  if (accion === "cambiar") { await abrirFormas(actor); return null; }
  return null;
}

const puedeTransformarLocal = () => game.user.isGM || (game.settings.get("dnd5e", "allowPolymorphing") && game.user.can("ACTOR_CREATE"));

async function hacerTransformacion(actor, fuenteUuid, activity) {
  const fuente = await fromUuid(fuenteUuid).catch(() => null);
  if (!fuente) { ui.notifications.warn("No encontré la ficha de esa forma."); return false; }
  const ajustes = activity?.settings ?? undefined;
  const r = await actor.transformInto(fuente, ajustes);
  if (r === null) return false;
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<p><b>${esc(actor.name)}</b> toma la forma de <b>${esc(fuente.name)}</b> (VD ${textoCR(fuente.system?.details?.cr)}).</p><p><button type="button" data-ecos-formas="volver" data-original="${actor.id}"><i class="fa-solid fa-rotate-left"></i> Volver a su forma</button></p>` });
  return true;
}

/** Transforma con los permisos que haya: si el jugador no puede crear fichas, lo hace el DM por el socket. */
export async function transformar(actor, fuenteUuid, activity) {
  if (puedeTransformarLocal()) return hacerTransformacion(actor, fuenteUuid, activity);
  if (!gmActivo()) { ui.notifications.warn("Para transformarte hace falta que el DM esté conectado (los jugadores no pueden crear fichas en este mundo)."); return false; }
  game.socket.emit(`module.${MOD}`, { formas: "transformar", actorUuid: actor.uuid, fuente: fuenteUuid, item: activity?.item?.uuid ?? null, activity: activity?.id ?? null });
  return true;
}

async function volverForma(idOriginal) {
  const transformado = game.actors.find(a => a.getFlag("dnd5e", "isPolymorphed") && a.getFlag("dnd5e", "originalActor") === idOriginal);
  if (!transformado) return ui.notifications.info("Ya está en su forma normal.");
  if (game.user.isGM || transformado.isOwner && game.user.can("ACTOR_CREATE")) return transformado.revertOriginalForm();
  if (!gmActivo()) return ui.notifications.warn("Para volver a su forma hace falta que el DM esté conectado.");
  game.socket.emit(`module.${MOD}`, { formas: "volver", original: idOriginal });
}

const aplica = activity => !!activity?.actor && esFormaSalvaje(activity.item) && (esDruida(activity.actor) || formasDe(activity.actor).length > 0);

/** Antes de usar Forma salvaje: elige entre sus formas (o las elige por primera vez). */
async function antesDeUsar(activity) {
  const actor = activity.actor;
  if (!formasDe(actor).length) {
    await abrirFormas(actor, { motivo: "Antes de transformarte, elige las bestias que conoces." });
    if (!formasDe(actor).length) return null;
  }
  return elegirFormaParaUsar(actor);
}

function parchearTransform() {
  const C = CONFIG.DND5E?.activityTypes?.transform?.documentClass;
  const proto = C?.prototype;
  if (!proto || proto.ecosFormas) return;
  const base = Object.getPrototypeOf(proto);
  const usar = proto.use, finalizar = proto._finalizeUsage, ocultar = proto.shouldHideChatButton;
  proto.use = async function (usage = {}, dialog = {}, message = {}) {
    if (!aplica(this) || SIN_FORMAS.has(claveAct(this))) { SIN_FORMAS.delete(claveAct(this)); return usar.call(this, usage, dialog, message); }
    // Una actividad que ya apunta a una forma concreta («Forma: Perro lunar») transforma directo en ella.
    const directa = !this.transform?.mode && this.availableProfiles?.length === 1 ? this.availableProfiles[0].uuid : null;
    const uuid = directa || await antesDeUsar(this);
    if (!uuid) return null;
    if (uuid === "otra") return usar.call(this, usage, dialog, message);
    ELEGIDAS.set(claveAct(this), uuid);
    try {
      const r = await usar.call(this, usage, dialog, message);
      if (!r) ELEGIDAS.delete(claveAct(this));
      return r;
    } catch (err) { ELEGIDAS.delete(claveAct(this)); throw err; }
  };
  proto._finalizeUsage = async function (config, results) {
    const uuid = ELEGIDAS.get(claveAct(this));
    if (!uuid) return finalizar.call(this, config, results);
    ELEGIDAS.delete(claveAct(this));
    const banderas = { "flags.dnd5e.transform.uuid": uuid, [`flags.${MOD}.formaAuto`]: true };
    if (results?.message instanceof ChatMessage) await results.message.update(banderas);
    else if (results?.message) for (const [k, v] of Object.entries(banderas)) foundry.utils.setProperty(results.message, k, v);
    await base._finalizeUsage.call(this, config, results);
    await transformar(this.actor, uuid, this);
  };
  proto.shouldHideChatButton = function (button, message) {
    if (button?.dataset?.action === "transformActor" && message?.getFlag?.(MOD, "formaAuto")) return true;
    return ocultar.call(this, button, message);
  };
  proto.ecosFormas = true;
}

/* ---------- Subir de nivel ---------- */

/** Tras subir de nivel: si le tocan más formas o un VD mayor, abre la ventana. */
export async function revisarSubida(actor) {
  if (!actor?.isOwner) return;
  const reglas = reglasDe(actor);
  if (!reglas.conocidas) return;
  const d = actor.getFlag(MOD, F) ?? {};
  const formas = d.formas ?? [];
  const faltan = reglas.conocidas - formas.length;
  const subeCR = reglas.crMax > (Number(d.crVisto) || 0) && formas.length > 0;
  if (faltan <= 0 && !subeCR) return;
  const partes = [];
  if (faltan > 0) partes.push(`puede conocer ${reglas.conocidas} formas y tiene ${formas.length}: elige ${faltan === 1 ? "la que falta" : `las ${faltan} que faltan`}`);
  if (subeCR) partes.push(`su VD máximo sube a ${textoCR(reglas.crMax)}: puede cambiar alguna por una bestia más fuerte`);
  const guardado = await abrirFormas(actor, { motivo: `${actor.name} llegó al nivel ${reglas.nivel} de druida: ${partes.join("; ")}.` });
  if (!guardado) await actor.setFlag(MOD, F, { ...d, formas, crVisto: reglas.crMax, conocidasVisto: reglas.conocidas });
}

const PENDIENTES = new Map();
function programarRevision(actor) {
  if (!actor) return;
  clearTimeout(PENDIENTES.get(actor.id));
  // Plutonium sigue con su ventana unos instantes: se espera a que termine de escribir la ficha.
  PENDIENTES.set(actor.id, setTimeout(() => { PENDIENTES.delete(actor.id); revisarSubida(actor).catch(err => console.error(`${MOD} | formas salvajes`, err)); }, 2500));
}

/* ---------- Al cargar (DM) ---------- */

async function detectarExistentes() {
  const avisos = [];
  for (const actor of game.actors.filter(a => a.type === "character" && esDruida(a))) {
    if (formasDe(actor).length) { await prepararFormas(actor, { avisar: true }); continue; }
    let formas = [];
    // 1) Perfiles de Forma salvaje que ya apuntan a fichas concretas.
    for (const it of actor.items.filter(esFormaSalvaje)) {
      for (const act of it.system?.activities?.values?.() ?? []) {
        for (const p of act.profiles ?? []) if (p.uuid) { const doc = await fromUuid(p.uuid).catch(() => null); if (doc && !formas.some(f => f.uuid === doc.uuid)) formas.push(datosForma(doc)); }
      }
    }
    // 2) Una carpeta con su nombre y sus bestias.
    let origen = "perfiles";
    if (!formas.length) {
      const id = carpetaDeFormas(actor.name, carpetasMundo());
      const f = id ? game.folders.get(id) : null;
      if (f) { formas = (f.contents ?? []).filter(a => a.type === "npc").map(datosForma); origen = `carpeta «${f.name}»`; }
    }
    if (!formas.length) { avisos.push(`<li><b>${esc(actor.name)}</b>: no encontré sus formas. <button type="button" data-ecos-formas="abrir" data-actor="${actor.uuid}"><i class="fa-solid fa-paw"></i> Asignar a mano</button></li>`); continue; }
    await guardarFormas(actor, formas, "auto");
    const { embellecidas } = await prepararFormas(actor, { avisar: false });
    avisos.push(`<li><b>${esc(actor.name)}</b>: ${formas.map(f => `${esc(f.nombre)} (VD ${textoCR(f.cr)})`).join(", ")}, tomadas de ${esc(origen)}${embellecidas.length ? `; ${embellecidas.length} token(s) con anillo lunar` : ""}. <button type="button" data-ecos-formas="deshacer" data-actor="${actor.uuid}"><i class="fa-solid fa-rotate-left"></i> Deshacer</button>${embellecidas.length ? ` <button type="button" data-ecos-formas="quitar-anillo" data-ids="${embellecidas.join(",")}">Quitar anillos</button>` : ""} <button type="button" data-ecos-formas="abrir" data-actor="${actor.uuid}">A mano</button></li>`);
  }
  if (avisos.length) await ChatMessage.create({ whisper: susurroDM(), content: `<p><b>Formas salvajes</b>: el menú de Forma salvaje ahora ofrece solo las formas de cada druida.</p><ul>${avisos.join("")}</ul>` });
}

/* ---------- Permisos de imagen y token para jugadores ---------- */

export async function permisosToken(activar) {
  if (!soyGMActivo()) return;
  const actuales = foundry.utils.deepClone(game.permissions ?? game.settings.get("core", "permissions") ?? {});
  if (activar) {
    const { nuevos, antes } = permisosConJugador(actuales, PERMISOS_TOKEN, CONST.USER_ROLES.PLAYER);
    if (!Object.keys(leer("jugadoresTokenAntes", {}) ?? {}).length) await game.settings.set(MOD, "jugadoresTokenAntes", antes);
    await game.settings.set("core", "permissions", nuevos);
  } else {
    const antes = leer("jugadoresTokenAntes", {}) ?? {};
    if (!Object.keys(antes).length) return;
    await game.settings.set("core", "permissions", { ...actuales, ...antes });
    await game.settings.set(MOD, "jugadoresTokenAntes", {});
  }
}

/* ---------- Socket y clics ---------- */

async function socket(d) {
  if (!d?.formas) return;
  if (!soyGMActivo()) return;
  const actor = d.actorUuid ? await fromUuid(d.actorUuid).catch(() => null) : null;
  if (d.formas === "preparar" && actor) return prepararFormas(actor);
  if (d.formas === "transformar" && actor) {
    const item = d.item ? await fromUuid(d.item).catch(() => null) : null;
    return hacerTransformacion(actor, d.fuente, item?.system?.activities?.get?.(d.activity));
  }
  if (d.formas === "volver") {
    const t = game.actors.find(a => a.getFlag("dnd5e", "isPolymorphed") && a.getFlag("dnd5e", "originalActor") === d.original);
    return t?.revertOriginalForm();
  }
}

async function clic(ev) {
  const b = ev.target.closest?.("[data-ecos-formas]"); if (!b) return;
  ev.preventDefault(); ev.stopPropagation();
  const que = b.dataset.ecosFormas;
  const actor = b.dataset.actor ? await fromUuid(b.dataset.actor).catch(() => null) : null;
  if (que === "abrir") return abrirFormas(actor ?? canvas.tokens?.controlled?.[0]?.actor ?? game.user.character);
  if (que === "deshacer" && actor) return actor.isOwner ? deshacerFormas(actor) : null;
  if (que === "volver") return volverForma(b.dataset.original);
  if (que === "quitar-anillo" && game.user.isGM) {
    let n = 0;
    for (const id of String(b.dataset.ids ?? "").split(",").filter(Boolean)) if (await quitarEmbellecido(game.actors.get(id))) n++;
    return ui.notifications.info(`Se quitaron ${n} anillo(s).`);
  }
  if (que === "permisos" && game.user.isGM) return game.settings.set(MOD, "jugadoresToken", b.dataset.valor === "si");
}

if (globalThis.Hooks) {
  Hooks.once("init", () => {
    try {
      game.settings.register(MOD, "jugadoresToken", {
        name: "Jugadores: cambiar su imagen y su token",
        hint: "Da al rol Jugador permiso para buscar y subir archivos y configurar tokens, para que cada uno cambie la imagen de su ficha y su token o use Tokenizer. Al apagarlo vuelven los permisos de antes.",
        scope: "world", config: true, type: Boolean, default: false,
        onChange: v => permisosToken(!!v).catch(err => console.error(`${MOD} | permisos de token`, err))
      });
      game.settings.register(MOD, "jugadoresTokenAntes", { scope: "world", config: false, type: Object, default: {} });
      game.settings.register(MOD, "jugadoresTokenMigrado", { scope: "world", config: false, type: Boolean, default: false });
    } catch { /* ya registrado */ }
  });
  Hooks.once("ready", () => {
    if (game.system?.id !== "dnd5e") return;
    parchearTransform();
    game.socket.on(`module.${MOD}`, d => { socket(d).catch(err => console.error(`${MOD} | formas salvajes`, err)); });
    document.addEventListener("click", ev => { clic(ev).catch(err => console.error(`${MOD} | formas salvajes`, err)); }, true);
    const api = game.modules.get(MOD)?.api;
    if (api) api.formasSalvajes = { abrir: abrirFormas, elegir: elegirFormaParaUsar, preparar: prepararFormas, revisarSubida, reglas: reglasDe, formas: formasDe, permisosToken };
    if (!soyGMActivo()) return;
    detectarExistentes().catch(err => console.error(`${MOD} | formas salvajes`, err));
    // Pedido del autor (24-dic): todos los jugadores pueden cambiar su imagen y su token. Una vez; se apaga en el ajuste o con el botón.
    if (!leer("jugadoresTokenMigrado", true)) {
      Promise.resolve().then(async () => {
        await game.settings.set(MOD, "jugadoresTokenMigrado", true);
        await game.settings.set(MOD, "jugadoresToken", true);
        await ChatMessage.create({ whisper: susurroDM(), content: `<p><b>Jugadores y sus tokens</b>: el rol Jugador ya puede cambiar la imagen de su ficha y su token y usar Tokenizer (permisos de buscar y subir archivos y configurar tokens). Cada uno solo edita las fichas de las que es dueño.</p><p><button type="button" data-ecos-formas="permisos" data-valor="no"><i class="fa-solid fa-rotate-left"></i> Revertir</button> <button type="button" data-ecos-formas="permisos" data-valor="si">Volver a darlos</button></p>` });
      }).catch(err => console.warn(`${MOD} | permisos de token`, err));
    }
  });
  // Forma salvaje de otro tipo (por ejemplo, importada sin actividad de transformación): se elige después de usarla.
  Hooks.on("dnd5e.postUseActivity", activity => {
    if (activity?.type === "transform" || !aplica(activity)) return;
    antesDeUsar(activity).then(uuid => {
      if (uuid === "otra") return ui.notifications.info("Usa el buscador de la hoja para elegir otra bestia.");
      if (uuid) return transformar(activity.actor, uuid, activity);
    }).catch(err => console.error(`${MOD} | formas salvajes`, err));
  });
  // Subir de nivel: Plutonium o la flecha de la hoja cambian los niveles de la clase (o crean la clase o el círculo).
  Hooks.on("updateItem", (item, cambios, _o, userId) => {
    if (userId !== game.user.id || item?.type !== "class" || !foundry.utils.hasProperty(cambios ?? {}, "system.levels")) return;
    if (datosDruida([item]).nivel) programarRevision(item.actor);
  });
  Hooks.on("createItem", (item, _o, userId) => {
    if (userId !== game.user.id || !["class", "subclass"].includes(item?.type) || !item.actor) return;
    if (esDruida(item.actor)) programarRevision(item.actor);
  });
}
