/**
 * Esquiva ágil (Nimble Dodge) · reacción de PF2e ejecutada dentro del flujo de ataques dnd5e.
 *
 * Se intercepta antes de tirar, se pregunta al dueño del objetivo y se reanuda la actividad:
 * aceptar consume la reacción y eleva +2 la CA de ese único ataque; rechazar repite sin cambios.
 */
import { acConEsquivaAgil, puedeEsquivaAgil } from "./dotes-habilidad.js";

const MOD = "ecos-frontera";
const CANAL = `module.${MOD}`;
const pendientes = new Map();
const esperar = new Map();
const esc = valor => String(valor ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);

function combateActual(id) {
  return game.combats?.get?.(id) ?? game.combat ?? null;
}
function tokenDesdeUuid(uuid) {
  try { return globalThis.fromUuidSync?.(uuid) ?? null; } catch { return null; }
}
function visibleParaDefensor(tokenUuid) {
  const doc = tokenDesdeUuid(tokenUuid);
  if (!doc || doc.hidden) return false;
  if (game.scenes?.current && doc.parent?.id !== game.scenes.current.id) return false;
  const objeto = doc.object ?? globalThis.canvas?.tokens?.get?.(doc.id);
  return objeto ? objeto.visible !== false : true;
}
function combatienteDe(combat, actor) {
  return combat?.combatants?.find?.(c => c.actor === actor || c.actorId === actor?.id) ?? null;
}
function turnoDe(combat, combatiente) {
  return combat?.getFlag?.(MOD, "turnoDnD")?.[combatiente?.id] ?? null;
}
function duenoActivo(actor) {
  return game.users?.find?.(u => u.active && !u.isGM && actor?.testUserPermission?.(u, "OWNER"))
    ?? game.users?.activeGM ?? null;
}
function esGMActivo() {
  return !!game.user?.isGM && (game.users?.activeGM ? game.users.activeGM.id === game.user.id : true);
}
function actorObjetivo(descriptor) {
  const token = tokenDesdeUuid(descriptor?.token);
  const actor = token?.actor ?? tokenDesdeUuid(descriptor?.actor);
  return { actor, token };
}
function tokenAtacante(activity) {
  const activos = activity?.actor?.getActiveTokens?.() ?? [];
  const token = activos.find(t => t?.document?.parent?.id === game.scenes?.current?.id && !t.document.hidden)
    ?? activos.find(t => !t?.document?.hidden);
  return token?.document ?? null;
}
function validarObjetivo({ actor, tokenUuid, atacanteTokenUuid, combatId, combatantId = null }) {
  if (!actor || !tokenUuid || !atacanteTokenUuid || !puedeEsquivaAgil(actor)) return null;
  if (!visibleParaDefensor(atacanteTokenUuid) || !visibleParaDefensor(tokenUuid)) return null;
  const combat = combateActual(combatId);
  if (!combat?.started) return null;
  const combatiente = combatantId
    ? combat.combatants?.get?.(combatantId) ?? combat.combatants?.find?.(c => c.id === combatantId)
    : combatienteDe(combat, actor);
  if (!combatiente || (combatiente.actor !== actor && combatiente.actorId !== actor.id)) return null;
  if (!puedeEsquivaAgil(actor, turnoDe(combat, combatiente))) return null;
  return { combat, combatiente };
}
function responderAtacante(id, accepted) {
  const item = pendientes.get(id);
  if (!item) return;
  pendientes.delete(id);
  const timeout = esperar.get(id);
  if (timeout) clearTimeout(timeout);
  esperar.delete(id);
  const nuevoTarget = accepted ? acConEsquivaAgil(item.targetAC) : item.targetAC;
  if (!Number.isFinite(nuevoTarget)) {
    ui.notifications?.warn?.("Esquiva ágil: no se pudo determinar la CA del objetivo; repite el ataque manualmente.");
    return;
  }
  const config = {
    ...item.config,
    target: nuevoTarget,
    ecosNimbleDodgeBypass: true,
    ...(item.rolls?.length ? { rolls: foundry.utils.deepClone(item.rolls) } : {})
  };
  let message = item.message;
  try {
    message = foundry.utils.deepClone(item.message);
    const targets = message?.data?.system?.targets;
    if (accepted && Array.isArray(targets) && targets.length === 1 && Number.isFinite(Number(targets[0].ac))) {
      targets[0].ac = acConEsquivaAgil(targets[0].ac);
    }
  } catch { /* la CA de la tirada sigue protegida por config.target */ }
  Promise.resolve(item.activity.rollAttack(config, item.dialog, message))
    .catch(error => {
      console.error(`${MOD} | Esquiva ágil al reanudar el ataque`, error);
      ui.notifications?.error?.("No se pudo reanudar el ataque. Selecciona de nuevo la actividad y vuelve a tirarla.");
    });
}
function emitirRespuesta(request, accepted) {
  const data = { nimbleDodge: "respuesta", id: request.id, para: request.atacante, accepted: !!accepted, from: game.user.id };
  if (request.atacante === game.user.id) responderAtacante(request.id, !!accepted);
  else game.socket.emit(CANAL, data);
}
async function aprobarEnGM(request) {
  if (!esGMActivo() || (Number(request.expira) > 0 && Date.now() > Number(request.expira))) return false;
  const actor = tokenDesdeUuid(request.actorUuid);
  const propietario = game.users?.get?.(request.from);
  const atacante = game.users?.get?.(request.atacante);
  const actividad = tokenDesdeUuid(request.activityUuid);
  const tokenAtacanteDoc = tokenDesdeUuid(request.atacanteTokenUuid);
  if (!propietario?.active || !actor?.testUserPermission?.(propietario, "OWNER")) return false;
  if (!atacante?.active || !actividad || actividad.type !== "attack"
      || !actividad.actor?.testUserPermission?.(atacante, "OWNER")
      || actividad.actor?.uuid !== tokenAtacanteDoc?.actor?.uuid) return false;
  const validacion = validarObjetivo({
    actor, tokenUuid: request.tokenUuid, atacanteTokenUuid: request.atacanteTokenUuid,
    combatId: request.combatId, combatantId: request.combatantId
  });
  if (!validacion) return false;
  const { cambiarTurno } = await import("./turno-tracker.js");
  await cambiarTurno(validacion.combatiente.id, { op: "gastar", clave: "reaccion" });
  return true;
}
async function mostrarPregunta(request) {
  if (request.para !== game.user.id) return;
  if (Number(request.expira) > 0 && Date.now() > Number(request.expira)) { emitirRespuesta(request, false); return; }
  const actor = tokenDesdeUuid(request.actorUuid);
  const propietario = actor?.testUserPermission?.(game.user, "OWNER");
  if (!actor || !propietario || !validarObjetivo({
    actor, tokenUuid: request.tokenUuid, atacanteTokenUuid: request.atacanteTokenUuid,
    combatId: request.combatId, combatantId: request.combatantId
  })) {
    emitirRespuesta(request, false);
    return;
  }
  const { DialogV2 } = foundry.applications.api;
  const resultado = await DialogV2.wait({
    window: { title: "Esquiva ágil", icon: "fa-solid fa-person-running" },
    position: { width: 430 },
    content: `<div class="ecos-dialogo"><p><b>${esc(request.atacanteNombre)}</b> te ataca con <b>${esc(request.ataqueNombre)}</b>.</p><p>¿Usas tu Reacción para ganar <b>+2 a la CA contra este ataque solamente</b>?</p><p class="ecos-nota">Requiere que puedas ver al atacante, no estés encumbrado y conserves tu Reacción.</p></div>`,
    rejectClose: false,
    buttons: [
      { action: "usar", label: "Esquiva ágil · usar Reacción", icon: "fa-solid fa-person-running", default: true, callback: () => ({ usar: true }) },
      { action: "no", label: "No gastar Reacción", icon: "fa-solid fa-xmark", callback: () => ({ usar: false }) }
    ]
  });
  if (!resultado?.usar) {
    emitirRespuesta(request, false);
    return;
  }
  const aprobacion = { ...request, nimbleDodge: "aceptar", from: game.user.id };
  if (esGMActivo()) {
    const aceptada = await aprobarEnGM(aprobacion).catch(error => {
      console.error(`${MOD} | Esquiva ágil al consumir Reacción`, error);
      return false;
    });
    emitirRespuesta(request, aceptada);
  } else {
    game.socket.emit(CANAL, aprobacion);
  }
}

