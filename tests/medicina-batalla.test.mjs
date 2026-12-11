import test from "node:test";
import assert from "node:assert/strict";
import { resultadoMedicinaBatalla, bloqueoMedicinaBatallaActivo } from "../scripts/dotes-habilidad.js";

test("Medicina de batalla solo cura con prueba suficiente y resultado no natural 1", () => {
  assert.deepEqual(resultadoMedicinaBatalla(12, 14, 12), { exito: false, critico: false, dados: 0 });
  assert.deepEqual(resultadoMedicinaBatalla(12, 14, 1), { exito: false, critico: false, dados: 0 });
  assert.deepEqual(resultadoMedicinaBatalla(14, 14, 1), { exito: true, critico: false, dados: 1 });
  assert.deepEqual(resultadoMedicinaBatalla(14, 14, 9), { exito: true, critico: false, dados: 1 });
  assert.deepEqual(resultadoMedicinaBatalla(19, 14, 10), { exito: true, critico: true, dados: 2 });
  assert.deepEqual(resultadoMedicinaBatalla(14, 14, 20), { exito: true, critico: true, dados: 2 });
});

test("la inmunidad diaria se almacena por sanador", () => {
  const bloqueos = { a: 2000, b: 4000 };
  assert.equal(bloqueoMedicinaBatallaActivo(bloqueos, "a", 1500), true);
  assert.equal(bloqueoMedicinaBatallaActivo(bloqueos, "a", 2000), false);
  assert.equal(bloqueoMedicinaBatallaActivo(bloqueos, "b", 2000), true);
  assert.equal(bloqueoMedicinaBatallaActivo(bloqueos, "c", 2000), false);
});
