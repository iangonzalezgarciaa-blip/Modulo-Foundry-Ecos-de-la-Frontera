import {
  bloqueoMedicinaBatallaActivo,
  puedeUsarMedicinaBatalla,
  resultadoMedicinaBatalla
} from "./dotes-habilidad.js";
import { sistema } from "./sistema/index.js";
import { cambiarTurno, combateActivo, datosTurno, turnoVacio } from "./turno-tracker.js";

const MOD = "ecos-frontera";
const CANAL = "module." + MOD;
const ACCION = "medicinaBatalla";
const RE_KIT = /healer'?s kit|kit de sanador|equipo de sanador|kit de curandero|kit m[eé]dico|botiqu/i;
const pendientes = new Set();
const lista = valor => Array.from(valor?.contents ?? valor ?? []);
const esc = valor => String(valor ?? "").replace(/[&<>"']/g, caracter => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[caracter]);

export function usosRestantesKitMedico(item) {
  if (!item) return 0;
  const usos = item.system?.uses;
  if (Number(usos?.max) > 0) return Math.max(0, Number(usos.value ?? (Number(usos.max) - Number(usos.spent ?? 0))) || 0);
  return Math.max(0, Number(item.system?.quantity ?? 0) || 0);
}
export function kitMedicoDe(actor) {
  return lista(actor?.items).find(item =>
    (RE_KIT.test(item.name ?? "")
      || RE_KIT.test(item.flags?.babele?.originalName ?? "")
      || item.system?.identifier === "healers-kit")
    && usosRestantesKitMedico(item) > 0
  ) ?? null;
}
function esGMActivo() {
  return !!game.user?.isGM && (!game.users?.activeGM || game.users.activeGM.id === game.user.id);
}
function tokenDesdeUuid(uuid) {
  try { return globalThis.fromUuidSync?.(uuid) ?? null; } catch { return null; }
}
function avisar(d, mensaje) {
  if (d?.userId === game.user.id) ui.notifications.warn(mensaje);
  else {
    const whisper = [d?.userId, game.users?.activeGM?.id].filter(Boolean);
    ChatMessage.create({ whisper: [...new Set(whisper)], content: "<p><b>Primeros auxilios tácticos:</b> " + esc(mensaje) + "</p>" });
  }
}
async function gastarKit(item) {
  const usos = item.system?.uses;
  if (Number(usos?.max) > 0) {
    return item.update({ "system.uses.spent": (Number(usos.spent) || 0) + 1 });
  }
  return item.update({ "system.quantity": Math.max(0, (Number(item.system?.quantity) || 1) - 1) });
}
function distanciaEnPies(origen, destino) {
  try {
    const medida = canvas.grid.measurePath([origen.center, destino.center]);
    const pies = Number(medida?.cost ?? medida?.distance);
    return Number.isFinite(pies) ? pies : Infinity;
  } catch { return Infinity; }
}
function aliadoValido(origen, destino) {
  const hostil = globalThis.CONST?.TOKEN_DISPOSITIONS?.HOSTILE ?? -1;
  const a = Number(origen.document?.disposition ?? origen.disposition ?? 0);
  const b = Number(destino.document?.disposition ?? destino.disposition ?? 0);
  return a === hostil ? b === hostil : b !== hostil;
}
function cooldownDe(paciente) {
  return paciente?.getFlag?.(MOD, "medicinaBatalla") ?? false;
}
function actorSano(actor) {
  const pg = sistema.pg(actor);
  const maximo = Number(pg.maxEfectivo ?? pg.max);
  return Number.isFinite(maximo) && Number(pg.valor) >= maximo;
}
async function resolverSolicitud(d) {
  if (!esGMActivo() || d?.accion !== ACCION) return { ok: false, motivo: "No hay un DM activo que pueda resolverla." };
  const clave = String(d.sanadorId ?? "") + ":" + String(d.pacienteId ?? "");
  if (pendientes.has(clave)) return { ok: false, motivo: "Ya se está resolviendo una curación para ese paciente." };
  pendientes.add(clave);
  try {
    const sanador = game.actors.get(d.sanadorId);
    const paciente = game.actors.get(d.pacienteId);
    const usuario = game.users.get(d.userId);
    if (!sanador || !paciente || !usuario?.active
      || (!usuario.isGM && !sanador.testUserPermission?.(usuario, "OWNER"))
      || (usuario.isGM && usuario.id !== game.users?.activeGM?.id)) {
      const motivo = "No se pudo verificar al sanador, al paciente o los permisos del jugador.";
      avisar(d, motivo);
      return { ok: false, motivo };
    }
    if (!puedeUsarMedicinaBatalla(sanador)) {
      const motivo = "El sanador necesita la dote Primeros auxilios tácticos y competencia en Medicina.";
      avisar(d, motivo);
      return { ok: false, motivo };
    }
    const kit = lista(sanador.items).find(item => item.id === d.kitId && kitMedicoDe({ items: [item] }));
    if (!kit || usosRestantesKitMedico(kit) < 1) {
      const motivo = "Falta un kit de sanador con cargas disponibles.";
      avisar(d, motivo);
      return { ok: false, motivo };
    }
    const combate = combateActivo();
    const tokenSanador = tokenDesdeUuid(d.tokenSanadorUuid);
    const tokenPaciente = tokenDesdeUuid(d.tokenPacienteUuid);
    if (!combate || combate.id !== d.combateId || !tokenSanador || !tokenPaciente
      || tokenSanador.actor?.id !== sanador.id || tokenPaciente.actor?.id !== paciente.id
      || tokenSanador.hidden || tokenPaciente.hidden
      || tokenSanador.parent?.id !== canvas.scene?.id || tokenPaciente.parent?.id !== canvas.scene?.id) {
      const motivo = "Sanador y paciente deben tener tokens visibles en la escena del combate.";
      avisar(d, motivo);
      return { ok: false, motivo };
    }
    const combatiente = combate.combatants?.find(c =>
      c.id === d.combatienteId && c.actorId === sanador.id && c.tokenId === tokenSanador.id
    );
    if (!combatiente || combate.combatant?.id !== combatiente.id) {
      const motivo = "Primeros auxilios tácticos solo puede usarse durante el turno del sanador.";
      avisar(d, motivo);
      return { ok: false, motivo };
    }
    const turno = datosTurno(combate, combatiente.id) ?? turnoVacio(combate.round, combate.turn);
    if (turno.accion) {
      const motivo = "El sanador ya gastó su Acción en este turno.";
      avisar(d, motivo);
      return { ok: false, motivo };
    }
    const objetoSanador = tokenSanador.object ?? canvas.tokens.get(tokenSanador.id);
    const objetoPaciente = tokenPaciente.object ?? canvas.tokens.get(tokenPaciente.id);
    if (!objetoSanador || !objetoPaciente || !aliadoValido(objetoSanador, objetoPaciente)
      || distanciaEnPies(objetoSanador, objetoPaciente) > 5) {
      const motivo = "El paciente debe ser un aliado no hostil a 5 pies o menos.";
      avisar(d, motivo);
      return { ok: false, motivo };
    }
    if (actorSano(paciente)) {
      const motivo = "El paciente ya está en sus PG máximos efectivos.";
      avisar(d, motivo);
      return { ok: false, motivo };
    }
    const bloqueo = cooldownDe(paciente);
    if (bloqueoMedicinaBatallaActivo(bloqueo)) {
      const motivo = "Este paciente ya recibió Primeros auxilios tácticos desde su último Descanso Largo.";
      avisar(d, motivo);
      return { ok: false, motivo };
    }
    const cd = 12;
    // El DM tira en su propio cliente; el socket del jugador solo solicita la acción y nunca decide el total.
    const tirada = await sistema.tirarHabilidad(sanador, "med", { target: cd }, { configure: false }, {});
    if (!tirada || !Number.isFinite(Number(tirada.total))) {
      const motivo = "No se pudo resolver la prueba de Medicina.";
      avisar(d, motivo);
      return { ok: false, motivo };
    }
    const total = Number(tirada.total);
    const resultado = resultadoMedicinaBatalla(total, cd);
    await gastarKit(kit);
    await cambiarTurno(combatiente.id, { op: "gastar", clave: "accion" });
    await paciente.setFlag(MOD, "medicinaBatalla", { usada: true, version: 2 });

    let curacion = 0, formula = "—";
    if (resultado.exito) {
      const competencia = Math.max(2, Number(sanador.system?.attributes?.prof) || 2);
      formula = "1d6 + " + competencia;
      const roll = await new Roll(formula).evaluate();
      await game.dice3d?.showForRoll?.(roll, game.user, true);
      const antes = Number(sistema.pg(paciente).valor) || 0;
      await sistema.curar(paciente, Math.max(0, Math.floor(roll.total)));
      curacion = Math.max(0, (Number(sistema.pg(paciente).valor) || 0) - antes);
    }
    const estado = resultado.exito ? "éxito" : "fallo: no recupera PG";
    const contenido = "<section class=\"ecos-tarjeta\"><h3>🩺 Primeros auxilios tácticos</h3><p><b>" +
      esc(sanador.name) + "</b> atiende a <b>" + esc(paciente.name) + "</b>: Medicina " + total +
      " contra CD " + cd + " — <b>" + estado + "</b>.</p>" +
      (resultado.exito ? "<p>Curación " + esc(formula) + ": <b>" + curacion + " PG</b> aplicados.</p>" : "") +
      "<p class=\"ecos-nota\">Consume una Acción y una carga del kit, incluso si fallas. El paciente no puede beneficiarse otra vez hasta terminar un Descanso Largo. Esto no cuenta como tratamiento diario: no avanza Heridas No Tratadas, no trata Malherido ni devuelve Secuelas.</p></section>";
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: sanador }), content: contenido });
    return { ok: true, exito: resultado.exito, curacion };
  } catch (error) {
    console.error(MOD + " | Primeros auxilios tácticos", error);
    const motivo = "No se pudo completar Primeros auxilios tácticos. El DM debe revisar el chat y los consumos.";
    avisar(d, motivo);
    return { ok: false, motivo };
  } finally {
    pendientes.delete(clave);
  }
}