function interceptarAtaque(config, dialog, message) {
  if (config?.ecosNimbleDodgeBypass || !config?.subject || config.subject.type !== "attack") return;
  if (!game.combat?.started || !Number.isFinite(Number(config.target))) return;
  const targets = message?.data?.system?.targets ?? [];
  if (!Array.isArray(targets) || targets.length !== 1) return;
  const { actor: objetivo, token } = actorObjetivo(targets[0]);
  if (!objetivo || !token || objetivo === config.subject.actor) return;
  const combat = game.combat;
  const combatiente = combatienteDe(combat, objetivo);
  if (!combatiente || !puedeEsquivaAgil(objetivo, turnoDe(combat, combatiente))) return;
  const atacanteToken = tokenAtacante(config.subject);
  if (!atacanteToken || atacanteToken.hidden) return;
  const propietario = duenoActivo(objetivo);
  if (!propietario) return;
  const id = foundry.utils.randomID();
  pendientes.set(id, {
    activity: config.subject, config: { ...config }, dialog, message,
    rolls: config.rolls ?? [], targetAC: Number(config.target),
    defensor: propietario.id, actorUuid: objetivo.uuid
  });
  const expira = Date.now() + 45000;
  esperar.set(id, setTimeout(() => responderAtacante(id, false), 45000));
  const request = {
    nimbleDodge: "pedir", id, para: propietario.id, atacante: game.user.id,
    actorUuid: objetivo.uuid, tokenUuid: token.uuid, atacanteTokenUuid: atacanteToken.uuid,
    combatId: combat.id, combatantId: combatiente.id, expira, activityUuid: config.subject.uuid,
    atacanteNombre: config.subject.actor?.name ?? "Un atacante",
    ataqueNombre: config.subject.name ?? config.subject.item?.name ?? "un ataque"
  };
  if (propietario.id === game.user.id) mostrarPregunta(request).catch(error => {
    console.error(`${MOD} | Esquiva ágil · pregunta local`, error);
    responderAtacante(id, false);
  });
  else game.socket.emit(CANAL, request);
  return false;
}

