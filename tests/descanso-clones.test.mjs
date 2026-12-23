import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const fuente = fs.readFileSync(new URL("../scripts/verbe.js", import.meta.url), "utf8");

test("tras descansar, los clones se sincronizan en la cola del creador, después de recargarlo", () => {
  const trozo = fuente.slice(fuente.indexOf('Hooks.on("dnd5e.restCompleted"'), fuente.indexOf('sistema.gancho("antesDadoDeGolpe"'));
  assert.match(trozo, /enSerie\(claveActor\(actor\), \(\) => sincronizarGrupoTrasDescanso\(actor\)\)/);
  assert.match(trozo, /\.finally\(\(\) => DESCANSO_CLON_PENDIENTE\.delete/);
});
