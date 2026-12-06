/**
 * Unidades de combate · Fase 1
 * Organiza tokens reales por escena. No sustituye Combatants ni altera el orden nativo.
 * Cada miembro conserva su Actor, token, turno, recursos y automatizaciones.
 */
const MOD = "ecos-frontera";
const FLAG = "unidadesCombate";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const lista = x => Array.from(x?.contents ?? x ?? []);

export function normalizarUnidades(valor) {
  const ids = new Set(), miembrosAsignados = new Set(), resultado = [];
  for (const [i, u] of (Array.isArray(valor) ? valor : []).entries()) {
    const id = String(u?.id ?? `unidad-${i + 1}`).slice(0, 64);
    if (ids.has(id)) continue;
    ids.add(id);
    const solicitados = [...new Set((Array.isArray(u?.miembros) ? u.miembros : [])
      .filter(x => typeof x === "string" && x.startsWith("Scene.") && x.includes(".Token.")))];
    const miembros = solicitados.filter(uuid => {
      if (miembrosAsignados.has(uuid)) return false;
      miembrosAsignados.add(uuid);
      return true;
    });
    const nombre = String(u?.nombre ?? `Escuadra ${String.fromCharCode(65 + i)}`).trim().slice(0, 60) || `Escuadra ${i + 1}`;
    const lider = typeof u?.lider === "string" && miembros.includes(u.lider) ? u.lider : (miembros[0] ?? "");
    resultado.push({ id, nombre, lider, miembros, activacion: "individual" });
  }
  return resultado;
}

/** Mueve tokens a una sola unidad; elimina la pertenencia previa para evitar duplicados. */
export function asignarMiembros(unidades, unidadId, uuids) {
  const base = normalizarUnidades(unidades), destino = base.find(u => u.id === unidadId);
  if (!destino) return base;
  const nuevos = [...new Set((uuids ?? []).filter(x => typeof x === "string" && x.startsWith("Scene.") && x.includes(".Token.")))];
  for (const u of base) if (u.id !== unidadId) u.miembros = u.miembros.filter(uuid => !nuevos.includes(uuid));
  destino.miembros = [...new Set([...destino.miembros, ...nuevos])];
  if (!destino.lider && destino.miembros.length) destino.lider = destino.miembros[0];
  return base;
}

export function quitarMiembro(unidades, unidadId, uuid) {
  return normalizarUnidades(unidades).map(u => {
    if (u.id !== unidadId) return u;
    u.miembros = u.miembros.filter(x => x !== uuid);
    if (u.lider === uuid) u.lider = u.miembros[0] ?? "";
    return u;
  });
}

export function resumenIniciativa(combatants) {
  const presentes = (combatants ?? []).filter(c => c?.actor);
  if (!presentes.length) return { estado: "sin-combatientes", iniciativa: null, total: 0 };
  const valores = presentes.map(c => c.initiative).filter(v => v !== null && v !== undefined).map(Number);
  if (!valores.length) return { estado: "pendiente", iniciativa: null, total: presentes.length };
  if (valores.length !== presentes.length) return { estado: "parcial", iniciativa: null, total: presentes.length, tirados: valores.length };
  const distintos = [...new Set(valores)];
  return distintos.length === 1
    ? { estado: "comun", iniciativa: distintos[0], total: presentes.length }
    : { estado: "mixta", iniciativa: null, valores: distintos.sort((a, b) => b - a), total: presentes.length };
}

const escenaActual = () => canvas?.scene ?? null;
function leerUnidades(escena = escenaActual()) {
  return normalizarUnidades(escena?.getFlag?.(MOD, FLAG) ?? []);
}
async function guardarUnidades(unidades, escena = escenaActual()) {
  if (!escena || !game.user.isGM) return false;
  await escena.setFlag(MOD, FLAG, normalizarUnidades(unidades));
  return true;
}
function uuidCombatiente(c) {
  return c?.token?.uuid ?? c?.token?.document?.uuid ?? c?.tokenUuid ??
    (c?.sceneId && c?.tokenId ? `Scene.${c.sceneId}.Token.${c.tokenId}` : "");
}
function combatientesDe(unidad, combat = game.combat) {
  if (!combat || !unidad) return [];
  const miembros = new Set(unidad.miembros);
  return lista(combat.combatants).filter(c => miembros.has(uuidCombatiente(c)));
}
function tokenDoc(uuid, escena = escenaActual()) {
  if (!uuid || !escena) return null;
  return lista(escena.tokens).find(t => t.uuid === uuid) ?? null;
}

