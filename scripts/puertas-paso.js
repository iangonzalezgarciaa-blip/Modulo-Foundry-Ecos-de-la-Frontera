/**
 * Puertas de paso entre escenas (mapas y telones).
 *
 * - Cada puerta enlazada guarda en flags.ecos-frontera.paso { escena, puerta } la escena (y la puerta) de destino.
 * - Las puertas nacen ocultas (puerta secreta): los jugadores solo ven el muro hasta que el DM la revela.
 * - DM: clic derecho sobre el icono de la puerta → menú (enlazar, quitar enlace, revelar, ocultar, abrir, bloquear,
 *   ir a la escena, cruzar con los tokens elegidos). Ctrl + clic derecho conserva el bloqueo nativo de Foundry.
 * - Jugadores: clic derecho sobre su token junto a una puerta enlazada y revelada → botón «Cruzar».
 * - Herramienta «Puertas de paso» (barra de Muros): crear entrada y salida ocultas en una cadena de escenas,
 *   quitar las creadas (revertir) y enlazar a mano.
 */
const MOD = "ecos-frontera";
const ETIQUETA = "ecosPaso";
const VOLVER = "volver";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const soyDM = () => !!game.user?.isGM;
const dmActivo = () => game.users?.activeGM ?? game.users?.find(u => u.isGM && u.active);
const esPrimerDM = () => soyDM() && dmActivo()?.id === game.user.id;

// ---------------------------------------------------------------- utilidades puras (con pruebas)

/** Distancia de un punto a un segmento [x1,y1,x2,y2]. */
export function distanciaASegmento(p, c) {
  const [x1, y1, x2, y2] = c;
  const dx = x2 - x1, dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / l2)) : 0;
  return Math.hypot(p.x - (x1 + t * dx), p.y - (y1 + t * dy));
}

/** Punto a «paso» píxeles de la puerta, hacia el lado donde está el centro de la escena. */
export function puntoJuntoAPuerta(c, centro, paso) {
  const [x1, y1, x2, y2] = c;
  const m = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  const largo = Math.hypot(x2 - x1, y2 - y1) || 1;
  let n = { x: -(y2 - y1) / largo, y: (x2 - x1) / largo };
  if ((centro.x - m.x) * n.x + (centro.y - m.y) * n.y < 0) n = { x: -n.x, y: -n.y };
  return { x: Math.round(m.x + n.x * paso), y: Math.round(m.y + n.y * paso) };
}

/** Coordenadas de un tramo de puerta de «largo» píxeles en el borde izquierdo o derecho del rectángulo de la escena. */
export function tramoEnBorde(rect, lado, largo, margen) {
  const x = lado === "izquierda" ? rect.x + margen : rect.x + rect.width - margen;
  const y = rect.y + rect.height / 2;
  return [Math.round(x), Math.round(y - largo / 2), Math.round(x), Math.round(y + largo / 2)];
}

/** Tramo de puerta centrado en un punto; vertical si el punto está cerca del borde izquierdo o derecho. */
export function tramoEnPunto(p, rect, largo) {
  const dx = Math.min(Math.abs(p.x - rect.x), Math.abs(rect.x + rect.width - p.x)) / (rect.width || 1);
  const dy = Math.min(Math.abs(p.y - rect.y), Math.abs(rect.y + rect.height - p.y)) / (rect.height || 1);
  const h = largo / 2;
  return dx < dy
    ? [Math.round(p.x), Math.round(p.y - h), Math.round(p.x), Math.round(p.y + h)]
    : [Math.round(p.x - h), Math.round(p.y), Math.round(p.x + h), Math.round(p.y)];
}

/** ¿El punto cae dentro del cono (rotación de Foundry: 0 = mira hacia abajo, sentido horario)? */
export function dentroDelCono(origen, rotacion, angulo, punto, margen = 0) {
  if (!(angulo < 360)) return true;
  const dx = punto.x - origen.x, dy = punto.y - origen.y;
  if (Math.hypot(dx, dy) <= margen) return true;
  const r = (Number(rotacion) || 0) * Math.PI / 180;
  const mira = { x: -Math.sin(r), y: Math.cos(r) };
  const cos = (dx * mira.x + dy * mira.y) / (Math.hypot(dx, dy) || 1);
  return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI <= angulo / 2 + 0.5;
}

/** Pares [origen, destino] de una cadena ordenada de escenas (entrada ← anterior, salida → siguiente). */
export function enlacesDeCadena(ids) {
  const pares = [];
  for (let i = 0; i < ids.length - 1; i++) pares.push([ids[i], ids[i + 1]]);
  return pares;
}

// ---------------------------------------------------------------- lectura de puertas

