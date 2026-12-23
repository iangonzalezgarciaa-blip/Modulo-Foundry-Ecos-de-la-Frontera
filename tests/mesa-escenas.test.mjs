import test from "node:test";
import assert from "node:assert/strict";
import { cambiosEncuentro, debeEstabilizar, filaMesa, textoEncuentro } from "../scripts/mesa-escenas.js";

const ficha = (id, hidden, flags) => ({ id, hidden, flags: { "ecos-frontera": flags } });

test("saltar oculta solo las fichas del encuentro y deshacer restaura", () => {
  const fichas = [ficha("a", false, { encuentro: "A1" }), ficha("b", false, { encuentro: "A2" }), ficha("c", true, { encuentro: "A1" })];
  const saltar = cambiosEncuentro(fichas, "A1", "saltar");
  assert.deepEqual(saltar, [{ _id: "a", hidden: true, "flags.ecos-frontera.ocultoAntes": false }]);
  const despues = [ficha("a", true, { encuentro: "A1", ocultoAntes: false })];
  assert.deepEqual(cambiosEncuentro(despues, "A1", "deshacer"), [{ _id: "a", hidden: false, "flags.ecos-frontera.ocultoAntes": null }]);
});

test("la fila trae revertir en escenas y encuentros, y escapa el nombre", () => {
  assert.match(filaMesa("Escena", "abc", "Telón"), /data-ecos-mesa="volver"/);
  assert.match(filaMesa("Encuentro", "A1", "<x>"), /&lt;x&gt;/);
  assert.match(filaMesa("Encuentro", "A1", "x"), /data-ecos-mesa="deshacer"/);
});

test("no letal solo estabiliza personajes caídos en escenas marcadas", () => {
  const base = { noLetal: true, tipo: "character", pg: 0, exitos: 0 };
  assert.equal(debeEstabilizar(base), true);
  for (const x of [{ noLetal: false }, { tipo: "npc" }, { pg: 4 }, { exitos: 3 }]) assert.equal(debeEstabilizar({ ...base, ...x }), false);
});

test("sin cambios distingue fichas ya ocultas de encuentro sin fichas", () => {
  assert.match(textoEncuentro("A1", "saltar", 0, 4), /ya estaban ocultas/);
  assert.match(textoEncuentro("A1", "revelar", 0, 4), /ya estaban visibles/);
  assert.match(textoEncuentro("A1", "deshacer", 0, 4), /nada que deshacer/);
  assert.match(textoEncuentro("A1", "saltar", 0, 0), /no hay fichas marcadas/);
  assert.match(textoEncuentro("A1", "revelar", 1, 4), /revelado: 1 ficha\./);
  assert.match(textoEncuentro("A1", "saltar", 4, 4), /saltado \(fichas ocultas\): 4 fichas\./);
});
