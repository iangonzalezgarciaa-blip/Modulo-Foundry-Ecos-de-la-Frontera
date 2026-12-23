import test from "node:test";
import assert from "node:assert/strict";
import { preguntarEtiqueta } from "../scripts/escenarios.js";

test("pregunta el lugar solo en escenas con cuadrícula y sin etiqueta", () => {
  assert.equal(preguntarEtiqueta({ grid: { type: 1 }, flags: {} }), true);
  assert.equal(preguntarEtiqueta({ grid: { type: 0 }, flags: {} }), false);
  assert.equal(preguntarEtiqueta({ grid: { type: 1 }, flags: { "ecos-frontera": { escenario: "cueva" } } }), false);
  assert.equal(preguntarEtiqueta(null), false);
});
