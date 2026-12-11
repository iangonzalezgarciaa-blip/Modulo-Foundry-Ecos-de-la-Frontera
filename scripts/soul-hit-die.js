/**
 * Integración de Monedas Antiguas con las tiradas de PG de subida de nivel.
 * Solo envuelve rollClassHitPoints: no afecta a los Dados de Golpe gastados en descansos.
 */
/** Registra la Moneda Antigua como denominación propia de dnd5e; no se convierte a otras monedas. */
export function registrarMonedaAntigua(config = globalThis.CONFIG) {
  const currencies = config?.DND5E?.currencies;
  if (!currencies || typeof currencies !== "object") return false;
  const moneda = (currencies.soul ??= {});
  moneda.label ??= "Moneda Antigua";
  moneda.abbreviation ??= "MA";
  moneda.icon ??= "modules/ecos-frontera/icons/soul-coin.svg";
  moneda.conversion = null;
  return true;
}

export function debePreguntarDadoVida({ tipoActor, esPJ = false, monedas = 0 } = {}) {
  // Subir de nivel siempre ofrece la Moneda Antigua; el interruptor solo amplía los d20 ordinarios.
  return tipoActor === "character" && esPJ === true && Number(monedas) > 0;
}

export function debePreguntarTiradaD20({ tipoActor, esPJ = false, activado = false, monedas = 0, esD20 = false, unoNatural = false } = {}) {
  return tipoActor === "character" && esPJ === true && Number(monedas) > 0
    && esD20 === true && (activado === true || unoNatural === true);
}

/**
 * Envuelve el método de dnd5e que usa su asistente de nivel. Una repetición elegida
 * devuelve el nuevo Roll al asistente, por lo que ese resultado (no el inicial) suma PG.
 */
export function instalarPreguntaDadoVidaSoul({ MOD, esPJ, soulCoins, preguntarSoul, reembolsarSoul, modoActual, opcionesModo } = {}) {
  const ActorClass = globalThis.CONFIG?.Actor?.documentClass ?? globalThis.Actor;
  const proto = ActorClass?.prototype;
  if (!proto || typeof proto.rollClassHitPoints !== "function" || proto.rollClassHitPoints._ecosSoulHitDie) return false;

  const original = proto.rollClassHitPoints;
  const wrapped = async function (item, options = {}) {
    const inicial = await original.call(this, item, options);
    let monedaGastada = false;
    try {
      // El reroll posterior de un resultado ya guardado no debe activar la pregunta ni consumir Moneda Antigua.
      if (options?.ecosSkipSoulHitDie === true) return inicial;
      if (!inicial || !debePreguntarDadoVida({
        tipoActor: this.type,
        esPJ: esPJ?.(this) === true,
        monedas: soulCoins?.(this) ?? 0
      })) return inicial;

      const dado = item?.system?.hd?.denomination ?? "dado de vida";
      const texto = `<b>${this.name}</b> obtuvo <b>${inicial.total}</b> con ${dado} al subir de nivel como <b>${item?.name ?? "su clase"}</b>. ¿Gastas una Moneda Antigua para repetirlo? Puedes hacerlo aunque el resultado no sea un fallo.`;
      monedaGastada = (await preguntarSoul?.(this, texto)) === true;
      if (!monedaGastada) return inicial;

      const repetida = await inicial.reroll();
      if (!repetida) {
        await reembolsarSoul?.(this);
        monedaGastada = false;
        return inicial;
      }

      await repetida.toMessage({
        title: `Dado de vida · ${item?.name ?? "clase"}: ${this.name}`,
        flavor: `Repetición con una Moneda Antigua (resultado anterior: ${inicial.total}). Este es el resultado que se aplica.`,
        speaker: ChatMessage.getSpeaker({ actor: this }),
        type: "hitPoints",
        flags: {
          [MOD]: { soulDe: "level-hit-die" },
          dnd5e: { roll: { type: "hitPoints" } }
        }
      }, opcionesModo?.(modoActual?.()));
      try { await game.dice3d?.showForRoll?.(repetida, game.user, true); }
      catch (err) { console.warn(`${MOD} | dados 3D del dado de vida repetido`, err); }
      monedaGastada = false;
      return repetida;
    } catch (err) {
      if (monedaGastada) {
        try { await reembolsarSoul?.(this); monedaGastada = false; }
        catch (refundErr) { console.error(`${MOD} | reembolso de Moneda Antigua`, refundErr); }
      }
      console.error(`${MOD} | repetición del dado de vida`, err);
      return inicial;
    }
  };
  Object.defineProperty(wrapped, "_ecosSoulHitDie", { value: true });
  Object.defineProperty(proto, "rollClassHitPoints", { value: wrapped, writable: true, configurable: true });
  return true;
}