const TIPO = () => CONST.WALL_DOOR_TYPES;
const pasoDe = w => (w?.document ?? w)?.getFlag?.(MOD, "paso") ?? null;
const esPuerta = w => ((w?.document ?? w)?.door ?? 0) !== TIPO().NONE;
const oculta = w => (w?.document ?? w)?.door === TIPO().SECRET;
const centroTramo = c => ({ x: (c[0] + c[2]) / 2, y: (c[1] + c[3]) / 2 });
const rectEscena = s => s.dimensions?.sceneRect ?? { x: 0, y: 0, width: s.width, height: s.height };
const tamCelda = s => s.grid?.size ?? s.dimensions?.size ?? 100;

/** Puertas enlazadas cerca de un token (en celdas). */
export function puertasCerca(token, celdas = 2) {
  const s = token.document?.parent ?? token.parent;
  if (!s) return [];
  const doc = token.document ?? token;
  const g = tamCelda(s);
  const centro = { x: doc.x + (doc.width * g) / 2, y: doc.y + (doc.height * g) / 2 };
  const radio = celdas * g + (Math.max(doc.width, doc.height) - 1) * g / 2;
  return s.walls.filter(w => pasoDe(w)?.escena && esPuerta(w) && distanciaASegmento(centro, w.c) <= radio);
}

/** Destino de una puerta; «volver» lleva a la escena y puerta por la que llegó el token (callejones compartidos). */
function puertaDestino(origen, wall, tokenDoc = null) {
  let p = pasoDe(wall);
  if (p?.escena === VOLVER) p = tokenDoc?.getFlag?.(MOD, "pasoDesde") ? { escena: tokenDoc.getFlag(MOD, "pasoDesde").escena, puerta: tokenDoc.getFlag(MOD, "pasoDesde").puerta } : null;
  const destino = game.scenes.get(p?.escena);
  if (!destino) return { destino: null, puerta: null };
  let puerta = p.puerta ? destino.walls.get(p.puerta) : null;
  if (!puerta) puerta = destino.walls.find(w => pasoDe(w)?.escena === origen.id && pasoDe(w)?.puerta === wall.id)
    ?? destino.walls.find(w => pasoDe(w)?.escena === origen.id) ?? null;
  return { destino, puerta };
}

const nombreDestino = p => p?.escena === VOLVER ? "por donde llegó" : (game.scenes.get(p?.escena)?.name ?? "la escena enlazada");

// ---------------------------------------------------------------- cruzar (lo hace el DM)

async function cruzar({ tokenUuid, puertaUuid, usuario }) {
  const tokenDoc = await fromUuid(tokenUuid);
  const wall = await fromUuid(puertaUuid);
  if (!tokenDoc || !wall) return;
  const origen = tokenDoc.parent;
  const quien = game.users.get(usuario) ?? game.user;
  if (!quien.isGM) {
    if (!tokenDoc.testUserPermission(quien, "OWNER")) return;
    if (oculta(wall) || wall.ds === CONST.WALL_DOOR_STATES.LOCKED) return notificar(quien, "La puerta no se puede cruzar ahora.");
    if (!puertasCerca(tokenDoc, 2.8).some(w => w.id === wall.id)) return notificar(quien, "Acércate más a la puerta para cruzarla.");
  }
  const { destino, puerta } = puertaDestino(origen, wall, tokenDoc);
  if (!destino) return notificar(quien, pasoDe(wall)?.escena === VOLVER ? "No sé por dónde llegó ese token: el DM puede cruzarlo a mano." : "Esa puerta no lleva a ninguna escena.");
  const g = tamCelda(destino);
  const rect = rectEscena(destino);
  const centroEscena = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  const objetivo = puerta ? puntoJuntoAPuerta(puerta.c, centroEscena, g) : centroEscena;
  let celda = objetivo;
  try { celda = destino.grid.getCenterPoint(destino.grid.getOffset(objetivo)); } catch { /* rejilla sin offset */ }
  const sx = destino.grid?.sizeX ?? g, sy = destino.grid?.sizeY ?? g;
  const datos = tokenDoc.toObject();
  delete datos._id;
  datos.x = Math.round(celda.x - (tokenDoc.width * sx) / 2);
  datos.y = Math.round(celda.y - (tokenDoc.height * sy) / 2);
  foundry.utils.setProperty(datos, `flags.${MOD}.pasoDesde`, { escena: origen.id, token: tokenDoc.id, puerta: wall.id });
  const [nuevo] = await destino.createEmbeddedDocuments("Token", [datos], { ecosSinBalance: true });
  if (!nuevo) return;
  await origen.deleteEmbeddedDocuments("Token", [tokenDoc.id]);
  const duenos = game.users.filter(u => u.active && !u.isGM && (u.id === quien.id || tokenDoc.actor?.testUserPermission(u, "OWNER")));
  for (const u of duenos) game.socket.emit("pullToScene", destino.id, u.id);
  game.socket.emit(`module.${MOD}`, { [ETIQUETA]: "llegada", usuarios: [quien.id, ...duenos.map(u => u.id)], escena: destino.id, token: nuevo.id });
  if (quien.isGM) await abrirYSeleccionar(destino.id, nuevo.id);
}

