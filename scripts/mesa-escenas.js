/**
 * Botones de mesa dentro de los diarios (y por tanto en cualquier pantalla del DM que los muestre):
 *  @EcosEscena[idEscena]{Nombre}       → Ver (solo el DM) · Mostrar a los jugadores · Volver a la anterior.
 *  @EcosEncuentro[clave]{Nombre}       → Revelar · Saltar · Deshacer, sobre las fichas marcadas con esa clave.
 *  @EcosNoLetal[idEscena]{Nombre}      → en esa escena, un PJ que cae a 0 PG queda estable (o vuelve a ser letal).
 * A mano: activar la escena o ocultar las fichas con los controles de Foundry.
 */
const MOD = "ecos-frontera";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Cambios de fichas para un encuentro. `accion`: "revelar", "saltar" o "deshacer". Puro. */
export function cambiosEncuentro(fichas = [], clave, accion) {
  const out = [];
  for (const t of fichas) {
    const f = t.flags?.[MOD] ?? {};
    if (f.encuentro !== clave) continue;
    if (accion === "deshacer") {
      if (typeof f.ocultoAntes === "boolean") out.push({ _id: t.id, hidden: f.ocultoAntes, [`flags.${MOD}.ocultoAntes`]: null });
      continue;
    }
    const hidden = accion === "saltar";
    if (!!t.hidden === hidden) continue;
    out.push({ _id: t.id, hidden, [`flags.${MOD}.ocultoAntes`]: !!t.hidden });
  }
  return out;
}

const boton = (accion, clave, icono, texto) => `<button type="button" class="ecos-mesa-btn" data-ecos-mesa="${accion}" data-clave="${esc(clave)}"><i class="fa-solid ${icono}"></i> ${texto}</button>`;

/** Aviso tras un botón de encuentro: `n` fichas cambiadas de `total` marcadas. Puro. */
export function textoEncuentro(clave, accion, n, total) {
  const nombre = `Encuentro <b>${clave}</b>`;
  if (!total) return `${nombre}: no hay fichas marcadas con esa clave.`;
  if (!n) return `${nombre}: ${{ revelar: "las fichas ya estaban visibles", saltar: "las fichas ya estaban ocultas", deshacer: "no hay nada que deshacer" }[accion]}.`;
  const hecho = { revelar: "revelado", saltar: "saltado (fichas ocultas)", deshacer: "deshecho" }[accion];
  return `${nombre} ${hecho}: ${n} ficha${n === 1 ? "" : "s"}.`;
}

/** HTML de la fila de botones. Puro. */
export function filaMesa(tipo, clave, nombre) {
  const botones = {
    Escena: [["ver", "fa-eye", "Ver"], ["mostrar", "fa-users-viewfinder", "Mostrar"], ["volver", "fa-rotate-left", "Volver"]],
    Encuentro: [["revelar", "fa-eye", "Revelar"], ["saltar", "fa-forward", "Saltar"], ["deshacer", "fa-rotate-left", "Deshacer"]],
    NoLetal: [["noletal", "fa-heart", "Nadie muere"], ["letal", "fa-skull", "Volver a letal"]]
  }[tipo] ?? [];
  return `<b>${esc(nombre)}</b> ${botones.map(([a, i, t]) => boton(a, clave, i, t)).join(" ")}`;
}

/** ¿Este cambio deja estable al PJ? Puro. */
export function debeEstabilizar({ noLetal, tipo, pg, exitos }) {
  return !!noLetal && tipo === "character" && pg <= 0 && exitos < 3;
}