/** Inserta el interruptor junto a la Moneda Antigua de la bolsa de la ficha. */
export function ponerToggleDadoVidaSoul({ app, MOD } = {}) {
  const actor = app?.document ?? app?.actor;
  if (!actor || actor.type !== "character" || !(actor.isOwner || game.user?.isGM)) return false;
  const root = app.element instanceof HTMLElement ? app.element : (app.element?.[0] ?? app.element);
  if (!root?.querySelector) return false;
  const moneda = root.querySelector('input[name="system.currency.soul"]');
  const etiqueta = moneda?.closest("label");
  if (!etiqueta) return false;

  let boton = root.querySelector(".ecos-soul-hitdice-toggle");
  if (!boton) {
    boton = document.createElement("button");
    boton.type = "button";
    boton.className = "ecos-soul-hitdice-toggle";
    boton.innerHTML = '<i class="fa-solid fa-repeat" aria-hidden="true"></i><span></span>';
    boton.addEventListener("click", async ev => {
      ev.preventDefault();
      ev.stopPropagation();
      boton.disabled = true;
      try {
        const activo = actor.getFlag(MOD, "soulAutoReroll") === true;
        const siguiente = !activo;
        await actor.setFlag(MOD, "soulAutoReroll", siguiente);
        actualizar();
      } catch (err) {
        console.error(`${MOD} | interruptor de Moneda Antigua`, err);
        ui.notifications?.error?.("No se pudo guardar el ajuste de repetición d20.");
      } finally {
        boton.disabled = false;
      }
    });
    etiqueta.after(boton);
  }

  function actualizar() {
    const activo = actor.getFlag(MOD, "soulAutoReroll") === true;
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", String(activo));
    boton.dataset.tooltip = activo
      ? "Activo: después de cada tirada d20 pregunta si quieres gastar una Moneda Antigua para repetir, aunque no sea un fallo. En la subida de nivel siempre pregunta. No consume monedas sin confirmación."
      : "Inactivo: pregunta al subir de nivel y conserva el aviso antiguo para un 1 natural; no pregunta en los demás d20.";
    const texto = boton.querySelector("span");
    if (texto) texto.textContent = activo ? "Repetir d20: Sí" : "Repetir d20: No";
  }
  actualizar();
  return true;
}


/** Reutiliza la tarjeta de muerte: apagado pregunta solo por 1 natural; encendido por toda tirada no terminal. */
export function debePreguntarSalvacionMuerte({ tipoActor, esPJ = false, auto = false, monedas = 0, tarjeta = false, pifia = false, usada = false } = {}) {
  if (tipoActor !== "character" || esPJ !== true || Number(monedas) < 1 || usada === true) return false;
  return auto === true ? tarjeta === true : tarjeta === true && pifia === true;
}


/* ------------------------------------------------------------------ */
/* Repetir un resultado de dado de PG ya guardado en un nivel concreto */
/* ------------------------------------------------------------------ */

const escHitDie = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[ch]);

