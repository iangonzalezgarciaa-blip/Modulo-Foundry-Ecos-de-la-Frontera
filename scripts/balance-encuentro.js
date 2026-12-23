/**
 * 3.44 · Balance del encuentro al arrastrar una criatura (pedido del autor, 11-nov-2026). Al poner en la escena una
 * criatura hostil, el DM ve: el presupuesto del grupo que elija (D&D 2024: bajo, moderado y alto), cuánto pesa lo que
 * ya hay en la escena, si es letal (en total o por una criatura muy por encima del grupo) y tres recomendaciones con
 * criaturas de su mundo: **interesante** (siempre: táctico, entre moderado y alto, enemigos suficientes para repartir
 * el juego), **trivial** (para ritmo o narración) y **alto**. Cada recomendación se puede colocar con un botón y
 * deshacer; el token recién puesto también se puede quitar. El criterio táctico del autor: gana quien acierta mejor o
 * crea las condiciones para acertar, no quien pega más.
 */
const MOD = "ecos-frontera";
import { ESCENARIOS } from "./escenarios-datos.js";
const ESCENARIOS_N = Object.fromEntries(Object.entries(ESCENARIOS).map(([k, e]) => [k, e.n]));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const XP_VD = { 0: 10, 0.125: 25, 0.25: 50, 0.5: 100, 1: 200, 2: 450, 3: 700, 4: 1100, 5: 1800, 6: 2300, 7: 2900, 8: 3900, 9: 5000, 10: 5900, 11: 7200, 12: 8400,
  13: 10000, 14: 11500, 15: 13000, 16: 15000, 17: 18000, 18: 20000, 19: 22000, 20: 25000, 21: 33000, 22: 41000, 23: 50000, 24: 62000, 25: 75000, 26: 90000, 27: 105000, 28: 120000, 29: 135000, 30: 155000 };
/** Presupuesto de XP por PJ según su nivel (Guía del DM 2024): [bajo, moderado, alto]. */
export const PRESUPUESTO_NIVEL = { 1: [50, 75, 100], 2: [100, 150, 200], 3: [150, 225, 400], 4: [250, 375, 500], 5: [500, 750, 1100], 6: [600, 1000, 1400], 7: [750, 1300, 1700],
  8: [1000, 1700, 2100], 9: [1300, 2000, 2600], 10: [1600, 2300, 3100], 11: [1900, 2900, 4100], 12: [2200, 3700, 4700], 13: [2600, 4200, 5400], 14: [2900, 4900, 6200],
  15: [3300, 5400, 7800], 16: [3800, 6100, 9800], 17: [4500, 7200, 11700], 18: [5000, 8700, 14200], 19: [5500, 10700, 17200], 20: [6400, 13200, 22000] };
export const xpDe = cr => XP_VD[Number(cr)] ?? XP_VD[Math.min(30, Math.max(0, Math.round(Number(cr) || 0)))] ?? 0;
/** Presupuesto del grupo: suma por PJ. Puro. */
export function presupuestoGrupo(niveles) {
  const p = { bajo: 0, moderado: 0, alto: 0 };
  for (const n of niveles ?? []) { const t = PRESUPUESTO_NIVEL[Math.min(20, Math.max(1, Math.trunc(Number(n) || 1)))]; p.bajo += t[0]; p.moderado += t[1]; p.alto += t[2]; }
  return p;
}
/** Qué tan duro es: trivial, bajo, moderado, alto o letal. Puro. */
export function clasificar(xp, p) {
  if (!p?.alto) return "sin grupo";
  if (xp < p.bajo * 0.5) return "trivial";
  if (xp < p.moderado) return "bajo";
  if (xp < p.alto) return "moderado";
  if (xp <= p.alto * 1.25) return "alto";
  return "letal";
}
/** Qué aporta un aliado PNJ al presupuesto del grupo: como un PJ de nivel ≈ su VD (los de VD menor que 1, una fracción). Puro. */
export function aporteAliado(cr) {
  const c = Number(cr) || 0;
  if (c <= 0) return { bajo: 0, moderado: 0, alto: 0 };
  const t = PRESUPUESTO_NIVEL[Math.min(20, Math.max(1, Math.round(c)))], f = c >= 1 ? 1 : c * 2;
  return { bajo: Math.round(t[0] * f), moderado: Math.round(t[1] * f), alto: Math.round(t[2] * f) };
}
/** Una criatura sola puede ser letal aunque el total no lo sea: VD 3 o más por encima del nivel más alto. Puro. */
export const letalSola = (cr, niveles) => (niveles?.length ? Number(cr) >= Math.max(...niveles.map(Number)) + 3 : false);
/**
 * Cuántas de qué criatura sumar para llegar a un objetivo de XP. Prefiere VD que no pase del nivel medio del grupo y una
 * cantidad que deje a los enemigos entre 1 y 2 por PJ (economía de acciones: hay a quién acertar y qué preparar). Puro.
 */
