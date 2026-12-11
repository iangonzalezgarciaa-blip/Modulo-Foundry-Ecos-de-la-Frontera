/**
 * Presa de coloso solo amplía maniobras propias de D&D: Grapple y las dos opciones
 * de Shove (derribar/apartar). Zancadilla y Desarmar son reglas de Ecos y no cambian.
 */
const MANIOBRAS_COLOSO = new Set(["presa", "derribar", "apartar"]);
export function objetivoCumpleTamanoManiobra(actor, objetivo, accionId) {
  if (!MANIOBRAS_COLOSO.has(accionId)) return true;
  return puedeManiobrarPorTamano(actor, objetivo, accionId === "presa" ? "grapple" : "shove");
}

function validarTamanoEnUso(activity) {
  const marca = activity?.item?.flags?.[MOD]?.accionComun;
  if (!marca) return;
  const accion = ACCIONES_PLANAS.find(a => a.nombre === activity.name);
  if (!accion || !MANIOBRAS_COLOSO.has(accion.id)) return;
  const objetivos = Array.from(game.user?.targets ?? []);
  if (objetivos.length !== 1) return;
  const objetivo = objetivos[0]?.actor;
  if (!objetivo || objetivoCumpleTamanoManiobra(activity.actor, objetivo, accion.id)) return;
  const limite = limiteCategoriasTamanoManiobra(activity.actor);
  const cantidad = limite === 1 ? "una categoría" : limite === 2 ? "dos categorías" : "tres categorías";
  const motivo = limite > 1
    ? `Presa de coloso permite hasta ${cantidad} mayor(es) con tu Atletismo actual; Dominio de colosos amplía el límite a tres.`
    : "Sin Presa de coloso, el límite base de D&D es una categoría de tamaño mayor.";
  ui.notifications.warn(`No puedes usar ${accion.nombre} contra una criatura de ese tamaño. ${motivo}`);
  return false;
}

/** Los seis rasgos («Acciones de Fuerza»…) como datos de objeto de dnd5e. */
export function datosRasgosComunes(bonos = {}, tamanoManiobra = 1) {
  return ACCIONES.map(g => {
    const activities = {}, effects = [];
    g.acciones.forEach((a, i) => { const { actividad, efecto } = actividadDe(g.car, a, bonos, tamanoManiobra); actividad.sort = (i + 1) * 100; activities[actividad._id] = actividad; if (efecto) effects.push(efecto); });
    return { name: NOMBRE_ITEM[g.car], type: "feat", img: `${S}abilities/${({ str: "strength", dex: "dexterity", con: "constitution", int: "intelligence", wis: "wisdom", cha: "charisma" })[g.car]}.svg`,
      system: { description: { value: descripcionGrupoHTML(g, tamanoManiobra), chat: "" }, type: { value: "", subtype: "" }, identifier: `ecos-acciones-${g.car}`, activities, source: { custom: "Ecos · Acciones de cualquiera" } },
      effects, flags: { [MOD]: { accionComun: { id: g.car, v: VERSION_ACCIONES, tamanoManiobra, bonos: huellaBonos(Object.fromEntries(Object.entries(bonos).filter(([k]) => g.acciones.some(a => a.id === k)))) } } } };
  });
}

/**
 * El golpe sin armas de la clase, si existe: un dado de escala de monje, pugilista o artes marciales.
 * Devuelve la fórmula («@scale.monk.martial-arts») o null.
 */
export function dadoDeClase(datosTirada) {
  const escala = datosTirada?.scale ?? {};
  for (const [clase, valores] of Object.entries(escala)) for (const clave of Object.keys(valores ?? {}))
    if (/martial-arts|artes-marciales|fisticuffs|punos|puños|unarmed/i.test(clave)) return `@scale.${clase}.${clave}`;
  return null;
}
/** ¿Ya tiene un golpe sin armas propio (de su clase, de la importación o hecho a mano)? */
export const tieneGolpePropio = items => (items ?? []).some(i => i?.type === "weapon" && !i?.flags?.[MOD]?.accionComun
  && (i.system?.identifier === "unarmed-strike" || /golpe sin armas|ataque sin armas|unarmed strike|puñetazo/i.test(i.name ?? "")));