function leerAvancesGuardadosDeClase(clase) {
  const source = clase?.toObject?.();
  const raw = source?.system?.advancement ?? clase?.system?.advancement;

  // dnd5e 5.x guardaba Advancement como un arreglo; dnd5e 6.x lo guarda como
  // un objeto indexado por ID y expone además la colección en advancement.byId.
  if (Array.isArray(raw) && raw.length) {
    return {
      format: "array",
      raw,
      entries: raw.map((entry, index) => ({ entry: entry?.toObject?.() ?? entry, index, storageKey: null }))
    };
  }

  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const entries = Object.entries(raw).map(([storageKey, entry], index) => ({
      entry: entry?.toObject?.() ?? entry,
      index,
      storageKey
    }));
    if (entries.length) return { format: "object", raw, entries };
  }

  // Algunas versiones exponen los avances solo a través de la colección del Item.
  const byId = clase?.advancement?.byId;
  if (byId) {
    const entries = Object.entries(byId).map(([storageKey, entry], index) => ({
      entry: entry?.toObject?.() ?? entry,
      index,
      storageKey
    }));
    if (entries.length) {
      return {
        format: "object",
        raw: Object.fromEntries(entries.map(({ storageKey, entry }) => [storageKey, entry])),
        entries
      };
    }
  }

  if (Array.isArray(raw)) return { format: "array", raw, entries: [] };
  if (raw && typeof raw === "object") return { format: "object", raw, entries: [] };
  return { format: null, raw: null, entries: [] };
}

function avancesGuardadosDeClase(clase) {
  return leerAvancesGuardadosDeClase(clase).entries;
}

function encontrarAvanceGuardado(snapshot, disponible) {
  if (!snapshot?.entries?.length) return null;
  if (disponible?.advancementId) {
    return snapshot.entries.find(({ entry, storageKey }) =>
      entry?.type === "HitPoints"
      && (entry?._id ?? entry?.id ?? storageKey) === disponible.advancementId
    ) ?? null;
  }
  return snapshot.entries.find(({ entry, index }) =>
    index === disponible?.advancementIndex && entry?.type === "HitPoints"
  ) ?? null;
}

/** Actualiza solo el nivel elegido, usando la API nativa de dnd5e 6 cuando está disponible. */
async function actualizarValorAvanceGuardado(clase, snapshot, registro, nivelKey, valor) {
  const advancementId = registro?.entry?._id ?? registro?.entry?.id ?? registro?.storageKey;
  const value = { ...registro.entry.value, [nivelKey]: valor };

  // En dnd5e 6, updateAdvancement conserva la colección y persiste el pseudodocumento
  // mediante el método oficial del Item. No se debe reemplazar system.advancement como arreglo.
  if (advancementId && typeof clase?.updateAdvancement === "function") {
    await clase.updateAdvancement(advancementId, { value });
    return;
  }

  const clonar = globalThis.foundry?.utils?.deepClone ?? globalThis.structuredClone;
  if (typeof clonar !== "function") throw new Error("No hay una función segura para copiar los avances de clase.");

  if (snapshot?.format === "array" && Array.isArray(snapshot.raw)) {
    const actualizados = clonar(snapshot.raw);
    if (!actualizados[registro.index]) throw new Error("El avance seleccionado ya no existe.");
    actualizados[registro.index] = { ...actualizados[registro.index], value };
    await clase.update({ "system.advancement": actualizados });
    return;
  }

  if (snapshot?.format === "object" && snapshot.raw && registro.storageKey) {
    const actualizados = clonar(snapshot.raw);
    if (!actualizados[registro.storageKey]) throw new Error("El avance seleccionado ya no existe.");
    actualizados[registro.storageKey] = { ...actualizados[registro.storageKey], value };
    await clase.update({ "system.advancement": actualizados });
    return;
  }

  throw new Error("No se pudo determinar cómo guardar los avances de esta clase.");
}

/**
 * Devuelve solo los resultados numéricos que se tiraron y guardaron por nivel.
 * "max" y "avg" no representan tiradas del jugador y no pueden seleccionarse.
 */
