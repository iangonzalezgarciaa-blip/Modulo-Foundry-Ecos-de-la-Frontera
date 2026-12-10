import test from "node:test";
import assert from "node:assert/strict";
import { calcularExperienciaCombate } from "../scripts/contador-experiencia.js";
import { sincronizarBandoSeleccion } from "../scripts/balance-encuentro.js";

const MOD = "ecos-frontera";
const put = (obj, path, value) => {
  const parts = path.split(".");
  let target = obj;
  while (parts.length > 1) target = target[parts.shift()] ??= {};
  target[parts[0]] = value;
};
function actor(id, type, cr, bando = null, owned = false) {
  return {
    id, uuid: `Actor.${id}`, name: id, type, hasPlayerOwner: owned,
    system: { details: { cr } }, flags: { [MOD]: bando ? { balanceBando: bando } : {} },
    getFlag(module, key) { return this.flags[module]?.[key]; },
    async setFlag(module, key, value) { put(this, `flags.${module}.${key}`, value); },
    async update(changes) { for (const [path, value] of Object.entries(changes)) put(this, path, value); }
  };
}
function token(id, a, sc) {
  return {
    id, uuid: `Scene.${sc.id}.Token.${id}`, name: id, actor: a, actorId: a.id,
    parent: sc, disposition: -1, flags: { [MOD]: {} },
    getFlag(module, key) { return this.flags[module]?.[key]; },
    async update(changes) { for (const [path, value] of Object.entries(changes)) put(this, path, value); }
  };
}
const scene = (id, tokens = []) => {
  const sc = { id, tokens };
  for (const t of tokens) t.parent = sc;
  return sc;
};
const combatant = (id, a, t = null) => ({ id, actor: a, actorId: a.id, token: t, tokenId: t?.id, name: a.name });

test("solo combatientes en iniciativa aportan PX y los cambios de bando recalculan total y reparto", () => {
  const pjA = actor("PJ-A", "character", 1, null, true), pjB = actor("PJ-B", "character", 1, null, true);
  const enemyA = actor("Enemy-A", "npc", 1, "enemigo"), enemyB = actor("Enemy-B", "npc", 0.5, "enemigo");
  const ally = actor("Ally", "npc", 0.25, "aliado"), neutral = actor("Neutral", "npc", 0.25, "neutral");
  const offInitiative = actor("OffInitiative", "npc", 5, "enemigo");
  const sc = scene("s1");
  const tokens = [enemyA, enemyB, ally, neutral, offInitiative].map((a, i) => token(`t${i}`, a, sc));
  sc.tokens.push(...tokens);
  const combat = {
    started: true, round: 2, scene: sc,
    combatants: [combatant("c1", pjA), combatant("c2", pjB),
      combatant("c3", enemyA, tokens[0]), combatant("c4", enemyB, tokens[1]),
      combatant("c5", ally, tokens[2]), combatant("c6", neutral, tokens[3])]
  };
  let xp = calcularExperienciaCombate(combat);
  assert.equal(xp.xpTotal, 300); assert.equal(xp.participantes, 2);
  assert.equal(xp.xpPorPersonaje, 150); assert.equal(xp.hostiles.length, 2);
  enemyA.flags[MOD].balanceBando = "aliado";
  xp = calcularExperienciaCombate(combat);
  assert.equal(xp.xpTotal, 100); assert.equal(xp.aliados.length, 2); assert.equal(xp.xpPorPersonaje, 50);
  enemyB.flags[MOD].balanceBando = "neutral";
  xp = calcularExperienciaCombate(combat);
  assert.equal(xp.xpTotal, 0); assert.equal(xp.xpPorPersonaje, 0); assert.equal(xp.neutrales.length, 2);
});

test("el contador no incluye PNJ de la escena que no estén en la iniciativa", () => {
  const pj = actor("PJ", "character", 1, null, true), hostil = actor("Hostil", "npc", 2, "enemigo");
  const fuera = actor("Fuera", "npc", 20, "enemigo"), sc = scene("s1");
  const a = token("a", hostil, sc), b = token("b", fuera, sc);
  sc.tokens.push(a, b);
  const result = calcularExperienciaCombate({
    started: true, round: 1, scene: sc, combatants: [combatant("pj", pj), combatant("a", hostil, a)]
  });
  assert.equal(result.xpTotal, 450); assert.equal(result.totalCombatientes, 1);
});

test("la clasificación masiva deduplica actores, sincroniza apariciones y no modifica PJ", async () => {
  const pj = actor("PJ", "character", 1, null, true), npcA = actor("A", "npc", 1, "enemigo");
  const npcB = actor("B", "npc", 1, "enemigo"), sc = scene("s1");
  const a1 = token("a1", npcA, sc), a2 = token("a2", npcA, sc), b = token("b", npcB, sc), p = token("p", pj, sc);
  sc.tokens.push(a1, a2, b, p);
  globalThis.game = { user: { isGM: true }, scenes: [sc] };
  const result = await sincronizarBandoSeleccion([a1, a2, b, p], "aliado");
  assert.equal(result.ok, true); assert.equal(result.tokens, 3); assert.equal(result.actores, 2);
  assert.equal(npcA.getFlag(MOD, "balanceBando"), "aliado");
  assert.equal(npcB.getFlag(MOD, "balanceBando"), "aliado");
  assert.equal(pj.getFlag(MOD, "balanceBando"), undefined);
  for (const t of [a1, a2, b]) assert.equal(t.getFlag(MOD, "balanceBando"), "aliado");
});

test("la clasificación masiva exige GM y un bando válido", async () => {
  const npc = actor("A", "npc", 1, "enemigo"), sc = scene("s1"), t = token("a", npc, sc);
  globalThis.game = { user: { isGM: false }, scenes: [sc] };
  const noGM = await sincronizarBandoSeleccion([t], "aliado");
  assert.equal(noGM.ok, false); assert.equal(npc.getFlag(MOD, "balanceBando"), "enemigo");
  const invalido = await sincronizarBandoSeleccion([t], "desconocido");
  assert.equal(invalido.ok, false);
});