async function abrirYSeleccionar(escenaId, tokenId) {
  const s = game.scenes.get(escenaId);
  if (!s) return;
  if (canvas.scene?.id !== s.id) await s.view();
  const t = canvas.tokens?.get(tokenId);
  if (t?.isOwner) { t.control({ releaseOthers: true }); canvas.animatePan({ x: t.center.x, y: t.center.y }); }
}

function notificar(usuario, texto) {
  if (usuario.id === game.user.id) return ui.notifications.warn(texto);
  game.socket.emit(`module.${MOD}`, { [ETIQUETA]: "aviso", usuario: usuario.id, texto });
}

export function pedirCruce(token, wall) {
  const datos = { tokenUuid: token.document.uuid, puertaUuid: (wall.document ?? wall).uuid, usuario: game.user.id };
  if (soyDM()) return cruzar(datos);
  if (!dmActivo()) return ui.notifications.warn("Necesitas que el DM esté conectado para cruzar.");
  game.socket.emit(`module.${MOD}`, { [ETIQUETA]: "cruzar", ...datos });
}

// ---------------------------------------------------------------- enlazar, revelar, ocultar

/** Enlaza la puerta con una escena; si «vuelta», enlaza o crea la puerta de regreso en el destino. */
export async function enlazar(wallDoc, escenaId, { puertaId = null, vuelta = true } = {}) {
  const origen = wallDoc.parent;
  if (escenaId === VOLVER) {
    await wallDoc.update({ [`flags.${MOD}.paso`]: { escena: VOLVER, puerta: null } });
    return ui.notifications.info("La puerta devuelve a cada token por donde llegó.");
  }
  const destino = game.scenes.get(escenaId);
  if (!destino) return;
  let regreso = puertaId ? destino.walls.get(puertaId) : null;
  if (!regreso && vuelta) regreso = destino.walls.find(w => pasoDe(w)?.escena === origen.id && !pasoDe(w)?.puerta) ?? null;
  if (!regreso && vuelta) {
    const g = tamCelda(destino);
    const [creada] = await destino.createEmbeddedDocuments("Wall", [nuevaPuerta(tramoEnBorde(rectEscena(destino), "izquierda", g, g / 2), origen.id, wallDoc.id)]);
    regreso = creada;
  }
  await wallDoc.update({ [`flags.${MOD}.paso`]: { escena: destino.id, puerta: regreso?.id ?? null } });
  if (regreso && vuelta) await regreso.update({ [`flags.${MOD}.paso`]: { escena: origen.id, puerta: wallDoc.id } });
  ui.notifications.info(`Puerta enlazada: ${origen.name} ⇄ ${destino.name}.`);
}

export async function quitarEnlace(wallDoc) {
  const p = pasoDe(wallDoc);
  await wallDoc.update({ [`flags.${MOD}.-=paso`]: null });
  const otra = p?.puerta ? game.scenes.get(p.escena)?.walls.get(p.puerta) : null;
  if (otra && pasoDe(otra)?.puerta === wallDoc.id) await otra.update({ [`flags.${MOD}.-=paso`]: null });
}

const revelar = w => w.update({ door: TIPO().DOOR });
const ocultar = w => w.update({ door: TIPO().SECRET });
const abrirCerrar = w => w.update({ ds: w.ds === CONST.WALL_DOOR_STATES.OPEN ? CONST.WALL_DOOR_STATES.CLOSED : CONST.WALL_DOOR_STATES.OPEN });
const bloquear = w => w.update({ ds: w.ds === CONST.WALL_DOOR_STATES.LOCKED ? CONST.WALL_DOOR_STATES.CLOSED : CONST.WALL_DOOR_STATES.LOCKED });

export function nuevaPuerta(c, escenaId, puertaId) {
  return {
    c, door: TIPO().SECRET, ds: CONST.WALL_DOOR_STATES.CLOSED,
    // Es un paso, no una pared: no tapa la vista ni la luz ni corta el movimiento.
    move: CONST.WALL_MOVEMENT_TYPES?.NONE ?? 0,
    sight: CONST.WALL_SENSE_TYPES?.NONE ?? 0, light: CONST.WALL_SENSE_TYPES?.NONE ?? 0, sound: CONST.WALL_SENSE_TYPES?.NONE ?? 0,
    flags: { [MOD]: { paso: { escena: escenaId, puerta: puertaId ?? null }, pasoCreada: true } }
  };
}

