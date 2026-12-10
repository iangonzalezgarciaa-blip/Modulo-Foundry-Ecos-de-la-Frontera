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