/** «Golpe sin armas»: 1 + Fuerza contundente; con un dado de clase, ese dado y Fuerza o Destreza. */
export function datosGolpe(dado = null) {
  const id = idEstable("ecos-accion-golpe");
  return { name: "Golpe sin armas", type: "weapon", img: `${S}damage/bludgeoning.svg`,
    system: { description: { value: `<p>Puños, codos, rodillas, cabeza. Ataque cuerpo a cuerpo a 5 ft: ${dado ? "el dado de tu clase" : "1"} + tu ${dado ? "Fuerza o Destreza" : "Fuerza"} contundente. Lo tiene todo el mundo. Las técnicas de Cuerpo que piden un golpe pueden usarlo.</p>`, chat: "" },
      type: { value: "natural", baseItem: "" }, identifier: "ecos-golpe-sin-armas", quantity: 1, equipped: true, proficient: 1, properties: dado ? ["fin"] : [],
      damage: { base: { number: null, denomination: null, bonus: "", types: ["bludgeoning"], custom: { enabled: true, formula: dado ?? "1" }, scaling: { mode: "", number: null, formula: "" } } },
      activities: { [id]: { _id: id, sort: 0, name: "Golpe sin armas", type: "attack", activation: { type: "action", value: 1, override: false },
        attack: { ability: "", bonus: "", flat: false, type: { value: "melee", classification: "unarmed" }, critical: { threshold: null } },
        damage: { includeBase: true, parts: [], critical: { bonus: "" } } } },
      source: { custom: "Ecos · Acciones de cualquiera" } },
    flags: { [MOD]: { accionComun: { id: "golpe", v: VERSION_ACCIONES, dado: dado ?? null } } } };
}

/** Qué objetos crear o actualizar en una hoja: compara con lo que ya tiene. Puro. */
export function planAcciones(items, datosTirada, actor = null) {
  const propios = new Map((items ?? []).filter(i => i?.flags?.[MOD]?.accionComun).map(i => [i.flags[MOD].accionComun.id, i]));
  const crear = [], actualizar = [];
  const tamanoManiobra = limiteCategoriasTamanoManiobra(actor);
  const deseados = datosRasgosComunes(bonosDeClase(items), tamanoManiobra);
  if (!tieneGolpePropio(items)) deseados.unshift(datosGolpe(dadoDeClase(datosTirada)));
  for (const d of deseados) {
    const id = d.flags[MOD].accionComun.id, ya = propios.get(id);
    if (!ya) crear.push(d);
    else if ((ya.flags[MOD].accionComun.v ?? 0) < VERSION_ACCIONES || (id === "golpe" && (ya.flags[MOD].accionComun.dado ?? null) !== (d.flags[MOD].accionComun.dado ?? null))
      || (id !== "golpe" && ((ya.flags[MOD].accionComun.bonos ?? "") !== (d.flags[MOD].accionComun.bonos ?? "")
        || Number(ya.flags[MOD].accionComun.tamanoManiobra ?? 1) !== Number(d.flags[MOD].accionComun.tamanoManiobra ?? 1))))
      actualizar.push({ _id: ya._id ?? ya.id, ...d });
  }
  return { crear, actualizar };
}

/* ---------- La página para todos ---------- */
const FUERA = [
  ["Fuerza", "Levantar o arrastrar algo pesado (Atletismo), trepar sin cuerda, romper una cadena, sostener una puerta que empujan."],
  ["Destreza", "Abrir una cerradura con ganzúa (herramientas de ladrón), caminar por una cornisa (Acrobacias), escabullirse (Sigilo), hacer un truco de manos."],
  ["Constitución", "Aguantar la respiración, una marcha forzada, una noche en vela, el frío, una borrachera: «Resistir»."],
  ["Inteligencia", "Recordar algo (Historia, Arcanos, Naturaleza, Religión), deducir quién estuvo aquí (Investigación), descifrar una nota, preparar un plan: «Planear»."],
  ["Sabiduría", "Seguir un rastro (Supervivencia), notar una mentira (Perspicacia), oír a alguien detrás de la puerta (Percepción), calmar a un animal (Trato con animales), estabilizar a un herido (Medicina)."],
  ["Carisma", "Convencer (Persuasión), mentir (Engaño), asustar (Intimidación), regatear con un mercader, actuar o cantar por unas monedas (Interpretación)."]
];