export function unidadDeToken(token) {
  const doc = token?.document ?? token;
  if (!doc?.uuid) return null;
  return leerUnidades().find(u => u.miembros.includes(doc.uuid)) ?? null;
}

export async function asignarTokenAUnidad(token, unidadId) {
  if (!game.user.isGM) return false;
  const doc = token?.document ?? token;
  if (!doc?.uuid || !escenaActual()) return false;
  const unidades = asignarMiembros(leerUnidades(), unidadId, [doc.uuid]);
  const ok = await guardarUnidades(unidades);
  if (ok) ui.notifications.info(`${doc.name} quedó en ${unidades.find(u => u.id === unidadId)?.nombre ?? "la unidad"}.`);
  return ok;
}

/** Selector rápido desde la tarjeta de Acciones del token seleccionado. */
export async function abrirSelectorUnidad(token) {
  if (!game.user.isGM) return;
  const doc = token?.document ?? token;
  if (!doc?.uuid || doc.parent?.id !== escenaActual()?.id) {
    return ui.notifications.warn("Selecciona un token de la escena actual.");
  }
  if (doc.actor?.type !== "npc") return ui.notifications.warn("En esta primera etapa, las escuadras automáticas admiten PNJ. Los personajes jugadores se incorporarán mediante aceptación voluntaria.");
  const unidades = leerUnidades();
  const actual = unidades.find(u => u.miembros.includes(doc.uuid));
  const opciones = unidades.map(u => `<option value="${esc(u.id)}" ${actual?.id === u.id ? "selected" : ""}>${esc(u.nombre)} (${u.miembros.length})</option>`).join("");
  const { DialogV2 } = foundry.applications.api;
  const resultado = await DialogV2.wait({
    window: { title: `Asignar a escuadra · ${doc.name}`, icon: "fa-solid fa-people-group" },
    content: `<div class="ecos-dialogo ecos-unidades-form">
      <p>El token se añadirá a una unidad de la escena. Si ya pertenecía a otra, se moverá sin duplicarse.</p>
      <label>Unidad existente<select name="unidad"><option value="">Crear una escuadra nueva…</option>${opciones}</select></label>
      <label>Nombre de la nueva escuadra<input name="nombre" type="text" maxlength="60" placeholder="Escuadra ${String.fromCharCode(65 + unidades.length)}"></label>
      <p class="ecos-nota">Los PNJ conservarán su ficha y su combatiente individual en Foundry.</p>
    </div>`,
    buttons: [{ action: "asignar", label: "Guardar", icon: "fa-solid fa-check", default: true,
      callback: (_ev, btn) => ({ id: btn.form.elements.unidad?.value ?? "", nombre: String(btn.form.elements.nombre?.value ?? "").trim() }) },
      { action: "quitar", label: "Quitar de la escuadra", icon: "fa-solid fa-link-slash", callback: () => ({ quitar: true }) },
      { action: "cancelar", label: "Cancelar" }],
    rejectClose: false
  });
  if (!resultado || resultado === "cancelar") return;
  let base = leerUnidades();
  if (resultado.quitar) {
    if (!actual) return;
    base = quitarMiembro(base, actual.id, doc.uuid);
    await guardarUnidades(base);
  } else {
    let id = resultado.id;
    if (!id) {
      const nombre = resultado.nombre || `Escuadra ${String.fromCharCode(65 + base.length)}`;
      if (base.some(u => u.nombre.toLocaleLowerCase() === nombre.toLocaleLowerCase())) {
        return ui.notifications.warn("Ya existe una escuadra con ese nombre.");
      }
      id = foundry.utils.randomID();
      base.push({ id, nombre, miembros: [], lider: "" });
    }
    base = asignarMiembros(base, id, [doc.uuid]);
    await guardarUnidades(base);
  }
  ui.notifications.info(`Unidades de combate: se actualizó ${doc.name}.`);
  game.modules.get(MOD)?.api?.unidadesCombate?.refrescar?.();
}

