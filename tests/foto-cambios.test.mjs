import test from "node:test";
import assert from "node:assert/strict";
import { fotoCambios } from "../scripts/subir-pnj.js";

test("Deshacer de Nivel PNJ guarda la CA anterior también en Foundry 14", () => {
  const c = [{ key: "system.attributes.ac.bonus", value: "+1" }];
  assert.deepEqual(fotoCambios({ system: { changes: c } }), { "system.changes": c });
  assert.deepEqual(fotoCambios({ changes: c }), { changes: c });
});