async function alCambiarActor(actor, cambios) {
  if (game.users.activeGM?.id !== game.user.id) return;
  if (foundry.utils.getProperty(cambios, "system.attributes.hp.value") === undefined) return;
  const escena = game.scenes.active;
  if (!escena?.tokens.some(t => t.actorId === actor.id)) return;
  const datos = { noLetal: escena.getFlag(MOD, "noLetal"), tipo: actor.type, pg: actor.system.attributes.hp.value, exitos: actor.system.attributes.death?.success ?? 0 };
  if (!debeEstabilizar(datos)) return;
  await actor.update({ "system.attributes.death.success": 3 });
  await ChatMessage.create({ whisper: [game.user.id], content: `<p><b>${esc(actor.name)}</b> cae, pero queda <b>estable</b> (combate no letal).</p><p>${boton("salvaciones", actor.uuid, "fa-rotate-left", "Deshacer")} ${boton("estabilizar", actor.uuid, "fa-heart", "Estabilizar a mano")}</p>` });
}

async function pulsar(accion, clave) {
  if (!game.user.isGM) return;
  const susurrar = texto => ChatMessage.create({ whisper: [game.user.id], content: `<p>${texto}</p>` });
  if (accion === "salvaciones" || accion === "estabilizar") {
    const a = await fromUuid(clave); if (!a) return;
    await a.update({ "system.attributes.death.success": accion === "estabilizar" ? 3 : 0 });
    return susurrar(`<b>${esc(a.name)}</b>: ${accion === "estabilizar" ? "estable" : "vuelve a tirar salvaciones de muerte"}.`);
  }
  if (accion === "noletal" || accion === "letal") {
    const s = game.scenes.get(clave); if (!s) return ui.notifications.warn("Esa escena ya no existe.");
    await s.setFlag(MOD, "noLetal", accion === "noletal");
    return susurrar(`<b>${esc(s.name)}</b>: ${accion === "noletal" ? "nadie muere" : "combate letal normal"}.`);
  }
  if (accion === "ver") return game.scenes.get(clave)?.view();
  if (accion === "mostrar") {
    const s = game.scenes.get(clave); if (!s) return ui.notifications.warn("Esa escena ya no existe.");
    const antes = game.scenes.active?.id;
    if (antes && antes !== s.id) await game.user.setFlag(MOD, "escenaAnterior", antes);
    await s.activate();
    return susurrar(`Los jugadores ven <b>${esc(s.name)}</b>.`);
  }
  if (accion === "volver") {
    const s = game.scenes.get(game.user.getFlag(MOD, "escenaAnterior"));
    if (!s) return ui.notifications.warn("No hay escena anterior guardada.");
    await s.activate();
    return susurrar(`De vuelta a <b>${esc(s.name)}</b>.`);
  }
  let n = 0, total = 0;
  for (const scene of game.scenes) {
    const fichas = Array.from(scene.tokens);
    total += fichas.filter(t => t.flags?.[MOD]?.encuentro === clave).length;
    const cambios = cambiosEncuentro(fichas, clave, accion);
    if (cambios.length) { await scene.updateEmbeddedDocuments("Token", cambios); n += cambios.length; }
  }
  return susurrar(textoEncuentro(esc(clave), accion, n, total));
}

if (globalThis.Hooks) {
  Hooks.on("updateActor", (actor, cambios) => { alCambiarActor(actor, cambios).catch(err => console.error(`${MOD} | no letal`, err)); });
  Hooks.once("init", () => {
    CONFIG.TextEditor.enrichers.push({ id: "ecosMesa", pattern: /@Ecos(Escena|Encuentro|NoLetal)\[([\w-]{1,32})\]\{([^}]{1,80})\}/g, enricher: async m => {
      const el = document.createElement("span"); el.className = "ecos-mesa";
      if (game.user?.isGM) el.innerHTML = filaMesa(m[1], m[2], m[3]); else el.textContent = m[3];
      return el;
    } });
    document.addEventListener("click", ev => {
      const b = ev.target.closest?.(".ecos-mesa-btn"); if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      pulsar(b.dataset.ecosMesa, b.dataset.clave).catch(err => console.error(`${MOD} | mesa`, err));
    }, true);
  });
}