async function tirarIniciativaUnidad(id) {
  if (!game.user.isGM) return;
  const combat = game.combat, unidad = leerUnidades().find(u => u.id === id);
  if (!combat || !unidad) return ui.notifications.warn("Necesitas un combate activo y una escuadra existente.");
  const miembros = combatientesDe(unidad, combat);
  if (!miembros.length) return ui.notifications.warn("Ningún integrante de esta escuadra está añadido al Combat Tracker.");
  const yaTirados = miembros.filter(c => c.initiative !== null && c.initiative !== undefined);
  if (yaTirados.length) {
    const r = await foundry.applications.api.DialogV2.confirm({
      window: { title: `Repetir iniciativa · ${unidad.nombre}`, icon: "fa-solid fa-dice-d20" },
      content: `<p>${yaTirados.length} de ${miembros.length} combatientes ya tienen iniciativa. ¿Quieres volver a tirar la iniciativa de toda la escuadra y sincronizar sus valores?</p><p class="ecos-nota">Se usa la tirada nativa de Foundry del líder y se copia el resultado a los demás integrantes.</p>`,
      yes: { label: "Volver a tirar", icon: "fa-solid fa-dice-d20" }, no: { label: "Cancelar" }, rejectClose: false
    });
    if (!r) return;
    await combat.updateEmbeddedDocuments("Combatant", miembros.map(c => ({ _id: c.id, initiative: null })));
  }
  const uuidLider = unidad.lider || unidad.miembros[0];
  const lider = miembros.find(c => uuidCombatiente(c) === uuidLider) ?? miembros[0];
  await combat.rollInitiative([lider.id]);
  const total = combat.combatants.get(lider.id)?.initiative;
  if (total === null || total === undefined) {
    return ui.notifications.warn("Foundry no devolvió una iniciativa para el líder; no se sincronizaron los demás.");
  }
  const cambios = miembros.filter(c => c.id !== lider.id).map(c => ({ _id: c.id, initiative: total }));
  if (cambios.length) await combat.updateEmbeddedDocuments("Combatant", cambios);
  ui.combat?.render?.(true);
  ui.notifications.info(`${unidad.nombre}: iniciativa ${total} aplicada a ${miembros.length} combatientes.`);
}

