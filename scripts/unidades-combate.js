/**
 * Unidades de combate · Fase 1
 * Organiza tokens reales por escena. No sustituye Combatants ni altera el orden nativo.
 * Cada miembro conserva su Actor, token, turno, recursos y automatizaciones.
 */
import { acierta, descripcionesDano, naturalDe, multiplicadorSalvacion } from "./resolucion-auto.js";
import { botonDeshacer } from "./deshacer.js";
import { datosTurno, turnoVacio } from "./turno-tracker.js";

const MOD = "ecos-frontera";
const FLAG = "unidadesCombate";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const lista = x => Array.from(x?.contents ?? x ?? []);
const CLAVES_MOVIMIENTO_TOKEN = new Set(["x", "y", "elevation", "rotation"]);

/** Distingue un desplazamiento puro de cambios del token que sí afectan al gestor. */
export function esActualizacionSoloMovimientoToken(cambios) {
  const claves = Object.keys(cambios ?? {});
  return claves.length > 0 && claves.every(clave => CLAVES_MOVIMIENTO_TOKEN.has(clave));
}

function datosLiderNormalizado(unidades, uuid) {
  if (typeof uuid !== "string" || !uuid) return null;
  const unidad = (unidades ?? []).find(u => u.lider === uuid && u.miembros.includes(uuid));
  return unidad ? { id: unidad.id, nombre: unidad.nombre } : null;
}
export function datosLiderToken(unidades, uuid) {
  return datosLiderNormalizado(normalizarUnidades(unidades), uuid);
}