export function listarDadosVidaRepetibles(actor) {
  if (actor?.type !== "character") return [];
  const clases = [...(actor.items ?? [])].filter(item => item?.type === "class");
  const registros = [];
  for (const clase of clases) {
    const classId = clase.id ?? clase._id;
    const niveles = Number(clase.system?.levels) || 0;
    const dado = String(clase.system?.hd?.denomination ?? "");
    const caras = Number(dado.match(/\d+/)?.[0]);
    if (!classId || !Number.isInteger(caras) || caras < 2) continue;
    for (const { entry, index, storageKey } of avancesGuardadosDeClase(clase)) {
      if (entry?.type !== "HitPoints" || !entry.value || typeof entry.value !== "object") continue;
      const advancementId = entry._id ?? entry.id ?? storageKey ?? "";
      for (const [nivelRaw, resultado] of Object.entries(entry.value)) {
        const nivel = Number(nivelRaw);
        if (!Number.isInteger(nivel) || nivel < 1 || nivel > niveles) continue;
        if (typeof resultado !== "number" || !Number.isInteger(resultado) || resultado < 1 || resultado > caras) continue;
        registros.push({
          key: String(classId) + ":" + String(advancementId || index) + ":" + String(nivel) + ":" + String(resultado),
          classId,
          advancementId,
          advancementIndex: index,
          className: clase.name ?? "Clase",
          level: nivel,
          die: "d" + caras,
          result: resultado
        });
      }
    }
  }
  return registros.sort((a, b) => a.className.localeCompare(b.className, "es") || a.level - b.level);
}

/**
 * Reemplaza una sola entrada numérica de HitPoints en el avance de clase.
 * Actualiza los PG actuales por la diferencia real entre las aportaciones (incluida CON),
 * conservando el porcentaje/daño ya sufrido y sin tocar los Dados de Golpe de descanso.
 */
/** Saldo de Monedas Antiguas disponible para un reroll guardado. */
function saldoSoul(actor, soulCoins) {
  return Math.max(0, Math.trunc(Number(soulCoins?.(actor) ?? actor?.system?.currency?.soul) || 0));
}

async function descontarSoul(actor, { soulCoins, gastarSoul } = {}) {
  if (saldoSoul(actor, soulCoins) < 1) throw new Error("Necesitas 1 Moneda Antigua para repetir este dado de PG.");
  if (typeof gastarSoul === "function") {
    if (await gastarSoul(actor) !== true) throw new Error("No se pudo gastar la Moneda Antigua. No se repitió el dado.");
  } else {
    const saldo = saldoSoul(actor, soulCoins);
    await actor.update({ "system.currency.soul": saldo - 1 });
  }
  return true;
}

async function reembolsarSoulFallido(actor, { soulCoins, reembolsarSoul } = {}) {
  if (typeof reembolsarSoul === "function") return reembolsarSoul(actor);
  const saldo = saldoSoul(actor, soulCoins);
  return actor.update({ "system.currency.soul": saldo + 1 });
}

/**
 * Aplica un resultado numérico a un nivel concreto, actualiza solo ese avance y
 * ajusta los PG actuales por la diferencia real (incluida Constitución).
 */