async function dialogoEnlazar(wallDoc) {
  const actual = pasoDe(wallDoc);
  const escenas = game.scenes.filter(s => s.id !== wallDoc.parent.id).sort((a, b) => a.name.localeCompare(b.name, "es"));
  const opciones = `<option value="${VOLVER}"${actual?.escena === VOLVER ? " selected" : ""}>↩ Por donde llegó cada token (callejón compartido)</option>` + escenas.map(s => `<option value="${s.id}"${s.id === actual?.escena ? " selected" : ""}>${esc(s.folder ? `${s.folder.name} · ` : "")}${esc(s.name)}</option>`).join("");
  const puertasDe = id => {
    const s = game.scenes.get(id);
    const ps = (s?.walls ?? []).filter(esPuerta);
    return `<option value="">Crear o usar la puerta de vuelta automática</option>` + ps.map((w, i) => `<option value="${w.id}"${w.id === actual?.puerta ? " selected" : ""}>Puerta ${i + 1}${pasoDe(w)?.escena ? ` (lleva a ${esc(game.scenes.get(pasoDe(w).escena)?.name ?? "?")})` : ""}${oculta(w) ? " · oculta" : ""}</option>`).join("");
  };
  await foundry.applications.api.DialogV2.wait({
    window: { title: "Enlazar puerta", icon: "fa-solid fa-door-open" },
    position: { width: 480 },
    content: `<div class="form-group"><label>Lleva a</label><select name="escena">${opciones}</select></div>
<div class="form-group"><label>Puerta de llegada</label><select name="puerta">${puertasDe(actual?.escena ?? escenas[0]?.id)}</select></div>
<div class="form-group"><label><input type="checkbox" name="vuelta" checked> La puerta de llegada lleva de vuelta aquí</label></div>`,
    render: (_ev, d) => {
      const form = (d.element ?? d).querySelector("form");
      form.elements.escena.addEventListener("change", () => { form.elements.puerta.innerHTML = puertasDe(form.elements.escena.value); });
    },
    buttons: [{ action: "ok", label: "Enlazar", icon: "fa-solid fa-link", default: true,
      callback: (_e, b) => enlazar(wallDoc, b.form.elements.escena.value, { puertaId: b.form.elements.puerta.value || null, vuelta: b.form.elements.vuelta.checked }) }],
    rejectClose: false
  });
}

// ---------------------------------------------------------------- menú del DM sobre la puerta

function cerrarMenu() { document.getElementById("ecos-paso-menu")?.remove(); }

function abrirMenuPuerta(wall, ev) {
  cerrarMenu();
  const doc = wall.document;
  const p = pasoDe(doc);
  const volver = p?.escena === VOLVER;
  const destino = game.scenes.get(p?.escena) ?? (volver ? { name: "por donde llegó", view: () => ui.notifications.info("Esta puerta devuelve a cada token por donde llegó.") } : null);
  const abierta = doc.ds === CONST.WALL_DOOR_STATES.OPEN;
  const cerrada = doc.ds === CONST.WALL_DOOR_STATES.LOCKED;
  const elegidos = canvas.tokens.controlled;
  const items = [
    ["enlazar", "fa-link", destino ? `Cambiar enlace (ahora: ${esc(destino.name)})` : "Enlazar a un mapa o telón"],
    destino && ["quitar", "fa-link-slash", "Quitar enlace"],
    oculta(doc) ? ["revelar", "fa-eye", "Revelar a los jugadores"] : ["ocultar", "fa-eye-slash", "Ocultar (puerta secreta)"],
    ["abrir", abierta ? "fa-door-closed" : "fa-door-open", abierta ? "Cerrar" : "Abrir"],
    ["bloquear", cerrada ? "fa-lock-open" : "fa-lock", cerrada ? "Desbloquear" : "Bloquear"],
    destino && ["ir", "fa-map", `Ir a ${esc(destino.name)}`],
    destino && elegidos.length && ["cruzar", "fa-person-walking-arrow-right", `Cruzar con ${elegidos.length === 1 ? esc(elegidos[0].name) : `${elegidos.length} tokens`}`]
  ].filter(Boolean);
  const menu = document.createElement("nav");
  menu.id = "ecos-paso-menu";
  menu.className = "ecos-paso-menu";
  menu.innerHTML = `<header>${destino ? `Puerta → ${esc(destino.name)}` : "Puerta sin enlace"}${oculta(doc) ? " · oculta" : ""}</header>`
    + items.map(([a, i, t]) => `<button type="button" data-accion="${a}"><i class="fa-solid ${i}"></i> ${t}</button>`).join("");
  const x = ev?.clientX ?? ev?.data?.originalEvent?.clientX ?? ev?.nativeEvent?.clientX ?? 200;
  const y = ev?.clientY ?? ev?.data?.originalEvent?.clientY ?? ev?.nativeEvent?.clientY ?? 200;
  Object.assign(menu.style, { left: `${x}px`, top: `${y}px` });
  document.body.append(menu);
  menu.addEventListener("click", async e => {
    const b = e.target.closest("button[data-accion]");
    if (!b) return;
    cerrarMenu();
    const acc = { enlazar: () => dialogoEnlazar(doc), quitar: () => quitarEnlace(doc), revelar: () => revelar(doc), ocultar: () => ocultar(doc),
      abrir: () => abrirCerrar(doc), bloquear: () => bloquear(doc), ir: () => destino.view(),
      cruzar: async () => { for (const t of elegidos) await cruzar({ tokenUuid: t.document.uuid, puertaUuid: doc.uuid, usuario: game.user.id }); } }[b.dataset.accion];
    try { await acc?.(); } catch (err) { console.error(`${MOD} | puertas de paso`, err); ui.notifications.error("No se pudo completar la acción de la puerta."); }
  });
  setTimeout(() => document.addEventListener("pointerdown", function fuera(e) { if (!menu.contains(e.target)) { cerrarMenu(); document.removeEventListener("pointerdown", fuera, true); } }, true), 0);
}

