/**
 * Luz de las escenas (solo DM): botones ☀ y 🌙 en la barra de Tokens sobre la escena que se está viendo,
 * y «Luces» para elegir cualquier escena, poner el valor a mano o deshacer.
 * Luz 100 % = oscuridad 0; luz 0 % = oscuridad 1. A mano también: Configurar escena → Ambiente → Oscuridad.
 */
const MOD = "ecos-frontera";
const PASO = 0.15;
const MAX_HISTORIAL = 10;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Oscuridad nueva al subir (paso > 0) o bajar la luz. Puro. */
export function oscuridadTrasPaso(actual, pasoLuz) {
  const n = (Number(actual) || 0) - pasoLuz;
  return Math.round(Math.min(1, Math.max(0, n)) * 100) / 100;
}

/** Porcentaje de luz que ve el DM. Puro. */
export const porcentajeLuz = oscuridad => Math.round((1 - (Number(oscuridad) || 0)) * 100);

const oscuridadDe = s => s.environment?.darknessLevel ?? 0;

async function avisar(escena) {
  await ChatMessage.create({ whisper: [game.user.id], content: `<p><b>${esc(escena.name)}</b>: luz al ${porcentajeLuz(oscuridadDe(escena))} %.</p><p><button type="button" data-ecos-luz="deshacer" data-escena="${escena.id}"><i class="fa-solid fa-rotate-left"></i> Deshacer</button> <button type="button" data-ecos-luz="ventana" data-escena="${escena.id}"><i class="fa-solid fa-sliders"></i> A mano</button></p>` });
}

async function escribir(escena, nivel, historial) {
  await escena.update({ "environment.darknessLevel": nivel, [`flags.${MOD}.luzAntes`]: historial }, { animateDarkness: 1000 });
  await avisar(escena);
}

export async function ponerLuz(escena, oscuridad) {
  if (!game.user.isGM || !escena) return;
  const actual = oscuridadDe(escena);
  if (oscuridad === actual) return ui.notifications.info(`${escena.name}: la luz ya está al ${porcentajeLuz(actual)} %.`);
  await escribir(escena, oscuridad, [...(escena.getFlag(MOD, "luzAntes") ?? []), actual].slice(-MAX_HISTORIAL));
}

export async function deshacerLuz(escena) {
  if (!game.user.isGM || !escena) return;
  const historial = [...(escena.getFlag(MOD, "luzAntes") ?? [])];
  if (!historial.length) return ui.notifications.warn("No hay cambios de luz que deshacer en esa escena.");
  await escribir(escena, historial.pop(), historial);
}

const pasoEnVista = paso => canvas.scene ? ponerLuz(canvas.scene, oscuridadTrasPaso(oscuridadDe(canvas.scene), paso)) : ui.notifications.warn("No hay una escena abierta.");

export async function abrirLuces(idEscena = canvas.scene?.id) {
  if (!game.user.isGM) return;
  const escenas = [...game.scenes].sort((a, b) => a.name.localeCompare(b.name, "es"));
  if (!escenas.length) return ui.notifications.warn("No hay escenas.");
  const elegida = game.scenes.get(idEscena) ?? escenas[0];
  const opciones = escenas.map(s => `<option value="${s.id}"${s === elegida ? " selected" : ""}>${esc(s.name)}${s.active ? " (la ven los jugadores)" : ""}</option>`).join("");
  const leer = form => ({ escena: game.scenes.get(form.elements.escena.value), luz: Number(form.elements.luz.value) });
  await foundry.applications.api.DialogV2.wait({
    window: { title: "Luces de las escenas", icon: "fa-solid fa-lightbulb" },
    position: { width: 460 },
    content: `<div class="form-group"><label>Escena</label><select name="escena">${opciones}</select></div>
<div class="form-group"><label>Luz (%)</label><input type="range" name="luz" min="0" max="100" step="5" value="${porcentajeLuz(oscuridadDe(elegida))}"><output name="valor">${porcentajeLuz(oscuridadDe(elegida))}</output></div>`,
    render: (_ev, dialogo) => {
      const form = (dialogo.element ?? dialogo).querySelector("form");
      const pintar = () => { form.elements.valor.value = form.elements.luz.value; };
      form.elements.luz.addEventListener("input", pintar);
      form.elements.escena.addEventListener("change", () => { form.elements.luz.value = porcentajeLuz(oscuridadDe(leer(form).escena)); pintar(); });
    },
    buttons: [
      { action: "poner", label: "Poner a mano", icon: "fa-solid fa-check", default: true, callback: (_e, b) => { const v = leer(b.form); return ponerLuz(v.escena, oscuridadTrasPaso(1, v.luz / 100)); } },
      { action: "deshacer", label: "Deshacer", icon: "fa-solid fa-rotate-left", callback: (_e, b) => deshacerLuz(leer(b.form).escena) }
    ],
    rejectClose: false
  });
}

if (globalThis.Hooks) {
  Hooks.on("getSceneControlButtons", controls => {
    const tokens = controls.tokens ?? controls.token;
    if (!tokens?.tools || !game.user.isGM) return;
    const boton = (name, title, icon, order, fn) => {
      tokens.tools[name] = { name, title, icon, order, button: true, visible: true, onChange: (_ev, active) => { if (active !== false) Promise.resolve(fn()).catch(err => console.error(`${MOD} | luces`, err)); } };
    };
    boton("ecosLuzSube", "Subir la luz de la escena que estás viendo", "fa-solid fa-sun", 96.1, () => pasoEnVista(PASO));
    boton("ecosLuzBaja", "Bajar la luz de la escena que estás viendo", "fa-solid fa-moon", 96.2, () => pasoEnVista(-PASO));
    boton("ecosLuces", "Luces: cualquier escena, a mano o deshacer", "fa-solid fa-lightbulb", 96.3, () => abrirLuces());
  });
  Hooks.once("ready", () => document.addEventListener("click", ev => {
    const b = ev.target.closest?.("[data-ecos-luz]"); if (!b || !game.user.isGM) return;
    ev.preventDefault(); ev.stopPropagation();
    const accion = b.dataset.ecosLuz === "deshacer" ? deshacerLuz(game.scenes.get(b.dataset.escena)) : abrirLuces(b.dataset.escena);
    Promise.resolve(accion).catch(err => console.error(`${MOD} | luces`, err));
  }, true));
}