async function aplicarResultadoDadoVidaGuardado(actor, disponible, nuevo, { MOD = "ecos-frontera" } = {}) {
  const clase = [...(actor.items ?? [])].find(item => (item.id ?? item._id) === disponible.classId);
  if (!clase) throw new Error("No encuentro la clase cuyo dado quieres modificar.");
  const avancesIniciales = leerAvancesGuardadosDeClase(clase);
  if (!avancesIniciales.entries.length) throw new Error("No puedo leer los avances guardados de esta clase.");
  const registroInicial = encontrarAvanceGuardado(avancesIniciales, disponible);
  const avanceInicial = registroInicial?.entry;
  const nivelKey = String(disponible.level);
  const anterior = avanceInicial?.type === "HitPoints" ? avanceInicial.value?.[nivelKey] : undefined;
  if (typeof anterior !== "number" || !Number.isInteger(anterior) || anterior !== disponible.result) {
    throw new Error("El nivel seleccionado ya no contiene esa tirada. Actualiza la ficha y vuelve a elegir.");
  }
  const caras = Number(String(disponible.die).match(/\d+/)?.[0]);
  if (!Number.isInteger(nuevo) || nuevo < 1 || nuevo > caras) {
    throw new Error(`El resultado debe ser un número entero entre 1 y ${caras}.`);
  }
  if (nuevo === anterior) {
    return { className: clase.name, level: disponible.level, die: disponible.die, previous: anterior, result: nuevo,
      hpDifference: 0, hpBefore: Math.max(0, Number(actor.system?.attributes?.hp?.value) || 0),
      hpAfter: Math.max(0, Number(actor.system?.attributes?.hp?.value) || 0), unchanged: true };
  }

  // Relee después de cualquier tirada/espera para no pisar modificaciones concurrentes.
  const avancesActuales = leerAvancesGuardadosDeClase(clase);
  if (!avancesActuales.entries.length) throw new Error("No puedo volver a leer los avances de esta clase.");
  const registroActual = encontrarAvanceGuardado(avancesActuales, disponible);
  const avanceActual = registroActual?.entry;
  if (avanceActual?.type !== "HitPoints" || avanceActual.value?.[nivelKey] !== anterior) {
    throw new Error("El resultado de ese nivel cambió mientras se procesaba. No se sobrescribió ningún avance.");
  }

  const abilityId = CONFIG?.DND5E?.defaultAbilities?.hitPoints || "con";
  const modCon = Number(actor.system?.abilities?.[abilityId]?.mod) || 0;
  const aporteAnterior = Math.max(anterior + modCon, 1);
  const aporteNuevo = Math.max(nuevo + modCon, 1);
  const diferencia = aporteNuevo - aporteAnterior;
  const pgAntes = Math.max(0, Number(actor.system?.attributes?.hp?.value) || 0);
  const pgDespues = Math.max(0, pgAntes + diferencia);

  try {
    await actualizarValorAvanceGuardado(clase, avancesActuales, registroActual, nivelKey, nuevo);
    try {
      await actor.update({ "system.attributes.hp.value": pgDespues }, { isAdvancement: true });
    } catch (error) {
      try {
        const avancesParaRevertir = leerAvancesGuardadosDeClase(clase);
        const registroParaRevertir = encontrarAvanceGuardado(avancesParaRevertir, disponible);
        if (registroParaRevertir?.entry?.value?.[nivelKey] === nuevo) {
          await actualizarValorAvanceGuardado(clase, avancesParaRevertir, registroParaRevertir, nivelKey, anterior);
        } else {
          throw new Error("El avance cambió antes de poder revertirlo.");
        }
      } catch (rollbackError) {
        console.error(MOD + " | No se pudo revertir el avance tras fallar el ajuste de PG", rollbackError);
      }
      throw error;
    }
  } catch (error) {
    console.error(MOD + " | edición del dado de vida guardado", error);
    throw new Error("No se pudo guardar el nuevo dado de vida. Se conservó el resultado anterior.");
  }

  return { className: clase.name, level: disponible.level, die: disponible.die, previous: anterior, result: nuevo,
    hpDifference: diferencia, hpBefore: pgAntes, hpAfter: pgDespues, advancementId: disponible.advancementId };
}

/**
 * Repite un resultado guardado. Consume una Moneda Antigua antes de tirar y la
 * devuelve si la tirada o el guardado fallan. Los Dados de Golpe de descanso no intervienen.
 */