function instalarMenuPuerta() {
  const Door = foundry.canvas?.containers?.DoorControl ?? globalThis.DoorControl;
  const proto = Door?.prototype;
  if (!proto || proto._ecosPaso) return;
  const original = proto._onRightDown;
  proto._onRightDown = function (event) {
    const nativo = event?.ctrlKey || event?.data?.originalEvent?.ctrlKey || event?.nativeEvent?.ctrlKey;
    if (!soyDM() || nativo || !game.settings.get(MOD, "puertasPasoMenu")) return original?.call(this, event);
    event?.stopPropagation?.();
    abrirMenuPuerta(this.wall, event);
  };
  proto._ecosPaso = true;
}

// ---------------------------------------------------------------- botón «Cruzar» en el HUD del token

function botonCruzar(hud, html) {
  const token = hud.object;
  if (!token?.isOwner) return;
  const puertas = puertasCerca(token).filter(w => soyDM() || (!oculta(w) && w.ds !== CONST.WALL_DOOR_STATES.LOCKED));
  if (!puertas.length) return;
  const raiz = html instanceof HTMLElement ? html : html?.[0];
  const col = raiz?.querySelector(".col.left") ?? raiz;
  if (!col) return;
  for (const w of puertas) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "control-icon ecos-cruzar";
    b.dataset.tooltip = `Cruzar: ${nombreDestino(pasoDe(w))}`;
    b.innerHTML = `<span>Cruzar</span>`;
    b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); hud.close?.(); pedirCruce(token, w); });
    col.append(b);
  }
}

// ---------------------------------------------------------------- herramienta del DM: cadenas, revertir

/** Crea entrada y salida ocultas, enlazadas, para una lista ordenada de escenas. Devuelve las puertas creadas. */
export async function crearCadena(ids, { salida = "derecha", entrada = "izquierda" } = {}) {
  const creadas = [];
  for (const [a, b] of enlacesDeCadena(ids)) {
    const sa = game.scenes.get(a), sb = game.scenes.get(b);
    if (!sa || !sb) continue;
    const ya = sa.walls.find(w => pasoDe(w)?.escena === b);
    const yb = sb.walls.find(w => pasoDe(w)?.escena === a);
    const ga = tamCelda(sa), gb = tamCelda(sb);
    const [pa] = ya ? [ya] : await sa.createEmbeddedDocuments("Wall", [nuevaPuerta(tramoEnBorde(rectEscena(sa), salida, ga, ga / 2), b, null)]);
    const [pb] = yb ? [yb] : await sb.createEmbeddedDocuments("Wall", [nuevaPuerta(tramoEnBorde(rectEscena(sb), entrada, gb, gb / 2), a, null)]);
    await pa.update({ [`flags.${MOD}.paso`]: { escena: b, puerta: pb.id } });
    await pb.update({ [`flags.${MOD}.paso`]: { escena: a, puerta: pa.id } });
    if (!ya) creadas.push(pa.uuid);
    if (!yb) creadas.push(pb.uuid);
  }
  return creadas;
}