/** «12 · Lo que cualquiera puede intentar», para «Reglas de la casa». Sin secretos: la ven todos. */
export function guiaAccionesHTML() {
  return `<section class="ecos-acciones"><h1>Lo que cualquiera puede intentar</h1>
<p><em>Desde la versión 3.12, todas las hojas traen «Golpe sin armas» y seis rasgos: «Acciones de Fuerza», «de Destreza», «de Constitución», «de Inteligencia», «de Sabiduría» y «de Carisma». Úsalos como cualquier otro rasgo: el sistema pide la tirada o la salvación y pone el estado si falla.</em></p>
<h2>Cómo funcionan</h2>
<ul><li><strong>Primero, D&amp;D:</strong> Presa, Empujón, Escapar, Esquivar, Esconderse, Buscar, Ayudar, Estudiar (Evaluar) e Influir (Parlamentar) ya están en el Manual del jugador y se resuelven exactamente igual: Ecos solo les pone un botón en la hoja. Las demás son de Ecos y se suman a lo del Manual sin quitar ni cambiar nada. Cada fila dice cuál es cuál.</li>
<li><strong>La CD es tuya:</strong> cuando <em>tú</em> haces la acción, el objetivo tira una salvación contra <em>tu</em> CD. En las del Manual, la del Manual (Presa y Empujón: 8 + Fuerza + competencia). En las de Ecos, 8 + tu total en la habilidad de la acción (Fintar: Engaño; Intimidar: Intimidación; Birlar: Juego de manos…), con la competencia y la Pericia doble ya sumadas. Ejemplo: con Engaño +5, tu Finta es CD 13; el objetivo tira Sabiduría y, si falla, queda Desprevenido. Quien tiene 20 de Fuerza derriba a más gente que quien tiene 10, y un pícaro experto finta mejor que un guerrero. En este mundo hay súper criaturas: las estadísticas pesan.</li>
<li><strong>En lugar de un ataque:</strong> Presa, los dos Empujones, Zancadilla y Desarmar ocupan uno de tus ataques. Si tienes Ataque Extra, puedes golpear y derribar en la misma acción.</li>
<li><strong>Tu clase manda:</strong> si tu clase te da un golpe sin armas mejor (monje, pugilista), se usa el de tu clase. Si tu clase ya tiene algo parecido (Apuntar con firmeza del pícaro, las maniobras del Maestro de batalla, el estilo Protección, Defensa paciente del monje), lo de tu clase sigue igual y suele ser mejor. Cuestan la misma acción, así que no se suman en el mismo turno.</li>
<li><strong>La ventaja la pides tú:</strong> cuando algo te dé ventaja (Distraer, Ayudar, el plan), elígela en la ventana Normal / Ventaja / Desventaja antes de tirar.</li>
<li><strong>El 20 y el 1:</strong> sacar 20 o 1 en estas tiradas también saca un efecto de la tabla del d20 («13 · El 20 y el 1»).</li></ul>
${ACCIONES.map(g => `<h2>${NOMBRE_CAR[g.car]}</h2><table><thead><tr><th>Acción</th><th>Cuándo y contra qué</th><th>Qué pasa</th></tr></thead><tbody>${g.acciones.filter(a => a.id !== "plan").map(a => `<tr><td><strong>${esc(a.nombre)}</strong></td><td>${esc(resumenAccion(a, g.car))}</td><td>${esc(a.texto)}</td></tr>`).join("")}</tbody></table>`).join("\n")}
<h2>Fuera de combate</h2>
<p>Todo lo de arriba sirve también fuera de combate. Además, cualquiera puede intentar:</p>
<table><thead><tr><th>Característica</th><th>Ejemplos</th></tr></thead><tbody>${FUERA.map(([c, t]) => `<tr><td><strong>${c}</strong></td><td>${esc(t)}</td></tr>`).join("")}</tbody></table>
<p>CD de referencia: fácil 10, media 15, difícil 20, casi imposible 25. Si ayudas a alguien que sabe, tiene ventaja.</p>
<h2>Ideas para jugar con cabeza</h2>
<ul><li><strong>Engañar:</strong> mézclate entre clones, humo o gente y usa «Distraer»: el enemigo salva con desventaja y tu próximo ataque tiene ventaja.</li>
<li><strong>Planear:</strong> un minuto de plan antes de entrar da a todo el grupo un +1d4 que se gana siguiéndolo.</li>
<li><strong>Saber antes de pegar:</strong> «Evaluar al enemigo» te dice su salvación más débil o qué lo daña. «Leer al rival» te dice qué va a hacer.</li>
<li><strong>Usar el sitio:</strong> «Aprovechar el terreno» convierte una lámpara, una cuesta o un barril en ventaja.</li></ul>
</section>`;
}

