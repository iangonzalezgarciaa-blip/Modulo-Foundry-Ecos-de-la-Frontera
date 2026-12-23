/**
 * Buscar NPC por tablero (pedido del autor, 12-dic-2026). En el directorio de Actores, al escribir el nombre de un
 * tablero (o de su carpeta de tableros) salen también los NPC que pueden aparecer ahí. No hay etiquetas nuevas: se
 * usa el sistema de carpetas del autor. Una tabla enlaza cada tablero con carpetas de Actores (y, si hace falta, con
 * NPC sueltos); la búsqueda normal por nombre sigue igual y esto se suma.
 *
 * Reglas del módulo: la tabla se edita a mano (botón «Tableros» del directorio), «Sugerir» solo propone (nada se guarda
 * hasta «Guardar»), cada guardado avisa en el chat al DM y trae «Deshacer».
 */
const MOD = "ecos-frontera";
const AJUSTE = "mapaTableros";
const MIN_CONSULTA = 3;

/** Minúsculas, sin acentos ni signos de más. Puro. */
export const norm = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Enlaces de partida (solo si el DM aún no ha guardado nada). Clave = nombre de tablero o de su carpeta de tableros;
 * `carpetas` = carpetas de Actores. El DM lo corrige en el editor.
 */
export const MAPA_INICIAL = {
  "bar de garrick": { carpetas: ["La posada de Garrick", "La red de Garrick"] },
  "tablero centro": { carpetas: ["La plaza del mercado", "Mercadillo de Arcegris", "Puesto de guardia y Embajada", "La panadería y el horno", "La clínica de Nessa", "Comunes (cualquier zona)"] },
  "tablero muro": { carpetas: ["Puesto de guardia y Embajada", "La torre de vigilancia", "Comunes (cualquier zona)"] },
  "mercadillo de arcegris": { carpetas: ["Mercadillo de Arcegris", "La plaza del mercado"] },
  "mapa de leñerias": { carpetas: ["La leñería y serrería Holt"] },
  "leñerias holt": { carpetas: ["La leñería y serrería Holt"] },
  "torre de orlan": { carpetas: ["La torre de vigilancia"] },
  "bosque salvaje": { carpetas: ["Bosque y Pradera", "El bosque despierto", "Bestias del valle", "Hadas y Espíritus"] },
  "tablero rio": { carpetas: ["Pantano y Agua", "El vado y el embarcadero"] },
  "rio combat": { carpetas: ["Pantano y Agua", "El vado y el embarcadero"] },
  "bosque combat": { carpetas: ["Bosque y Pradera", "El bosque despierto", "Bestias del valle"] },
  "bosque intermedio": { carpetas: ["Bosque y Pradera", "El bosque despierto", "Bestias del valle"] },
  "camino bosque combat": { carpetas: ["Bosque y Pradera", "Caminos y forasteros", "Gente peligrosa"] },
  "el bosque": { carpetas: ["Bosque y Pradera", "El bosque despierto", "Bestias del valle"] },
  "paisaje bosque": { carpetas: ["Bosque y Pradera", "El bosque despierto", "Bestias del valle"] },
  "baboon maps": { carpetas: ["El Nido Alto", "Los Uhrak del Nido Alto"] },
  "galerias": { carpetas: ["Bajo tierra", "Cavernas y Subsuelo"] },
  "canteras; galerias profundas y vetas": { carpetas: ["La cantera del noroeste", "Bajo tierra", "Cavernas y Subsuelo"] },
  "caminos": { carpetas: ["Caminos y forasteros", "Gente peligrosa"] },
  "remanso del cambista": { carpetas: ["Mercadillo de Arcegris", "Caminos y forasteros"] },
  "cuevas subterraneas": { carpetas: ["Cavernas y Subsuelo", "Bajo tierra"] },
  // Tableros de combate por crear (el DM los nombra así cuando los haga; la búsqueda ya los conoce).
  "pradera combat": { carpetas: ["Bestias del valle", "La granja Roan", "La granja Kael", "La granja Cole", "Los molinos", "Los bordes del valle", "Comunes (cualquier zona)"] },
  "pantano combat": { carpetas: ["Pantano y Agua", "Hadas y Espíritus"] },
  "montana combat": { carpetas: ["Montaña y Ártico", "Los Juramentados del Hielo"] },
  "cementerio combat": { carpetas: ["El campanario y el cementerio", "No-muertos", "La capilla de la Llama Serena"] },
  "vado combat": { carpetas: ["El vado y el embarcadero", "El lavadero y el canal", "Pantano y Agua"] },
  "casa voss combat": { carpetas: ["La casa Voss y sus tierras", "Gente peligrosa"] }
};

