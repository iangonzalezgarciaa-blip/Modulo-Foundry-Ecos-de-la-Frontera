import test from "node:test";
import assert from "node:assert/strict";
import { ID_ESQUIVA_AGIL_PF2E } from "../scripts/dotes-habilidad.js";

test("Esquiva ágil intercepta una sola vez el ataque y consulta al dueño del objetivo", async () => {
  const hooks = new Map();
  const peticiones = [];
  const socketHandlers = new Map();
  const reanudados = [];
  const oldTimeout = globalThis.setTimeout;
  const oldClearTimeout = globalThis.clearTimeout;
  globalThis.setTimeout = (fn, ms) => ({ fn, ms, unref() {} });
  globalThis.clearTimeout = () => {};
  globalThis.Hooks = {
    on: (name, fn) => hooks.set(name, fn),
    once: (name, fn) => hooks.set("once:" + name, fn)
  };
  const scene = { id: "Scene-1" };
  const gameUsers = [
    { id: "attacker", active: true, isGM: false },
    { id: "defender", active: true, isGM: false },
    { id: "gm", active: true, isGM: true }
  ];
  gameUsers.activeGM = gameUsers[2];
  const combatant = { id: "combatant-target", actorId: "target", actor: null };
  const combat = {
    id: "combat-1",
    started: true,
    combatants: { find: fn => [combatant].find(fn) ?? null, get: id => id === combatant.id ? combatant : null },
    getFlag: (_mod, key) => key === "turnoDnD" ? { [combatant.id]: { reaccion: false } } : null
  };
  const targetToken = {
    uuid: "Scene.Scene-1.Token.target",
    id: "target-token",
    hidden: false,
    parent: scene,
    object: { visible: true },
    actor: null
  };
  const attackerToken = {
    uuid: "Scene.Scene-1.Token.attacker",
    id: "attacker-token",
    hidden: false,
    parent: scene,
    object: { visible: true }
  };
  const targetActor = {
    id: "target",
    uuid: "Actor.target",
    type: "character",
    name: "Defensora",
    items: [{ type: "feat", flags: { "ecos-frontera": { pf2e: { id: ID_ESQUIVA_AGIL_PF2E } } } }],
    system: { attributes: { hp: { value: 18 } } },
    statuses: new Set(),
    testUserPermission: user => user?.id === "defender"
  };
  const attackerActor = {
    id: "attacker",
    name: "Atacante",
    getActiveTokens: () => [{ document: attackerToken }]
  };
  targetToken.actor = targetActor;
  combatant.actor = targetActor;
  const docs = new Map([
    [targetToken.uuid, targetToken],
    [attackerToken.uuid, attackerToken],
    [targetActor.uuid, targetActor]
  ]);
  globalThis.fromUuidSync = uuid => docs.get(uuid) ?? null;
  globalThis.canvas = { scene, tokens: { get: id => id === targetToken.id ? { visible: true } : null } };
  globalThis.game = {
    user: gameUsers[0],
    users: Object.assign(gameUsers, { get: id => gameUsers.find(u => u.id === id) }),
    combat,
    combats: { get: id => id === combat.id ? combat : null },
    scenes: { current: scene },
    socket: { emit: (channel, payload) => peticiones.push({ channel, payload }), on: (channel, fn) => socketHandlers.set(channel, fn) }
  };
  let nonce = 0;
  globalThis.foundry = { utils: { randomID: () => `test-request-${++nonce}`, deepClone: structuredClone } };
  globalThis.ui = { notifications: { warn() {}, error() {} } };
  try {
    const runtime = await import("../scripts/dotes-habilidad-runtime.js");
    hooks.get("once:ready")?.();
    const activity = { type: "attack", uuid: "Actor.attacker.Item.weapon.Activity.attack", name: "Espada", actor: attackerActor, item: { name: "Espada" }, rollAttack: (config, _dialog, message) => reanudados.push({ config, message }) };
    const config = { subject: activity, target: 15, rolls: [], customOption: "conservar" };
    const message = { data: { system: { targets: [{
      actor: targetActor.uuid, token: targetToken.uuid, ac: 15, name: "Defensora"
    }] } } };
    const resultado = runtime._interceptarAtaqueParaPruebas(config, {}, message);
    assert.equal(resultado, false, "la tirada original debe pausarse mientras el defensor decide");
    assert.equal(peticiones.length, 1);
    assert.equal(peticiones[0].payload.nimbleDodge, "pedir");
    assert.equal(peticiones[0].payload.para, "defender");
    assert.equal(peticiones[0].payload.combatantId, combatant.id);
    const canal = socketHandlers.get("module.ecos-frontera");
    assert.equal(typeof canal, "function");
    canal({ nimbleDodge: "respuesta", id: "test-request-1", para: "attacker", accepted: false, from: "attacker" });
    assert.equal(reanudados.length, 0, "otro cliente no puede falsificar el rechazo del defensor");
    canal({ nimbleDodge: "respuesta", id: "test-request-1", para: "attacker", accepted: false, from: "defender" });
    assert.equal(reanudados.length, 1, "el dueño del defensor puede rechazar sin gastar reacción");
    assert.equal(reanudados[0].config.target, 15);
    assert.equal(reanudados[0].config.customOption, "conservar");

    const segunda = runtime._interceptarAtaqueParaPruebas(config, {}, message);
    assert.equal(segunda, false);
    canal({ nimbleDodge: "respuesta", id: "test-request-2", para: "attacker", accepted: true, from: "defender" });
    assert.equal(reanudados.length, 1, "la aceptación del cliente no se aplica sin validación del GM");
    canal({ nimbleDodge: "respuesta", id: "test-request-2", para: "attacker", accepted: true, from: "gm" });
    assert.equal(reanudados.length, 2);
    assert.equal(reanudados[1].config.target, 17);
    assert.equal(reanudados[1].config.customOption, "conservar");
    assert.equal(reanudados[1].config.ecosNimbleDodgeBypass, true);
    assert.equal(reanudados[1].message.data.system.targets[0].ac, 17);
  } finally {
    globalThis.setTimeout = oldTimeout;
    globalThis.clearTimeout = oldClearTimeout;
  }
});

