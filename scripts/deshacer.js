import { quitar } from "./compat.js";
/**
 * 3.42 · Deshacer (regla del autor para todo el módulo: lo automático trae al lado un botón para revertirlo). Un mensaje
 * del chat puede llevar en su bandera `deshacer` lo que había antes de un cambio automático; el DM ve un botón
 * «Deshacer» que lo devuelve tal cual. Sirve para el cobro de las capas, la fama y el entrenamiento de los clones.
 */
const MOD = "ecos-frontera";
/** Lo que hay que guardar de un documento antes de cambiarlo (rutas con puntos). Puro salvo la lectura. */
export function fotografia(doc, rutas) {
  const antes = {};
  for (const r of rutas) antes[r] = foundry.utils.getProperty(doc, r);
  return { uuid: doc.uuid, antes };
}
/** Convierte lo guardado en un update de Foundry: lo que no existía se borra con «-=». Puro. */
export function updateDeshacer(antes) {
  const u = {};
  for (const [r, v] of Object.entries(antes ?? {})) {
    if (v === undefined) { const i = r.lastIndexOf("."); u[`${r.slice(0, i)}.-=${r.slice(i + 1)}`] = null; }
    else u[r] = v;
  }
  return u;
}
/**
 * Auditoría 23-dic: registro para automatizaciones que tocan a varios (daño, estados): foto antes, diferencia después.
 * `foto(actor)` antes de cambiarlo; `datos()` devuelve el Deshacer (PG devueltos y efectos nuevos borrados).
 */
export function registroDeshacer() {
  const fotos = new Map(), extra = [];
  const pg = a => ({ v: Number(a?.system?.attributes?.hp?.value) || 0, t: Number(a?.system?.attributes?.hp?.temp) || 0 });
  return {
    foto(a) { if (a?.uuid && !fotos.has(a.uuid)) fotos.set(a.uuid, { a, pg: pg(a), efs: new Set([...(a.effects ?? [])].map(e => e.id)) }); },
    borrar(uuid) { if (uuid) extra.push(uuid); },
    datos() {
      const sumar = [], borrar = [...extra];
      for (const { a, pg: antes, efs } of fotos.values()) {
        const ahora = pg(a);
        if (ahora.v !== antes.v || ahora.t !== antes.t) sumar.push({ uuid: a.uuid, sumar: { "system.attributes.hp.value": antes.v - ahora.v, "system.attributes.hp.temp": antes.t - ahora.t } });
        for (const e of a.effects ?? []) if (!efs.has(e.id)) borrar.push(e.uuid);
      }
      return { cambios: [], sumar, borrar };
    }
  };
}
const hayAlgo = d => !!(d?.sumar?.length || d?.borrar?.length || d?.cambios?.length);
export const botonSiHay = d => hayAlgo(d) ? botonDeshacer() : "";
export const botonDeshacer = () => `<p><button type="button" data-ecos-deshacer><i class="fa-solid fa-rotate-left"></i> Deshacer</button></p>`;
/** «A mano»: abre la ficha para que el DM ponga el valor que quiera. */
export const botonAMano = uuid => `<p><button type="button" data-ecos-ficha="${uuid}"><i class="fa-solid fa-hand"></i> A mano</button></p>`;
/**
 * 3.71 (prueba en el mundo): los PG se deshacen sumando lo que se quitó, no volviendo a un valor fijo: si entre medio
 * otra cosa cambió los PG (un estado que quema, otra técnica), «Deshacer» solo devuelve lo suyo. Puro.
 * `actual` = valores de ahora; `sumar` = { ruta: cantidad }; `max` = PG máximos (para no pasarse).
 */
/**
 * 3.72 (prueba en el mundo): Foundry guarda las banderas de un mensaje expandiendo las claves con puntos
 * («system.attributes.hp.value» llega como { system: { attributes: … } }). Sin aplanarlas, «Deshacer» escribía `system: 0`
 * y dejaba la ficha en 0 PG y CA 10. Puro.
 */
