import test from "node:test";
import assert from "node:assert/strict";
import { MIGRACIONES_MEGA_DOTE, planificarMegaDote, documentosLegadoPendientes } from "../scripts/migracion-mega-dones.js";

const MOD = "ecos-frontera";
const perfil = actor => MIGRACIONES_MEGA_DOTE.find(x => x.actor === actor);
const personaje = (name, perfil, extras = []) => ({
  id: name.toLowerCase(),
  name,
  type: "character",
  items: [
    ...perfil.legado.map((legacy, index) => ({
      id: `old-${index}`,
      _id: `old-${index}`,
      type: "feat",
      name: legacy.nombres[0],
      flags: { [MOD]: { pf2e: { id: legacy.ids[0] }, huecoDote: index === 0 ? "1" : "3" } }
    })),
    ...extras
  ]
});

test("Claudia reúne Luchador Titánico e Improvisación no entrenada en Coloso Polímata de nivel 1", () => {
  const p = perfil("claudia");
  const plan = planificarMegaDote(personaje("Claudia", p), p);
  assert.equal(plan.ok, true);
  assert.equal(plan.nombre, "Coloso Polímata");
  assert.equal(plan.itemData.flags[MOD].huecoDote, "1");
  assert.equal(plan.itemData.flags[MOD].megaDon.nivel, 1);
  assert.equal(plan.itemData._id.length, 16);
  assert.deepEqual(plan.eliminar, ["old-0", "old-1"]);
  assert.equal(plan.itemData.flags[MOD].megaDon.legadoSnapshot.length, 2);
  assert.deepEqual(plan.itemData.flags[MOD].megaDon.legadoSnapshot.map(item => item._id), ["old-0", "old-1"]);
  assert.match(plan.itemData.system.description.value, /Aptitud versátil/);
  assert.match(plan.itemData.system.description.value, /Agarre de coloso/);
  assert.ok(plan.itemData.effects.some(effect => effect.transfer && effect.changes.some(change =>
    change.key === "system.attributes.encumbrance.multipliers.overall" && change.mode === 1 && change.value === "2"
  )), "Palanca poderosa duplica los umbrales de carga D&D");
  assert.doesNotMatch(plan.itemData.system.description.value, /PF2e|Pathfinder|Paizo/i);
});

test("Odonata reúne Esquiva ágil y Medicina natural en Guardiana del Brezal de nivel 1", () => {
  const p = perfil("odonata");
  const plan = planificarMegaDote(personaje("Odonata", p), p);
  assert.equal(plan.ok, true);
  assert.equal(plan.nombre, "Guardiana del Brezal");
  assert.equal(plan.itemData.flags[MOD].huecoDote, "1");
  assert.equal(plan.itemData.flags[MOD].megaDon.nivel, 1);
  assert.equal(plan.itemData._id.length, 16);
  assert.deepEqual(plan.eliminar, ["old-0", "old-1"]);
  assert.equal(plan.itemData.flags[MOD].megaDon.legadoSnapshot.length, 2);
  assert.deepEqual(plan.itemData.flags[MOD].megaDon.legadoSnapshot.map(item => item._id), ["old-0", "old-1"]);
  assert.match(plan.itemData.system.description.value, /Paso del junco/);
  assert.match(plan.itemData.system.description.value, /Herbolaria de campaña/);
  assert.match(plan.itemData.system.description.value, /Cataplasma experto/);
  assert.doesNotMatch(plan.itemData.system.description.value, /PF2e|Pathfinder|Paizo/i);
});

test("la migración no ocupa nivel 3 y deja vacía esa casilla", () => {
  const p = perfil("claudia");
  const plan = planificarMegaDote(personaje("Claudia", p), p);
  assert.equal(plan.ok, true);
  assert.equal(plan.itemData.flags[MOD].huecoDote, "1");
  assert.deepEqual(plan.eliminar, ["old-0", "old-1"]);
  assert.equal(plan.itemData.flags[MOD].megaDon.legadoSnapshot.length, 2);
  assert.deepEqual(plan.itemData.flags[MOD].megaDon.legadoSnapshot.map(item => item._id), ["old-0", "old-1"]);
  assert.notEqual(plan.itemData.flags[MOD].huecoDote, "3");
});

test("no toca la ficha si hay otra dote distinta ocupando nivel 1 o 3", () => {
  const p = perfil("odonata");
  const conflicto = {
    id: "otra",
    type: "feat",
    name: "Otra elección",
    flags: { [MOD]: { huecoDote: "3" } }
  };
  const plan = planificarMegaDote(personaje("Odonata", p, [conflicto]), p);
  assert.equal(plan.ok, false);
  assert.equal(plan.reason, "hueco-ocupado");
  assert.deepEqual(plan.conflictos, ["Otra elección"]);
});

test("la migración es idempotente y no vuelve a crear un mega-don ya asignado", () => {
  const p = perfil("claudia");
  const actor = personaje("Claudia", p);
  actor.items.push({
    id: "already",
    type: "feat",
    name: "Coloso Polímata",
    flags: { [MOD]: { megaDon: { id: "coloso-polimata" }, doteOriginal: { id: "coloso-polimata" } } }
  });
  const plan = planificarMegaDote(actor, p);
  assert.deepEqual(plan, { ok: false, reason: "ya-migrado" });
});

test("no migra por un nombre de actor diferente ni si falta una elección heredada", () => {
  const p = perfil("odonata");
  assert.equal(planificarMegaDote(personaje("Odonata II", p), p).reason, "actor-no-coincide");
  const incompleto = personaje("Odonata", p);
  incompleto.items.pop();
  assert.equal(planificarMegaDote(incompleto, p).reason, "falta-beneficio-heredado");
});


test("al deshacer una migración se restauran solo los Items antiguos que falten", () => {
  const p = perfil("claudia");
  const plan = planificarMegaDote(personaje("Claudia", p), p);
  const actor = { items: [plan.itemData, plan.itemData.flags[MOD].megaDon.legadoSnapshot[0]] };
  const pendientes = documentosLegadoPendientes(actor, plan.itemData);
  assert.equal(pendientes.length, 1);
  assert.equal(pendientes[0]._id, "old-1");
  actor.items.push(pendientes[0]);
  assert.deepEqual(documentosLegadoPendientes(actor, plan.itemData), [], "no debe duplicar un Item ya restaurado");
});