/** Revierte: borra las puertas que creó esta herramienta (no toca puertas dibujadas a mano). */
export async function quitarPuertasCreadas(ids = null) {
  let n = 0;
  for (const s of game.scenes) {
    if (ids && !ids.includes(s.id)) continue;
    const borrar = s.walls.filter(w => w.getFlag(MOD, "pasoCreada")).map(w => w.id);
    if (borrar.length) { await s.deleteEmbeddedDocuments("Wall", borrar); n += borrar.length; }
  }
  ui.notifications.info(`Puertas de paso quitadas: ${n}.`);
  return n;
}

async function abrirHerramienta() {
  if (!soyDM()) return;
  const lista = [...game.scenes].sort((a, b) => (a.folder?.name ?? "").localeCompare(b.folder?.name ?? "", "es") || (a.sort - b.sort) || a.name.localeCompare(b.name, "es"));
  const filas = lista.map(s => {
    const n = s.walls.filter(w => pasoDe(w)?.escena).length;
    return `<label class="ecos-paso-fila"><input type="checkbox" name="s" value="${s.id}"> ${esc(s.folder ? `${s.folder.name} · ` : "")}${esc(s.name)}${n ? ` <small>(${n} puerta${n === 1 ? "" : "s"})</small>` : ""}</label>`;
  }).join("");
  await foundry.applications.api.DialogV2.wait({
    window: { title: "Puertas de paso", icon: "fa-solid fa-dungeon" },
    position: { width: 520, height: 640 },
    content: `<p>Marca las escenas <b>en el orden del recorrido</b>: cada una recibe una salida oculta (borde derecho) hacia la siguiente y una entrada oculta (borde izquierdo) desde la anterior. Muévelas luego con la herramienta de muros. A mano: dibuja una puerta y haz clic derecho sobre su icono → Enlazar.</p>
<p class="ecos-paso-orden"><b>Orden:</b> <span>—</span></p><div class="ecos-paso-lista">${filas}</div>`,
    render: (_ev, d) => {
      const raiz = d.element ?? d;
      const orden = [];
      const pintar = () => { raiz.querySelector(".ecos-paso-orden span").textContent = orden.map((id, i) => `${i + 1}. ${game.scenes.get(id)?.name}`).join("  →  ") || "—"; };
      raiz.querySelectorAll("input[name=s]").forEach(i => i.addEventListener("change", () => { const k = orden.indexOf(i.value); if (i.checked && k < 0) orden.push(i.value); if (!i.checked && k >= 0) orden.splice(k, 1); pintar(); }));
      raiz._ecosOrden = orden;
    },
    buttons: [
      { action: "crear", label: "Crear entrada y salida", icon: "fa-solid fa-door-closed", default: true, callback: async (_e, b, d) => {
        const orden = (d.element ?? d)._ecosOrden ?? [];
        if (orden.length < 2) return ui.notifications.warn("Marca al menos dos escenas.");
        const c = await crearCadena(orden);
        ui.notifications.info(`Puertas ocultas creadas: ${c.length}.`);
      } },
      { action: "quitar", label: "Quitar las puertas creadas", icon: "fa-solid fa-rotate-left", callback: async (_e, b, d) => {
        const orden = (d.element ?? d)._ecosOrden ?? [];
        await quitarPuertasCreadas(orden.length ? orden : null);
      } }
    ],
    rejectClose: false
  });
}

// ---------------------------------------------------------------- oscuridad difuminada detrás del token

let capaSombra = null;

function sombraActiva() {
  try { return game.settings.get(MOD, "conoDifuminado") !== false; } catch { return false; }
}

/** Con el cono difuminado, la visión del token es de 360° (los muros siguen tapando todo) y detrás se oscurece en degradé. */
function instalarConoDifuminado() {
  const TokenClass = foundry.canvas?.placeables?.Token ?? globalThis.Token;
  const proto = TokenClass?.prototype;
  if (!proto?._getVisionSourceData || proto._ecosConoDifuminado) return;
  const original = proto._getVisionSourceData;
  proto._getVisionSourceData = function (...args) {
    const data = original.apply(this, args);
    if (data && sombraActiva() && (this.document.sight?.angle ?? 360) < 360) {
      this._ecosCono = { angulo: this.document.sight.angle, rotacion: data.rotation ?? this.document.rotation };
      data.angle = 360;
    } else this._ecosCono = null;
    return data;
  };
  proto._ecosConoDifuminado = true;

  // Los tokens que quedan detrás de quien mira siguen sin verse: solo se ve el mapa en penumbra.
  const Vis = foundry.canvas?.groups?.CanvasVisibility ?? globalThis.CanvasVisibility;
  const vproto = Vis?.prototype;
  if (vproto?.testVisibility && !vproto._ecosCono) {
    const test = vproto.testVisibility;
    vproto.testVisibility = function (point, options = {}) {
      const ok = test.call(this, point, options);
      if (!ok || !sombraActiva() || soyDM() && !canvas.tokens.controlled.length) return ok;
      const obj = options.object;
      if (!(obj instanceof TokenClass) || obj.isOwner) return ok;
      const fuentes = [...(canvas.effects?.visionSources ?? [])].filter(s => s.active && s.object instanceof TokenClass);
      if (!fuentes.length) return ok;
      const p = obj.center ?? point;
      const margen = (obj.w ?? 0) / 2;
      return fuentes.some(s => {
        const c = s.object._ecosCono;
        if (!c) return true;
        const o = s.object.center;
        return dentroDelCono(o, c.rotacion, c.angulo, p, margen + (s.object.w ?? 0) / 2);
      });
    };
    vproto._ecosCono = true;
  }
}