const VACIAS = new Set(["de", "del", "la", "el", "los", "las", "y", "en", "a", "tablero", "mapa", "nivel", "piso", "sector", "combat", "dm", "player"]);
/** Palabras con peso de un nombre: sin acentos, sin plural, sin artículos. Puro. */
export function palabras(s) {
  return norm(s).split(/[^a-z0-9ñ]+/).filter(w => w.length >= 4 && !VACIAS.has(w)).map(w => (w.length >= 5 && w.endsWith("s") ? w.slice(0, -1) : w));
}

/** Escenas que responden a la consulta: su nombre o el de su carpeta contiene lo escrito. Puro. */
export function escenasQueCoinciden(consulta, escenas) {
  const q = norm(consulta);
  if (q.length < MIN_CONSULTA) return [];
  return (escenas ?? []).filter(e => norm(e.name).includes(q) || norm(e.carpeta).includes(q));
}

/**
 * Qué actores mostrar además de los que ya coinciden por nombre. Puro.
 * @param {string} consulta
 * @param {{name, carpeta}[]} escenas
 * @param {Object<string,{carpetas?:string[], actores?:string[]}>} mapa
 * @param {{id, name, cadena:string[]}[]} actores   `cadena` = nombres de su carpeta y de las carpetas madre
 * @returns {Set<string>} ids
 */
export function actoresDeConsulta(consulta, escenas, mapa, actores) {
  const q = norm(consulta);
  const ids = new Set();
  if (q.length < MIN_CONSULTA) return ids;
  const carpetas = new Set(), sueltos = new Set();
  for (const e of escenasQueCoinciden(consulta, escenas)) {
    // 23-dic: si el tablero tiene su propio enlace, manda ese; el de su carpeta solo cubre los tableros sin enlace propio
    // (antes «relevo quemado» sumaba todo lo de la carpeta «caminos»).
    const propia = mapa?.[norm(e.name)];
    for (const clave of propia ? [norm(e.name)] : [norm(e.carpeta)]) {
      const m = clave && mapa?.[clave];
      for (const c of m?.carpetas ?? []) carpetas.add(norm(c));
      for (const a of m?.actores ?? []) sueltos.add(norm(a));
    }
  }
  for (const [clave, m] of Object.entries(mapa ?? {})) { // tableros enlazados aunque todavía no existan como escena
    if (!norm(clave).includes(q)) continue;
    for (const c of m?.carpetas ?? []) carpetas.add(norm(c));
    for (const a of m?.actores ?? []) sueltos.add(norm(a));
  }
  for (const a of actores ?? []) {
    const cadena = (a.cadena ?? []).map(norm);
    if (cadena.some(c => carpetas.has(c)) || sueltos.has(norm(a.name))) ids.add(a.id);
    else if (cadena.some(c => c.includes(q))) ids.add(a.id); // escribir «posada» también trae la carpeta «La posada de Garrick»
  }
  return ids;
}

/**
 * Propuestas para tableros sin enlace: carpetas de Actores que comparten una palabra con el tablero o con su carpeta
 * («Bar de garrick» ↔ «La posada de Garrick»; «torre de orlan» ↔ «La torre de vigilancia»). Solo propone. Puro.
 * @returns {Object<string,{carpetas:string[]}>}  clave = nombre normalizado del tablero
 */