export function sugerir({ xpActual = 0, objetivo = 0, candidatos = [], nPJ = 1, nEnemigos = 0, nivelMedio = 1 } = {}) {
  const falta = objetivo - xpActual;
  if (falta <= 0) return { falta, n: 0, candidato: null };
  const maxN = Math.max(1, Math.min(8, Math.round(nPJ * 2) - nEnemigos)), minDeseado = Math.max(0, nPJ - nEnemigos);
  let mejor = null;
  for (const c of candidatos) {
    if (!c?.xp || Number(c.cr) > nivelMedio + 1) continue;
    for (let n = 1; n <= maxN; n++) {
      const total = n * c.xp;
      if (total > falta * 1.2) break;
      const err = Math.abs(falta - total) / falta + (n < minDeseado ? 0.25 : 0) + (Number(c.cr) > nivelMedio ? 0.1 : 0);
      if (!mejor || err < mejor.err) mejor = { n, candidato: c, err, xpFinal: xpActual + total };
    }
  }
  return mejor ? { falta, n: mejor.n, candidato: mejor.candidato, xpFinal: mejor.xpFinal } : { falta, n: 0, candidato: null };
}

/** Junta lo que llega seguido (una colocación múltiple) y lo entrega de una vez. */
export function agruparSeguidos(entregar, ms = 250) {
  let pendientes = [], reloj = null;
  return item => {
    pendientes.push(item);
    clearTimeout(reloj);
    reloj = setTimeout(() => { const lote = pendientes; pendientes = []; entregar(lote); }, ms);
  };
}

/* ---------------- Foundry ---------------- */
const ETIQUETA = { trivial: "Trivial", bajo: "Bajo", moderado: "Moderado", alto: "Alto", letal: "LETAL", "sin grupo": "Elige el grupo" };
const crDe = a => Number(a?.system?.details?.cr ?? 0) || 0;
const pjsMundo = () => game.actors.filter(a => a.type === "character" && a.hasPlayerOwner);
const nivelDe = a => Number(a.system?.details?.level) || 1;
export const BANDOS_TOKEN = Object.freeze({ aliado: 1, neutral: 0, enemigo: -1 });
const flagDe = (doc, clave) => doc?.getFlag?.(MOD, clave) ?? doc?.flags?.[MOD]?.[clave] ?? null;
// La clasificación del Actor es la fuente canónica; las flags del token quedan como copia para la escena.
const bandoMarcado = t => normalizarBando(flagDe(t?.actor, "balanceBando")) ?? normalizarBando(flagDe(t, "balanceBando")) ?? null;
/** ¿Hay que preguntar el bando de una ficha recién creada? No si la puso el módulo o la escena está callada. Puro. */
export const debePreguntarBando = (doc, opts) => !!doc?.actor && !opts?.ecosSinBalance && !doc.parent?.getFlag?.(MOD, "balanceCallar");