export async function dialogoMedicinaBatalla(sanador) {
  if (!sanador?.isOwner || !puedeUsarMedicinaBatalla(sanador)) {
    ui.notifications.warn("Necesitas Primeros auxilios tácticos y competencia en Medicina.");
    return;
  }
  const combate = combateActivo();
  if (!combate?.combatant || combate.combatant.actorId !== sanador.id) {
    ui.notifications.warn("Primeros auxilios tácticos requiere que sea tu turno en combate.");
    return;
  }
  const turno = datosTurno(combate, combate.combatant.id) ?? turnoVacio(combate.round, combate.turn);
  if (turno.accion) {
    ui.notifications.warn("Ya gastaste tu Acción este turno.");
    return;
  }
  const kit = kitMedicoDe(sanador);
  if (!kit) {
    ui.notifications.warn("Necesitas un kit de sanador con al menos una carga.");
    return;
  }
  const tokenSanador = canvas.tokens.get(combate.combatant.tokenId);
  if (!tokenSanador || tokenSanador.document.hidden) {
    ui.notifications.warn("No encuentro tu token visible en esta escena.");
    return;
  }
  const hostil = globalThis.CONST?.TOKEN_DISPOSITIONS?.HOSTILE ?? -1;
  const objetivos = (canvas.tokens.placeables ?? []).filter(token => {
    if (!token?.actor || token.document.hidden || token.document.parent?.id !== canvas.scene?.id) return false;
    const disposicion = Number(token.document.disposition ?? 0);
    if (Number(tokenSanador.document.disposition) === hostil ? disposicion !== hostil : disposicion === hostil) return false;
    if (actorSano(token.actor)) return false;
    if (bloqueoMedicinaBatallaActivo(cooldownDe(token.actor))) return false;
    return distanciaEnPies(tokenSanador, token) <= 5;
  });
  if (!objetivos.length) {
    ui.notifications.info("No hay aliados heridos a 5 pies o menos que puedan recibir Primeros auxilios tácticos de este sanador.");
    return;
  }
  const filas = objetivos.map((token, i) =>
    "<option value=\"" + esc(token.document.uuid) + "\" " + (i === 0 ? "selected" : "") + ">" +
    esc(token.actor.name) + " · " + (sistema.pg(token.actor).valor ?? 0) + "/" +
    (sistema.pg(token.actor).maxEfectivo ?? sistema.pg(token.actor).max) + " PG</option>"
  ).join("");
  const { DialogV2 } = foundry.applications.api;
  const eleccion = await DialogV2.wait({
    window: { title: "Primeros auxilios tácticos · " + sanador.name, icon: "fa-solid fa-kit-medical" },
    position: { width: 460 },
    content: "<div class=\"ecos-dialogo\"><p>Elige un aliado a 5 pies o menos. La prueba es Sabiduría (Medicina) CD 12.</p>" +
      "<label>Paciente<select name=\"paciente\">" + filas + "</select></label>" +
      "<p class=\"ecos-nota\">Consume tu Acción y una carga del kit incluso si fallas. Con éxito: 1d6 + tu bonificador de competencia en PG. El paciente no puede beneficiarse otra vez hasta terminar un Descanso Largo. No reemplaza el tratamiento diario de heridas.</p></div>",
    rejectClose: false,
    buttons: [
      { action: "usar", label: "Tirar Medicina", icon: "fa-solid fa-dice-d20", default: true,
        callback: (_ev, boton) => ({ tokenPacienteUuid: boton.form.elements.paciente.value }) },
      { action: "cancelar", label: "Cancelar", icon: "fa-solid fa-xmark" }
    ]
  });
  if (!eleccion?.tokenPacienteUuid) return;
  const tokenPaciente = tokenDesdeUuid(eleccion.tokenPacienteUuid);
  const paciente = tokenPaciente?.actor;
  if (!paciente) return ui.notifications.warn("No se encontró al paciente elegido.");
  const d = {
    accion: ACCION, userId: game.user.id, sanadorId: sanador.id, pacienteId: paciente.id,
    tokenSanadorUuid: tokenSanador.document.uuid, tokenPacienteUuid: tokenPaciente.uuid,
    combateId: combate.id, combatienteId: combate.combatant.id, kitId: kit.id
  };
  if (esGMActivo()) {
    const res = await resolverSolicitud(d);
    if (!res.ok) ui.notifications.warn(res.motivo);
  } else {
    game.socket.emit(CANAL, d);
    ui.notifications.info("Solicitud enviada al DM; allí se resolverá la prueba y se aplicarán los consumos.");
  }
}