export async function repetirDadoVidaGuardado(actor, key, { MOD = "ecos-frontera", soulCoins, gastarSoul, reembolsarSoul } = {}) {
  if (actor?.type !== "character" || !(actor.isOwner || game.user?.isGM)) {
    throw new Error("No tienes permiso para repetir dados de PG de este personaje.");
  }
  const disponible = listarDadosVidaRepetibles(actor).find(entry => entry.key === key);
  if (!disponible) throw new Error("Ese resultado ya no está disponible para repetirlo. Actualiza la ficha y vuelve a elegir.");
  if (typeof actor.rollClassHitPoints !== "function") throw new Error("No encuentro el método nativo de tirada de PG.");

  let monedaGastada = false;
  try {
    await descontarSoul(actor, { soulCoins, gastarSoul });
    monedaGastada = true;

    const roll = await actor.rollClassHitPoints(
      [...(actor.items ?? [])].find(item => (item.id ?? item._id) === disponible.classId),
      { chatMessage: false, ecosSkipSoulHitDie: true }
    );
    const nuevo = Number(roll?.total);
    if (!Number.isFinite(nuevo) || !Number.isInteger(nuevo) || nuevo < 1 || nuevo > Number(String(disponible.die).match(/\d+/)?.[0])) {
      throw new Error("La repetición no produjo un resultado válido. Se conserva el dado original.");
    }

    const aplicado = await aplicarResultadoDadoVidaGuardado(actor, disponible, nuevo, { MOD });
    monedaGastada = false; // El nuevo resultado ya quedó guardado.
    try {
      await roll.toMessage({
        title: "Dado de PG repetido · " + aplicado.className + ": " + actor.name,
        flavor: "Nivel " + aplicado.level + " de " + aplicado.className + ". Resultado anterior: " + aplicado.previous + "; nuevo resultado aplicado: " + aplicado.result + ". Coste: 1 Moneda Antigua.",
        speaker: ChatMessage.getSpeaker({ actor }),
        type: "hitPoints",
        flags: {
          [MOD]: { hitDieReroll: { classId: disponible.classId, advancementId: disponible.advancementId, level: disponible.level, previous: aplicado.previous, result: aplicado.result } },
          dnd5e: { roll: { type: "hitPoints" } }
        }
      });
    } catch (error) { console.warn(MOD + " | no se pudo publicar la tarjeta del reroll de PG", error); }
    try { await game.dice3d?.showForRoll?.(roll, game.user, true); }
    catch (error) { console.warn(MOD + " | dados 3D del reroll de PG", error); }
    return { ...aplicado, monedasGastadas: 1 };
  } catch (error) {
    if (monedaGastada) {
      try { await reembolsarSoulFallido(actor, { soulCoins, reembolsarSoul }); }
      catch (refundError) { console.error(MOD + " | reembolso de Moneda Antigua", refundError); }
    }
    throw error;
  }
}

/** Solo el DM puede escribir un resultado manual; no consume Monedas Antiguas. */
export async function editarDadoVidaGuardado(actor, key, valor, { MOD = "ecos-frontera" } = {}) {
  if (game.user?.isGM !== true) throw new Error("Solo el DM puede modificar directamente un resultado de dado de PG.");
  if (actor?.type !== "character") throw new Error("Solo puedes editar dados de PG de un personaje.");
  const disponible = listarDadosVidaRepetibles(actor).find(entry => entry.key === key);
  if (!disponible) throw new Error("Ese resultado ya no está disponible. Actualiza la ficha y vuelve a elegir.");
  const nuevo = Number(valor);
  const resultado = await aplicarResultadoDadoVidaGuardado(actor, disponible, nuevo, { MOD });
  if (!resultado.unchanged) {
    try {
      await ChatMessage.create({
        content: `<p>El DM ajusta el dado de PG de <b>${escHitDie(actor.name)}</b>: ${escHitDie(resultado.className)}, nivel ${resultado.level}. Resultado anterior: <b>${resultado.previous}</b>; nuevo resultado: <b>${resultado.result}</b>. PG actuales: ${resultado.hpAfter}.</p>`,
        speaker: ChatMessage.getSpeaker({ actor }),
        flags: { [MOD]: { hitDieManualEdit: { classId: disponible.classId, advancementId: disponible.advancementId, level: disponible.level, previous: resultado.previous, result: resultado.result } } }
      });
    } catch (error) { console.warn(MOD + " | no se pudo publicar el ajuste manual del dado de PG", error); }
  }
  return resultado;
}