export function sugerirMapa(escenas, carpetasActores, mapa = {}) {
  const out = {};
  for (const e of escenas ?? []) {
    const clave = norm(e.name);
    if (!clave || mapa[clave] || mapa[norm(e.carpeta)] || out[clave]) continue;
    const mias = new Set([...palabras(e.name), ...palabras(e.carpeta)]);
    if (!mias.size) continue;
    const hay = [...new Set(carpetasActores ?? [])].filter(c => palabras(c).some(w => mias.has(w)));
    if (hay.length) out[clave] = { carpetas: hay };
  }
  return out;
}

/** Cadena de nombres de carpeta de un documento (la suya y las madres). */
export function cadenaCarpetas(doc) {
  const out = [];
  for (let f = doc?.folder, n = 0; f && n < 20; f = f.folder, n++) out.push(f.name);
  return out;
}

const leer = () => {
  try {
    const t = game.settings.get(MOD, AJUSTE);
    return t ? JSON.parse(t) : null;
  } catch { return null; }
};
const mapaActual = () => leer() ?? foundry.utils.deepClone(MAPA_INICIAL);
const escenasMundo = () => Array.from(game.scenes ?? []).map(s => ({ name: s.name, carpeta: s.folder?.name ?? "" }));
const carpetasActores = () => [...new Set(Array.from(game.folders ?? []).filter(f => f.type === "Actor").map(f => f.name))].sort((a, b) => a.localeCompare(b, "es"));
const esc = s => foundry.utils.escapeHTML?.(String(s)) ?? String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function guardar(nuevo, antes) {
  await game.settings.set(MOD, AJUSTE, JSON.stringify(nuevo));
  const n = Object.keys(nuevo).length;
  await ChatMessage.create({
    whisper: ChatMessage.getWhisperRecipients("GM").map(u => u.id),
    content: `<p><b>Buscar NPC por tablero:</b> guardados ${n} tableros enlazados con sus carpetas de Actores. Escribe el nombre de un tablero en la búsqueda del directorio de Actores para ver quién puede aparecer ahí.</p><p><button type="button" data-ecos-tableros-deshacer><i class="fa-solid fa-rotate-left"></i> Deshacer</button></p>`,
    flags: { [MOD]: { tablerosAntes: antes ? JSON.stringify(antes) : "" } }
  });
  ui.actors?.render?.();
}