/* ---------- Foundry ---------- */
const ajusteActivo = () => { try { return game.settings.get(MOD, "accionesComunes") !== false; } catch { return true; } };
const soyDM = () => !!game.user?.isGM && (game.users?.activeGM ? game.users.activeGM.isSelf : true);
const colas = new Map();

/** Pone o actualiza las acciones en una hoja (solo el DM principal). Devuelve cuántos objetos tocó. */
export async function asegurarAccionesComunes(actor) {
  if (!actor || !["character", "npc"].includes(actor.type) || !soyDM() || !ajusteActivo() || !actor.isOwner) return 0;
  const clave = actor.uuid ?? actor.id;
  const previo = colas.get(clave) ?? Promise.resolve(0);
  const trabajo = previo.catch(() => 0).then(async () => {
    const items = actor.items.contents ?? Array.from(actor.items);
    const { crear, actualizar } = planAcciones(items.map(i => i.toObject?.() ?? i), actor.getRollData?.() ?? {}, actor);
    if (crear.length) await actor.createEmbeddedDocuments("Item", crear, { ecosAcciones: true });
    // Los rasgos los genera el módulo: al cambiar de versión se rehacen enteros (con sus efectos), no se parchean.
    if (actualizar.length) {
      await actor.deleteEmbeddedDocuments("Item", actualizar.map(x => x._id), { ecosAcciones: true });
      await actor.createEmbeddedDocuments("Item", actualizar.map(({ _id, ...x }) => x), { ecosAcciones: true });
    }
    return crear.length + actualizar.length;
  });
  colas.set(clave, trabajo);
  try { return await trabajo; } finally { if (colas.get(clave) === trabajo) colas.delete(clave); }
}

/** Todas las hojas del mundo, también los PNJ (botón del DM y API). */
export async function accionesEnTodas({ npcs = true } = {}) {
  let n = 0;
  for (const a of game.actors ?? []) if (a.type === "character" || (npcs && a.type === "npc")) n += await asegurarAccionesComunes(a);
  return n;
}

const huellaHTML = s => { let h = 2166136261; for (const c of String(s ?? "")) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return `${String(s ?? "").length}:${(h >>> 0).toString(16)}`; };
/**
 * Una página de reglas para todos en «Reglas de la casa», marcada con `bandera`. Se crea una vez y se pone al día
 * mientras nadie la edite. La ven todos (hereda el permiso del diario).
 */