/** Abre el selector del resultado guardado que se va a sustituir. */
export async function abrirSelectorRerollDadoVida(actor, MOD = "ecos-frontera", deps = {}) {
  const registros = listarDadosVidaRepetibles(actor);
  if (!registros.length) {
    ui.notifications?.info?.("No hay dados de PG numéricos guardados para repetir. Los valores Máximo y Promedio no son tiradas.");
    return null;
  }
  const monedas = saldoSoul(actor, deps.soulCoins);
  const esDM = game.user?.isGM === true;
  const options = registros.map(entry => {
    const caras = Number(String(entry.die).match(/\d+/)?.[0]);
    return '<option value="' + escHitDie(entry.key) + '" data-current-result="' + entry.result + '" data-die-faces="' + caras + '">'
      + escHitDie(entry.className) + " · nivel " + entry.level + " · " + escHitDie(entry.die) + " · resultado actual " + entry.result + "</option>";
  }).join("");
  const editar = esDM ? '<section class="ecos-hp-manual-edit"><h4>Corrección manual · Solo DM</h4>'
    + '<label for="ecos-hp-manual-result">Nuevo resultado del dado</label>'
    + '<input id="ecos-hp-manual-result" type="number" min="1" max="20" step="1" value="' + registros[0].result + '" data-ecos-hp-manual-result>'
    + '<p class="notes">El DM puede corregir el valor guardado directamente. Se ajustan los PG actuales por la diferencia exacta, incluida Constitución. No cuesta Monedas Antiguas.</p>'
    + '<button type="button" data-ecos-hp-manual-apply><i class="fa-solid fa-pen-to-square"></i> Guardar corrección</button></section>' : "";
  const dlg = new foundry.applications.api.DialogV2({
    window: { title: (esDM ? "Repetir o editar dado de PG · " : "Repetir dado de PG · ") + actor.name, icon: "fa-solid fa-dice" },
    position: { width: 540 },
    content: '<div class="ecos-hp-reroll-dialog">'
      + "<p>Elige qué resultado de subida de nivel quieres sustituir. Cada opción corresponde a un nivel concreto de una clase.</p>"
      + '<label for="ecos-hp-reroll-choice">Dado guardado</label>'
      + '<select id="ecos-hp-reroll-choice" data-ecos-hp-reroll-choice>' + options + "</select>"
      + '<label class="ecos-hp-soul-cost"><input type="checkbox" data-ecos-hp-reroll-soul ' + (monedas > 0 ? "checked" : "") + ' ' + (monedas > 0 ? "" : "disabled") + '> Gastar 1 Moneda Antigua para repetir (disponibles: ' + monedas + ')</label>'
      + '<p class="notes">Repetir cuesta 1 Moneda Antigua. Si el reroll o el guardado falla, la moneda se devuelve. Se conserva tu modificador de Constitución y se ajustan tus PG actuales. Los Dados de Golpe de descanso no se modifican.</p>'
      + '<button type="button" data-ecos-hp-reroll-apply ' + (monedas > 0 ? "" : "disabled") + '><i class="fa-solid fa-dice"></i> Repetir el dado seleccionado</button>'
      + editar
      + "</div>",
    buttons: [{ action: "cerrar", label: "Cerrar", default: true }]
  });
  await dlg.render(true);
  const root = dlg.element?.[0] ?? dlg.element;
  if (!root?.addEventListener) return dlg;

  const selector = root.querySelector?.("[data-ecos-hp-reroll-choice]");
  const inputManual = root.querySelector?.("[data-ecos-hp-manual-result]");
  const actualizarLimites = () => {
    const selected = selector?.selectedOptions?.[0] ?? selector?.options?.[selector.selectedIndex];
    if (!selected || !inputManual) return;
    const max = Number(selected.dataset?.dieFaces) || 20;
    const actual = Number(selected.dataset?.currentResult) || 1;
    inputManual.min = "1";
    inputManual.max = String(max);
    inputManual.value = String(actual);
  };
  selector?.addEventListener?.("change", actualizarLimites);

  root.addEventListener("click", async event => {
    const rerollButton = event.target?.closest?.("[data-ecos-hp-reroll-apply]");
    const manualButton = event.target?.closest?.("[data-ecos-hp-manual-apply]");
    if (!rerollButton && !manualButton) return;
    event.preventDefault();
    event.stopPropagation();
    const choice = selector?.value;
    if (!choice) return;

    if (manualButton) {
      if (!esDM) {
        ui.notifications?.error?.("Solo el DM puede modificar directamente un dado de PG.");
        return;
      }
      const value = Number(inputManual?.value);
      manualButton.disabled = true;
      try {
        const result = await editarDadoVidaGuardado(actor, choice, value, { MOD });
        ui.notifications?.info?.(result.unchanged
          ? "El resultado ya tenía ese valor; no se realizaron cambios."
          : result.className + ", nivel " + result.level + ": " + result.previous + " → " + result.result + ". PG actuales: " + result.hpAfter + ".");
        await dlg.close();
      } catch (error) {
        console.error(MOD + " | corrección manual de dado de PG", error);
        ui.notifications?.error?.(error.message || "No se pudo modificar el dado de PG.");
        manualButton.disabled = false;
      }
      return;
    }

    const pago = root.querySelector?.("[data-ecos-hp-reroll-soul]");
    if (!pago?.checked) {
      ui.notifications?.warn?.("Marca «Gastar 1 Moneda Antigua» para repetir el dado.");
      return;
    }
    if (saldoSoul(actor, deps.soulCoins) < 1) {
      ui.notifications?.warn?.("No tienes Monedas Antiguas para repetir este dado.");
      return;
    }
    rerollButton.disabled = true;
    try {
      const result = await repetirDadoVidaGuardado(actor, choice, { MOD, ...deps });
      ui.notifications?.info?.(result.className + ", nivel " + result.level + ": " + result.previous + " → " + result.result + ". Coste: 1 Moneda Antigua. PG actuales: " + result.hpAfter + ".");
      await dlg.close();
    } catch (error) {
      console.error(MOD + " | selector de reroll de dado de vida", error);
      ui.notifications?.error?.(error.message || "No se pudo repetir el dado de PG.");
      rerollButton.disabled = false;
    }
  });
  actualizarLimites();
  return dlg;
}

