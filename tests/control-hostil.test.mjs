import test from "node:test";
import assert from "node:assert/strict";
import { actividadControlHostil, tecnicaChocable } from "../scripts/verbe-clash.js";

const makeItem = ({ meta = {}, effects = [] } = {}) => ({
  type: "feat",
  system: { activation: { type: "action" }, activities: { save: { type: "save", effects: ["fx1"] } } },
  effects,
  flags: { "ecos-frontera": { verbe: { id: "control-test", ...meta } } },
  getFlag(scope, key) { return this.flags?.[scope]?.[key]; }
});

test("una salvación con efecto hostil identificado puede entrar al choque sin infligir daño", () => {
  const item = makeItem({ effects: [{ _id: "fx1", statuses: ["frightened"] }] });
  const act = item.system.activities.save;
  assert.equal(actividadControlHostil(item, act), true);
  assert.equal(tecnicaChocable(item, act), true);
});

test("los controles manuales explícitos son chocables y no se infieren de una salvación vacía", () => {
  const explicit = makeItem({ meta: { controlHostil: true }, effects: [] });
  const empty = makeItem({ effects: [] });
  assert.equal(actividadControlHostil(explicit, explicit.system.activities.save), true);
  assert.equal(tecnicaChocable(explicit, explicit.system.activities.save), true);
  assert.equal(actividadControlHostil(empty, empty.system.activities.save), false);
  assert.equal(tecnicaChocable(empty, empty.system.activities.save), false);
});

test("una salvación curativa o un efecto aplicado al propio usuario no se considera control hostil", () => {
  const healing = makeItem({ effects: [{ _id: "fx1", statuses: ["frightened"] }] });
  const healingActivity = { type: "save", effects: ["fx1"], damage: { parts: [{ types: ["healing"] }] } };
  assert.equal(actividadControlHostil(healing, healingActivity), false);
  const self = makeItem({ meta: { aplicarUsuario: true }, effects: [{ _id: "fx1", statuses: ["frightened"] }] });
  assert.equal(actividadControlHostil(self, self.system.activities.save), false);
});

test("el detector admite Collections de Foundry en efectos y referencias de actividad", () => {
  const effect = { _id: "fx1", statuses: new Set(["restrained"]) };
  const item = makeItem({ effects: [] });
  item.effects = new Map([["fx1", effect]]);
  const activity = { type: "save", effects: new Map([["fx1", "fx1"]]) };
  assert.equal(actividadControlHostil(item, activity), true);
  assert.equal(tecnicaChocable(item, activity), true);
});

test("las facultades irrefutables no se ofrecen en el choque", () => {
  const item = makeItem({ meta: { id: "mirada-aster-voluntad", irrefutable: true }, effects: [] });
  assert.equal(tecnicaChocable(item, item.system.activities.save), false);
});