let ClaseGestor = null;
let instanciaGestor = null;
function claseGestor() {
  if (ClaseGestor) return ClaseGestor;
  ClaseGestor = class GestorUnidades extends foundry.applications.api.ApplicationV2 {
    static DEFAULT_OPTIONS = {
      id: "ecos-unidades-combate", classes: ["ecos-unidades-combate"],
      window: { title: "Unidades de combate · Ecos", icon: "fa-solid fa-people-group", resizable: true },
      position: { width: 700, height: 620 },
      actions: {
        asignar: GestorUnidades.#asignar, quitar: GestorUnidades.#quitar, lider: GestorUnidades.#lider,
        disolver: GestorUnidades.#disolver, iniciativa: GestorUnidades.#iniciativa, refrescar: GestorUnidades.#refrescar
      }
    };
    static #refrescar() { this.render(); }
    static async #asignar(_ev, target) {
      const docs = (canvas.tokens?.controlled ?? []).map(t => t.document).filter(t => t?.uuid && t.actor?.type === "npc");
      if (!docs.length) return ui.notifications.warn("Selecciona uno o más tokens de PNJ. Los personajes jugadores requieren su incorporación voluntaria.");
      const base = asignarMiembros(leerUnidades(), target.dataset.id, docs.map(t => t.uuid));
      await guardarUnidades(base); this.render();
      ui.notifications.info(`${docs.length} token(s) asignados a ${base.find(u => u.id === target.dataset.id)?.nombre ?? "la escuadra"}.`);
    }
    static async #quitar(_ev, target) {
      await guardarUnidades(quitarMiembro(leerUnidades(), target.dataset.id, target.dataset.uuid));
      this.render();
    }
    static async #lider(_ev, target) {
      const base = leerUnidades().map(u => u.id === target.dataset.id ? { ...u, lider: target.dataset.uuid } : u);
      await guardarUnidades(base); this.render();
    }
    static async #disolver(_ev, target) {
      const unidad = leerUnidades().find(u => u.id === target.dataset.id);
      if (!unidad) return;
      const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: `Disolver ${unidad.nombre}` },
        content: `<p>Se quitará la agrupación de ${unidad.miembros.length} token(s). No se borrarán fichas ni combatientes.</p>`,
        yes: { label: "Disolver" }, no: { label: "Cancelar" }, rejectClose: false });
      if (!ok) return;
      await guardarUnidades(leerUnidades().filter(u => u.id !== unidad.id)); this.render();
    }
    static async #iniciativa(_ev, target) { await tirarIniciativaUnidad(target.dataset.id); this.render(); }
    async _renderHTML() {
      if (!game.user.isGM) return "<p>Esta herramienta está disponible solo para el Director de Juego.</p>";
      const unidades = leerUnidades(), combat = game.combat;
      const secciones = unidades.map(u => {
        const docs = u.miembros.map(uuid => tokenDoc(uuid)).filter(Boolean);
        const combatientes = combatientesDe(u, combat), ini = resumenIniciativa(combatientes);
        const filas = u.miembros.map(uuid => {
          const doc = tokenDoc(uuid), c = combatientes.find(x => uuidCombatiente(x) === uuid), actor = doc?.actor;
          const pg = actor?.system?.attributes?.hp;
          const salud = pg ? `${Number(pg.value) || 0}/${Number(pg.max) || 0} PG` : "Sin ficha";
          return `<li><span><b>${esc(doc?.name ?? "Token no disponible")}</b><small>${esc(salud)} · ${c ? (c.initiative ?? "Sin iniciativa") : "Fuera del combate"}${uuid === u.lider ? " · Líder" : ""}</small></span>
            <span class="ecos-uc-miembro-acciones">${uuid !== u.lider ? `<button type="button" data-action="lider" data-id="${esc(u.id)}" data-uuid="${esc(uuid)}" title="Nombrar líder">Líder</button>` : ""}
            <button type="button" data-action="quitar" data-id="${esc(u.id)}" data-uuid="${esc(uuid)}" title="Quitar integrante"><i class="fa-solid fa-xmark"></i></button></span></li>`;
        }).join("");
        const iniTexto = ini.estado === "comun" ? String(ini.iniciativa) : ini.estado === "pendiente" ? "Pendiente" : ini.estado === "parcial" ? `${ini.tirados}/${ini.total} tirados` : ini.estado === "mixta" ? "Individual" : "—";
        return `<section class="ecos-uc-unidad" data-unidad="${esc(u.id)}"><header><div><h3>${esc(u.nombre)}</h3><small>${docs.length}/${u.miembros.length} token(s) en escena · ${combatientes.length} en combate · Iniciativa: ${esc(iniTexto)}</small></div>
          <div class="ecos-uc-acciones"><button type="button" data-action="asignar" data-id="${esc(u.id)}" title="Añadir tokens seleccionados"><i class="fa-solid fa-user-plus"></i> Añadir selección</button>
          <button type="button" data-action="iniciativa" data-id="${esc(u.id)}" ${combatientes.length ? "" : "disabled"} title="Una tirada nativa del líder, compartida por la unidad"><i class="fa-solid fa-dice-d20"></i> Tirar iniciativa</button>
          <button type="button" data-action="disolver" data-id="${esc(u.id)}" title="Disolver unidad"><i class="fa-solid fa-trash"></i></button></div></header>
          <ul>${filas || "<li>Sin integrantes.</li>"}</ul></section>`;
      }).join("");
      return `<div class="ecos-uc-marco"><p>Selecciona tokens en el mapa y asígnalos a escuadras desde sus tarjetas de Acciones o aquí. Cada token conserva su ficha y su combatiente de Foundry. La iniciativa compartida usa la tirada nativa del líder; los turnos siguen siendo individuales en esta primera fase.</p>
        <div class="ecos-uc-top"><b>${unidades.length} escuadra(s)</b><button type="button" data-action="refrescar"><i class="fa-solid fa-rotate"></i> Actualizar</button></div>
        ${secciones || '<p class="ecos-nota">Todavía no hay escuadras. Selecciona un PNJ y usa «Asignar escuadra» en su tarjeta de Acciones.</p>'}
      </div>`;
    }
    _replaceHTML(html, content) { content.innerHTML = html; }
  };
  return ClaseGestor;
}
export function abrirGestorUnidades() {
  if (!game.user.isGM) return;
  const C = claseGestor();
  instanciaGestor ??= new C();
  return instanciaGestor.render({ force: true });
}