export async function paginaReglas(bandera, nombre, html) {
  if (!soyDM() || !globalThis.JournalEntry) return null;
  const diario = game.journal.get("G0rD0J3JkpOkXM00") ?? game.journal.find(j => /reglas de la casa/i.test(j.name));
  if (!diario) return null;
  const pag = diario.pages.find(p => p.getFlag(MOD, bandera));
  if (!pag) {
    const orden = Math.max(0, ...diario.pages.map(p => p.sort ?? 0)) + 100000;
    const [nueva] = await diario.createEmbeddedDocuments("JournalEntryPage", [{ name: nombre, type: "text", sort: orden,
      text: { content: html, format: 1 }, flags: { [MOD]: { [bandera]: { huella: huellaHTML(html) } } } }]);
    return nueva;
  }
  if (pag.text?.content !== html && huellaHTML(pag.text?.content) === pag.getFlag(MOD, bandera)?.huella)
    await pag.update({ "text.content": html, [`flags.${MOD}.${bandera}`]: { huella: huellaHTML(html) } });
  return pag;
}
/** «12 · Lo que cualquiera puede intentar». */
export const asegurarGuiaAcciones = () => (ajusteActivo() ? paginaReglas("guiaAcciones", "12 · Lo que cualquiera puede intentar", guiaAccionesHTML()) : null);

if (globalThis.Hooks) {
  Hooks.once("init", () => {
    try {
      game.settings.register(MOD, "accionesComunes", { name: "Acciones de cualquiera en las hojas", hint: "Golpe sin armas, Presa, Empujón, Zancadilla, Fintar, Esquivar, Evaluar y el resto: se añaden a cada hoja nueva o importada, a los PJ al cargar el mundo y a los PNJ al entrar en combate o en una escena.",
        scope: "world", config: true, type: Boolean, default: true });
      game.settings.register(MOD, "accionesPNJVersion", { scope: "world", config: false, type: Number, default: 0 });
    } catch { /* ya registrado */ }
  });
  Hooks.once("ready", async () => {
    const api = (game.modules.get(MOD).api ??= {});
    api.acciones = { enHoja: asegurarAccionesComunes, enTodas: accionesEnTodas, guia: asegurarGuiaAcciones };
    if (!soyDM()) return;
    try {
      await asegurarGuiaAcciones();
      for (const a of game.actors ?? []) if (a.type === "character") await asegurarAccionesComunes(a);
      // 3.45 (pedido del autor): también en todos los PNJ, sin excepción. Una vez por versión de las acciones.
      let hecha = 0; try { hecha = Number(game.settings.get(MOD, "accionesPNJVersion")) || 0; } catch { /* sin ajuste */ }
      if (hecha < VERSION_ACCIONES) {
        let n = 0; for (const a of game.actors ?? []) if (a.type === "npc") n += await asegurarAccionesComunes(a);
        await game.settings.set(MOD, "accionesPNJVersion", VERSION_ACCIONES);
        if (n) ui.notifications.info(`Acciones de cualquiera puestas en ${n} PNJ.`);
      }
    }
    catch (err) { console.error(`${MOD} | acciones de cualquiera`, err); }
  });
  // 3.36: al subir de nivel o sumar un rasgo, las acciones de cualquiera se rehacen si cambia algún bono de clase.
  Hooks.on("createItem", (item, _o, userId) => {
    if (!["feat", "class", "subclass"].includes(item.type) || item.flags?.[MOD]?.accionComun || !(item.parent instanceof Actor) || game.user.id !== userId && !game.user.isGM) return;
    asegurarAccionesComunes(item.parent).catch(err => console.error(`${MOD} | acciones de cualquiera`, err));
  });
  Hooks.on("createActor", actor => { asegurarAccionesComunes(actor).catch(err => console.error(`${MOD} | acciones de cualquiera`, err)); });
  Hooks.on("createCombatant", c => { if (c.actor) asegurarAccionesComunes(c.actor).catch(err => console.error(`${MOD} | acciones de cualquiera`, err)); });
  Hooks.on("createToken", t => { if (t.actor) asegurarAccionesComunes(t.actor).catch(err => console.error(`${MOD} | acciones de cualquiera`, err)); });
  Hooks.on("dnd5e.preUseActivity", activity => validarTamanoEnUso(activity));
}


export { validarTamanoEnUso as _validarTamanoEnUsoParaPruebas };