export function normalizarBando(valor) {
  return ["aliado", "neutral", "enemigo"].includes(valor) ? valor : null;
}
/** Datos de clasificación y visibilidad aplicados al TokenDocument recién colocado. */
export function datosColocacion(bando, oculto = false) {
  const limpio = normalizarBando(bando);
  if (!limpio) return null;
  return { disposition: disposicionDeBando(limpio), [`flags.${MOD}.balanceBando`]: limpio, hidden: !!oculto };
}
export function bandoDeToken(token) {
  const marcado = bandoMarcado(token);
  if (marcado) return marcado;
  const d = Number(token?.disposition ?? 0);
  return d > 0 ? "aliado" : d < 0 ? "enemigo" : "neutral";
}
/** Guarda el bando y la actitud en el Actor y sincroniza todas sus apariciones en cualquier escena. */

/**
 * Cambia el bando de una selección completa mediante el mismo estado persistente
 * de la clasificación individual. Los actores repetidos se procesan una sola vez.
 */
export async function sincronizarBandoSeleccion(seleccion, bando) {
  const limpio = normalizarBando(bando);
  if (!globalThis.game?.user?.isGM || !limpio) return {
    ok: false, bando: limpio, tokens: 0, actores: 0, cambios: [], errores: []
  };
  const docs = Array.from(seleccion ?? [])
    .map(t => t?.document ?? t)
    .filter(t => t?.actor?.type === "npc" && typeof t.actor.setFlag === "function");
  const actores = new Map();
  for (const doc of docs) actores.set(doc.actor.uuid ?? doc.actor.id, doc.actor);
  const cambios = [], errores = [];
  for (const actor of actores.values()) {
    try {
      cambios.push(...await sincronizarBandoActor(actor, limpio));
    } catch (err) {
      errores.push({ actor: actor.name ?? actor.id, error: String(err?.message ?? err) });
    }
  }
  return {
    ok: actores.size > 0 && errores.length === 0,
    bando: limpio,
    tokens: docs.length,
    actores: actores.size,
    cambios,
    errores
  };
}

