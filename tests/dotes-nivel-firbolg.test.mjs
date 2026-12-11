import test from "node:test";
import assert from "node:assert/strict";
import { slugsAscendencia, NOMBRE_ASC } from "../scripts/dotes-nivel.js";

test("Firbolg usa correspondencia exacta y no se convierte en Goliat ni Leshy", () => {
  const porId = slugsAscendencia({ raza: { identifier: "firbolg", name: "Firbolg" } });
  const porNombre = slugsAscendencia({ raza: { identifier: "", name: "Firbolg" } });
  assert.deepEqual(porId, ["firbolg"]);
  assert.deepEqual(porNombre, ["firbolg"]);
  assert.equal(porId.includes("jotunborn"), false);
  assert.equal(porId.includes("leshy"), false);
  assert.equal(NOMBRE_ASC.firbolg, "Firbolg");
});
