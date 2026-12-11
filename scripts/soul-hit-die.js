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

function avancesGuardadosDeClase(clase) {
  const source = clase?.toObject?.();
  const raw = source?.system?.advancement ?? clase?.system?.advancement;
  if (Array.isArray(raw)) return raw.map((entry, index) => ({ entry: entry?.toObject?.() ?? entry, index }));
  if (clase?.advancement?.byId) {
    return Object.values(clase.advancement.byId).map((entry, index) => ({
      entry: entry?.toObject?.() ?? entry, index
    }));
  }
  return [];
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
    for (const { entry, index } of avancesGuardadosDeClase(clase)) {
      if (entry?.type !== "HitPoints" || !entry.value || typeof entry.value !== "object") continue;
      const advancementId = entry._id ?? entry.id ?? "";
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
export async function repetirDadoVidaGuardado(actor, key, { MOD = "ecos-frontera" } = {}) {
  const disponible = listarDadosVidaRepetibles(actor).find(entry => entry.key === key);
  if (!disponible) throw new Error("Ese resultado ya no está disponible para repetirlo. Actualiza la ficha y vuelve a elegir.");

  const clase = [...(actor.items ?? [])].find(item => (item.id ?? item._id) === disponible.classId);
  if (!clase || typeof actor.rollClassHitPoints !== "function") throw new Error("No encuentro la clase o el método de tirada de PG.");

  const source = clase.toObject?.();
  const antesDeTirar = source?.system?.advancement ?? clase.system?.advancement;
  if (!Array.isArray(antesDeTirar)) throw new Error("No puedo leer los avances guardados de esta clase.");
  const indiceInicial = disponible.advancementId
    ? antesDeTirar.findIndex(entry => (entry?._id ?? entry?.id) === disponible.advancementId && entry?.type === "HitPoints")
    : disponible.advancementIndex;
  const avanceInicial = antesDeTirar[indiceInicial];
  const nivelKey = String(disponible.level);
  const anterior = avanceInicial?.type === "HitPoints" ? avanceInicial.value?.[nivelKey] : undefined;
  if (typeof anterior !== "number" || !Number.isInteger(anterior) || anterior !== disponible.result) {
    throw new Error("El nivel seleccionado ya no contiene esa tirada. Actualiza la ficha y vuelve a elegir.");
  }

  // Este es el método nativo usado por el asistente de subida de nivel. El flag evita
  // que nuestro wrapper vuelva a preguntar por Moneda Antigua en esta repetición manual.
  const roll = await actor.rollClassHitPoints(clase, { chatMessage: false, ecosSkipSoulHitDie: true });
  const nuevo = Number(roll?.total);
  if (!Number.isFinite(nuevo) || !Number.isInteger(nuevo) || nuevo < 1) {
    throw new Error("La repetición no produjo un resultado válido. Se conserva el dado original.");
  }

  // Vuelve a leer después de tirar para no pisar una modificación concurrente de la ficha.
  const sourceActual = clase.toObject?.();
  const originales = sourceActual?.system?.advancement ?? clase.system?.advancement;
  if (!Array.isArray(originales)) throw new Error("No puedo volver a leer los avances de esta clase.");
  const indice = disponible.advancementId
    ? originales.findIndex(entry => (entry?._id ?? entry?.id) === disponible.advancementId && entry?.type === "HitPoints")
    : disponible.advancementIndex;
  const avanceActual = originales[indice];
  if (avanceActual?.type !== "HitPoints" || avanceActual.value?.[nivelKey] !== anterior) {
    throw new Error("El resultado de ese nivel cambió mientras se tiraba el dado. No se sobrescribió ningún avance.");
  }
  const clonar = globalThis.foundry?.utils?.deepClone ?? globalThis.structuredClone;
  const avances = clonar(originales);

  const abilityId = CONFIG?.DND5E?.defaultAbilities?.hitPoints || "con";
  const modCon = Number(actor.system?.abilities?.[abilityId]?.mod) || 0;
  const aporteAnterior = Math.max(anterior + modCon, 1);
  const aporteNuevo = Math.max(nuevo + modCon, 1);
  const diferencia = aporteNuevo - aporteAnterior;
  const pgAntes = Math.max(0, Number(actor.system?.attributes?.hp?.value) || 0);
  const pgDespues = Math.max(0, pgAntes + diferencia);

  avances[indice].value = { ...avances[indice].value, [nivelKey]: nuevo };
  try {
    await clase.update({ "system.advancement": avances });
    try {
      await actor.update({ "system.attributes.hp.value": pgDespues }, { isAdvancement: true });
    } catch (error) {
      try { await clase.update({ "system.advancement": originales }); }
      catch (rollbackError) {
        console.error(MOD + " | No se pudo revertir el avance tras fallar el ajuste de PG", rollbackError);
      }
      throw error;
    }
  } catch (error) {
    console.error(MOD + " | reroll de dado de vida guardado", error);
    throw new Error("No se pudo guardar el nuevo dado de vida. Se conservó el resultado anterior.");
  }

  try {
    await roll.toMessage({
      title: "Dado de PG repetido · " + clase.name + ": " + actor.name,
      flavor: "Nivel " + disponible.level + " de " + clase.name + ". Resultado anterior: " + anterior + "; nuevo resultado aplicado: " + nuevo + ". No consume Moneda Antigua.",
      speaker: ChatMessage.getSpeaker({ actor }),
      type: "hitPoints",
      flags: {
        [MOD]: { hitDieReroll: { classId: disponible.classId, advancementId: disponible.advancementId, level: disponible.level, previous: anterior, result: nuevo } },
        dnd5e: { roll: { type: "hitPoints" } }
      }
    });
  } catch (error) {
    console.warn(MOD + " | no se pudo publicar la tarjeta del reroll de PG", error);
  }
  try { await game.dice3d?.showForRoll?.(roll, game.user, true); }
  catch (error) { console.warn(MOD + " | dados 3D del reroll de PG", error); }

  return { className: clase.name, level: disponible.level, die: disponible.die, previous: anterior, result: nuevo, hpDifference: diferencia, hpBefore: pgAntes, hpAfter: pgDespues };
}

/** Abre el selector del resultado guardado que se va a sustituir. */
export async function abrirSelectorRerollDadoVida(actor, MOD = "ecos-frontera") {
  const registros = listarDadosVidaRepetibles(actor);
  if (!registros.length) {
    ui.notifications?.info?.("No hay dados de PG numéricos guardados para repetir. Los valores Máximo y Promedio no son tiradas.");
    return null;
  }
  const options = registros.map(entry =>
    '<option value="' + escHitDie(entry.key) + '">' + escHitDie(entry.className) + " · nivel " + entry.level + " · " + escHitDie(entry.die) + " · resultado actual " + entry.result + "</option>"
  ).join("");
  const dlg = new foundry.applications.api.DialogV2({
    window: { title: "Repetir dado de PG · " + actor.name, icon: "fa-solid fa-dice" },
    position: { width: 520 },
    content: '<div class="ecos-hp-reroll-dialog">' +
      "<p>Elige qué resultado de subida de nivel quieres sustituir. Cada opción corresponde a un nivel concreto de una clase.</p>" +
      '<label for="ecos-hp-reroll-choice">Dado guardado</label>' +
      '<select id="ecos-hp-reroll-choice" data-ecos-hp-reroll-choice>' + options + "</select>" +
      '<p class="notes">Se conserva tu modificador de Constitución y se ajustan tus PG actuales por la diferencia exacta. No consume Monedas Antiguas ni afecta los Dados de Golpe de descanso.</p>' +
      '<button type="button" data-ecos-hp-reroll-apply><i class="fa-solid fa-dice"></i> Repetir el dado seleccionado</button>' +
    "</div>",
    buttons: [{ action: "cerrar", label: "Cerrar", default: true }]
  });
  await dlg.render(true);
  const root = dlg.element?.[0] ?? dlg.element;
  root?.addEventListener?.("click", async event => {
    const button = event.target?.closest?.("[data-ecos-hp-reroll-apply]");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const choice = root.querySelector?.("[data-ecos-hp-reroll-choice]")?.value;
    if (!choice) return;
    button.disabled = true;
    try {
      const result = await repetirDadoVidaGuardado(actor, choice, { MOD });
      ui.notifications?.info?.(result.className + ", nivel " + result.level + ": " + result.previous + " → " + result.result + ". PG actuales: " + result.hpAfter + ".");
      await dlg.close();
    } catch (error) {
      console.error(MOD + " | selector de reroll de dado de vida", error);
      ui.notifications?.error?.(error.message || "No se pudo repetir el dado de PG.");
      button.disabled = false;
    }
  });
  return dlg;
}

/** Coloca el botón en la cabecera del bloque de PG, junto al máximo que muestra la ficha. */
export function ponerBotonRerollDadoVida({ app, MOD = "ecos-frontera" } = {}) {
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
    button.innerHTML = '<i class="fa-solid fa-dice" aria-hidden="true"></i> Repetir dado de PG';
    button.addEventListener("click", async event => {
      event.preventDefault();
      event.stopPropagation();
      button.disabled = true;
      try { await abrirSelectorRerollDadoVida(actor, MOD); }
      catch (error) {
        console.error(MOD + " | botón de reroll de PG", error);
        ui.notifications?.error?.("No se pudo abrir el selector de dados de PG.");
      } finally { button.disabled = false; }
    });
  }
  button.dataset.tooltip = "Repite un resultado numérico ya guardado al subir de nivel. Elige la clase y el nivel; no consume Monedas Antiguas.";
  if (button.parentElement !== label) label.append(button);
  return true;
}