function dibujarSombras() {
  if (!canvas?.ready) return;
  if (!capaSombra || capaSombra.destroyed) {
    capaSombra = new PIXI.Container();
    capaSombra.eventMode = "none";
    canvas.interface?.addChildAt?.(capaSombra, 0);
  }
  capaSombra.removeChildren().forEach(c => c.destroy());
  if (!sombraActiva()) return;
  const valor = Number(game.settings.get(MOD, "oscuridadTrasToken"));
  const alfa = Math.max(0, Math.min(1, Number.isFinite(valor) ? valor : 0.6));
  for (const s of canvas.effects?.visionSources ?? []) {
    const t = s.object;
    const c = t?._ecosCono;
    if (!s.active || !c || !s.los?.points?.length) continue;
    const o = t.center;
    const r = (Number(c.rotacion) || 0) * Math.PI / 180;
    const dir = Math.atan2(Math.cos(r), -Math.sin(r));
    const mitad = c.angulo / 2 * Math.PI / 180;
    const caja = s.los.getBounds();
    const lejos = Math.hypot(caja.width, caja.height) + 10;
    const puntos = [o.x, o.y];
    const pasos = 32, ini = dir + mitad, fin = dir + 2 * Math.PI - mitad;
    for (let i = 0; i <= pasos; i++) { const a = ini + (fin - ini) * i / pasos; puntos.push(o.x + Math.cos(a) * lejos, o.y + Math.sin(a) * lejos); }
    let zona = new PIXI.Polygon(puntos);
    try { zona = s.los.intersectPolygon(zona); } catch { /* sin recorte: se dibuja la cuña entera */ }
    // El propio token no queda en sombra.
    try { zona = zona.intersectPolygon(new PIXI.Circle(o.x, o.y, Math.max(t.w, t.h) * 0.6).toPolygon({ density: 24 }), { clipType: ClipperLib.ClipType.ctDifference }); } catch { /* sin hueco */ }
    if (!zona?.points?.length) continue;
    const cuna = new PIXI.Graphics();
    cuna.beginFill(0x000000, alfa);
    cuna.drawPolygon(zona.points);
    cuna.endFill();
    const blur = new PIXI.BlurFilter(Math.max(8, tamCelda(canvas.scene) * 0.35));
    blur.padding = 40;
    cuna.filters = [blur];
    capaSombra.addChild(cuna);
  }
}

let pendiente = false;
function pedirDibujo() {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => { pendiente = false; try { dibujarSombras(); } catch (err) { console.debug(`${MOD} | sombra del cono`, err); } });
}

function refrescarTodo() {
  for (const t of canvas?.tokens?.placeables ?? []) try { t.initializeVisionSource(); } catch { /* sin visión */ }
  canvas?.perception?.update?.({ refreshVision: true, refreshLighting: true });
  pedirDibujo();
}

const ESTILO = `
.ecos-paso-menu { position: fixed; z-index: 10000; min-width: 220px; background: rgba(20, 18, 16, 0.96); border: 1px solid #c9a227; border-radius: 6px; padding: 4px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6); display: flex; flex-direction: column; gap: 2px; }
.ecos-paso-menu header { font-size: 12px; color: #e8d9a8; padding: 4px 6px; border-bottom: 1px solid rgba(201, 162, 39, 0.4); margin-bottom: 2px; }
.ecos-paso-menu button { display: flex; align-items: center; justify-content: flex-start; gap: 6px; text-align: left; background: transparent; color: #f0e6cc; border: none; padding: 4px 8px; font-size: 13px; line-height: 1.4; cursor: pointer; border-radius: 4px; }
.ecos-paso-menu button:hover { background: rgba(201, 162, 39, 0.25); }
.ecos-paso-menu button i { width: 18px; text-align: center; }
#token-hud .control-icon.ecos-cruzar { width: auto; min-width: 40px; height: 22px; padding: 0 6px; font-size: 11px; line-height: 20px; font-weight: bold; border-color: #c9a227; color: #f0e6cc; }
.ecos-paso-lista { max-height: 380px; overflow-y: auto; display: flex; flex-direction: column; gap: 2px; }
.ecos-paso-fila { display: flex; align-items: center; gap: 6px; font-size: 13px; }
.ecos-paso-orden { font-size: 12px; }
`;