function decorarHoja(app, html) {
  try {
    const actor = app?.document ?? app?.actor;
    if (!actor || !actor.isOwner || !["character", "npc"].includes(actor.type) || !puedeUsarMedicinaBatalla(actor)) return;
    const raiz = app.element instanceof HTMLElement ? app.element : (app.element?.[0] ?? html?.[0] ?? html);
    const cabecera = raiz?.querySelector?.(".window-header");
    if (!cabecera || cabecera.querySelector(".ecos-primeros-auxilios-tacticos")) return;
    const antes = cabecera.querySelector("[data-action=\"close\"], .close, [data-action=\"toggleControls\"]");
    const boton = document.createElement(app.element instanceof HTMLElement ? "button" : "a");
    if (boton.tagName === "BUTTON") boton.type = "button";
    boton.className = "header-control ecos-cabecera ecos-primeros-auxilios-tacticos";
    boton.dataset.tooltip = "Primeros auxilios tácticos: Acción, kit de sanador, 5 pies y un uso por paciente hasta su Descanso Largo";
    boton.setAttribute("aria-label", boton.dataset.tooltip);
    boton.innerHTML = "<i class=\"fa-solid fa-kit-medical\"></i><span>Primeros auxilios tácticos</span>";
    boton.addEventListener("click", ev => {
      ev.preventDefault();
      ev.stopPropagation();
      dialogoMedicinaBatalla(actor).catch(error => console.error(MOD + " |", error));
    });
    boton.addEventListener("pointerdown", ev => ev.stopPropagation());
    cabecera.insertBefore(boton, antes ?? null);
  } catch (error) {
    console.warn(MOD + " | botón Primeros auxilios tácticos", error);
  }
}

if (globalThis.Hooks) {
  Hooks.on("renderActorSheetV2", decorarHoja);
  Hooks.on("renderActorSheet", decorarHoja);
  Hooks.on("dnd5e.restCompleted", (actor, resultado, config) => {
    const descansoLargo = resultado?.longRest === true || resultado?.type === "long" || config?.type === "long";
    if (!descansoLargo || !actor?.isOwner || !actor.getFlag?.(MOD, "medicinaBatalla")) return;
    actor.unsetFlag(MOD, "medicinaBatalla").catch(error => console.warn(MOD + " | limpiar Primeros auxilios tácticos", error));
  });
  Hooks.once("ready", () => {
    game.socket.on(CANAL, data => {
      if (data?.accion !== ACCION || !esGMActivo()) return;
      resolverSolicitud(data).catch(error => console.error(MOD + " | Primeros auxilios tácticos · socket", error));
    });
  });
}