if (globalThis.Hooks) {
  Hooks.on("dnd5e.preRollAttackV2", interceptarAtaque);
  Hooks.once("ready", () => {
    game.socket.on(CANAL, d => {
      if (!d?.nimbleDodge) return;
      if (d.nimbleDodge === "pedir" && d.para === game.user.id) {
        mostrarPregunta(d).catch(error => {
          console.error(`${MOD} | Esquiva ágil · pregunta`, error);
          emitirRespuesta(d, false);
        });
      }
      if (d.nimbleDodge === "aceptar" && esGMActivo()) {
        aprobarEnGM(d).then(ok => {
          const respuesta = { nimbleDodge: "respuesta", id: d.id, para: d.atacante, accepted: ok, from: game.user.id };
          if (d.atacante === game.user.id) responderAtacante(d.id, ok);
          else game.socket.emit(CANAL, respuesta);
        }).catch(error => {
          console.error(`${MOD} | Esquiva ágil · aprobación`, error);
          const respuesta = { nimbleDodge: "respuesta", id: d.id, para: d.atacante, accepted: false, from: game.user.id };
          if (d.atacante === game.user.id) responderAtacante(d.id, false);
          else game.socket.emit(CANAL, respuesta);
        });
      }
      if (d.nimbleDodge === "respuesta" && d.para === game.user.id) {
        const pendiente = pendientes.get(d.id);
        if (!pendiente) return;
        const emisor = game.users?.get?.(d.from);
        const esGMConfirmado = emisor?.isGM === true && game.users?.activeGM?.id === d.from;
        const defensor = tokenDesdeUuid(pendiente.actorUuid);
        const esDuenoDefensor = d.from === pendiente.defensor
          && emisor?.active === true
          && defensor?.testUserPermission?.(emisor, "OWNER") === true;
        // Rechazar no gasta recursos y lo decide el dueño del defensor; aceptar exige confirmación del GM activo.
        if (d.accepted ? !esGMConfirmado : !(esGMConfirmado || esDuenoDefensor)) return;
        responderAtacante(d.id, d.accepted);
      }
    });
  });
}

export { interceptarAtaque as _interceptarAtaqueParaPruebas };