/** Editor: elegir un tablero, marcar sus carpetas de Actores, añadir NPC sueltos. Todo a mano; «Sugerir» solo rellena. */
export async function editarTableros() {
  if (!game.user?.isGM) return;
  const original = leer();
  const trabajo = foundry.utils.deepClone(original ?? MAPA_INICIAL);
  const escenas = escenasMundo();
  const carpetas = carpetasActores();
  const claves = new Map(); // clave normalizada → etiqueta
  for (const e of escenas) {
    if (e.carpeta) claves.set(norm(e.carpeta), `📁 ${e.carpeta} (todos sus tableros)`);
  }
  for (const e of escenas) claves.set(norm(e.name), e.carpeta ? `${e.name}  ·  ${e.carpeta}` : e.name);
  for (const k of Object.keys(trabajo)) if (!claves.has(k)) claves.set(k, `⏳ ${k} (tablero por crear)`);
  const opciones = [...claves.entries()].sort((a, b) => a[1].localeCompare(b[1], "es"));
  const contenido = `<div class="ecos-tableros">
    <p>Elige un tablero (o una carpeta de tableros) y marca qué carpetas de Actores pueden aparecer ahí. Después, en el directorio de Actores, escribir el nombre del tablero muestra esos NPC.</p>
    <p><label>Tablero: <select name="clave">${opciones.map(([k, t]) => `<option value="${esc(k)}">${esc(t)}</option>`).join("")}</select></label>
    <button type="button" data-sugerir><i class="fa-solid fa-wand-magic-sparkles"></i> Sugerir los que faltan</button>
    <button type="button" data-deshacer-guardado><i class="fa-solid fa-rotate-left"></i> Deshacer último guardado</button></p>
    <p><label>Añadir un tablero por crear: <input type="text" name="nuevo" placeholder="p. ej. Desierto Combat"></label> <button type="button" data-nuevo><i class="fa-solid fa-plus"></i> Añadir</button></p>
    <div data-carpetas style="max-height:260px;overflow:auto;border:1px solid var(--color-border-light-2,#888);padding:4px 8px"></div>
    <p><label>NPC sueltos (uno por línea, nombre exacto):<br><textarea name="actores" rows="3" style="width:100%"></textarea></label></p>
    <p data-estado style="opacity:.8"></p></div>`;
  // Auditoría 23-dic: «render» solo es opción de DialogV2.wait; con «new DialogV2» se engancha como evento.
  const iniciar = dialog => {
      const el = dialog.element;
      const sel = el.querySelector("[name=clave]"), caja = el.querySelector("[data-carpetas]"), ta = el.querySelector("[name=actores]"), estado = el.querySelector("[data-estado]");
      let clave = sel.value;
      const volcar = () => {
        const m = trabajo[clave] ?? {};
        const marcadas = new Set((m.carpetas ?? []).map(norm));
        caja.innerHTML = carpetas.map(c => `<label style="display:block"><input type="checkbox" value="${esc(c)}" ${marcadas.has(norm(c)) ? "checked" : ""}> ${esc(c)}</label>`).join("");
        ta.value = (m.actores ?? []).join("\n");
      };
      const recoger = () => {
        const cs = [...caja.querySelectorAll("input:checked")].map(i => i.value);
        const as = ta.value.split("\n").map(s => s.trim()).filter(Boolean);
        if (cs.length || as.length) trabajo[clave] = { carpetas: cs, ...(as.length ? { actores: as } : {}) };
        else delete trabajo[clave];
      };
      sel.addEventListener("change", () => { recoger(); clave = sel.value; volcar(); });
      el.querySelector("[data-nuevo]").addEventListener("click", () => {
        const nombre = norm(el.querySelector("[name=nuevo]").value);
        if (!nombre) return;
        recoger();
        if (![...sel.options].some(o => o.value === nombre)) sel.add(new Option(`⏳ ${nombre} (tablero por crear)`, nombre));
        sel.value = nombre; clave = nombre; trabajo[clave] ??= { carpetas: [] }; volcar();
        estado.textContent = "Marca sus carpetas y pulsa Guardar. Cuando crees el tablero con ese nombre, la búsqueda ya lo conoce.";
      });
      el.querySelector("[data-sugerir]").addEventListener("click", () => {
        recoger();
        const prop = sugerirMapa(escenas, carpetas, trabajo);
        const n = Object.keys(prop).length;
        Object.assign(trabajo, prop);
        volcar();
        estado.textContent = n ? `${n} tableros recibieron una propuesta (sin guardar todavía): revísalos uno a uno y pulsa Guardar.` : "No hay más propuestas por nombre.";
      });
      el.querySelector("[data-deshacer-guardado]").addEventListener("click", async () => {
        if (!original) { estado.textContent = "No hay un guardado anterior de esta sesión para deshacer."; return; }
        await game.settings.set(MOD, AJUSTE, JSON.stringify(original));
        for (const k of Object.keys(trabajo)) delete trabajo[k];
        Object.assign(trabajo, foundry.utils.deepClone(original));
        volcar();
        estado.textContent = "Devuelto a como estaba al abrir esta ventana.";
      });
      volcar();
      dialog._ecosRecoger = recoger;
  };
  const dlg = new foundry.applications.api.DialogV2({
    window: { title: "Tableros y NPC", resizable: true },
    position: { width: 560 },
    content: contenido,
    buttons: [
      { action: "guardar", label: "Guardar", icon: "fa-solid fa-floppy-disk", default: true },
      { action: "cerrar", label: "Cerrar sin guardar" }
    ],
    submit: async (resultado, dialog) => {
      if (resultado !== "guardar") return;
      dialog._ecosRecoger?.();
      await guardar(trabajo, original);
    }
  });
  dlg.addEventListener("render", () => iniciar(dlg), { once: true });
  await dlg.render({ force: true });
}

