import test from "node:test";
import assert from "node:assert/strict";
import { leerOverTime, esOverTimeInmovilizar, esInmovilizar, sinOverTime, avanzo, resultado } from "../scripts/inmovilizar-salvacion.js";

const OT = { key: "flags.midi-qol.OverTime", value: "turn end,label Hold Person (End of Turn),allowIncapacitated true,rollType save,saveAbility wis,saveDC $activity.dc,saveDamage nodamage,saveCount 1,saveMagic true,rollMode public" };

test("lee el OverTime de Midi", () => {
  const o = leerOverTime(OT.value);
  assert.equal(o.turn, "end");
  assert.equal(o.saveAbility, "wis");
  assert.equal(o.label, "Hold Person (End of Turn)");
  assert.equal(o.saveDC, "$activity.dc");
});
test("reconoce Inmovilizar persona y monstruo", () => {
  assert.ok(esOverTimeInmovilizar(OT, "Inmovilizar persona"));
  assert.ok(esOverTimeInmovilizar({ ...OT, value: OT.value.replace("Hold Person", "Hold Monster") }, "Otro"));
  assert.ok(esInmovilizar({ name: "Inmovilizar monstruo", changes: [] }));
  assert.ok(!esOverTimeInmovilizar({ ...OT, value: OT.value.replace("turn end", "turn start") }, "Inmovilizar persona"));
  assert.ok(!esInmovilizar({ name: "Veneno", changes: [{ key: "flags.midi-qol.OverTime", value: "turn end,label Veneno,rollType save" }] }));
});
test("quita solo el OverTime", () => {
  const otros = { key: "system.attributes.movement.walk", value: "0" };
  assert.deepEqual(sinOverTime([OT, otros], "Inmovilizar persona"), [otros]);
});
test("solo cuenta el avance del combate", () => {
  assert.ok(avanzo({ round: 2, turn: 1 }, { round: 2, turn: 2 }));
  assert.ok(avanzo({ round: 2, turn: 4 }, { round: 3, turn: 0 }));
  assert.ok(!avanzo({ round: 2, turn: 2 }, { round: 2, turn: 1 }));
});
test("resultado contra la CD", () => {
  assert.equal(resultado(14, 14).supera, true);
  assert.equal(resultado(13, 14).supera, false);
  assert.equal(resultado(13, null).supera, null);
});
