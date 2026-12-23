import test from "node:test";
import assert from "node:assert/strict";
import { ataquesPorAccion, aplicarCambio, turnoVacio, bloqueadoPorTurno } from "../scripts/turno-tracker.js";

const actor = (...items) => ({ items });
const rasgo = (identifier, name = identifier, desc = "") => ({ type: "feat", name, system: { identifier, description: { value: desc } } });

test("ataques por acción: sin rasgo 1, Ataque Extra 2, guerrero 11 y 20", () => {
  assert.equal(ataquesPorAccion(actor()), 1);
  assert.equal(ataquesPorAccion(actor(rasgo("extra-attack", "Ataque Extra"))), 2);
  assert.equal(ataquesPorAccion(actor(rasgo("extra-attack"), rasgo("two-extra-attacks"))), 3);
  assert.equal(ataquesPorAccion(actor(rasgo("three-extra-attacks"))), 4);
  assert.equal(ataquesPorAccion(actor(rasgo("", "Multiataque", "<p>La bestia hace tres ataques de Desgarrar.</p>"))), 3);
  assert.equal(ataquesPorAccion(actor(rasgo("", "Multiattack", "<p>It makes two attacks.</p>"))), 2);
});

test("atacar gasta la Acción y deja disponibles los ataques que faltan", () => {
  let t = aplicarCambio(turnoVacio(1, 0), { op: "atacar", total: 3 });
  assert.equal(t.accion, true); assert.equal(t.ataques, 2);
  assert.equal(bloqueadoPorTurno(t, "accion", { ataque: true }), false);
  assert.equal(bloqueadoPorTurno(t, "accion", { ataque: false }), true);
  t = aplicarCambio(aplicarCambio(t, { op: "atacar", total: 3 }), { op: "atacar", total: 3 });
  assert.equal(t.ataques, 0);
  assert.equal(bloqueadoPorTurno(t, "accion", { ataque: true }), true);
});

test("si la Acción se gastó en otra cosa, atacar no regala ataques y alternar limpia", () => {
  let t = aplicarCambio(turnoVacio(1, 0), { op: "gastar", clave: "accion" });
  assert.equal(aplicarCambio(t, { op: "atacar", total: 2 }).ataques, 0);
  t = aplicarCambio(aplicarCambio(turnoVacio(1, 0), { op: "atacar", total: 2 }), { op: "alternar", clave: "accion" });
  assert.equal(t.accion, false); assert.equal(t.ataques, 0);
});
