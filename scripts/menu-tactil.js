/**
 * Menú táctil para jugadores con tablet o pantalla táctil.
 *
 * - Detecta la pantalla táctil (puntero grueso, sin ratón) y muestra un botón grande «Mi ficha» a la izquierda.
 * - Al tocarlo se abre un panel con lo de la ficha en versión simple: atacar, conjuros con sus espacios, rasgos,
 *   objetos, tiradas (habilidades, salvaciones, características, iniciativa y muerte) con ventaja o desventaja de un
 *   toque, descansos, puntos de golpe, mover y girar el token, elegir objetivos y terminar el turno.
 * - El botón se arrastra con el dedo y recuerda dónde lo dejaste en ese navegador.
 * - Ajustes: el DM lo permite o lo apaga para toda la mesa; cada jugador elige «Detectar», «Siempre» o «Nunca» y si
 *   quiere los botones de Foundry más grandes. Apagarlo quita todo (revertir); «Siempre» lo pone a mano aunque no se
 *   detecte pantalla táctil.
 */
import { verMenuDe } from "./panel-acciones.js";
const MOD = "ecos-frontera";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const leerLS = (k, d) => { try { return JSON.parse(localStorage.getItem(`${MOD}.${k}`)) ?? d; } catch { return d; } };
const guardarLS = (k, v) => { try { localStorage.setItem(`${MOD}.${k}`, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
const ajuste = (k, d) => { try { return game.settings.get(MOD, k); } catch { return d; } };

// ---------------------------------------------------------------- utilidades puras (con pruebas)

/** ¿Es una pantalla táctil sin ratón? Puro: recibe lo que informa el navegador. */
export function esTactil({ maxTouchPoints = 0, coarse = false, hoverNone = false, anyFine = false } = {}) {
  if (coarse && hoverNone) return true;
  if (Number(maxTouchPoints) > 0 && coarse && !anyFine) return true;
  return false;
}

/** ¿Se muestra el menú? «nunca» y el permiso de la mesa mandan; «siempre» lo fuerza aunque no sea táctil. Puro. */
export function debeMostrar({ permitido = true, modo = "auto", tactil = false } = {}) {
  if (!permitido || modo === "nunca") return false;
  return modo === "siempre" || !!tactil;
}

/** Texto de un bono: +3, −1, +0. Puro. */
export function textoBono(n) {
  const v = Math.trunc(Number(n) || 0);
  return v < 0 ? `−${Math.abs(v)}` : `+${v}`;
}

/** Valor numérico de una salvación (dnd5e 4+ guarda un objeto con value; versiones viejas, un número). Puro. */
export function valorSalvacion(hab) {
  const s = hab?.save;
  if (s && typeof s === "object") return Number(s.value) || 0;
  return Number(s) || 0;
}

const nActividades = i => {
  const a = i?.system?.activities;
  if (!a) return 0;
  if (typeof a.size === "number") return a.size;
  return Object.keys(a).length;
};
const usos = i => {
  const u = i?.system?.uses;
  const max = Number(u?.max) || 0;
  if (!max) return null;
  const valor = Number.isFinite(Number(u?.value)) ? Number(u.value) : max - (Number(u?.spent) || 0);
  return { value: Math.max(0, valor), max };
};
const equipado = i => i?.system?.equipped !== false;

/** ¿El conjuro se puede lanzar ahora (preparado, siempre preparado, innato, a voluntad, de pacto o truco)? Puro. */
export function conjuroDisponible(i, esPNJ = false) {
  const s = i?.system ?? {};
  if (esPNJ || Number(s.level) === 0) return true;
  const metodo = s.method ?? s.preparation?.mode ?? "spell";
  if (["innate", "atwill", "pact", "always"].includes(metodo)) return true;
  if (s.preparation && typeof s.preparation === "object" && "prepared" in s.preparation) return !!s.preparation.prepared;
  return Number(s.prepared) >= 1 || s.prepared === true;
}

/**
 * Lo que muestra el menú para una ficha, ya ordenado. Puro: recibe el actor (o algo con su forma) y las etiquetas de
 * habilidades y características.
 */
export function armarSecciones(actor, { habilidades = {}, caracteristicas = {} } = {}) {
  const items = [...(actor?.items ?? [])];
  const esPNJ = actor?.type === "npc";
  const porNombre = (a, b) => String(a.nombre).localeCompare(String(b.nombre), "es");
  const fila = i => ({ id: i.id, nombre: i.name, img: i.img, usos: usos(i) });

  const ataques = items.filter(i => i.type === "weapon" && equipado(i)).map(i => ({ ...fila(i), detalle: i.labels?.toHit ?? i.labels?.modifier ?? "" })).sort(porNombre);

  const niveles = new Map();
  for (const i of items.filter(i => i.type === "spell" && conjuroDisponible(i, esPNJ))) {
    const nivel = Number(i.system?.level) || 0;
    if (!niveles.has(nivel)) niveles.set(nivel, []);
    niveles.get(nivel).push(fila(i));
  }
  const espacios = actor?.system?.spells ?? {};
  const conjuros = [...niveles.entries()].sort((a, b) => a[0] - b[0]).map(([nivel, lista]) => {
    const e = nivel ? espacios[`spell${nivel}`] : null;
    const pacto = espacios.pact && Number(espacios.pact.level) === nivel && Number(espacios.pact.max) ? espacios.pact : null;
    return {
      nivel,
      etiqueta: nivel ? `Nivel ${nivel}` : "Trucos",
      espacios: e && Number(e.max) ? { value: Number(e.value) || 0, max: Number(e.max) } : null,
      pacto: pacto ? { value: Number(pacto.value) || 0, max: Number(pacto.max) } : null,
      items: lista.sort(porNombre)
    };
  });

  const rasgos = items.filter(i => i.type === "feat" && nActividades(i) > 0).map(fila).sort(porNombre);
  const objetos = items.filter(i => {
    if (["weapon", "spell", "feat", "class", "subclass", "background", "race", "species"].includes(i.type)) return false;
    if (i.type === "consumable") return (Number(i.system?.quantity) || 0) > 0;
    return nActividades(i) > 0 && equipado(i);
  }).map(i => ({ ...fila(i), cantidad: Number(i.system?.quantity) || 0 })).sort(porNombre);

  const sk = actor?.system?.skills ?? {};
  const listaHab = Object.keys(sk).map(k => ({ clave: k, nombre: habilidades[k] ?? k, bono: Number(sk[k]?.total ?? sk[k]?.mod) || 0 })).sort(porNombre);
  const ab = actor?.system?.abilities ?? {};
  const orden = ["str", "dex", "con", "int", "wis", "cha"];
  const claves = [...orden.filter(k => k in ab), ...Object.keys(ab).filter(k => !orden.includes(k))];
  const salvaciones = claves.map(k => ({ clave: k, nombre: caracteristicas[k] ?? k, bono: valorSalvacion(ab[k]) }));
  const pruebas = claves.map(k => ({ clave: k, nombre: caracteristicas[k] ?? k, bono: Number(ab[k]?.mod) || 0 }));

  const hp = actor?.system?.attributes?.hp ?? {};
  return {
    nombre: actor?.name ?? "",
    img: actor?.img ?? "",
    pg: { value: Number(hp.value) || 0, max: Number(hp.effectiveMax ?? hp.max) || 0, temp: Number(hp.temp) || 0 },
    ca: Number(actor?.system?.attributes?.ac?.value) || 0,
    ataques, conjuros, rasgos, objetos,
    habilidades: listaHab, salvaciones, pruebas
  };
}

/** Las ocho direcciones del mando de movimiento. Puro. */
export const DIRECCIONES = [
  { dx: -1, dy: -1, icono: "fa-arrow-up-left" }, { dx: 0, dy: -1, icono: "fa-arrow-up" }, { dx: 1, dy: -1, icono: "fa-arrow-up-right" },
  { dx: -1, dy: 0, icono: "fa-arrow-left" }, null, { dx: 1, dy: 0, icono: "fa-arrow-right" },
  { dx: -1, dy: 1, icono: "fa-arrow-down-left" }, { dx: 0, dy: 1, icono: "fa-arrow-down" }, { dx: 1, dy: 1, icono: "fa-arrow-down-right" }
];

export const PESTANAS = [
  ["atacar", "Atacar", "fa-hand-fist"], ["conjuros", "Conjuros", "fa-wand-sparkles"], ["rasgos", "Rasgos", "fa-star"],
  ["objetos", "Objetos", "fa-flask"], ["tiradas", "Tiradas", "fa-dice-d20"], ["mover", "Mover", "fa-arrows-up-down-left-right"],
  ["objetivos", "Objetivos", "fa-crosshairs"], ["descanso", "Descanso", "fa-campground"]
];

// ---------------------------------------------------------------- estado

const estado = { abierto: false, pestana: leerLS("tactilPestana", "atacar"), modoTirada: "normal", girar: false, scroll: 0 };
let boton = null, panel = null;

function detectar() {
  const mm = q => { try { return !!globalThis.matchMedia?.(q)?.matches; } catch { return false; } };
  return esTactil({ maxTouchPoints: globalThis.navigator?.maxTouchPoints ?? 0, coarse: mm("(pointer: coarse)"), hoverNone: mm("(hover: none)"), anyFine: mm("(any-pointer: fine)") });
}
function activo() {
  return debeMostrar({ permitido: ajuste("menuTactil", true), modo: ajuste("menuTactilModo", "auto"), tactil: detectar() });
}

function tokenMio() {
  const t = canvas?.tokens?.controlled?.[0];
  if (t?.actor?.isOwner && verMenuDe(t.actor, game.user, game.users)) return t;
  const ch = game.user?.character;
  if (!ch) return null;
  return canvas?.tokens?.placeables?.find(p => p.actor?.id === ch.id && p.isOwner) ?? null;
}
function actorMio() {
  const t = canvas?.tokens?.controlled?.[0];
  if (t?.actor?.isOwner && verMenuDe(t.actor, game.user, game.users)) return t.actor;
  return game.user?.character ?? null;
}
function etiquetas() {
  const cfg = CONFIG?.DND5E ?? {};
  const loc = s => { try { return game.i18n.localize(s); } catch { return s; } };
  const habilidades = {}, caracteristicas = {};
  for (const [k, v] of Object.entries(cfg.skills ?? {})) habilidades[k] = loc(v?.label ?? v);
  for (const [k, v] of Object.entries(cfg.abilities ?? {})) caracteristicas[k] = loc(v?.label ?? v);
  return { habilidades, caracteristicas };
}

// ---------------------------------------------------------------- dibujo

const fila = (accion, datos, nombre, detalle = "", img = "") =>
  `<button type="button" class="ecos-tt-fila" data-ecos-tt="${accion}" ${Object.entries(datos).map(([k, v]) => `data-${k}="${esc(v)}"`).join(" ")}>`
  + (img ? `<img src="${esc(img)}" alt="">` : "") + `<span class="ecos-tt-nombre">${esc(nombre)}</span>`
  + (detalle ? `<span class="ecos-tt-detalle">${esc(detalle)}</span>` : "") + `</button>`;
const textoUsos = u => u ? `${u.value}/${u.max}` : "";
const vacio = t => `<p class="ecos-tt-vacio">${esc(t)}</p>`;

function htmlPestana(s, actor) {
  switch (estado.pestana) {
    case "atacar": return s.ataques.length ? s.ataques.map(i => fila("usar", { id: i.id }, i.nombre, [i.detalle, textoUsos(i.usos)].filter(Boolean).join(" · "), i.img)).join("")
      : vacio("No tienes armas equipadas. Equípalas en la ficha completa.");
    case "conjuros": return s.conjuros.length ? s.conjuros.map(g => {
      const esp = [g.espacios ? `${g.espacios.value}/${g.espacios.max} espacios` : "", g.pacto ? `${g.pacto.value}/${g.pacto.max} de pacto` : ""].filter(Boolean).join(" · ");
      return `<h3 class="ecos-tt-grupo">${esc(g.etiqueta)}${esp ? ` <small>${esc(esp)}</small>` : ""}</h3>` + g.items.map(i => fila("usar", { id: i.id }, i.nombre, textoUsos(i.usos), i.img)).join("");
    }).join("") : vacio("No tienes conjuros preparados.");
    case "rasgos": return s.rasgos.length ? s.rasgos.map(i => fila("usar", { id: i.id }, i.nombre, textoUsos(i.usos), i.img)).join("") : vacio("No tienes rasgos que se usen con un botón.");
    case "objetos": return s.objetos.length ? s.objetos.map(i => fila("usar", { id: i.id }, i.nombre, [i.cantidad > 1 ? `×${i.cantidad}` : "", textoUsos(i.usos)].filter(Boolean).join(" · "), i.img)).join("")
      : vacio("No tienes objetos que se usen con un botón.");
    case "tiradas": {
      const modos = [["desventaja", "Desventaja"], ["normal", "Normal"], ["ventaja", "Ventaja"]]
        .map(([k, t]) => `<button type="button" class="ecos-tt-chip${estado.modoTirada === k ? " activo" : ""}" data-ecos-tt="modo" data-modo="${k}">${t}</button>`).join("");
      const muerte = s.pg.value <= 0 && actor?.type === "character" ? fila("muerte", {}, "Salvación de muerte", "a 0 PG") : "";
      return `<div class="ecos-tt-chips">${modos}</div>${muerte}`
        + fila("iniciativa", {}, "Iniciativa", "", "")
        + `<h3 class="ecos-tt-grupo">Habilidades</h3>` + s.habilidades.map(h => fila("habilidad", { clave: h.clave }, h.nombre, textoBono(h.bono))).join("")
        + `<h3 class="ecos-tt-grupo">Salvaciones</h3>` + s.salvaciones.map(h => fila("salvacion", { clave: h.clave }, h.nombre, textoBono(h.bono))).join("")
        + `<h3 class="ecos-tt-grupo">Pruebas de característica</h3>` + s.pruebas.map(h => fila("prueba", { clave: h.clave }, h.nombre, textoBono(h.bono))).join("");
    }
    case "mover": {
      const mando = DIRECCIONES.map(d => d
        ? `<button type="button" class="ecos-tt-flecha" data-ecos-tt="mover" data-dx="${d.dx}" data-dy="${d.dy}"><i class="fa-solid ${d.icono}"></i></button>`
        : `<button type="button" class="ecos-tt-flecha" data-ecos-tt="centrar" title="Centrar la cámara en tu token"><i class="fa-solid fa-location-crosshairs"></i></button>`).join("");
      return `<p class="ecos-tt-ayuda">Cada toque mueve una casilla, igual que las flechas del teclado (respeta muros y pausa). El centro lleva la cámara a tu token.</p>`
        + `<div class="ecos-tt-mando">${mando}</div>`
        + `<label class="ecos-tt-check"><input type="checkbox" data-ecos-tt="girar" ${estado.girar ? "checked" : ""}> Girar en vez de mover</label>`;
    }
    case "objetivos": {
      const yo = tokenMio();
      const lista = (canvas?.tokens?.placeables ?? []).filter(t => t !== yo && t.visible && t.actor && !(t.document.hidden && !game.user.isGM));
      if (!lista.length) return vacio("No ves a nadie en la escena.");
      const modos = globalThis.CONST?.TOKEN_DISPLAY_MODES ?? { HOVER: 30 };
      const nombre = (t, n) => (t.isOwner || game.user.isGM || Number(t.document.displayName) >= Number(modos.HOVER) || t.document.disposition === 1) ? t.document.name : `Criatura ${n}`;
      const distancia = t => {
        if (!yo) return "";
        try { const d = canvas.grid.measurePath([yo.center, t.center]).distance; return `${Math.round(d)} ${canvas.scene?.grid?.units ?? "ft"}`; } catch { return ""; }
      };
      const ordenados = lista.map((t, n) => ({ t, n: n + 1 })).sort((a, b) => (Number(b.t.isTargeted) - Number(a.t.isTargeted)));
      return fila("limpiar", {}, "Quitar todos mis objetivos")
        + ordenados.map(({ t, n }) => `<button type="button" class="ecos-tt-fila${t.isTargeted ? " objetivo" : ""}" data-ecos-tt="apuntar" data-token="${esc(t.id)}">`
          + `<img src="${esc(t.document.texture?.src ?? "")}" alt=""><span class="ecos-tt-nombre">${esc(nombre(t, n))}</span>`
          + `<span class="ecos-tt-detalle">${t.isTargeted ? "<i class=\"fa-solid fa-crosshairs\"></i> " : ""}${esc(distancia(t))}</span></button>`).join("");
    }
    case "descanso": return fila("corto", {}, "Descanso corto", "1 hora") + fila("largo", {}, "Descanso largo", "8 horas")
      + `<p class="ecos-tt-ayuda">Se abre la ventana normal del descanso para que elijas los dados de golpe y confirmes.</p>`;
    default: return "";
  }
}

function htmlPanel() {
  const actor = actorMio();
  if (!actor) return `<header class="ecos-tt-cab"><span class="ecos-tt-titulo">Mi ficha</span>${botonCerrar()}</header>`
    + vacio("No tienes personaje asignado. Toca tu token en el mapa o pide al DM que te asigne uno.");
  const s = armarSecciones(actor, etiquetas());
  const pct = s.pg.max ? Math.max(0, Math.min(100, Math.round(100 * s.pg.value / s.pg.max))) : 0;
  const c = game.combat, turnoMio = !!(c?.started && c.combatant?.isOwner && !game.user.isGM) || !!(c?.started && game.user.isGM && c.combatant?.actor?.id === actor.id);
  return `<header class="ecos-tt-cab"><img src="${esc(s.img)}" alt=""><div class="ecos-tt-titulo">${esc(s.nombre)}<small>CA ${s.ca}</small></div>${botonCerrar()}</header>`
    + `<div class="ecos-tt-pg"><div class="ecos-tt-barra"><span style="width:${pct}%"></span><b>${s.pg.value}/${s.pg.max} PG${s.pg.temp ? ` (+${s.pg.temp})` : ""}</b></div>`
    + `<div class="ecos-tt-pgfila"><input type="number" inputmode="numeric" min="0" placeholder="0" class="ecos-tt-pgnum"><button type="button" data-ecos-tt="dano">Daño</button><button type="button" data-ecos-tt="curar">Curar</button></div></div>`
    + `<nav class="ecos-tt-tabs">${PESTANAS.map(([k, t, i]) => `<button type="button" class="${estado.pestana === k ? "activo" : ""}" data-ecos-tt="pestana" data-pestana="${k}"><i class="fa-solid ${i}"></i><span>${t}</span></button>`).join("")}</nav>`
    + `<div class="ecos-tt-cuerpo">${htmlPestana(s, actor)}</div>`
    + `<footer class="ecos-tt-pie">${turnoMio ? `<button type="button" data-ecos-tt="turno" class="ecos-tt-turno"><i class="fa-solid fa-forward-step"></i> Terminar mi turno</button>` : ""}`
    + `<button type="button" data-ecos-tt="ficha"><i class="fa-solid fa-id-card"></i> Ficha completa</button>`
    + `<button type="button" data-ecos-tt="ocultar" title="Quita el botón en este navegador. Vuelve con Configurar ajustes → Ecos de la frontera → Menú táctil: Siempre o Detectar."><i class="fa-solid fa-eye-slash"></i> Ocultar botón</button></footer>`;
}
const botonCerrar = () => `<button type="button" class="ecos-tt-cerrar" data-ecos-tt="cerrar" aria-label="Cerrar"><i class="fa-solid fa-xmark"></i></button>`;

function pintarPanel() {
  if (!panel) return;
  const cuerpo = panel.querySelector(".ecos-tt-cuerpo");
  if (cuerpo) estado.scroll = cuerpo.scrollTop;
  const num = panel.querySelector(".ecos-tt-pgnum")?.value ?? "";
  panel.innerHTML = htmlPanel();
  const nuevo = panel.querySelector(".ecos-tt-cuerpo");
  if (nuevo) nuevo.scrollTop = estado.scroll;
  const n = panel.querySelector(".ecos-tt-pgnum");
  if (n && num) n.value = num;
}
let espera = null;
function repintar() {
  if (!estado.abierto) return;
  clearTimeout(espera);
  espera = setTimeout(pintarPanel, 120);
}

function abrir() {
  if (!panel) return;
  estado.abierto = true;
  estado.scroll = 0;
  pintarPanel();
  panel.classList.add("abierto");
  boton?.classList.add("oculto");
}
function cerrar() {
  estado.abierto = false;
  panel?.classList.remove("abierto");
  boton?.classList.remove("oculto");
}

// ---------------------------------------------------------------- acciones

function opcionesTirada() {
  return { advantage: estado.modoTirada === "ventaja", disadvantage: estado.modoTirada === "desventaja" };
}
async function accion(el) {
  const a = el.dataset.ecosTt, actor = actorMio();
  const avisar = t => ui.notifications?.warn?.(t);
  switch (a) {
    case "cerrar": return cerrar();
    case "pestana": estado.pestana = el.dataset.pestana; estado.scroll = 0; guardarLS("tactilPestana", estado.pestana); return pintarPanel();
    case "modo": estado.modoTirada = el.dataset.modo; return pintarPanel();
    case "girar": estado.girar = !!el.checked; return;
    case "ocultar":
      await game.settings.set(MOD, "menuTactilModo", "nunca");
      return ui.notifications?.info?.("Botón táctil oculto en este navegador. Para volver: Configurar ajustes → Ecos de la frontera → Menú táctil.");
  }
  if (!actor) return avisar("No tienes personaje asignado.");
  switch (a) {
    case "usar": {
      const item = actor.items.get(el.dataset.id);
      if (!item) return;
      cerrar();
      return item.use?.();
    }
    case "habilidad": cerrar(); return actor.rollSkill?.({ skill: el.dataset.clave, ...opcionesTirada() }, { configure: false });
    case "salvacion": cerrar(); return actor.rollSavingThrow?.({ ability: el.dataset.clave, ...opcionesTirada() }, { configure: false });
    case "prueba": cerrar(); return actor.rollAbilityCheck?.({ ability: el.dataset.clave, ...opcionesTirada() }, { configure: false });
    case "muerte": cerrar(); return actor.rollDeathSave?.({ ...opcionesTirada() }, { configure: false });
    case "iniciativa": {
      if (!game.combat) return avisar("No hay un combate en curso.");
      if (!game.combat.combatants.some(c => c.actor?.id === actor.id)) return avisar("Tu personaje no está en el combate; pídele al DM que lo agregue.");
      cerrar();
      return actor.rollInitiative?.({ createCombatants: false, rerollInitiative: false });
    }
    case "corto": cerrar(); return actor.shortRest?.();
    case "largo": cerrar(); return actor.longRest?.();
    case "dano": case "curar": {
      const n = Math.abs(Math.trunc(Number(panel?.querySelector(".ecos-tt-pgnum")?.value) || 0));
      if (!n) return avisar("Escribe cuántos puntos primero.");
      await actor.applyDamage?.([{ value: n, type: a === "curar" ? "healing" : "none" }]);
      const campo = panel?.querySelector(".ecos-tt-pgnum");
      if (campo) campo.value = "";
      return;
    }
    case "ficha": cerrar(); return actor.sheet?.render(true);
    case "turno": {
      const c = game.combat;
      if (!c?.started || !(c.combatant?.isOwner)) return avisar("No es tu turno.");
      return c.nextTurn();
    }
    case "mover": case "centrar": {
      const t = tokenMio();
      if (!t) return avisar("No encuentro tu token en esta escena.");
      if (!t.controlled) t.control({ releaseOthers: true });
      if (a === "centrar") return canvas.animatePan({ x: t.center.x, y: t.center.y, duration: 250 });
      return canvas.tokens.moveMany?.({ dx: Number(el.dataset.dx), dy: Number(el.dataset.dy), rotate: estado.girar, ids: [t.id] });
    }
    case "apuntar": {
      const t = canvas?.tokens?.get(el.dataset.token);
      if (!t) return;
      t.setTarget(!t.isTargeted, { releaseOthers: false, groupSelection: true });
      return repintar();
    }
    case "limpiar":
      for (const t of [...(game.user.targets ?? [])]) t.setTarget(false, { releaseOthers: false, groupSelection: true });
      return repintar();
  }
}

// ---------------------------------------------------------------- botón flotante (se arrastra con el dedo)

function crearBoton() {
  boton = document.createElement("button");
  boton.type = "button";
  boton.id = "ecos-tt-boton";
  boton.innerHTML = `<i class="fa-solid fa-hand-pointer"></i><span>Mi ficha</span>`;
  const pos = leerLS("tactilBoton", null);
  if (pos) { boton.style.left = `${pos.x}px`; boton.style.top = `${pos.y}px`; boton.style.transform = "none"; }
  let inicio = null, movido = false;
  boton.addEventListener("pointerdown", ev => { inicio = { x: ev.clientX, y: ev.clientY, l: boton.offsetLeft, t: boton.offsetTop }; movido = false; boton.setPointerCapture?.(ev.pointerId); });
  boton.addEventListener("pointermove", ev => {
    if (!inicio) return;
    const dx = ev.clientX - inicio.x, dy = ev.clientY - inicio.y;
    if (!movido && Math.hypot(dx, dy) < 10) return;
    movido = true;
    const x = Math.max(0, Math.min(window.innerWidth - boton.offsetWidth, inicio.l + dx));
    const y = Math.max(0, Math.min(window.innerHeight - boton.offsetHeight, inicio.t + dy));
    boton.style.left = `${x}px`; boton.style.top = `${y}px`; boton.style.transform = "none";
  });
  boton.addEventListener("pointerup", () => {
    if (!inicio) return;
    inicio = null;
    if (movido) guardarLS("tactilBoton", { x: boton.offsetLeft, y: boton.offsetTop });
    else abrir();
  });
  boton.addEventListener("pointercancel", () => { inicio = null; });
  document.body.append(boton);
}

function crearPanel() {
  panel = document.createElement("aside");
  panel.id = "ecos-tt-panel";
  panel.addEventListener("click", ev => {
    const el = ev.target.closest?.("[data-ecos-tt]");
    if (!el || el.tagName === "INPUT" && el.type !== "checkbox") return;
    if (el.type === "checkbox") return accion(el).catch(err => console.error(`${MOD} | menú táctil`, err));
    ev.preventDefault();
    accion(el).catch(err => { console.error(`${MOD} | menú táctil`, err); ui.notifications?.error?.("No pude hacer eso desde el menú táctil."); });
  });
  document.body.append(panel);
}

function quitar() {
  cerrar();
  boton?.remove(); panel?.remove();
  boton = null; panel = null;
}

/** Pone o quita el menú y los botones grandes según los ajustes. */
function aplicar() {
  const si = activo();
  document.body?.classList.toggle("ecos-tactil", si && ajuste("tactilBotonesGrandes", true));
  if (!si) return quitar();
  ponerEstilo();
  if (!boton) crearBoton();
  if (!panel) crearPanel();
}

// ---------------------------------------------------------------- estilos

const ESTILO = `
#ecos-tt-boton { position: fixed; left: 8px; top: 50%; transform: translateY(-50%); z-index: 70; width: 64px; height: 64px; border-radius: 50%;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 0; background: rgba(20, 18, 16, 0.92);
  color: #f0e6cc; border: 2px solid #c9a227; box-shadow: 0 3px 12px rgba(0, 0, 0, 0.6); font-size: 11px; line-height: 1.1; touch-action: none; cursor: pointer; }
#ecos-tt-boton i { font-size: 22px; }
#ecos-tt-boton.oculto { display: none; }
#ecos-tt-panel { position: fixed; left: 0; top: 0; bottom: 0; width: min(440px, 94vw); z-index: 90; display: flex; flex-direction: column;
  background: rgba(20, 18, 16, 0.97); color: #f0e6cc; border-right: 2px solid #c9a227; box-shadow: 4px 0 20px rgba(0, 0, 0, 0.7);
  transform: translateX(-105%); transition: transform 0.18s ease-out; touch-action: manipulation; font-size: 16px; }
#ecos-tt-panel.abierto { transform: none; }
#ecos-tt-panel button { touch-action: manipulation; font-family: inherit; }
.ecos-tt-cab { display: flex; align-items: center; gap: 10px; padding: 10px; border-bottom: 1px solid rgba(201, 162, 39, 0.4); }
.ecos-tt-cab img { width: 48px; height: 48px; border-radius: 6px; object-fit: cover; border: 1px solid #c9a227; }
.ecos-tt-titulo { flex: 1; font-size: 19px; font-weight: bold; display: flex; flex-direction: column; }
.ecos-tt-titulo small { font-size: 13px; font-weight: normal; opacity: 0.8; }
.ecos-tt-cerrar { width: 52px; height: 52px; font-size: 24px; background: transparent; color: #f0e6cc; border: 1px solid rgba(201, 162, 39, 0.5); border-radius: 8px; }
.ecos-tt-pg { padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; border-bottom: 1px solid rgba(201, 162, 39, 0.25); }
.ecos-tt-barra { position: relative; height: 26px; background: #3a1c1c; border-radius: 6px; overflow: hidden; border: 1px solid #6b3030; }
.ecos-tt-barra span { position: absolute; left: 0; top: 0; bottom: 0; background: linear-gradient(90deg, #7a1f1f, #b33a3a); }
.ecos-tt-barra b { position: relative; display: block; text-align: center; line-height: 24px; font-size: 15px; }
.ecos-tt-pgfila { display: flex; gap: 6px; }
.ecos-tt-pgfila input { flex: 1; min-width: 0; height: 44px; font-size: 18px; text-align: center; background: rgba(255, 255, 255, 0.92); color: #111; border-radius: 6px; }
.ecos-tt-pgfila button { flex: 1; height: 44px; font-size: 16px; color: #f0e6cc; background: rgba(201, 162, 39, 0.18); border: 1px solid #c9a227; border-radius: 6px; }
.ecos-tt-tabs { display: flex; gap: 4px; padding: 6px; overflow-x: auto; flex-shrink: 0; border-bottom: 1px solid rgba(201, 162, 39, 0.25); scrollbar-width: none; }
.ecos-tt-tabs button { flex: 0 0 auto; min-width: 70px; height: 58px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
  font-size: 12px; color: #f0e6cc; background: transparent; border: 1px solid rgba(201, 162, 39, 0.35); border-radius: 8px; }
.ecos-tt-tabs button i { font-size: 18px; }
.ecos-tt-tabs button.activo { background: rgba(201, 162, 39, 0.3); border-color: #c9a227; }
.ecos-tt-cuerpo { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 6px 8px; display: flex; flex-direction: column; gap: 4px; overscroll-behavior: contain; }
.ecos-tt-fila { display: flex; align-items: center; gap: 10px; min-height: 54px; padding: 6px 10px; width: 100%; text-align: left; color: #f0e6cc;
  background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(201, 162, 39, 0.25); border-radius: 8px; font-size: 16px; }
.ecos-tt-fila:active { background: rgba(201, 162, 39, 0.3); }
.ecos-tt-fila.objetivo { border-color: #e0574b; background: rgba(224, 87, 75, 0.15); }
.ecos-tt-fila img { width: 38px; height: 38px; border-radius: 4px; object-fit: cover; border: none; flex-shrink: 0; }
.ecos-tt-nombre { flex: 1; }
.ecos-tt-detalle { font-size: 14px; opacity: 0.85; white-space: nowrap; }
.ecos-tt-grupo { margin: 8px 2px 2px; font-size: 15px; color: #e8d9a8; border-bottom: 1px solid rgba(201, 162, 39, 0.3); padding-bottom: 2px; }
.ecos-tt-grupo small { font-weight: normal; font-size: 13px; opacity: 0.85; }
.ecos-tt-vacio, .ecos-tt-ayuda { font-size: 14px; opacity: 0.85; margin: 8px 4px; }
.ecos-tt-chips { display: flex; gap: 6px; margin-bottom: 4px; }
.ecos-tt-chip { flex: 1; height: 46px; font-size: 15px; color: #f0e6cc; background: transparent; border: 1px solid rgba(201, 162, 39, 0.4); border-radius: 23px; }
.ecos-tt-chip.activo { background: rgba(201, 162, 39, 0.35); border-color: #c9a227; font-weight: bold; }
.ecos-tt-mando { display: grid; grid-template-columns: repeat(3, 84px); grid-template-rows: repeat(3, 84px); gap: 8px; justify-content: center; margin: 10px 0; }
.ecos-tt-flecha { font-size: 30px; color: #f0e6cc; background: rgba(201, 162, 39, 0.15); border: 1px solid #c9a227; border-radius: 12px; }
.ecos-tt-flecha:active { background: rgba(201, 162, 39, 0.4); }
.ecos-tt-check { display: flex; align-items: center; gap: 10px; font-size: 16px; padding: 8px 4px; }
.ecos-tt-check input { width: 26px; height: 26px; }
.ecos-tt-pie { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px; border-top: 1px solid rgba(201, 162, 39, 0.4); }
.ecos-tt-pie button { flex: 1 1 40%; height: 50px; font-size: 15px; color: #f0e6cc; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(201, 162, 39, 0.4); border-radius: 8px; }
.ecos-tt-pie .ecos-tt-turno { flex-basis: 100%; background: rgba(201, 162, 39, 0.3); border-color: #c9a227; font-weight: bold; }
body.ecos-tactil #token-hud .control-icon { width: 48px; height: 48px; font-size: 22px; }
body.ecos-tactil .window-app .window-header a.header-button, body.ecos-tactil .application .window-header button.header-control { min-width: 36px; min-height: 36px; }
body.ecos-tactil .dialog .dialog-buttons button, body.ecos-tactil .application .form-footer button, body.ecos-tactil .chat-message .card-buttons button { min-height: 44px; font-size: 15px; }
body.ecos-tactil #chat-message, body.ecos-tactil #chat-message textarea { font-size: 16px; }
body.ecos-tactil a, body.ecos-tactil button { touch-action: manipulation; }
`;

function ponerEstilo() {
  if (document.getElementById("ecos-tt-estilo")) return;
  const st = document.createElement("style");
  st.id = "ecos-tt-estilo";
  st.textContent = ESTILO;
  document.head.append(st);
}

// ---------------------------------------------------------------- registro

function registrarAjustes() {
  const entradas = [
    ["menuTactil", { name: "Menú táctil para tablets (permitido en la mesa)", hint: "Los jugadores con tablet o pantalla táctil ven un botón grande «Mi ficha» a la izquierda con atacar, conjuros, tiradas, descansos, mover y objetivos. Desactívalo para quitarlo a todos.", scope: "world", config: true, type: Boolean, default: true, onChange: () => aplicar() }],
    ["menuTactilModo", { name: "Menú táctil en este navegador", hint: "Detectar: aparece solo si la pantalla es táctil. Siempre: aparece aunque uses ratón. Nunca: no aparece.", scope: "client", config: true, type: String, default: "auto", choices: { auto: "Detectar pantalla táctil", siempre: "Siempre", nunca: "Nunca" }, onChange: () => aplicar() }],
    ["tactilBotonesGrandes", { name: "Botones de Foundry más grandes en modo táctil", hint: "Cuando el menú táctil está activo, agranda los botones del HUD del token, de las ventanas y del chat para tocarlos con el dedo.", scope: "client", config: true, type: Boolean, default: true, onChange: () => aplicar() }]
  ];
  for (const [k, d] of entradas) try { if (!game.settings.settings.has(`${MOD}.${k}`)) game.settings.register(MOD, k, d); } catch { /* ya registrado */ }
}

if (globalThis.Hooks) {
  Hooks.once("init", () => registrarAjustes());
  Hooks.once("ready", () => {
    aplicar();
    try {
      const mq = globalThis.matchMedia?.("(pointer: coarse)");
      mq?.addEventListener?.("change", () => aplicar());
    } catch { /* navegador viejo */ }
    const api = game.modules.get(MOD)?.api;
    if (api) api.menuTactil = { abrir, cerrar, aplicar };
  });
  const propio = actor => estado.abierto && actor && actorMio()?.id === actor.id;
  Hooks.on("updateActor", actor => { if (propio(actor)) repintar(); });
  for (const h of ["createItem", "updateItem", "deleteItem"]) Hooks.on(h, item => { if (propio(item?.parent)) repintar(); });
  for (const h of ["controlToken", "canvasReady", "targetToken", "updateCombat", "deleteCombat"]) Hooks.on(h, () => repintar());
}

export const _pruebas = { aplicar, abrir, cerrar, htmlPanel, registrarAjustes, ponerEstilo, accion };