test("Esquiva ágil no intercepta ataques con varios objetivos ni si la Reacción ya se gastó", async () => {
  const hooks = new Map();
  const oldTimeout = globalThis.setTimeout;
  globalThis.setTimeout = () => ({ unref() {} });
  globalThis.Hooks = { on: (name, fn) => hooks.set(name, fn), once: (name, fn) => hooks.set("once:" + name, fn) };
  const scene = { id: "Scene-2" };
  const users = [{ id: "attacker", active: true }, { id: "defender", active: true }, { id: "gm", active: true, isGM: true }];
  users.activeGM = users[2];
  const actor = {
    id: "target", uuid: "Actor.target", name: "Defensora",
    items: [{ type: "feat", flags: { "ecos-frontera": { pf2e: { id: ID_ESQUIVA_AGIL_PF2E } } } }],
    system: { attributes: { hp: { value: 18 } } }, statuses: new Set(),
    testUserPermission: user => user?.id === "defender"
  };
  const targetToken = { uuid: "Scene.Scene-2.Token.target", id: "target-token", parent: scene, hidden: false, actor, object: { visible: true } };
  const attackerToken = { uuid: "Scene.Scene-2.Token.attacker", id: "attacker-token", parent: scene, hidden: false, object: { visible: true } };
  const combatant = { id: "combatant", actor, actorId: actor.id };
  let used = true;
  const combat = {
    id: "combat-2", started: true,
    combatants: { find: fn => [combatant].find(fn) ?? null },
    getFlag: (_m, key) => key === "turnoDnD" ? { combatant: { reaccion: used } } : null
  };
  const attackerActor = { getActiveTokens: () => [{ document: attackerToken }] };
  const docs = new Map([[actor.uuid, actor], [targetToken.uuid, targetToken], [attackerToken.uuid, attackerToken]]);
  globalThis.fromUuidSync = uuid => docs.get(uuid) ?? null;
  globalThis.canvas = { scene, tokens: { get: () => null } };
  globalThis.game = {
    user: users[0], users: Object.assign(users, { get: id => users.find(u => u.id === id) }),
    combat, combats: { get: id => id === combat.id ? combat : null }, scenes: { current: scene },
    socket: { emit() { assert.fail("no debe solicitar Esquiva ágil"); } }
  };
  globalThis.foundry = { utils: { randomID: () => "blocked", deepClone: structuredClone } };
  try {
    const runtime = await import("../scripts/dotes-habilidad-runtime.js");
    const activity = { type: "attack", name: "Ataque", actor: attackerActor };
    const multiple = { data: { system: { targets: [
      { actor: actor.uuid, token: targetToken.uuid, ac: 15 },
      { actor: actor.uuid, token: targetToken.uuid, ac: 15 }
    ] } } };
    assert.notEqual(runtime._interceptarAtaqueParaPruebas({ subject: activity, target: 15 }, {}, multiple), false);
    const single = { data: { system: { targets: [{ actor: actor.uuid, token: targetToken.uuid, ac: 15 }] } } };
    const sinReaccion = runtime._interceptarAtaqueParaPruebas({ subject: activity, target: 15 }, {}, single);
    assert.equal(sinReaccion, undefined, "si ya gastó la Reacción, no pausa el ataque ni envía pregunta");
    assert.equal(used, true);
  } finally {
    globalThis.setTimeout = oldTimeout;
  }
});