export async function sincronizarBandoActor(actor, bando) {
  const limpio = normalizarBando(bando);
  if (!actor || !limpio || typeof actor.setFlag !== "function") return [];
  const actitud = ({ aliado: "amistoso", neutral: "indiferente", enemigo: "hostil" })[limpio];
  const anteriores = [{
    uuid: actor.uuid,
    antes: {
      [`flags.${MOD}.balanceBando`]: flagDe(actor, "balanceBando"),
      [`flags.${MOD}.actitud`]: flagDe(actor, "actitud")
    }
  }];
  await actor.setFlag(MOD, "balanceBando", limpio);
  await actor.setFlag(MOD, "actitud", actitud);
  for (const escena of game.scenes ?? []) {
    for (const token of escena.tokens ?? []) {
      if (token.actorId !== actor.id && token.actor !== actor) continue;
      anteriores.push({
        uuid: token.uuid,
        antes: {
          disposition: token.disposition ?? 0,
          [`flags.${MOD}.balanceBando`]: flagDe(token, "balanceBando"),
          [`flags.${MOD}.actitud`]: flagDe(token, "actitud")
        }
      });
      await token.update({
        disposition: disposicionDeBando(limpio),
        [`flags.${MOD}.balanceBando`]: limpio,
        [`flags.${MOD}.actitud`]: actitud
      });
    }
  }
  return anteriores;
}
export const disposicionDeBando = bando => BANDOS_TOKEN[normalizarBando(bando)] ?? 0;
const npcEnBalance = t => t?.actor && !(t.actor.type === "character" && t.actor.hasPlayerOwner);
export function hostilesEscena(sc) {
  return (sc?.tokens ?? []).filter(t => npcEnBalance(t) && bandoDeToken(t) === "enemigo");
}
export function aliadosEscena(sc) {
  return (sc?.tokens ?? []).filter(t => npcEnBalance(t) && bandoDeToken(t) === "aliado");
}
/** Los neutrales se muestran aparte, pero jamás suman XP ni presupuesto de aliados. */
export function neutralesEscena(sc) {
  return (sc?.tokens ?? []).filter(t => npcEnBalance(t) && bandoDeToken(t) === "neutral");
}
function candidatosPara(actor) {
  const mismos = actor?.folder ? game.actors.filter(a => a.folder?.id === actor.folder.id) : [];
  const raiz = f => { while (f?.folder) f = f.folder; return f; };
  const r = raiz(actor?.folder);
  const otros = r ? game.actors.filter(a => raiz(a.folder)?.id === r.id) : [];
  const ver = new Set(), out = [];
  for (const a of [...mismos, ...otros]) {
    if (a.type === "character" || a.hasPlayerOwner || ver.has(a.id)) continue;
    ver.add(a.id); out.push({ id: a.id, nombre: a.name, cr: crDe(a), xp: xpDe(crDe(a)), mismaCarpeta: a.folder?.id === actor?.folder?.id });
  }
  return out.sort((x, y) => (y.mismaCarpeta - x.mismaCarpeta)).slice(0, 80);
}
async function colocar(scene, junto, actorId, n) {
  const a = game.actors.get(actorId);
  if (!a || !scene) return [];
  const g = scene.grid?.size ?? 100, base = await a.getTokenDocument({ hidden: false });
  const datos = [], pos = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [0, 2]];
  for (let i = 0; i < n; i++) { const [dx, dy] = pos[i % pos.length]; datos.push({ ...base.toObject(), x: (junto?.x ?? 0) + dx * g * (1 + Math.floor(i / pos.length)), y: (junto?.y ?? 0) + dy * g }); }
  const creados = await scene.createEmbeddedDocuments("Token", datos, { ecosSinBalance: true });
  return creados.map(t => t.id);
}
export async function abrirBalance({ token = null, scene = canvas?.scene } = {}) {
  if (!game.user.isGM || !scene) return;
  const pjs = pjsMundo(), enEscena = new Set((scene.tokens ?? []).map(t => t.actorId));
  let elegidos; try { elegidos = game.settings.get(MOD, "balanceGrupo"); } catch { elegidos = []; }
  if (!elegidos?.length) elegidos = pjs.filter(a => enEscena.has(a.id)).map(a => a.id);
  if (!elegidos?.length) elegidos = pjs.map(a => a.id);
  const actor = token?.actor ?? null, puestos = [];
  const calcular = (ids) => {
    const niveles = pjs.filter(a => ids.includes(a.id)).map(nivelDe), p = presupuestoGrupo(niveles);
    // 3.59: los aliados PNJ del tablero también suman al grupo (como un PJ de nivel ≈ su VD).
    const aliados = aliadosEscena(scene);
    for (const t of aliados) { const a = aporteAliado(crDe(t.actor)); p.bajo += a.bajo; p.moderado += a.moderado; p.alto += a.alto; }
    const host = hostilesEscena(scene), neutrales = neutralesEscena(scene), xp = host.reduce((s, t) => s + xpDe(crDe(t.actor)), 0), clase = clasificar(xp, p);
    const medio = niveles.length ? Math.round(niveles.reduce((s, n) => s + n, 0) / niveles.length) : 1;
    const solas = host.filter(t => letalSola(crDe(t.actor), niveles));
    const cands = candidatosPara(actor ?? host.at(-1)?.actor);
    const base = { xpActual: xp, candidatos: cands, nPJ: niveles.length || 1, nEnemigos: host.length, nivelMedio: medio };
    return { niveles, p, host, neutrales, xp, clase, solas, medio, aliados, escenario: scene.getFlag?.(MOD, "escenario") ?? null,
      interesante: sugerir({ ...base, objetivo: Math.round((p.moderado + p.alto) / 2) }),
      alto: sugerir({ ...base, objetivo: p.alto }),
      trivial: xp < p.bajo * 0.5 ? null : { quitar: true } };
  };
  const linea = (s, nombre) => !s ? "" : s.n ? `<b>${nombre}:</b> suma <b>${s.n} × ${esc(s.candidato.nombre)}</b> (VD ${s.candidato.cr}, ${s.n * s.candidato.xp} XP) → ${s.xpFinal} XP. <button type="button" data-colocar="${s.candidato.id}" data-n="${s.n}"><i class="fa-solid fa-plus"></i> Colocar</button>`
    : (s.falta <= 0 ? `<b>${nombre}:</b> ya llegas (o te pasas) con lo que hay.` : `<b>${nombre}:</b> no encuentro criaturas de su carpeta que encajen; súmalas a mano.`);
  const cuerpo = (c) => `<div class="ecos-balance">
    <p class="ecos-balance-clase ecos-balance-${c.clase.replace(" ", "-")}">${ETIQUETA[c.clase] ?? c.clase} · ${c.xp} XP en la escena (${c.host.length} hostiles) · grupo: bajo ${c.p.bajo} · moderado ${c.p.moderado} · alto ${c.p.alto}</p>
    ${c.aliados.length ? `<p>Aliados en el tablero: <b>${c.aliados.map(t => esc(t.name)).join(", ")}</b> (los PNJ aliados suman al presupuesto del grupo).</p>` : ""}
    ${c.neutrales.length ? `<p>Neutrales: <b>${c.neutrales.map(t => esc(t.name)).join(", ")}</b> (no suman como aliados ni como enemigos).</p>` : ""}
    ${c.escenario ? `<p><b>Escenario:</b> ${esc(ESCENARIOS_N[c.escenario] ?? c.escenario)} (consejos y sucesos en el Asistente de combate).</p>` : `<p class="ecos-nota">Esta escena no tiene etiqueta de escenario: Menú del DM → «Etiqueta de la escena».</p>`}
    ${c.clase === "letal" ? `<p class="ecos-aviso"><b>Esto es letal para este grupo.</b> Quita criaturas, divide el combate en oleadas o dales una salida (huir, negociar, un objetivo que no sea matar).</p>` : ""}
    ${c.solas.length ? `<p class="ecos-aviso"><b>Criatura letal por sí sola:</b> ${c.solas.map(t => esc(t.name)).join(", ")} (VD 3 o más por encima del nivel más alto del grupo): un solo golpe suyo puede tumbar a un PJ.</p>` : ""}
    <ul><li>${linea(c.interesante, "Interesante (recomendado)")}</li><li>${c.trivial ? "<b>Trivial:</b> para ritmo o narración, deja una o dos criaturas débiles (quita las demás) o dales una razón para no pelear a muerte." : "<b>Trivial:</b> ya lo es: sirve para ritmo, para presentar una criatura o para gastar recursos poco a poco."}</li><li>${linea(c.alto, "Alto")}</li></ul>
    <details open><summary><b>Qué lo hace interesante</b> (táctico, no de quién pega más)</summary><ul>
      <li>Entre <b>moderado y alto</b>, y entre <b>1 y 2 enemigos por PJ</b>: hay a quién acertar, a quién flanquear y qué preparar. Ahora: ${c.host.length} enemigos para ${c.niveles.length} PJ.</li>
      <li><b>Dos papeles o más</b>: alguien que aguanta adelante y alguien que molesta desde atrás o controla.</li>
      <li><b>Defensas que se abren</b>: con Coraza o Fortaleza, gana quien crea Brecha o Grieta y luego acierta.</li>
      <li><b>Terreno y un objetivo</b> además de matar: cobertura, altura, algo que proteger o un tiempo límite.</li></ul></details></div>`;
  const dlg = new foundry.applications.api.DialogV2({ window: { title: `Balance del encuentro${actor ? ` · ${actor.name}` : ""}`, icon: "fa-solid fa-scale-balanced" }, position: { width: 620 },
    content: `<div class="ecos-dialogo"><p><b>Grupo:</b> ${pjs.map(a => `<label class="ecos-check"><input type="checkbox" name="pj" value="${a.id}" ${elegidos.includes(a.id) ? "checked" : ""}> ${esc(a.name)} (nv ${nivelDe(a)})</label>`).join(" ")}</p>
      <div data-balance>${cuerpo(calcular(elegidos))}</div>
      <p><label class="ecos-check"><input type="checkbox" name="callar"> No preguntar más en esta escena</label></p></div>`,
    buttons: [...(token ? [{ action: "quitar", label: "Quitar el token que puse", icon: "fa-solid fa-rotate-left" }] : []), { action: "deshacer", label: "Deshacer lo colocado", icon: "fa-solid fa-trash-arrow-up" }, { action: "cerrar", label: "Cerrar", default: true }],
    submit: async (res) => {
      if (dlg.element?.querySelector("[name=callar]")?.checked) await scene.setFlag(MOD, "balanceCallar", true);
      if (res === "quitar" && token) await token.delete().catch(() => null);
      if (res === "deshacer" && puestos.length) await scene.deleteEmbeddedDocuments("Token", puestos.splice(0)).catch(() => null);
    } });
  await dlg.render(true);
  const el = dlg.element, ids = () => [...el.querySelectorAll("input[name=pj]:checked")].map(i => i.value);
  const refrescar = () => { el.querySelector("[data-balance]").innerHTML = cuerpo(calcular(ids())); };
  el.addEventListener("change", ev => { if (ev.target.name === "pj") { game.settings.set(MOD, "balanceGrupo", ids()).catch(() => null); refrescar(); } });
  el.addEventListener("click", async ev => {
    const b = ev.target.closest("button[data-colocar]"); if (!b) return;
    ev.preventDefault();
    puestos.push(...await colocar(scene, token ?? hostilesEscena(scene).at(-1), b.dataset.colocar, Number(b.dataset.n)));
    refrescar();
  });
}
if (globalThis.Hooks) {
  Hooks.once("init", () => {
    game.settings.register(MOD, "balanceAlArrastrar", { name: "Balance del encuentro al arrastrar criaturas", hint: "Al poner una criatura hostil en la escena, te dice si es letal para el grupo y te recomienda qué sumar para un combate interesante (o trivial, o alto).", scope: "world", config: true, type: Boolean, default: true });
    game.settings.register(MOD, "balanceGrupo", { scope: "world", config: false, type: Array, default: [] });
  });
  Hooks.once("ready", () => { const api = game.modules.get(MOD)?.api; if (api) api.balance = abrirBalance; });
  let colaClasificacion = Promise.resolve();
  async function preguntarBando(tokenDoc) {
    const DialogV2 = foundry.applications.api.DialogV2;
    const actual = bandoDeToken(tokenDoc);
    const r = await DialogV2.wait({ window: { title: `Clasificar token · ${tokenDoc.name}`, icon: "fa-solid fa-people-arrows-left-right" }, position: { width: 420 },
      content: `<div class="ecos-dialogo"><p>¿Qué papel tendrá <b>${esc(tokenDoc.name)}</b> en este encuentro?</p><p>Esta elección se guarda en el token y se usará en el cálculo del encuentro.</p><label class="ecos-check"><input type="checkbox" name="oculto" ${tokenDoc.hidden ? "checked" : ""}> Colocar oculto (solo visible para el DM y quienes tengan permiso)</label></div>`,
      buttons: [
        { action: "aliado", label: "Aliado", icon: "fa-solid fa-shield-heart", default: actual === "aliado", callback: (_ev, btn) => ({ ...new foundry.applications.ux.FormDataExtended(btn.form).object, bando: "aliado" }) },
        { action: "neutral", label: "Neutral", icon: "fa-solid fa-hand", default: actual === "neutral", callback: (_ev, btn) => ({ ...new foundry.applications.ux.FormDataExtended(btn.form).object, bando: "neutral" }) },
        { action: "enemigo", label: "Enemigo", icon: "fa-solid fa-skull-crossbones", default: actual === "enemigo", callback: (_ev, btn) => ({ ...new foundry.applications.ux.FormDataExtended(btn.form).object, bando: "enemigo" }) },
        { action: "cancelar", label: "Cancelar", icon: "fa-solid fa-xmark" }
      ], rejectClose: false });
    const bando = normalizarBando(r?.bando);
    if (!bando) return null;
    const datos = datosColocacion(bando, r.oculto);
    await tokenDoc.update(datos);
    await sincronizarBandoActor(tokenDoc.actor, bando);
    return bando;
  }
  async function ofrecerBalance(doc, opts) {
    if (opts?.ecosSinBalance || !game.settings.get(MOD, "balanceAlArrastrar") || doc.parent?.getFlag(MOD, "balanceCallar")) return;
    if (abrirBalance._abierto) return;
    abrirBalance._abierto = true;
    try { await abrirBalance({ token: doc, scene: doc.parent }); }
    catch (err) { console.error(`${MOD} | balance`, err); }
    finally { abrirBalance._abierto = false; }
  }
  /** Varios tokens a la vez: una sola ventana, con la opción de ir uno por uno. */
  async function preguntarBandoLote(docs) {
    const DialogV2 = foundry.applications.api.DialogV2;
    const nombres = docs.map(d => esc(d.name)).join(", ");
    const r = await DialogV2.wait({ window: { title: `Clasificar ${docs.length} tokens`, icon: "fa-solid fa-people-arrows-left-right" }, position: { width: 460 },
      content: `<div class="ecos-dialogo"><p>Acabas de colocar <b>${docs.length} tokens</b>: ${nombres}.</p><p>¿Qué papel tendrán? Cancelar los deja como están.</p><label class="ecos-check"><input type="checkbox" name="ocultar"> Ocultarlos todos</label></div>`,
      buttons: [
        ...[["aliado", "Todos aliados", "fa-shield-heart"], ["neutral", "Todos neutrales", "fa-hand"], ["enemigo", "Todos enemigos", "fa-skull-crossbones"], ["uno", "Uno por uno", "fa-list-ol"]]
          .map(([action, label, icon]) => ({ action, label, icon: `fa-solid ${icon}`, callback: (_ev, btn) => ({ ...new foundry.applications.ux.FormDataExtended(btn.form).object, bando: action }) })),
        { action: "cancelar", label: "Cancelar", icon: "fa-solid fa-xmark" }
      ], rejectClose: false });
    if (r?.bando === "uno") return "uno";
    const bando = normalizarBando(r?.bando);
    if (!bando) return null;
    for (const doc of docs) {
      await doc.update(datosColocacion(bando, r.ocultar || doc.hidden));
      await sincronizarBandoActor(doc.actor, bando);
    }
    return bando;
  }
  async function clasificarLote(lote) {
    const vivos = lote.filter(x => x.doc.parent?.tokens?.has(x.doc.id));
    if (!vivos.length) return;
    let unoPorUno = vivos.length === 1;
    if (!unoPorUno) {
      const r = await preguntarBandoLote(vivos.map(x => x.doc));
      if (r === "uno") unoPorUno = true;
      else if (r) return ofrecerBalance(vivos.at(-1).doc, vivos.at(-1).opts);
      else return;
    }
    for (const { doc, opts } of vivos) if (await preguntarBando(doc)) await ofrecerBalance(doc, opts);
  }
  const anotar = agruparSeguidos(lote => {
    colaClasificacion = colaClasificacion.then(() => clasificarLote(lote)).catch(err => console.error(`${MOD} | clasificar token`, err));
  });
  Hooks.on("createToken", (doc, opts) => {
    if (!game.user.isGM || game.users.activeGM?.isSelf === false || !debePreguntarBando(doc, opts)) return;
    anotar({ doc, opts });
  });
}