function ponerEstilo() {
  if (document.getElementById("ecos-paso-estilo")) return;
  const st = document.createElement("style");
  st.id = "ecos-paso-estilo";
  st.textContent = ESTILO;
  document.head.append(st);
}

// ---------------------------------------------------------------- registro

function registrarAjustes() {
  const entradas = [
    ["puertasPasoMenu", { name: "Menú de puertas de paso (DM)", hint: "Clic derecho sobre el icono de una puerta abre el menú para enlazarla, revelarla u ocultarla. Ctrl + clic derecho conserva el bloqueo nativo.", scope: "world", config: true, type: Boolean, default: true }],
    ["conoDifuminado", { name: "Oscuridad difuminada detrás del token", hint: "Fuera del cono de visión se ve el mapa en penumbra (los muros siguen tapando todo y los tokens de atrás siguen ocultos). Desactívalo para volver a la oscuridad total.", scope: "world", config: true, type: Boolean, default: true, onChange: () => refrescarTodo() }],
    ["oscuridadTrasToken", { name: "Intensidad de la penumbra detrás del token", hint: "De 0 (sin sombra) a 1 (negro). Predeterminado: 0,6.", scope: "world", config: true, type: Number, default: 0.6, range: { min: 0, max: 1, step: 0.05 }, onChange: () => pedirDibujo() }]
  ];
  for (const [k, d] of entradas) try { if (!game.settings.settings.has(`${MOD}.${k}`)) game.settings.register(MOD, k, d); } catch { /* ya registrado */ }
}

if (globalThis.Hooks) {
  Hooks.once("init", () => { registrarAjustes(); instalarConoDifuminado(); });
  Hooks.once("ready", () => {
    ponerEstilo();
    instalarMenuPuerta();
    game.socket.on(`module.${MOD}`, d => {
      if (!d?.[ETIQUETA]) return;
      if (d[ETIQUETA] === "cruzar" && esPrimerDM()) cruzar(d).catch(err => console.error(`${MOD} | cruzar`, err));
      if (d[ETIQUETA] === "aviso" && d.usuario === game.user.id) ui.notifications.warn(d.texto);
      if (d[ETIQUETA] === "llegada" && d.usuarios?.includes(game.user.id) && !soyDM()) setTimeout(() => abrirYSeleccionar(d.escena, d.token).catch(() => {}), 600);
    });
    document.addEventListener("click", ev => {
      const b = ev.target.closest?.("[data-ecos-paso]");
      if (!b || !soyDM()) return;
      ev.preventDefault();
      if (b.dataset.ecosPaso === "herramienta") abrirHerramienta();
      if (b.dataset.ecosPaso === "difuminar") game.settings.set(MOD, "conoDifuminado", true);
      if (b.dataset.ecosPaso === "oscuro") game.settings.set(MOD, "conoDifuminado", false);
    }, true);
  });
  Hooks.on("renderTokenHUD", (hud, html) => { try { botonCruzar(hud, html); } catch (err) { console.error(`${MOD} | botón cruzar`, err); } });
  Hooks.on("getSceneControlButtons", controls => {
    const muros = controls.walls ?? controls.wall;
    if (!muros?.tools || !soyDM()) return;
    muros.tools.ecosPuertasPaso = { name: "ecosPuertasPaso", title: "Puertas de paso: entrada y salida ocultas entre escenas", icon: "fa-solid fa-dungeon", order: 90, button: true, visible: true,
      onChange: (_e, activo) => { if (activo !== false) abrirHerramienta(); } };
    const tokens = controls.tokens ?? controls.token;
    if (tokens?.tools) tokens.tools.ecosConoDifuminado = { name: "ecosConoDifuminado", title: "Penumbra detrás del token (activar o volver a oscuridad total)", icon: "fa-solid fa-circle-half-stroke", order: 96.4, toggle: true, visible: true,
      active: sombraActiva(), onChange: (_e, activo) => game.settings.set(MOD, "conoDifuminado", !!activo) };
  });
  for (const h of ["sightRefresh", "refreshToken", "controlToken", "canvasReady"]) Hooks.on(h, () => pedirDibujo());
  Hooks.on("canvasTearDown", () => { capaSombra = null; });
}

export const PASO_VOLVER = VOLVER;
export const _pruebas = { abrirHerramienta, cruzar, abrirMenuPuerta, dibujarSombras, registrarAjustes, instalarConoDifuminado, instalarMenuPuerta, refrescarTodo, ponerEstilo };