/** Normaliza texto de búsqueda para que las tildes no afecten a los filtros. */
export function normalizarBusquedaEscuadra(valor) {
  return String(valor ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es").trim();
}
/** Permite buscar por nombre de escuadra o por cualquiera de sus integrantes. */
export function coincideBusquedaEscuadra(unidad, filtro, nombres = []) {
  const consulta = normalizarBusquedaEscuadra(filtro);
  if (!consulta) return true;
  return normalizarBusquedaEscuadra([unidad?.nombre, ...(nombres ?? [])].join(" ")).includes(consulta);
}
/** Evita nombres vacíos o duplicados sin distinguir mayúsculas ni tildes. */
export function validarNombreEscuadra(unidades, unidadId, nombre) {
  const limpio = String(nombre ?? "").trim().slice(0, 60);
  if (!limpio) return { ok: false, motivo: "vacio", nombre: "" };
  const clave = normalizarBusquedaEscuadra(limpio);
  if ((unidades ?? []).some(u => u?.id !== unidadId && normalizarBusquedaEscuadra(u?.nombre) === clave)) {
    return { ok: false, motivo: "duplicado", nombre: limpio };
  }
  return { ok: true, motivo: null, nombre: limpio };
}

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

/** Valida la selección completa: no permite asignar solo una parte de una selección mixta. */
export function validarSeleccionEscuadra(tokens, escenaId) {
  const docs = [], invalidos = [], vistos = new Set();
  for (const token of Array.from(tokens ?? [])) {
    const doc = token?.document ?? token;
    if (!doc?.uuid || doc.parent?.id !== escenaId || doc.actor?.type !== "npc") {
      invalidos.push(String(doc?.name ?? "Token no válido"));
      continue;
    }
    if (vistos.has(doc.uuid)) continue;
    vistos.add(doc.uuid);
    docs.push(doc);
  }
  return { docs, invalidos };
}

export function quitarMiembros(unidades, uuids) {
  const quitar = new Set((uuids ?? []).filter(x => typeof x === "string"));
  return normalizarUnidades(unidades).map(u => {
    u.miembros = u.miembros.filter(uuid => !quitar.has(uuid));
    if (!u.miembros.includes(u.lider)) u.lider = u.miembros[0] ?? "";
    return u;
  });
}

export function quitarMiembro(unidades, unidadId, uuid) {
  return normalizarUnidades(unidades).map(u => {
    if (u.id !== unidadId) return u;
    u.miembros = u.miembros.filter(x => x !== uuid);
    if (u.lider === uuid) u.lider = u.miembros[0] ?? "";
    return u;
  });
}


const ESTADOS_SIN_ACCION = ["incapacitated", "stunned", "paralyzed", "unconscious", "petrified", "dead"];

/** Un actor con estas condiciones no puede consumir su Acción durante este turno. */
export function actorImpedidoDeActuar(actor) {
  return !actor || ESTADOS_SIN_ACCION.some(estado => actor.statuses?.has?.(estado));
}

/**
 * Calcula si se puede cerrar de forma segura el bloque contiguo de una escuadra.
 * Nunca salta combatientes ajenos; exige que todos los miembros hayan gastado Acción o estén incapacitados.
 */
export function planCierreTurnoUnidad({
  turns = [], combatientes = [], combatienteActual = null, turnos = {}, ronda = 0
} = {}) {
  const orden = Array.from(turns ?? []);
  const ids = new Set((combatientes ?? []).map(c => c?.id).filter(Boolean));
  const posiciones = orden.map((c, i) => ids.has(c?.id) ? i : -1).filter(i => i >= 0);
  if (ids.size < 2 || posiciones.length !== ids.size) return { ok: false, motivo: "combatientes" };
  const primero = posiciones[0], ultimo = posiciones.at(-1);
  const indiceActual = orden.findIndex(c => c?.id === combatienteActual);
  if (indiceActual !== primero) return { ok: false, motivo: "inicio" };
  if (ultimo - primero + 1 !== posiciones.length) return { ok: false, motivo: "intercalada" };
  if (ultimo >= orden.length - 1) return { ok: false, motivo: "final" };

  const pendientes = combatientes.filter(c => {
    const t = turnos?.[c.id];
    const accionGastada = t?.ronda === ronda && t.accion === true;
    return !accionGastada && !actorImpedidoDeActuar(c.actor);
  }).map(c => c.id);
  if (pendientes.length) return { ok: false, motivo: "acciones", pendientes };

  return {
    ok: true,
    primero,
    ultimo,
    siguienteTurno: ultimo + 1,
    saltar: posiciones.length - 1,
    total: posiciones.length
  };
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
let CACHE_UNIDADES_ESCENA_ID = null;
let CACHE_UNIDADES_NORMALIZADAS = null;
let CACHE_LIDERES_ESCENA = null;
function invalidarCacheUnidades(escenaId = null) {
  if (escenaId && CACHE_UNIDADES_ESCENA_ID && escenaId !== CACHE_UNIDADES_ESCENA_ID) return;
  CACHE_UNIDADES_ESCENA_ID = null;
  CACHE_UNIDADES_NORMALIZADAS = null;
  CACHE_LIDERES_ESCENA = null;
}
function leerUnidades(escena = escenaActual()) {
  if (!escena) return [];
  if (CACHE_UNIDADES_ESCENA_ID === escena.id && CACHE_UNIDADES_NORMALIZADAS) {
    return CACHE_UNIDADES_NORMALIZADAS;
  }
  CACHE_UNIDADES_ESCENA_ID = escena.id;
  CACHE_UNIDADES_NORMALIZADAS = normalizarUnidades(escena.getFlag?.(MOD, FLAG) ?? []);
  CACHE_LIDERES_ESCENA = null;
  return CACHE_UNIDADES_NORMALIZADAS;
}
function datosLiderCache(uuid) {
  if (!uuid) return null;
  if (!CACHE_LIDERES_ESCENA) {
    const unidades = leerUnidades();
    CACHE_LIDERES_ESCENA = new Map();
    for (const unidad of unidades) {
      if (unidad.lider && unidad.miembros.includes(unidad.lider)) {
        CACHE_LIDERES_ESCENA.set(unidad.lider, { id: unidad.id, nombre: unidad.nombre });
      }
    }
  }
  return CACHE_LIDERES_ESCENA.get(uuid) ?? null;
}
async function guardarUnidades(unidades, escena = escenaActual()) {
  if (!escena || !game.user.isGM) return false;
  await escena.setFlag(MOD, FLAG, normalizarUnidades(unidades));
  invalidarCacheUnidades(escena.id);
  if (escena.id === escenaActual()?.id) refrescarMarcasLider();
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

/** Dibuja una corona dorada en la esquina superior izquierda del token que lidera su escuadra. */
function dibujarMarcaLider(token) {
  try {
    const doc = token?.document ?? token;
    const datos = token?.visible && doc?.uuid ? datosLiderCache(doc.uuid) : null;
    let contenedor = token?.ecosMarcaLider;
    if (!datos) {
      if (contenedor && !contenedor.destroyed) contenedor.visible = false;
      return;
    }
    if (!contenedor || contenedor.destroyed) {
      contenedor = new PIXI.Container();
      contenedor.interactive = false;
      if ("eventMode" in contenedor) contenedor.eventMode = "none";
      contenedor.name = "Ecos · Líder de escuadra";
      const fondo = new PIXI.Graphics();
      contenedor.addChild(fondo);
      const corona = new PIXI.Text("♛", {
        fontFamily: "Arial",
        fontSize: 17,
        fontWeight: "bold",
        fill: "#f4d36f",
        align: "center"
      });
      corona.anchor.set(0.5);
      corona.position.set(0, -1);
      corona.name = "Marca de líder";
      contenedor.addChild(corona);
      token.ecosMarcaLiderFondo = fondo;
      token.ecosMarcaLiderTexto = corona;
      token.ecosMarcaLider = contenedor;
      token.addChild(contenedor);
    }
    const diametro = Math.max(12, Math.min(18, (Number(token.w) || 80) * 0.19));
    const geometria = String(diametro);
    if (token.ecosMarcaLiderGeometria !== geometria) {
      const radio = diametro / 2;
      const fondo = token.ecosMarcaLiderFondo;
      fondo.clear();
      if (typeof fondo.beginFill === "function") {
        fondo.lineStyle(1, 0xd6b45f, 1);
        fondo.beginFill(0x211a0e, 0.96);
        fondo.drawCircle(0, 0, radio);
        fondo.endFill();
      } else if (typeof fondo.circle === "function") {
        fondo.circle(0, 0, radio)
          .fill({ color: 0x211a0e, alpha: 0.96 })
          .stroke({ color: 0xd6b45f, width: 1 });
      }
      const corona = token.ecosMarcaLiderTexto;
      corona.style.fontSize = Math.max(9, Math.round(diametro * 0.66));
      corona.position.set(0, -1);
      contenedor.position.set(radio + 1, radio + 1);
      token.ecosMarcaLiderGeometria = geometria;
    }
    contenedor.visible = true;
  } catch (err) {
    console.debug(`${MOD} | marca de líder`, err);
  }
}

function refrescarMarcasLider() {
  for (const token of canvas?.tokens?.placeables ?? []) dibujarMarcaLider(token);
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

/** Selector rápido: asigna en una sola operación todos los tokens controlados. */
export async function abrirSelectorUnidad(token) {
  if (!game.user.isGM) return;
  const escena = escenaActual();
  if (!escena) return ui.notifications.warn("No hay una escena activa.");
  const controlados = lista(canvas?.tokens?.controlled);
  const candidatos = controlados.length ? controlados : (token ? [token] : []);
  const { docs, invalidos } = validarSeleccionEscuadra(candidatos, escena.id);
  if (invalidos.length) {
    const nombres = invalidos.slice(0, 4).join(", ");
    const extra = invalidos.length > 4 ? ` y ${invalidos.length - 4} más` : "";
    return ui.notifications.warn(`No se asignó ningún token. La selección incluye fichas que no son PNJ o no pertenecen a esta escena: ${nombres}${extra}. Desmárcalas para continuar.`);
  }
  if (!docs.length) return ui.notifications.warn("Selecciona uno o más tokens de PNJ de la escena actual.");
  const uuids = docs.map(doc => doc.uuid);
  const unidades = leerUnidades(escena);
  const actuales = docs.map(doc => unidades.find(u => u.miembros.includes(doc.uuid))?.id ?? null);
  const unidadComun = actuales.length && actuales.every(id => id && id === actuales[0]) ? actuales[0] : "";
  const opciones = unidades.map(u => `<option value="${esc(u.id)}" ${unidadComun === u.id ? "selected" : ""}>${esc(u.nombre)} (${u.miembros.length})</option>`).join("");
  const yaAsignados = docs.filter(doc => actuales[docs.indexOf(doc)]).length;
  const listaNombres = docs.slice(0, 8).map(doc => esc(doc.name)).join(", ");
  const masNombres = docs.length > 8 ? ` y ${docs.length - 8} más` : "";
  const { DialogV2 } = foundry.applications.api;
  const botones = [
    { action: "asignar", label: `Asignar ${docs.length} token(s)`, icon: "fa-solid fa-check", default: true,
      callback: (_ev, btn) => ({ id: btn.form.elements.unidad?.value ?? "", nombre: String(btn.form.elements.nombre?.value ?? "").trim() }) },
    ...(yaAsignados ? [{ action: "quitar", label: `Quitar selección (${yaAsignados})`, icon: "fa-solid fa-link-slash", callback: () => ({ quitar: true }) }] : []),
    { action: "cancelar", label: "Cancelar" }
  ];
  const resultado = await DialogV2.wait({
    window: { title: `Asignar ${docs.length} token(s) a escuadra`, icon: "fa-solid fa-people-group" },
    content: `<div class="ecos-dialogo ecos-unidades-form">
      <p>Se asignarán juntos <b>${docs.length} PNJ</b>: ${listaNombres}${masNombres}. Si alguno ya pertenece a otra escuadra, se moverá automáticamente. No se crearán duplicados.</p>
      <label>Escuadra de destino<select name="unidad"><option value="">Crear una escuadra nueva…</option>${opciones}</select></label>
      <label>Nombre de la nueva escuadra<input name="nombre" type="text" maxlength="60" placeholder="Escuadra ${String.fromCharCode(65 + unidades.length)}"></label>
      <p class="ecos-nota">Cada token conserva su ficha y su combatiente individual en Foundry. Los personajes jugadores requieren su incorporación voluntaria.</p>
    </div>`,
    buttons: botones,
    rejectClose: false
  });
  if (!resultado || resultado === "cancelar") return;
  if (escenaActual()?.id !== escena.id) return ui.notifications.warn("La escena cambió mientras estaba abierto el selector. No se modificó ninguna escuadra.");
  if (uuids.some(uuid => {
    const actual = tokenDoc(uuid, escena);
    return !actual || actual.actor?.type !== "npc";
  })) return ui.notifications.warn("Uno de los tokens seleccionados ya no está disponible. Vuelve a seleccionar la escuadra.");
  let base = leerUnidades(escena);
  if (resultado.quitar) {
    base = quitarMiembros(base, uuids);
  } else {
    let id = resultado.id;
    if (!id) {
      const propuesto = resultado.nombre || `Escuadra ${String.fromCharCode(65 + base.length)}`;
      const nombreValidado = validarNombreEscuadra(base, null, propuesto);
      if (!nombreValidado.ok) return ui.notifications.warn(nombreValidado.motivo === "duplicado"
        ? "Ya existe una escuadra con ese nombre (sin distinguir mayúsculas ni tildes)."
        : "Escribe un nombre válido para la escuadra.");
      const nombre = nombreValidado.nombre;
      id = foundry.utils.randomID();
      base.push({ id, nombre, miembros: [], lider: "" });
    }
    if (!base.some(u => u.id === id)) return ui.notifications.warn("La escuadra elegida ya no existe. Vuelve a abrir el selector.");
    base = asignarMiembros(base, id, uuids);
  }
  await guardarUnidades(base, escena);
  ui.notifications.info(resultado.quitar
    ? `Unidades de combate: se retiraron ${yaAsignados} token(s) de sus escuadras.`
    : `Unidades de combate: se asignaron ${docs.length} token(s) a ${base.find(u => u.id === (resultado.id || base.at(-1)?.id))?.nombre ?? "la escuadra"}.`);
  game.modules.get(MOD)?.api?.unidadesCombate?.refrescar?.();
  game.modules.get(MOD)?.api?.panelAcciones?.pintar?.();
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



function disponibilidadCierreUnidad(unidad, combatientes, combat = game.combat) {
  if (!combat?.started || resumenIniciativa(combatientes).estado !== "comun") return { ok: false, motivo: "iniciativa" };
  return planCierreTurnoUnidad({
    turns: lista(combat.turns ?? combat.combatants),
    combatientes,
    combatienteActual: combat.combatant?.id,
    turnos: combat.getFlag(MOD, "turnoDnD") ?? {},
    ronda: combat.round
  });
}

function textoMotivoCierre(plan) {
  return ({
    combatientes: "Faltan combatientes de la escuadra en el orden de iniciativa.",
    inicio: "El cierre solo se ofrece al comenzar el bloque de iniciativa de la escuadra.",
    intercalada: "Hay combatientes ajenos intercalados; no se saltará ningún turno de otra criatura.",
    final: "La escuadra ocupa el final del orden; avanza la ronda con el control nativo.",
    acciones: "Todos los miembros deben gastar su Acción o estar incapacitados antes de cerrar la escuadra.",
    iniciativa: "La escuadra necesita iniciativa compartida y un combate activo."
  })[plan?.motivo] ?? "No se puede cerrar el turno de esta escuadra ahora.";
}

/** Atajo voluntario del DM: cierra solo turnos contiguos de la escuadra, nunca los de terceros. */
export async function finalizarTurnoUnidad(id) {
  if (!game.user.isGM) return;
  const combat = game.combat, unidad = leerUnidades().find(u => u.id === id);
  if (!combat?.started || !unidad) return ui.notifications.warn("Necesitas un combate activo y una escuadra existente.");
  const combateId = combat.id, ronda = combat.round, turnoActual = combat.combatant?.id;
  const combatientes = combatientesDe(unidad, combat);
  const plan = disponibilidadCierreUnidad(unidad, combatientes, combat);
  if (!plan.ok) return ui.notifications.warn(textoMotivoCierre(plan));

  const r = await foundry.applications.api.DialogV2.confirm({
    window: { title: "Cerrar turno · " + unidad.nombre, icon: "fa-solid fa-forward-step" },
    content: "<div class=\"ecos-dialogo\"><p>Los <b>" + plan.total + " integrantes</b> ya gastaron su Acción o no pueden actuar.</p>"
      + "<p>Se avanzará directamente al siguiente combatiente después del bloque de la escuadra.</p>"
      + "<p class=\"ecos-nota\"><b>Atención:</b> los integrantes perderán cualquier movimiento, acción adicional o interacción que todavía les quede. No se omite ningún turno ajeno y puedes cancelar para seguir actuando uno por uno.</p></div>",
    yes: { label: "Cerrar turno de escuadra", icon: "fa-solid fa-forward-step" },
    no: { label: "Seguir uno por uno" },
    rejectClose: false
  });
  if (!r) return;

  if (game.combat?.id !== combateId || combat.round !== ronda || combat.combatant?.id !== turnoActual) {
    return ui.notifications.warn("El combate avanzó mientras confirmabas. No se modificó el turno.");
  }
  const actualizados = leerUnidades().find(u => u.id === id);
  if (!actualizados || actualizados.miembros.join("|") !== unidad.miembros.join("|")) {
    return ui.notifications.warn("La composición de la escuadra cambió. Vuelve a revisar el turno.");
  }
  const revalidado = disponibilidadCierreUnidad(actualizados, combatientesDe(actualizados, combat), combat);
  if (!revalidado.ok || revalidado.siguienteTurno !== plan.siguienteTurno) {
    return ui.notifications.warn(textoMotivoCierre(revalidado));
  }
  await combat.update({ turn: revalidado.siguienteTurno });
  ui.notifications.info(unidad.nombre + ": turno de escuadra cerrado.");
}

/* ---------------- Ataque colectivo · Fase 2 ---------------- */
/** Identifica una actividad sin asumir que los IDs de objetos coinciden entre copias de una ficha. */
export function firmaActividadAtaque(item, activity) {
  return [
    String(item?.type ?? "").toLowerCase(),
    String(item?.name ?? "").trim().toLocaleLowerCase(),
    String(activity?.type ?? "").toLowerCase(),
    String(activity?.name ?? "").trim().toLocaleLowerCase()
  ].join("::");
}

/** Busca una actividad homóloga por tipo y nombre; devuelve null si hay duplicados ambiguos. */
export function buscarActividadAtaque(actor, referencia) {
  const items = lista(actor?.items).filter(i =>
    String(i?.type ?? "").toLowerCase() === String(referencia?.tipoItem ?? "").toLowerCase()
    && String(i?.name ?? "").trim().toLocaleLowerCase() === String(referencia?.nombreItem ?? "").trim().toLocaleLowerCase()
  );
  if (items.length !== 1) return null;
  const activities = lista(items[0]?.system?.activities).filter(a =>
    a?.type === "attack"
    && String(a?.name ?? "").trim().toLocaleLowerCase() === String(referencia?.nombreActividad ?? "").trim().toLocaleLowerCase()
  );
  return activities.length === 1 ? activities[0] : null;
}

export function combatientesBloqueadosEnRonda(flags, ronda) {
  return new Set(Array.isArray(flags?.[String(ronda)]) ? flags[String(ronda)] : []);
}
export function unidadesUsadasEnRonda(flags, ronda) {
  return new Set(Array.isArray(flags?.[String(ronda)]) ? flags[String(ronda)] : []);
}

function perfilesAtaque(unidad, combatientes) {
  const perfiles = new Map();
  for (const c of combatientes) {
    const token = tokenDoc(uuidCombatiente(c)), actor = token?.actor ?? c.actor;
    if (!actorPuedeAtacar(actor)) continue;
    for (const item of lista(actor.items)) {
      for (const activity of lista(item.system?.activities)) {
        if (activity?.type !== "attack" || activity.activation?.type !== "action" || activity.canUse === false) continue;
        const key = firmaActividadAtaque(item, activity);
        const p = perfiles.get(key) ?? {
          key,
          referencia: {
            tipoItem: item.type, nombreItem: item.name, nombreActividad: activity.name
          },
          nombre: item.name === activity.name ? item.name : item.name + " · " + activity.name,
          uuids: new Set()
        };
        p.uuids.add(uuidCombatiente(c));
        perfiles.set(key, p);
      }
    }
  }
  return [...perfiles.values()]
    .filter(p => p.uuids.size >= 2)
    .map(p => ({ ...p, cantidad: p.uuids.size }));
}

/** Bono de coordinación: +1 por cada pareja de miembros, hasta +3. */
export function bonoCoordinacionEscuadra(cantidad) {
  return Math.min(3, Math.floor(Math.max(0, Number(cantidad) || 0) / 2));
}
const HABILIDADES_DND = new Set(["str", "dex", "con", "int", "wis", "cha"]);
/** CD de un efecto de escuadra: CD nativa del líder más el bono visible de coordinación. */
export function calcularDCEscuadra(actor, activity, cantidad, salvacion = "dex") {
  const item = activity?.item;
  const props = item?.system?.properties;
  const finesse = !!(props?.has?.("fin") || props?.includes?.("fin") || props?.fin);
  const atributoAtaque = activity?.attack?.ability ?? activity?.ability ?? item?.system?.ability;
  let dcAbility = atributoAtaque;
  if (!HABILIDADES_DND.has(String(dcAbility ?? "").toLowerCase())) {
    if (item?.type === "weapon") {
      const str = Number(actor?.system?.abilities?.str?.mod) || 0;
      const dex = Number(actor?.system?.abilities?.dex?.mod) || 0;
      dcAbility = finesse && dex > str ? "dex" : "str";
    } else {
      dcAbility = actor?.system?.attributes?.spellcasting ?? "dex";
    }
  }
  if (!HABILIDADES_DND.has(String(dcAbility ?? "").toLowerCase())) dcAbility = "dex";
  dcAbility = String(dcAbility).toLowerCase();
  const ability = HABILIDADES_DND.has(String(salvacion).toLowerCase()) ? String(salvacion).toLowerCase() : "dex";
  const prof = Number(actor?.system?.attributes?.prof) || 0;
  const mod = Number(actor?.system?.abilities?.[dcAbility]?.mod) || 0;
  const bono = bonoCoordinacionEscuadra(cantidad);
  return { ability, dcAbility, prof, mod, bono, dc: 8 + prof + mod + bono };
}
/** Ejecuta una secuencia en serie y no inicia el siguiente paso hasta resolver el anterior. */
export async function ejecutarEnSecuencia(elementos, ejecutar, continuar = () => true) {
  const resultados = [];
  for (let i = 0; i < (elementos ?? []).length; i++) {
    if (!continuar(elementos[i], i, resultados)) break;
    resultados.push(await ejecutar(elementos[i], i));
  }
  return resultados;
}

async function aplicarEfectosDeAtaque(actor, activity, salvado = false) {
  const datos = (activity?.effects ?? [])
    .filter(e => !!e.onSave === !!salvado)
    .map(e => e.effect ?? activity.item?.effects?.get?.(e._id))
    .filter(Boolean)
    .map(ef => {
      const o = ef.toObject();
      delete o._id;
      o.origin = activity.item?.uuid ?? o.origin;
      o.transfer = false;
      return o;
    });
  return datos.length ? actor.createEmbeddedDocuments("ActiveEffect", datos) : [];
}

function pgDe(actor) {
  const h = actor?.system?.attributes?.hp ?? {};
  return { value: Number(h.value) || 0, temp: Number(h.temp) || 0 };
}

function inventarioAntes(actor) {
  return new Map(lista(actor?.items).map(item => [item.id, item.toObject()]));
}

/** Solo conserva munición/armas cuyo inventario cambió durante la tirada nativa. */
function cambiosInventario(actor, antes) {
  const cambios = [];
  for (const [id, original] of antes) {
    const actual = actor.items.get(id);
    if (!actual || Number(actual.system?.quantity) !== Number(original.system?.quantity)) cambios.push(original);
  }
  return cambios;
}

async function restaurarInventario(actor, snapshots) {
  if (!actor || !snapshots?.length) return;
  for (const original of snapshots) {
    const actual = actor.items.get(original._id);
    if (actual) await actual.update({ "system.quantity": original.system?.quantity }).catch(() => null);
    else await actor.createEmbeddedDocuments("Item", [foundry.utils.deepClone(original)], { keepId: true }).catch(err => {
      console.error(MOD + " | restaurar munición", err);
    });
  }
}

/** Aplica la CA que devolvió dnd5e y respeta la cobertura total, incluso ante un 20 natural. */
export function resolverImpactoAtaque({ total, natural = null, ca = null, coberturaTotal = false } = {}) {
  if (coberturaTotal) return { ca: null, impacta: false, critico: false };
  const valor = ca !== null && ca !== undefined && Number.isFinite(Number(ca)) ? Number(ca) : 10;
  return { ca: valor, ...acierta({ total, natural, ca: valor }) };
}

export function actorPuedeAtacar(actor) {
  if (!actor || actor.type !== "npc" || (Number(actor.system?.attributes?.hp?.value) || 0) <= 0) return false;
  const bloqueos = ["incapacitated", "stunned", "paralyzed", "unconscious", "petrified", "dead", "acechado"];
  return !bloqueos.some(estado => actor.statuses?.has?.(estado));
}

function htmlAtaqueUnidad(unidad, objetivo, resultados, { modo = "individual", resumen = "" } = {}) {
  const filas = resultados.map(r => {
    let detalles = [];
    if (r.sinTirada) {
      detalles.push(r.detalle ?? "La reacción protegió al objetivo antes de resolver.");
    } else if (r.salvacion !== undefined) {
      detalles.push("salvación " + String(r.salvacion) + " contra CD " + String(r.dc) + ": " + (r.salvado ? "éxito" : "fallo"));
    } else {
      const contra = r.ca === null ? "contra cobertura total" : "contra CA " + r.ca;
      detalles.push("ataque " + r.total + (r.natural === 20 ? " (20 natural)" : r.natural === 1 ? " (1 natural)" : "")
        + " " + contra + ": " + (r.impacta ? (r.critico ? "¡crítico!" : "impacta") : "falla"));
    }
    if (r.dano !== null && r.dano !== undefined) detalles.push(r.dano > 0 ? "aplica " + r.dano + " PG de daño" : "sin daño efectivo");
    if (r.pgAntes !== undefined) detalles.push("PG " + r.pgAntes + " → " + r.pgDespues);
    if (r.efectos?.length) detalles.push("efectos: " + r.efectos.map(esc).join(", "));
    if (r.detalle) detalles.push(esc(r.detalle));
    if (r.aviso) detalles.push(esc(r.aviso));
    return "<li><b>" + esc(r.nombre) + "</b> · " + detalles.join(" · ") + "</li>";
  }).join("");
  const modoTexto = {
    individual: "Ataques individuales y secuenciales",
    grupo: "Un único ataque combinado",
    area: "Un único efecto de área con salvación"
  }[modo] ?? "Ataque colectivo";
  return "<section class=\"ecos-resolucion ecos-ataque-unidad\"><h3>Ataque de escuadra · " + esc(unidad.nombre) + "</h3>"
    + "<p><b>Resolución:</b> " + esc(modoTexto) + "</p>"
    + (resumen ? "<p>" + esc(resumen) + "</p>" : "")
    + "<p>Objetivo(s): <b>" + esc(objetivo?.name ?? "Objetivos seleccionados") + "</b></p><ul>" + filas + "</ul>"
    + botonDeshacer() + "</section>";
}

/** Una orden de ataque por ronda: cada combatiente usa su propia actividad, tirada, recursos y munición. */
export async function ataqueColectivo(id) {
  if (!game.user.isGM) return;
  const combat = game.combat, unidad = leerUnidades().find(u => u.id === id);
  if (!combat?.started || !unidad) return ui.notifications.warn("Necesitas un combate activo y una escuadra existente.");
  const combatientes = combatientesDe(unidad, combat).filter(c => c.actor && uuidCombatiente(c));
  if (combatientes.length < 2) return ui.notifications.warn("La escuadra necesita al menos dos integrantes añadidos al combate.");
  const iniciativa = resumenIniciativa(combatientes);
  if (iniciativa.estado !== "comun") return ui.notifications.warn("Primero sincroniza la iniciativa de todos los integrantes de esta escuadra.");
  const orden = lista(combat.turns ?? combat.combatants).filter(c => combatientes.some(x => x.id === c.id));
  if (!orden.length || combat.combatant?.id !== orden[0].id) {
    return ui.notifications.warn("La orden colectiva solo puede darse al comenzar el turno del primer integrante de la escuadra.");
  }

  const ronda = String(combat.round);
  const usadas = unidadesUsadasEnRonda(combat.getFlag(MOD, "unidadesOrdenes") ?? {}, ronda);
  if (usadas.has(id)) return ui.notifications.warn("Esta escuadra ya ejecutó su orden colectiva durante esta ronda.");
  const bloqueados = combatientesBloqueadosEnRonda(combat.getFlag(MOD, "unidadesAcciones") ?? {}, ronda);
  const disponibles = combatientes.filter(c => {
    if (bloqueados.has(c.id)) return false;
    const t = datosTurno(combat, c.id);
    return !(t?.ronda === combat.round && t.accion);
  });
  if (disponibles.length < 2) return ui.notifications.warn("No hay dos integrantes con su acción disponible esta ronda.");

  const objetivosIniciales = [...(game.user.targets ?? [])];
  if (!objetivosIniciales.length || objetivosIniciales.length > 12) {
    return ui.notifications.warn("Marca entre 1 y 12 objetivos en el mapa antes de ordenar el ataque.");
  }
  const tokenId = t => t?.document?.uuid ?? t?.uuid ?? t?.id;
  const objetivosInicialesIds = objetivosIniciales.map(tokenId);
  const perfiles = perfilesAtaque(unidad, disponibles);
  if (!perfiles.length) return ui.notifications.warn("No encontré dos fichas con la misma actividad de ataque disponible. Revisa que sus armas y actividades tengan el mismo nombre.");
  const opciones = perfiles.map(p => "<option value=\"" + esc(p.key) + "\">" + esc(p.nombre)
    + " · " + p.cantidad + "/" + disponibles.length + " integrantes</option>").join("");
  const seleccion = await foundry.applications.api.DialogV2.wait({
    window: { title: "Orden de ataque · " + unidad.nombre, icon: "fa-solid fa-crosshairs" },
    content: "<div class=\"ecos-dialogo\"><p>Elige cómo resolverá la escuadra. Las defensas y contratécnicas se mostrarán antes de que continúe cada resolución.</p>"
      + "<label>Modo de ataque<select name=\"modo\">"
      + "<option value=\"individual\" selected>Ataques individuales, en orden y con pausa de reacciones</option>"
      + "<option value=\"grupo\">Un solo ataque como grupo (una tirada y daño del líder)</option>"
      + "<option value=\"area\">Efecto de área (una CD y una salvación por objetivo)</option>"
      + "</select></label>"
      + "<label>Arma o actividad<select name=\"perfil\">" + opciones + "</select></label>"
      + "<label>Salvación para el modo de área<select name=\"salvacion\">"
      + "<option value=\"dex\" selected>Destreza</option><option value=\"con\">Constitución</option>"
      + "<option value=\"str\">Fuerza</option><option value=\"wis\">Sabiduría</option>"
      + "<option value=\"int\">Inteligencia</option><option value=\"cha\">Carisma</option>"
      + "</select></label>"
      + "<p class=\"ecos-nota\">Individual: cada PNJ ataca y resuelve sus reacciones antes del siguiente. Grupo: una tirada del líder con +1 por cada pareja de integrantes (máximo +3). Área: todos los tokens marcados hacen una salvación; la CD usa el bono del líder y la coordinación. En modo de área, la selección de tokens es la lista exacta de afectados.</p>"
      + "<p class=\"ecos-nota\">Cada participante gasta su Acción y el coste de su actividad. En grupo/área solo se hace una tirada de arma del líder: solo esa arma consume una munición; los demás aportan coordinación.</p><p class=\"ecos-nota\">La escuadra solo puede ejecutar una orden por ronda.</p></div>",
    buttons: [
      { action: "atacar", label: "Resolver orden", icon: "fa-solid fa-crosshairs", default: true,
        callback: (_ev, btn) => ({
          perfil: String(btn.form.elements.perfil?.value ?? ""),
          modo: String(btn.form.elements.modo?.value ?? "individual"),
          salvacion: String(btn.form.elements.salvacion?.value ?? "dex")
        }) },
      { action: "cancelar", label: "Cancelar" }
    ],
    rejectClose: false
  });
  if (!seleccion || seleccion === "cancelar") return;
  const modo = ["individual", "grupo", "area"].includes(seleccion.modo) ? seleccion.modo : "individual";
  const perfil = perfiles.find(p => p.key === seleccion.perfil);
  if (!perfil) return;
  const objetivosActuales = [...(game.user.targets ?? [])];
  if (objetivosActuales.length !== objetivosIniciales.length
    || objetivosActuales.map(tokenId).sort().join("|") !== [...objetivosInicialesIds].sort().join("|")) {
    return ui.notifications.warn("La selección de objetivos cambió durante el diálogo. No se gastó ninguna acción.");
  }
  if (modo !== "area" && objetivosActuales.length !== 1) {
    return ui.notifications.warn("Los modos individual y grupo necesitan exactamente un objetivo marcado.");
  }
  if (game.combat?.id !== combat.id || combat.round !== Number(ronda) || combat.combatant?.id !== orden[0].id) {
    return ui.notifications.warn("El turno cambió mientras elegías el ataque. No se gastó ninguna acción.");
  }

  const candidatos = disponibles.filter(c => perfil.uuids.has(uuidCombatiente(c)));
  if (candidatos.length < 2) return ui.notifications.warn("El ataque elegido necesita al menos dos integrantes con esa actividad disponible.");
  const actoresEscuadra = new Set(combatientes.map(c => c.actor?.uuid ?? c.actor?.id));
  if (objetivosActuales.some(t => actoresEscuadra.has(t.actor?.uuid ?? t.actor?.id))) {
    return ui.notifications.warn("La escuadra no puede atacarse a sí misma.");
  }
  const objetivos = objetivosActuales.filter(t => t?.actor);
  if (!objetivos.length || objetivos.length !== objetivosActuales.length) {
    return ui.notifications.warn("Todos los tokens marcados deben conservar una ficha válida.");
  }

  const operacion = foundry.utils.randomID();
  const whisper = game.users.filter(u => u.isGM).map(u => u.id);
  const verbeApi = game.modules.get(MOD)?.api?.verbe;
  const tiradores = [];
  const actividadesMarcadas = [];
  const mensajesInternos = new Set();
  const marcar = activity => {
    if (typeof verbeApi?.marcarAtaqueEscuadra === "function") {
      verbeApi.marcarAtaqueEscuadra(activity);
      actividadesMarcadas.push(activity);
    }
  };
  const liberarMarcadas = () => {
    for (const activity of actividadesMarcadas) verbeApi?.liberarAtaqueEscuadra?.(activity);
    actividadesMarcadas.length = 0;
  };
  const borrarMensajesInternos = async () => {
    const internas = lista(game.messages).filter(m => m.getFlag?.(MOD, "ataqueColectivoInterno") === operacion);
    await Promise.all(internas.map(m => m.delete().catch(() => null)));
  };
  const devolverConsumo = async t => {
    if (!t || t.revertido) return;
    t.revertido = true;
    const deltas = t.mensajeUso?.system?.deltas ?? t.mensajeUso?.data?.system?.deltas;
    if (deltas && t.activity?.refund) await t.activity.refund(foundry.utils.deepClone(deltas)).catch(() => null);
    if (t.inventarioConsumido?.length) await restaurarInventario(t.actor, t.inventarioConsumido);
  };
  const revertirOrden = async listaTiradores => {
    for (const t of listaTiradores) await devolverConsumo(t);
    await borrarMensajesInternos();
    liberarMarcadas();
  };

  try {
    // Primero se comprometen los usos de todos los integrantes. Así sabemos que la orden puede ejecutarse
    // sin haber aplicado daño antes de descubrir que solo un atacante pudo consumir su actividad.
    for (const c of candidatos) {
      const token = tokenDoc(uuidCombatiente(c)), actor = token?.actor ?? c.actor;
      const activity = buscarActividadAtaque(actor, perfil.referencia);
      if (!actorPuedeAtacar(actor) || !activity || activity.canUse === false) continue;
      const turno = datosTurno(combat, c.id);
      if (turno?.ronda === combat.round && turno.accion) continue;
      marcar(activity);
      let uso;
      try {
        uso = await activity.use(
          { subsequentActions: false },
          { configure: false },
          { create: true, data: { whisper, flags: { [MOD]: { ataqueColectivoInterno: operacion } } } }
        );
      } catch (err) {
        console.warn(MOD + " | consumo de ataque colectivo", err);
        continue;
      }
      const mensajeUso = uso?.message;
      if (!mensajeUso?.id) {
        const deltas = uso?.system?.deltas ?? uso?.data?.system?.deltas;
        if (deltas && activity.refund) await activity.refund(foundry.utils.deepClone(deltas)).catch(() => null);
        continue;
      }
      mensajesInternos.add(mensajeUso.id);
      tiradores.push({
        combatiente: c, actor, token, activity, mensajeUso,
        inventarioAntes: inventarioAntes(actor), inventarioConsumido: []
      });
    }
    if (tiradores.length < 2) {
      await revertirOrden(tiradores);
      return ui.notifications.warn("No se pudieron preparar al menos dos integrantes. Se devolvieron los consumos realizados.");
    }

    const lider = tiradores.find(t => uuidCombatiente(t.combatiente) === unidad.lider) ?? tiradores[0];
    const bono = bonoCoordinacionEscuadra(tiradores.length);
    const resultados = [];
    const cambiosVida = [];
    const efectosNuevos = [];
    const consumosDeshacer = [];
    const itemsDeshacer = [];
    const participantesFinales = [];
    const objetivoPrincipal = objetivos[0];

    const registrarDano = async (tokenObjetivo, danos, activity, salvado = false, multiplicador = 1) => {
      const actorObjetivo = tokenObjetivo?.actor;
      if (!actorObjetivo) return { dano: 0, pgAntes: undefined, pgDespues: undefined, efectos: [] };
      const antes = pgDe(actorObjetivo);
      if (danos?.length && multiplicador > 0) {
        await actorObjetivo.applyDamage(danos.map(d => ({ ...d, properties: new Set(d.properties ?? []) })), { multiplier: multiplicador });
      }
      const despues = pgDe(actorObjetivo);
      const delta = Math.max(0, antes.value - despues.value) + Math.max(0, antes.temp - despues.temp);
      if (delta) cambiosVida.push({
        uuid: actorObjetivo.uuid,
        sumar: {
          "system.attributes.hp.value": antes.value - despues.value,
          "system.attributes.hp.temp": antes.temp - despues.temp
        }
      });
      const efectos = await aplicarEfectosDeAtaque(actorObjetivo, activity, salvado).catch(err => {
        console.warn(MOD + " | efectos de ataque colectivo", err);
        return [];
      });
      efectosNuevos.push(...efectos.map(e => e.uuid));
      return { dano: delta, pgAntes: antes.value, pgDespues: despues.value, efectos: efectos.map(e => e.name) };
    };

    if (modo === "individual") {
      // Secuencia real: tirada → ventana(s) de reacción/choque → daño → siguiente atacante.
      const procesados = new Set();
      await ejecutarEnSecuencia(tiradores, async t => {
        procesados.add(t);
        try {
          const ataque = await t.activity.rollAttack(
            { event: null }, { configure: false },
            { create: true, data: {
              system: { origin: t.mensajeUso.id }, whisper,
              flags: { [MOD]: { ataqueColectivoInterno: operacion } }
            } }
          );
          const roll = Array.isArray(ataque) ? ataque[0] : ataque;
          t.inventarioConsumido = cambiosInventario(t.actor, t.inventarioAntes);
          if (!roll) {
            await devolverConsumo(t);
            return;
          }
          let resolucion = { roll, targets: [objetivoPrincipal] };
          if (typeof verbeApi?.resolverAtaqueEscuadra === "function") {
            resolucion = await verbeApi.resolverAtaqueEscuadra({
              activity: t.activity, roll, token: t.token, targets: [objetivoPrincipal], area: false
            });
          }
          try {
          const rollFinal = resolucion?.roll ?? roll;
          const targetFinal = resolucion?.targets?.[0] ?? null;
          if (!targetFinal?.actor) {
            resultados.push({ nombre: t.token?.name ?? t.actor.name, sinTirada: true,
              detalle: "Ataque detenido o desviado por una reacción." });
            participantesFinales.push(t);
            return;
          }
          const natural = naturalDe(rollFinal);
          const ca = Number(targetFinal.actor.system?.attributes?.ac?.value);
          const acierto = resolverImpactoAtaque({
            total: Number(rollFinal.total) || 0, natural,
            ca: Number.isFinite(ca) ? ca : null,
            coberturaTotal: !!targetFinal.actor.statuses?.has?.("coverTotal")
          });
          let aplicado = { dano: 0, efectos: [] };
          if (acierto.impacta) {
            const tiradasDano = t.activity.damage?.parts?.length
              ? await t.activity.rollDamage({ isCritical: acierto.critico }, { configure: false }, { create: false })
              : null;
            const danos = descripcionesDano(tiradasDano);
            const danoTotal = danos.reduce((n, d) => n + (Number(d.value) || 0), 0);
            const tiposDano = [...new Set(danos.map(d => d.type).filter(Boolean))];
            const reaccion = danoTotal > 0 ? await verbeApi?.resolverReaccionPostDanio?.({
              actor: targetFinal.actor, atacante: t.actor, item: t.activity.item, activity: t.activity,
              danoTotal, tiposDano, area: false
            }) : null;
            if (reaccion) {
              aplicado = { dano: null, pgAntes: undefined, pgDespues: undefined, efectos: [], reaccion: reaccion.nombre };
            } else {
              aplicado = await registrarDano(targetFinal, danos, t.activity, false, 1);
            }
          }
          resultados.push({
            nombre: t.token?.name ?? t.actor.name, total: Number(rollFinal.total) || 0, natural,
            ca: acierto.ca, impacta: acierto.impacta, critico: acierto.critico,
            dano: aplicado.dano, pgAntes: aplicado.pgAntes, pgDespues: aplicado.pgDespues, efectos: aplicado.efectos,
            detalle: aplicado.reaccion ? `Reacción ${aplicado.reaccion}: el daño y los efectos quedan pendientes de resolución manual.` : undefined
          });
          participantesFinales.push(t);
          } finally {
            try { await resolucion?.limpiar?.(); } catch (error) { console.warn(MOD + " | limpieza de reacción", error); }
          }
        } catch (err) {
          t.inventarioConsumido = cambiosInventario(t.actor, t.inventarioAntes);
          await devolverConsumo(t);
          console.warn(MOD + " | ataque individual de escuadra", err);
        }
      }, () => Number(objetivoPrincipal.actor?.system?.attributes?.hp?.value ?? 1) > 0);
      for (const t of tiradores) if (!procesados.has(t)) await devolverConsumo(t);
    } else if (modo === "grupo") {
      // El líder hace una sola tirada de ataque; la coordinación mejora esa tirada, no añade ataques.
      const inventario = lider.inventarioAntes;
      const ataque = await lider.activity.rollAttack(
        { event: null }, { configure: false },
        { create: true, data: {
          system: { origin: lider.mensajeUso.id }, whisper,
          flags: { [MOD]: { ataqueColectivoInterno: operacion } }
        } }
      );
      const roll = Array.isArray(ataque) ? ataque[0] : ataque;
      lider.inventarioConsumido = cambiosInventario(lider.actor, inventario);
      if (!roll) throw new Error("No se pudo resolver la tirada del líder.");
      if (bono > 0) roll._total = (Number(roll.total) || 0) + bono;
      let resolucion = { roll, targets: [objetivoPrincipal] };
      if (typeof verbeApi?.resolverAtaqueEscuadra === "function") {
        resolucion = await verbeApi.resolverAtaqueEscuadra({
          activity: lider.activity, roll, token: lider.token, targets: [objetivoPrincipal], area: false
        });
      }
      try {
      const rollFinal = resolucion?.roll ?? roll;
      const targetFinal = resolucion?.targets?.[0] ?? null;
      const natural = naturalDe(rollFinal);
      if (!targetFinal?.actor) {
        resultados.push({ nombre: "Ataque combinado", sinTirada: true,
          detalle: "La técnica fue interceptada antes del impacto." });
      } else {
        const ca = Number(targetFinal.actor.system?.attributes?.ac?.value);
        const acierto = resolverImpactoAtaque({
          total: Number(rollFinal.total) || 0, natural,
          ca: Number.isFinite(ca) ? ca : null,
          coberturaTotal: !!targetFinal.actor.statuses?.has?.("coverTotal")
        });
        let aplicado = { dano: 0, efectos: [] };
        if (acierto.impacta) {
          const tiradasDano = lider.activity.damage?.parts?.length
            ? await lider.activity.rollDamage({ isCritical: acierto.critico }, { configure: false }, { create: false })
            : null;
          const danos = descripcionesDano(tiradasDano);
          const danoTotal = danos.reduce((n, d) => n + (Number(d.value) || 0), 0);
          const tiposDano = [...new Set(danos.map(d => d.type).filter(Boolean))];
          const reaccion = danoTotal > 0 ? await verbeApi?.resolverReaccionPostDanio?.({
            actor: targetFinal.actor, atacante: lider.actor, item: lider.activity.item, activity: lider.activity,
            danoTotal, tiposDano, area: false
          }) : null;
          if (reaccion) {
            aplicado = { dano: null, pgAntes: undefined, pgDespues: undefined, efectos: [], reaccion: reaccion.nombre };
          } else aplicado = await registrarDano(targetFinal, danos, lider.activity, false, 1);
        }
        resultados.push({
          nombre: "Ataque combinado · " + (lider.token?.name ?? lider.actor.name),
          total: Number(rollFinal.total) || 0, natural, ca: acierto.ca,
          impacta: acierto.impacta, critico: acierto.critico,
          dano: aplicado.dano, pgAntes: aplicado.pgAntes, pgDespues: aplicado.pgDespues,
          efectos: aplicado.efectos,
          detalle: aplicado.reaccion
            ? "Bono de coordinación +" + bono + "; una sola tirada. Reacción " + aplicado.reaccion + ": el daño y los efectos quedan pendientes de resolución manual."
            : "Bono de coordinación +" + bono + "; una sola tirada."
        });
      }
      participantesFinales.push(...tiradores);
      } finally {
        try { await resolucion?.limpiar?.(); } catch (error) { console.warn(MOD + " | limpieza de reacción", error); }
      }
      lider.inventarioConsumido = cambiosInventario(lider.actor, inventario);
    } else {
      // Volcado de área: el DM marca los afectados; todos hacen una salvación contra una única CD.
      const dc = calcularDCEscuadra(lider.actor, lider.activity, tiradores.length, seleccion.salvacion);
      const dcInfo = "CD " + dc.dc + " (" + dc.ability.toUpperCase() + ") · coordinación +" + dc.bono;
      let resolucion = { targets: objetivos };
      if (typeof verbeApi?.resolverAtaqueEscuadra === "function") {
        resolucion = await verbeApi.resolverAtaqueEscuadra({
          activity: lider.activity, roll: null, token: lider.token, targets: objetivos, area: true,
          saveAbility: dc.ability, saveDC: dc.dc
        });
      }
      try {
      // La reacción se resuelve antes de tirar el daño; las salvaciones vienen después.
      const tiradasDano = lider.activity.damage?.parts?.length
        ? await lider.activity.rollDamage({}, { configure: false }, { create: false })
        : null;
      const danos = descripcionesDano(tiradasDano);
      const afectados = resolucion?.targets ?? objetivos;
      const afectadosIds = new Set(afectados.map(tokenId));
      for (const objetivo of objetivos.filter(t => !afectadosIds.has(tokenId(t)))) {
        resultados.push({ nombre: objetivo.name ?? objetivo.actor?.name ?? "Objetivo", sinTirada: true,
          detalle: "Protegido antes de realizar la salvación de área." });
      }
      for (const objetivo of afectados) {
        const actorObjetivo = objetivo?.actor;
        if (!actorObjetivo) continue;
        const tiradasSalvacion = await actorObjetivo.rollSavingThrow(
          { ability: dc.ability, target: dc.dc },
          { configure: false },
          { data: { flavor: "Ataque de escuadra · salvación de " + dc.ability.toUpperCase() + " CD " + dc.dc } }
        ).catch(err => {
          console.warn(MOD + " | salvación de área de escuadra", err);
          return null;
        });
        const salvacion = Array.isArray(tiradasSalvacion) ? tiradasSalvacion[0] : tiradasSalvacion;
        if (!salvacion || !Number.isFinite(Number(salvacion.total))) {
          resultados.push({ nombre: objetivo.name ?? actorObjetivo.name, sinTirada: true,
            detalle: "No se pudo obtener la salvación; el DM debe resolver este objetivo manualmente." });
          continue;
        }
        const salvado = Number(salvacion.total) >= dc.dc;
        const metaActividad = lider.activity.item?.getFlag?.(MOD, "verbe") ?? lider.activity.item?.flags?.[MOD]?.verbe ?? {};
        const esTecnica = !!metaActividad.id || lider.activity.item?.type === "spell";
        const reaccionPostSave = salvado ? await verbeApi?.resolverReaccionPostSalvacion?.({
          actor: actorObjetivo, atacante: lider.actor, item: lider.activity.item, area: true,
          ability: dc.ability, dc: dc.dc, grado: Number(metaActividad.grado ?? metaActividad.g ?? 0)
        }) : null;
        if (reaccionPostSave) {
          resultados.push({
            nombre: objetivo.name ?? actorObjetivo.name, salvacion: Number(salvacion.total), dc: dc.dc, salvado,
            dano: null, efectos: [],
            detalle: dcInfo + ". Reacción " + reaccionPostSave.nombre + ": el objetivo supera la salvación y devuelve el efecto; el DM resuelve el resultado sobre quien lanzó la técnica."
          });
          continue;
        }
        const multiplicador = multiplicadorSalvacion(salvado, lider.activity.damage?.onSave ?? "half");
        const tiposDano = [...new Set(danos.map(d => d.type).filter(Boolean))];
        const danoPendiente = danos.reduce((n, d) => n + (Number(d.value) || 0), 0) * multiplicador;
        const reaccionPostDanio = multiplicador > 0 ? await verbeApi?.resolverReaccionPostDanio?.({
          actor: actorObjetivo, atacante: lider.actor, item: lider.activity.item, activity: lider.activity,
          danoTotal: danoPendiente, tiposDano, area: true, ability: dc.ability, dc: dc.dc
        }) : null;
        let aplicado;
        if (reaccionPostDanio) {
          aplicado = { dano: null, pgAntes: undefined, pgDespues: undefined, efectos: [], reaccion: reaccionPostDanio.nombre };
        } else {
          aplicado = await registrarDano(objetivo, danos, lider.activity, salvado, multiplicador);
        }
        resultados.push({
          nombre: objetivo.name ?? actorObjetivo.name, salvacion: Number(salvacion.total), dc: dc.dc, salvado,
          dano: aplicado.dano, pgAntes: aplicado.pgAntes, pgDespues: aplicado.pgDespues,
          efectos: aplicado.efectos,
          detalle: aplicado.reaccion
            ? dcInfo + ". Reacción " + aplicado.reaccion + ": el daño y los efectos quedan pendientes de resolución manual."
            : dcInfo
        });
      }
      participantesFinales.push(...tiradores);
      } finally {
        try { await resolucion?.limpiar?.(); } catch (error) { console.warn(MOD + " | limpieza de reacción", error); }
      }
      lider.inventarioConsumido = cambiosInventario(lider.actor, lider.inventarioAntes);
    }

    if (!participantesFinales.length) throw new Error("No se pudo resolver ningún ataque de la escuadra.");
    // Preparar datos de Deshacer: reembolso de recursos, munición, daño y efectos de cada objetivo.
    const deshacer = { cambios: [], sumar: cambiosVida, borrar: efectosNuevos, devolver: [], unidad: null };
    for (const t of participantesFinales) {
      const deltas = t.mensajeUso?.system?.deltas ?? t.mensajeUso?.data?.system?.deltas;
      if (deltas && t.activity.refund) deshacer.devolver.push({ actividad: t.activity.uuid, consumido: foundry.utils.deepClone(deltas) });
      if (t.inventarioConsumido?.length) itemsDeshacer.push({ actor: t.actor.uuid, items: t.inventarioConsumido });
    }
    if (itemsDeshacer.length) deshacer.restaurarItems = itemsDeshacer;

    const turnoAntes = combat.getFlag(MOD, "turnoDnD") ?? {};
    const accionesAntes = combat.getFlag(MOD, "unidadesAcciones") ?? {};
    const ordenesAntes = combat.getFlag(MOD, "unidadesOrdenes") ?? {};
    const idsTiradores = participantesFinales.map(t => t.combatiente.id);
    const idsBloqueados = [...new Set([
      ...combatientesBloqueadosEnRonda(accionesAntes ?? {}, ronda),
      ...idsTiradores
    ])];
    const turnoDespues = { ...turnoAntes };
    for (const t of participantesFinales) {
      const anterior = turnoAntes[t.combatiente.id];
      const base = anterior?.ronda === combat.round ? anterior : turnoVacio(combat.round, combat.turn);
      turnoDespues[t.combatiente.id] = { ...base, accion: true };
    }
    await combat.setFlag(MOD, "turnoDnD", turnoDespues);
    await combat.setFlag(MOD, "unidadesAcciones", { ...accionesAntes, [ronda]: idsBloqueados });
    await combat.setFlag(MOD, "unidadesOrdenes", { ...ordenesAntes, [ronda]: [...new Set([...usadas, id])] });
    deshacer.unidad = {
      combate: combat.uuid,
      turnosPrevios: Object.fromEntries(idsTiradores.map(cid => [cid, turnoAntes[cid] ?? null])),
      bloqueadosPrevios: idsTiradores.filter(cid => bloqueados.has(cid)),
      ordenYaUsada: usadas.has(id)
    };

    const objetivoFicha = modo === "area"
      ? { name: objetivos.map(t => t.name ?? t.actor?.name ?? "Objetivo").join(", ") }
      : objetivoPrincipal;
    const resumen = modo === "individual"
      ? "Cada ataque esperó sus defensas y su choque antes de resolver el siguiente."
      : modo === "grupo"
        ? "El líder hizo una sola tirada con +" + bono + " por coordinación; el daño se tiró una vez."
        : "Una sola descarga; cada objetivo realizó su propia salvación. " + "CD " + calcularDCEscuadra(lider.actor, lider.activity, tiradores.length, seleccion.salvacion).dc + ".";
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({
        actor: modo === "area" ? lider.actor : objetivoPrincipal.actor,
        token: modo === "area" ? (lider.token?.object ?? lider.token) : objetivoPrincipal
      }),
      whisper,
      content: htmlAtaqueUnidad(unidad, objetivoFicha, resultados, { modo, resumen }),
      flags: { [MOD]: { deshacer, resolucionUnidad: { id, ronda: combat.round, objetivo: objetivos.map(tokenId) } } }
    });
    await borrarMensajesInternos();
    ui.notifications.info(unidad.nombre + ": orden " + (modo === "individual" ? "individual" : modo === "grupo" ? "combinada" : "de área")
      + " resuelta; " + resultados.length + " resultado(s) registrado(s).");
  } catch (err) {
    console.error(MOD + " | ataque de escuadra", err);
    await revertirOrden(tiradores);
    return ui.notifications.warn("La orden no pudo completarse y se devolvieron los consumos que se pudieron revertir: " + (err?.message ?? err));
  } finally {
    liberarMarcadas();
  }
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
        disolver: GestorUnidades.#disolver, renombrar: GestorUnidades.#renombrar, seleccionar: GestorUnidades.#seleccionar,
        iniciativa: GestorUnidades.#iniciativa, ataque: GestorUnidades.#ataque, finTurno: GestorUnidades.#finTurno, refrescar: GestorUnidades.#refrescar
      }
    };
    static #refrescar() { this.render(); }
    static async #asignar(_ev, target) {
      const { docs, invalidos } = validarSeleccionEscuadra(canvas.tokens?.controlled ?? [], escenaActual()?.id);
      if (invalidos.length) return ui.notifications.warn("No se asignó ningún token. Desmarca los tokens que no sean PNJ o no pertenezcan a esta escena.");
      if (!docs.length) return ui.notifications.warn("Selecciona uno o más tokens de PNJ.");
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
    static async #renombrar(_ev, target) {
      const unidad = leerUnidades().find(u => u.id === target.dataset.id);
      if (!unidad) return;
      const resultado = await foundry.applications.api.DialogV2.wait({
        window: { title: `Renombrar · ${unidad.nombre}`, icon: "fa-solid fa-pen" },
        content: `<div class="ecos-dialogo ecos-unidades-form"><label>Nombre de la escuadra<input name="nombre" type="text" maxlength="60" value="${esc(unidad.nombre)}" autofocus></label></div>`,
        buttons: [
          { action: "guardar", label: "Guardar nombre", icon: "fa-solid fa-check", default: true,
            callback: (_ev, btn) => ({ nombre: String(btn.form.elements.nombre?.value ?? "").trim() }) },
          { action: "cancelar", label: "Cancelar" }
        ],
        rejectClose: false
      });
      if (!resultado || resultado === "cancelar") return;
      const validado = validarNombreEscuadra(leerUnidades(), unidad.id, resultado.nombre);
      if (!validado.ok) return ui.notifications.warn(validado.motivo === "duplicado"
        ? "Ya existe otra escuadra con ese nombre (sin distinguir mayúsculas ni tildes)."
        : "El nombre no puede estar vacío.");
      const actualizadas = leerUnidades().map(u => u.id === unidad.id ? { ...u, nombre: validado.nombre } : u);
      await guardarUnidades(actualizadas);
      this.render();
      ui.notifications.info(`Escuadra renombrada: ${validado.nombre}.`);
    }
    static async #seleccionar(_ev, target) {
      const unidad = leerUnidades().find(u => u.id === target.dataset.id);
      if (!unidad || !canvas?.tokens) return;
      const placeables = lista(canvas.tokens.placeables);
      const encontrados = unidad.miembros.map(uuid => placeables.find(t =>
        (t?.document ?? t)?.uuid === uuid
      )).filter(Boolean);
      if (!encontrados.length) return ui.notifications.warn("No hay integrantes visibles de esta escuadra en la escena activa.");
      canvas.tokens.releaseAll();
      for (const token of encontrados) token.control({ releaseOthers: false });
      if (encontrados.length < unidad.miembros.length) {
        ui.notifications.warn(`Seleccionados ${encontrados.length} de ${unidad.miembros.length}; algunos miembros no están presentes en la escena activa.`);
      } else {
        ui.notifications.info(`${encontrados.length} integrantes de ${unidad.nombre} seleccionados en el mapa.`);
      }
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
    static async #ataque(_ev, target) { await ataqueColectivo(target.dataset.id); this.render(); }
    static async #finTurno(_ev, target) { await finalizarTurnoUnidad(target.dataset.id); this.render(); }
    async _renderHTML() {
      if (!game.user.isGM) return "<p>Esta herramienta está disponible solo para el Director de Juego.</p>";
      const unidades = leerUnidades(), combat = game.combat;
      const secciones = unidades.map(u => {
        const docs = u.miembros.map(uuid => tokenDoc(uuid)).filter(Boolean);
        const combatientes = combatientesDe(u, combat), ini = resumenIniciativa(combatientes);
        const nombres = docs.map(doc => doc.name);
        const busqueda = normalizarBusquedaEscuadra([u.nombre, ...nombres].join(" "));
        const filas = u.miembros.map(uuid => {
          const doc = tokenDoc(uuid), c = combatientes.find(x => uuidCombatiente(x) === uuid), actor = doc?.actor;
          const pg = actor?.system?.attributes?.hp;
          const actual = pg ? Math.max(0, Number(pg.value) || 0) : 0;
          const maximo = pg ? Math.max(1, Number(pg.max) || 1) : 1;
          const porcentaje = pg ? Math.round(Math.min(100, actual / maximo * 100)) : 0;
          const salud = pg ? `${actual}/${maximo} PG` : "Sin ficha";
          const estado = !doc ? "Token no disponible" : actual <= 0 && pg ? "A 0 PG" : actorImpedidoDeActuar(actor) ? "Incapacitado" : "Activo";
          const estadoClase = estado === "Activo" ? "activo" : estado === "Incapacitado" || estado === "A 0 PG" ? "alerta" : "ausente";
          return `<li>
            <span class="ecos-uc-miembro-datos">
              <b>${esc(doc?.name ?? "Token no disponible")}</b>
              <small>${esc(salud)} · ${c ? (c.initiative ?? "Sin iniciativa") : "Fuera del combate"}
                · <span class="ecos-uc-estado ${estadoClase}">${estado}</span>
                ${uuid === u.lider ? ' · <span class="ecos-uc-lider-etiqueta">♛ LÍDER</span>' : ""}
              </small>
              ${pg ? `<span class="ecos-uc-vida" role="meter" aria-label="Vida de ${esc(doc?.name ?? "PNJ")}" aria-valuemin="0" aria-valuemax="${maximo}" aria-valuenow="${actual}"><i style="width:${porcentaje}%"></i></span>` : ""}
            </span>
            <span class="ecos-uc-miembro-acciones">
              ${uuid !== u.lider ? `<button type="button" data-action="lider" data-id="${esc(u.id)}" data-uuid="${esc(uuid)}" title="Nombrar líder">Hacer líder</button>` : ""}
              <button type="button" data-action="quitar" data-id="${esc(u.id)}" data-uuid="${esc(uuid)}" title="Quitar integrante"><i class="fa-solid fa-xmark"></i></button>
            </span>
          </li>`;
        }).join("");
        const iniTexto = ini.estado === "comun" ? String(ini.iniciativa) : ini.estado === "pendiente" ? "Pendiente" : ini.estado === "parcial" ? `${ini.tirados}/${ini.total} tirados` : ini.estado === "mixta" ? "Individual" : "—";
        return `<section class="ecos-uc-unidad" data-unidad="${esc(u.id)}" data-busqueda="${esc(busqueda)}">
          <header>
            <div class="ecos-uc-titulo">
              <h3>${esc(u.nombre)}</h3>
              <small>${docs.length}/${u.miembros.length} en escena · ${combatientes.length} en combate · Iniciativa: ${esc(iniTexto)}</small>
            </div>
            <div class="ecos-uc-acciones">
              <button type="button" data-action="seleccionar" data-id="${esc(u.id)}" title="Seleccionar todos sus integrantes en el mapa"><i class="fa-solid fa-crosshairs"></i> Seleccionar</button>
              <button type="button" data-action="asignar" data-id="${esc(u.id)}" title="Añadir tokens seleccionados"><i class="fa-solid fa-user-plus"></i> Añadir selección</button>
              <button type="button" data-action="renombrar" data-id="${esc(u.id)}" title="Cambiar el nombre de la escuadra"><i class="fa-solid fa-pen"></i> Renombrar</button>
              <button type="button" data-action="iniciativa" data-id="${esc(u.id)}" ${combatientes.length ? "" : "disabled"} title="Una tirada nativa del líder, compartida por la unidad"><i class="fa-solid fa-dice-d20"></i> Tirar iniciativa</button>
              <button type="button" data-action="ataque" data-id="${esc(u.id)}" ${combatientes.length > 1 && ini.estado === "comun" ? "" : "disabled"} title="Ordenar un ataque de todos los integrantes elegibles al objetivo marcado"><i class="fa-solid fa-crosshairs"></i> Ataque colectivo</button>
              <button type="button" data-action="finTurno" data-id="${esc(u.id)}" ${disponibilidadCierreUnidad(u, combatientes, combat).ok ? "" : "disabled"} title="Cierra solo el bloque contiguo si todos gastaron su Acción"><i class="fa-solid fa-forward-step"></i> Cerrar turno</button>
              <button type="button" data-action="disolver" data-id="${esc(u.id)}" title="Disolver unidad"><i class="fa-solid fa-trash"></i></button>
            </div>
          </header>
          <ul>${filas || "<li>Sin integrantes.</li>"}</ul>
        </section>`;
      }).join("");
      return `<div class="ecos-uc-marco">
        <p>Organiza PNJ sin reemplazar sus fichas ni sus combatientes nativos. La iniciativa compartida usa la tirada del líder; los turnos y recursos siguen siendo individuales.</p>
        <div class="ecos-uc-filtro">
          <label><i class="fa-solid fa-magnifying-glass"></i><input type="search" data-uc-filtro placeholder="Buscar escuadra o integrante…" aria-label="Buscar escuadra o integrante"></label>
          <small data-uc-resultados>${unidades.length} escuadra(s)</small>
        </div>
        <div class="ecos-uc-top"><b>${unidades.length} escuadra(s) · ${unidades.reduce((n, u) => n + u.miembros.length, 0)} integrantes</b><button type="button" data-action="refrescar"><i class="fa-solid fa-rotate"></i> Actualizar</button></div>
        <p class="ecos-uc-sin-resultados" data-uc-sin-resultados hidden>No hay escuadras o integrantes que coincidan con la búsqueda.</p>
        ${secciones || '<p class="ecos-nota">Todavía no hay escuadras. Selecciona un PNJ y usa «Asignar escuadra» en su tarjeta de Acciones.</p>'}
      </div>`;
    }
    _replaceHTML(html, content) {
      content.innerHTML = html;
      const filtro = content.querySelector("[data-uc-filtro]");
      if (!filtro) return;
      filtro.value = this._filtroEscuadras ?? "";
      const aplicar = () => {
        this._filtroEscuadras = filtro.value;
        const consulta = normalizarBusquedaEscuadra(filtro.value);
        const tarjetas = [...content.querySelectorAll("[data-unidad]")];
        let visibles = 0;
        for (const tarjeta of tarjetas) {
          const coincide = !consulta || String(tarjeta.dataset.busqueda ?? "").includes(consulta);
          tarjeta.hidden = !coincide;
          if (coincide) visibles++;
        }
        const contador = content.querySelector("[data-uc-resultados]");
        if (contador) contador.textContent = `Viendo ${visibles} de ${tarjetas.length} escuadra(s)`;
        const vacio = content.querySelector("[data-uc-sin-resultados]");
        if (vacio) vacio.hidden = visibles > 0 || tarjetas.length === 0;
      };
      filtro.addEventListener("input", aplicar);
      aplicar();
    }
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
      li.querySelector(".ecos-unidad-lider-mini")?.remove();
      const c = game.combat?.combatants?.get(li.dataset.combatantId);
      const u = c && leerUnidades().find(x => x.miembros.includes(uuidCombatiente(c)));
      if (!u) continue;
      const nombreToken = li.querySelector(".token-name, .name, h4") ?? li;
      const marca = document.createElement("span");
      marca.className = "ecos-unidad-mini";
      marca.textContent = u.nombre;
      nombreToken.append(marca);
      if (u.lider === uuidCombatiente(c)) {
        const lider = document.createElement("span");
        lider.className = "ecos-unidad-lider-mini";
        lider.textContent = "♛ LÍDER";
        nombreToken.append(lider);
      }
    }
    if (!game.user.isGM || !game.combat) return;
    const unidades = leerUnidades().map(u => ({ unidad: u, combatientes: combatientesDe(u) })).filter(x => x.combatientes.length);
    if (!unidades.length) return;
    const bloque = document.createElement("section");
    bloque.className = "ecos-unidades-tracker";
    bloque.innerHTML = `<header><b><i class="fa-solid fa-people-group"></i> Unidades del encuentro</b><button type="button" data-gestor>Administrar</button></header>${unidades.map(({ unidad, combatientes }) => {
      const ini = resumenIniciativa(combatientes);
      const valor = ini.estado === "comun" ? ini.iniciativa : ini.estado === "pendiente" ? "Pendiente" : ini.estado === "parcial" ? "Parcial" : "Mixta";
      const cierre = disponibilidadCierreUnidad(unidad, combatientes, game.combat);
      return `<div class="ecos-uc-tracker-fila"><span><b>${esc(unidad.nombre)}</b><small>${combatientes.length} combatiente(s)</small></span><span>Iniciativa <b>${esc(valor)}</b></span><button type="button" data-iniciativa="${esc(unidad.id)}" ${ini.estado === "comun" ? "disabled" : ""}>Tirar unidad</button><button type="button" data-ataque="${esc(unidad.id)}" ${combatientes.length > 1 && ini.estado === "comun" ? "" : "disabled"}>Ataque colectivo</button><button type="button" data-fin-unidad="${esc(unidad.id)}" ${cierre.ok ? "" : "disabled"} title="${esc(textoMotivoCierre(cierre))}">Cerrar turno</button></div>`;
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
      const ataque = ev.target.closest("[data-ataque]");
      if (ataque) ataqueColectivo(ataque.dataset.ataque).catch(err => {
        console.error(`${MOD} | ataque colectivo`, err);
        ui.notifications.error("No se pudo resolver el ataque colectivo de la escuadra.");
      });
      const fin = ev.target.closest("[data-fin-unidad]");
      if (fin) finalizarTurnoUnidad(fin.dataset.finUnidad).catch(err => {
        console.error(`${MOD} | cerrar turno de unidad`, err);
        ui.notifications.error("No se pudo cerrar el turno de la escuadra.");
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
  Hooks.on("refreshToken", dibujarMarcaLider);
  Hooks.on("canvasReady", () => {
    invalidarCacheUnidades();
    refrescarMarcasLider();
  });
  const refrescarInterfacesUnidades = () => {
    if (instanciaGestor?.rendered) instanciaGestor.render();
    if (ui.combat?.rendered) ui.combat.render();
  };
  // Solo los cambios del combate alteran el resumen de iniciativa y las acciones de unidad.
  for (const hook of ["createCombatant", "updateCombatant", "deleteCombatant", "updateCombat"]) {
    Hooks.on(hook, refrescarInterfacesUnidades);
  }
  // Cambiar de escena invalida las unidades almacenadas y actualiza sus marcas de líder.
  Hooks.on("updateScene", () => {
    invalidarCacheUnidades();
    refrescarMarcasLider();
    refrescarInterfacesUnidades();
  });
  // Mover o girar una ficha no cambia la composición ni la iniciativa de una escuadra.
  Hooks.on("updateToken", (_doc, cambios) => {
    if (esActualizacionSoloMovimientoToken(cambios)) return;
    refrescarInterfacesUnidades();
  });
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
      refrescarInterfacesUnidades();
    }
  });
  Hooks.once("ready", () => {
    const api = game.modules.get(MOD)?.api;
    if (api) api.unidadesCombate = { abrir: abrirGestorUnidades, asignar: asignarTokenAUnidad, seleccionar: abrirSelectorUnidad, iniciativa: tirarIniciativaUnidad, ataque: ataqueColectivo, finalizarTurno: finalizarTurnoUnidad, listar: leerUnidades, refrescar: () => { if (instanciaGestor?.rendered) instanciaGestor.render(); } };
  });
}