/** Instala la búsqueda ampliada en el directorio de Actores (Foundry 13–14). */
function parchearDirectorio() {
  const Dir = foundry.applications?.sidebar?.tabs?.ActorDirectory;
  const proto = Dir?.prototype;
  if (!proto || proto._ecosTableros) return !!proto;
  const filtro = proto._onSearchFilter, coincide = proto._matchSearchEntries;
  if (typeof filtro !== "function" || typeof coincide !== "function") return false;
  proto._ecosTableros = true;
  proto._onSearchFilter = function (event, query, rgx, html) {
    this._ecosConsulta = query;
    try { return filtro.call(this, event, query, rgx, html); } finally { this._ecosConsulta = undefined; }
  };
  proto._matchSearchEntries = function (query, entryIds, folderIds, autoExpandIds, options) {
    const r = coincide.call(this, query, entryIds, folderIds, autoExpandIds, options);
    try {
      if (!game.user?.isGM) return r;
      const consulta = this._ecosConsulta ?? "";
      if (norm(consulta).length < MIN_CONSULTA) return r;
      const actores = Array.from(game.actors ?? []).map(a => ({ id: a.id, name: a.name, cadena: cadenaCarpetas(a), doc: a }));
      const ids = actoresDeConsulta(consulta, escenasMundo(), mapaActual(), actores);
      for (const a of actores) {
        if (!ids.has(a.id)) continue;
        entryIds.add(a.id);
        for (let f = a.doc.folder, n = 0; f && n < 20; f = f.folder, n++) { folderIds.add(f.id); autoExpandIds.add(f.id); }
      }
    } catch (err) { console.error(`${MOD} | buscar por tablero`, err); }
    return r;
  };
  return true;
}

if (globalThis.Hooks) {
  Hooks.once("init", () => {
    try { game.settings.register(MOD, AJUSTE, { scope: "world", config: false, type: String, default: "" }); } catch (err) { console.error(`${MOD} | ajuste tableros`, err); }
  });
  // El directorio guarda su función de búsqueda al dibujarse (antes de «ready»): hay que parchear en «init», antes de que se dibuje.
  Hooks.once("init", () => {
    try {
      if (parchearDirectorio()) console.log(`${MOD} | búsqueda por tablero activa en el directorio de Actores`);
      else console.warn(`${MOD} | no se pudo ampliar la búsqueda de Actores (cambió el directorio).`);
    } catch (err) { console.error(`${MOD} | parchear búsqueda de Actores`, err); }
  });
  Hooks.once("ready", () => {
    (game.modules.get(MOD).api ??= {}).editarTableros = editarTableros;
    parchearDirectorio();
    try { ui.actors?.render?.({ force: true }); } catch { /* sin directorio */ }
  });
  Hooks.on("renderActorDirectory", (_app, html) => {
    if (!game.user?.isGM) return;
    const raiz = html instanceof HTMLElement ? html : html?.[0];
    if (!raiz || raiz.querySelector("[data-ecos-tableros-editar]")) return;
    const b = document.createElement("button");
    b.type = "button"; b.dataset.ecosTablerosEditar = "1";
    b.innerHTML = `<i class="fa-solid fa-map"></i> Tableros`;
    b.title = "Enlazar tableros con carpetas de NPC (para buscar por tablero)";
    b.addEventListener("click", ev => { ev.preventDefault(); editarTableros().catch(err => console.error(`${MOD} | tableros`, err)); });
    (raiz.querySelector(".header-actions") ?? raiz.querySelector("header") ?? raiz).append(b);
  });
  Hooks.on("renderChatMessageHTML", (msg, html) => {
    const b = html.querySelector?.("[data-ecos-tableros-deshacer]");
    if (!b) return;
    if (!game.user.isGM || msg.getFlag(MOD, "tablerosDeshecho")) return b.closest("p")?.remove() ?? b.remove();
    b.addEventListener("click", async ev => {
      ev.preventDefault();
      try {
        const antes = msg.getFlag(MOD, "tablerosAntes");
        await game.settings.set(MOD, AJUSTE, antes ?? "");
        await msg.update({ content: `${msg.content}<p><i>Deshecho por el DM.</i></p>`, [`flags.${MOD}.tablerosDeshecho`]: true });
        ui.actors?.render?.();
      } catch (err) { console.error(`${MOD} | deshacer tableros`, err); }
    });
  });
}
