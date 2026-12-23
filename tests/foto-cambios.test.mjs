import test from "node:test";
import assert from "node:assert/strict";
import { fotoCambios } from "../scripts/subir-pnj.js";

test("Deshacer de Nivel PNJ guarda la CA anterior también en Foundry 14", () => {
  const c = [{ key: "system.attributes.ac.bonus", value: "+1" }];
  assert.deepEqual(fotoCambios({ system: { changes: c } }), { "system.changes": c });
  assert.deepEqual(fotoCambios({ changes: c }), { changes: c });
});

test("un efecto igual en formato 14 no se vuelve a escribir", async () => {
  const { mismosCambios } = await import("../scripts/compat.js");
  assert.equal(mismosCambios([{ key: "a", type: "add", value: "1", priority: 20 }], [{ key: "a", mode: 2, value: "1" }]), true);
  assert.equal(mismosCambios([{ key: "a", type: "override", value: "1" }], [{ key: "a", mode: 2, value: "1" }]), false);
});