function renderTracker(app, html) {
  try {
    const raiz = html instanceof HTMLElement ? html : (html?.[0] ?? app?.element);
    if (!raiz) return;
    raiz.querySelector(".ecos-unidades-tracker")?.remove();
    for (const li of raiz.querySelectorAll("[data-combatant-id]")) {
      li.querySelector(".ecos-unidad-mini")?.remove();
      const c = game.combat?.combatants?.get(li.dataset.combatantId);
      const u = c && leerUnidades().find(x => x.miembros.includes(uuidCombatiente(c)));
      if (!u) continue;
      const marca = document.createElement("span");
      marca.className = "ecos-unidad-mini";
      marca.textContent = u.nombre;
      (li.querySelector(".token-name, .name, h4") ?? li).append(marca);
    }
    if (!game.user.isGM || !game.combat) return;
    const unidades = leerUnidades().map(u => ({ unidad: u, combatientes: combatientesDe(u) })).filter(x => x.combatientes.length);
    if (!unidades.length) return;
    const bloque = document.createElement("section");
    bloque.className = "ecos-unidades-tracker";
    bloque.innerHTML = `<header><b><i class="fa-solid fa-people-group"></i> Unidades del encuentro</b><button type="button" data-gestor>Administrar</button></header>${unidades.map(({ unidad, combatientes }) => {
      const ini = resumenIniciativa(combatientes);
      const valor = ini.estado === "comun" ? ini.iniciativa : ini.estado === "pendiente" ? "Pendiente" : ini.estado === "parcial" ? "Parcial" : "Mixta";
      return `<div class="ecos-uc-tracker-fila"><span><b>${esc(unidad.nombre)}</b><small>${combatientes.length} combatiente(s)</small></span><span>Iniciativa <b>${esc(valor)}</b></span><button type="button" data-iniciativa="${esc(unidad.id)}" ${ini.estado === "comun" ? "disabled" : ""}>Tirar unidad</button></div>`;
    }).join("")}`;
    const listaTracker = raiz.querySelector(".directory-list, ol.combat-tracker, .combat-tracker li")?.closest("ol") ?? raiz.querySelector(".directory-list");
    if (listaTracker?.parentElement) listaTracker.parentElement.insertBefore(bloque, listaTracker);
    else raiz.prepend(bloque);
    bloque.addEventListener("click", ev => {
      if (ev.target.closest("[data-gestor]")) abrirGestorUnidades();
      const btn = ev.target.closest("[data-iniciativa]");
      if (btn) tirarIniciativaUnidad(btn.dataset.iniciativa).catch(err => {
        console.error(`${MOD} | iniciativa de unidad`, err);
        ui.notifications.error("No se pudo resolver la iniciativa de la escuadra.");
      });
    });
  } catch (err) { console.warn(`${MOD} | tracker de unidades`, err); }
}

if (globalThis.Hooks) {
  Hooks.on("getSceneControlButtons", controls => {
    const tokens = controls.tokens ?? controls.token;
    if (!tokens?.tools || !game.user.isGM) return;
    tokens.tools.ecosUnidades = {
      name: "ecosUnidades", title: "Administrar escuadras y unidades de combate", icon: "fa-solid fa-people-group",
      button: true, visible: true, order: 97,
      onChange: (_event, active) => { if (active !== false) abrirGestorUnidades(); }
    };
  });
  Hooks.on("renderCombatTracker", renderTracker);
  for (const hook of ["createCombatant", "updateCombatant", "deleteCombatant", "updateCombat", "createToken", "deleteToken", "updateToken", "updateScene", "controlToken"]) {
    Hooks.on(hook, () => {
      if (instanciaGestor?.rendered) instanciaGestor.render();
      ui.combat?.render?.();
    });
  }
  Hooks.on("deleteToken", async doc => {
    if (!game.user.isGM || game.users.activeGM?.isSelf === false || !doc?.parent) return;
    const escena = doc.parent, base = leerUnidades(escena);
    const actualizadas = base.map(u => {
      if (!u.miembros.includes(doc.uuid)) return u;
      const miembros = u.miembros.filter(uuid => uuid !== doc.uuid);
      return { ...u, miembros, lider: u.lider === doc.uuid ? (miembros[0] ?? "") : u.lider };
    });
    if (actualizadas.some((u, i) => u.miembros.length !== base[i]?.miembros.length)) {
      await guardarUnidades(actualizadas, escena);
    }
  });
  Hooks.once("ready", () => {
    const api = game.modules.get(MOD)?.api;
    if (api) api.unidadesCombate = { abrir: abrirGestorUnidades, asignar: asignarTokenAUnidad, seleccionar: abrirSelectorUnidad, iniciativa: tirarIniciativaUnidad, listar: leerUnidades, refrescar: () => { if (instanciaGestor?.rendered) instanciaGestor.render(); } };
  });
}
