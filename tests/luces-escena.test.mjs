import test from "node:test";
import assert from "node:assert/strict";
import { oscuridadTrasPaso, porcentajeLuz } from "../scripts/luces-escena.js";

test("subir la luz baja la oscuridad sin salirse de 0 a 1", () => {
  assert.equal(oscuridadTrasPaso(0.2, 0.15), 0.05);
  assert.equal(oscuridadTrasPaso(0.05, 0.15), 0);
  assert.equal(oscuridadTrasPaso(0.95, -0.15), 1);
  assert.equal(oscuridadTrasPaso(1, 0.6), 0.4);
});

test("la luz se muestra en porcentaje", () => {
  assert.equal(porcentajeLuz(0.2), 80);
  assert.equal(porcentajeLuz(undefined), 100);
});