/** Coloca el botón en la cabecera del bloque de PG, junto al máximo que muestra la ficha. */
export function ponerBotonRerollDadoVida({ app, MOD = "ecos-frontera", soulCoins, gastarSoul, reembolsarSoul } = {}) {
  const actor = app?.document ?? app?.actor;
  if (!actor || actor.type !== "character" || !(actor.isOwner || game.user?.isGM)) return false;
  const root = app?.element?.querySelector ? app.element : app?.element?.[0];
  if (!root?.querySelector) return false;

  const registros = listarDadosVidaRepetibles(actor);
  let button = root.querySelector(".ecos-hp-reroll-button");
  if (!registros.length) {
    button?.remove?.();
    return false;
  }
  const meter = root.querySelector(".meter-group .meter.hit-points") ?? root.querySelector(".meter.hit-points");
  const group = meter?.closest?.(".meter-group");
  const label = group?.querySelector?.(":scope > .label");
  if (!label) return false;

  if (!button) {
    button = document.createElement("button");
    button.type = "button";
    button.className = "ecos-hp-reroll-button";
    button.innerHTML = game.user?.isGM === true
      ? '<i class="fa-solid fa-dice" aria-hidden="true"></i> Repetir / editar dado de PG'
      : '<i class="fa-solid fa-dice" aria-hidden="true"></i> Repetir dado de PG';
    button.addEventListener("click", async event => {
      event.preventDefault();
      event.stopPropagation();
      button.disabled = true;
      try { await abrirSelectorRerollDadoVida(actor, MOD, { soulCoins, gastarSoul, reembolsarSoul }); }
      catch (error) {
        console.error(MOD + " | botón de reroll de PG", error);
        ui.notifications?.error?.("No se pudo abrir el selector de dados de PG.");
      } finally { button.disabled = false; }
    });
  }
  button.dataset.tooltip = game.user?.isGM === true
    ? "Puedes repetir un resultado (cuesta 1 Moneda Antigua) o corregir su valor manualmente. La edición manual solo está disponible para el DM."
    : "Repite un resultado numérico guardado al subir de nivel. Cuesta 1 Moneda Antigua; si falla el guardado, la moneda se devuelve.";
  if (button.parentElement !== label) label.append(button);
  return true;
}