export function aplanar(obj, prefijo = "") {
  const out = {};
  for (const [k, v] of Object.entries(obj ?? {})) {
    const r = prefijo ? `${prefijo}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) Object.assign(out, aplanar(v, r));
    else out[r] = v;
  }
  return out;
}
export function updateSumar(actual, sumar, max = Infinity) {
  const u = {};
  for (const [r, n] of Object.entries(aplanar(sumar))) {
    // Solo números: nunca se escribe sobre algo que no sea un valor numérico de la ficha.
    if (!Number.isFinite(Number(n)) || (actual?.[r] !== undefined && actual?.[r] !== null && !Number.isFinite(Number(actual[r])))) continue;
    let v = (Number(actual?.[r]) || 0) + (Number(n) || 0);
    if (/hp\.value$/.test(r)) v = Math.min(Number(max) || Infinity, v);
    u[r] = /hp\.(value|temp)$/.test(r) ? Math.max(0, v) : v; // 3.73: el Verbe puede quedar en negativo; solo los PG no bajan de 0.
  }
  return u;
}
/**
 * Auditoría 23-dic: `setFlag` fusiona objetos, así que una clave borrada del mapa (un combatiente sin turno previo, una
 * ronda vacía) seguía en el combate. Esto arma un update que fija las claves nuevas y borra de verdad las que faltan. Puro.
 */
export function updateMapa(ruta, nuevo, anterior) {
  const u = {};
  for (const k of Object.keys(anterior ?? {})) if (!(k in (nuevo ?? {}))) { const [r, v] = quitar(`${ruta}.${k}`); u[r] = v; }
  for (const [k, v] of Object.entries(nuevo ?? {})) u[`${ruta}.${k}`] = v;
  return u;
}
async function escribirMapa(doc, clave, nuevo) {
  const limpio = Object.fromEntries(Object.entries(nuevo ?? {}).filter(([, v]) => !(Array.isArray(v) && !v.length)));
  if (!Object.keys(limpio).length) return doc.unsetFlag(MOD, clave).catch(() => null);
  return doc.update(updateMapa(`flags.${MOD}.${clave}`, limpio, doc.getFlag(MOD, clave) ?? {})).catch(err => console.error(`${MOD} | deshacer`, err));
}
const EN_CURSO = new Set(); // un doble clic en «Deshacer» no devuelve dos veces
/** 3.75: también lo usan las reacciones de estilo (Leer el golpe, Cambio de lugar) para anular una resolución. */
export async function deshacer(msg) {
  const d = msg.getFlag(MOD, "deshacer");
  if (!game.user.isGM || !d || msg.getFlag(MOD, "deshecho") || EN_CURSO.has(msg.id)) return;
  EN_CURSO.add(msg.id);
  try { await deshacerTodo(msg, d); } finally { EN_CURSO.delete(msg.id); }
}
/** Lo básico de un Deshacer: valores anteriores, PG sumados y efectos creados. */
async function aplicarBasico(d) {
  for (const e of d.cambios ?? []) { const doc = await fromUuid(e.uuid).catch(() => null); if (doc) await doc.update(updateDeshacer(e.antes)).catch(err => console.error(`${MOD} | deshacer`, err)); }
  for (const e of d.sumar ?? []) {
    const doc = await fromUuid(e.uuid).catch(() => null); if (!doc) continue;
    const actual = Object.fromEntries(Object.keys(aplanar(e.sumar)).map(r => [r, foundry.utils.getProperty(doc, r)]));
    await doc.update(updateSumar(actual, e.sumar, doc.system?.attributes?.hp?.max)).catch(err => console.error(`${MOD} | deshacer`, err));
  }
  for (const u of d.borrar ?? []) await (await fromUuid(u).catch(() => null))?.delete().catch(() => null);
}
/** Separa lo de un objetivo (su uuid y lo que cuelga de él) del resto de la tarjeta. Puro. */
export function separarParte(d, uuid) {
  const suyo = u => u === uuid || String(u ?? "").startsWith(`${uuid}.`);
  const parte = { cambios: (d?.cambios ?? []).filter(e => suyo(e.uuid)), sumar: (d?.sumar ?? []).filter(e => suyo(e.uuid)), borrar: (d?.borrar ?? []).filter(suyo) };
  const resto = { ...d, cambios: (d?.cambios ?? []).filter(e => !suyo(e.uuid)), sumar: (d?.sumar ?? []).filter(e => !suyo(e.uuid)), borrar: (d?.borrar ?? []).filter(u => !suyo(u)) };
  return { parte, resto };
}
/**
 * Auditoría 23-dic: deshacer solo lo de un objetivo (Leer el golpe, Cambio de lugar) en una tarjeta con varios. Si no
 * queda nada más que lo suyo, es un Deshacer completo.
 */
export async function deshacerParte(msg, uuid) {
  const d = msg.getFlag(MOD, "deshacer");
  if (!game.user.isGM || !d || msg.getFlag(MOD, "deshecho")) return;
  const { parte, resto } = separarParte(d, uuid);
  const quedaAlgo = resto.cambios.length || resto.sumar.length || resto.borrar.length || resto.devolver?.length || resto.restaurarItems?.length || resto.unidad;
  if (!quedaAlgo) return deshacer(msg);
  await aplicarBasico(parte);
  await msg.update({ [`flags.${MOD}.deshacer`]: resto, content: `${msg.content}<p><i>Deshecho para un objetivo.</i></p>` });
}
async function deshacerTodo(msg, d) {
  await aplicarBasico(d);
  for (const r of d.restaurarItems ?? []) {
    const actor = await fromUuid(r.actor).catch(() => null);
    if (!actor) continue;
    for (const original of r.items ?? []) {
      const item = actor.items.get(original._id);
      if (item) await item.update({ "system.quantity": original.system?.quantity }).catch(err => console.error(`${MOD} | restaurar munición`, err));
      else await actor.createEmbeddedDocuments("Item", [foundry.utils.deepClone(original)], { keepId: true }).catch(err => console.error(`${MOD} | recrear munición`, err));
    }
  }
  for (const r of d.devolver ?? []) {
    const activity = await fromUuid(r.actividad).catch(() => null);
    if (activity?.refund && r.consumido) await activity.refund(r.consumido).catch(err => console.error(`${MOD} | devolver consumo`, err));
  }
  if (d.unidad?.combate) {
    const combat = await fromUuid(d.unidad.combate).catch(() => null);
    const rondaOriginal = Number(msg.getFlag(MOD, "resolucionUnidad")?.ronda);
    if (combat && combat.round === rondaOriginal) {
      const flags = d.unidad;
      const turnos = foundry.utils.deepClone(combat.getFlag(MOD, "turnoDnD") ?? {});
      for (const [cid, anterior] of Object.entries(flags.turnosPrevios ?? {})) {
        if (anterior === null) delete turnos[cid];
        else turnos[cid] = anterior;
      }
      await escribirMapa(combat, "turnoDnD", turnos);

      const acciones = foundry.utils.deepClone(combat.getFlag(MOD, "unidadesAcciones") ?? {});
      const ronda = String(msg.getFlag(MOD, "resolucionUnidad")?.ronda ?? combat.round);
      const actuales = new Set(Array.isArray(acciones[ronda]) ? acciones[ronda] : []);
      for (const cid of Object.keys(flags.turnosPrevios ?? {})) actuales.delete(cid);
      for (const cid of flags.bloqueadosPrevios ?? []) actuales.add(cid);
      acciones[ronda] = [...actuales];
      await escribirMapa(combat, "unidadesAcciones", acciones);

      const ordenes = foundry.utils.deepClone(combat.getFlag(MOD, "unidadesOrdenes") ?? {});
      const marcadas = new Set(Array.isArray(ordenes[ronda]) ? ordenes[ronda] : []);
      const unidadId = msg.getFlag(MOD, "resolucionUnidad")?.id;
      if (flags.ordenYaUsada && unidadId) marcadas.add(unidadId);
      else if (unidadId) marcadas.delete(unidadId);
      ordenes[ronda] = [...marcadas];
      await escribirMapa(combat, "unidadesOrdenes", ordenes);
    }
  }
  await msg.update({ content: `${msg.content}<p><i>Deshecho por el DM.</i></p>`, [`flags.${MOD}.deshecho`]: true });
}
if (globalThis.Hooks) Hooks.on("renderChatMessageHTML", (msg, html) => {
  for (const b of html.querySelectorAll?.("[data-ecos-ficha]") ?? []) {
    if (!game.user.isGM) { b.closest("p")?.remove(); continue; }
    b.addEventListener("click", ev => { ev.preventDefault(); fromUuid(b.dataset.ecosFicha).then(a => a?.sheet?.render(true)); });
  }
  const botones = [...(html.querySelectorAll?.("[data-ecos-deshacer]") ?? [])];
  if (!botones.length) return;
  // Una tarjeta puede acabar con dos (p. ej. «A mano» tras un Deshacer): solo se deja el último activo.
  const quitarBoton = b => b.closest("p")?.remove() ?? b.remove();
  if (!game.user.isGM || msg.getFlag(MOD, "deshecho")) return botones.forEach(quitarBoton);
  botones.slice(0, -1).forEach(quitarBoton);
  botones.at(-1).addEventListener("click", ev => { ev.preventDefault(); deshacer(msg).catch(err => console.error(`${MOD} | deshacer`, err)); });
});
