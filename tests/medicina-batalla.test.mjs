import test from "node:test";
import assert from "node:assert/strict";
import { resultadoMedicinaBatalla, bloqueoMedicinaBatallaActivo } from "../scripts/dotes-habilidad.js";

test("Primeros auxilios tácticos compara la prueba de Medicina con su CD sin grados de éxito", () => {
  assert.deepEqual(resultadoMedicinaBatalla(11, 12), { exito: false, dados: 0 });
  assert.deepEqual(resultadoMedicinaBatalla(12, 12), { exito: true, dados: 1 });
  assert.deepEqual(resultadoMedicinaBatalla(12, 12, 1), { exito: true, dados: 1 });
  assert.deepEqual(resultadoMedicinaBatalla(11, 12, 20), { exito: false, dados: 0 });
});

test("el paciente no puede repetir Primeros auxilios tácticos hasta completar un Descanso Largo", () => {
  assert.equal(bloqueoMedicinaBatallaActivo({ usada: true, version: 2 }), true);
  assert.equal(bloqueoMedicinaBatallaActivo({ sanadorA: 1000 }), true);
  assert.equal(bloqueoMedicinaBatallaActivo(false), false);
  assert.equal(bloqueoMedicinaBatallaActivo({}), false);
});
