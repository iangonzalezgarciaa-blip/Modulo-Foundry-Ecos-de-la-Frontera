import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "lectura-labial");

test("la etapa 45 completa Lectura labial sin duplicar su ficha D&D", () => {
  assert.equal(catalog.version, 45);
  assert.equal(catalog.etapa, 45);
  assert.equal(catalog.dotes.length, 119);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e02x000000000025");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.version, 3);
  assert.equal(feat.nivel, 4);
  assert.equal(feat.categoria, "skill");
  assert.deepEqual(feat.req.pericias, [{skill:"prc",rango:1}]);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("Lectura labial funciona automáticamente cuando no hay presión", () => {
  assert.equal(feat.regla.tipo, "lectura-labial");
  assert.equal(feat.regla.alcance, "60 pies");
  assert.match(feat.regla.modalidadLibre, /automática/i);
  assert.match(feat.descripcion, /en tu tiempo libre y no hay presión, puedes leer sus labios automáticamente/i);
});

test("encuentros y lecturas difíciles requieren Sabiduría (Percepción)", () => {
  assert.equal(feat.regla.pruebaBajoPresion.prueba, "Sabiduría (Percepción)");
  assert.equal(feat.regla.pruebaBajoPresion.cd, "determinada por el DM según las circunstancias");
  assert.ok(feat.regla.pruebaBajoPresion.cuando.includes("durante un encuentro"));
  assert.match(feat.descripcion, /durante un encuentro/i);
  assert.match(feat.descripcion, /prueba de Sabiduría \(Percepción\)/i);
  assert.match(feat.descripcion, /habla muy deprisa/i);
  assert.match(feat.descripcion, /boca parcialmente oculta/i);
});

test("leer labios bajo presión ocupa atención pero no importa condiciones PF2e", () => {
  assert.match(feat.regla.pruebaBajoPresion.atencion, /ocupa la atención visual/i);
  assert.match(feat.descripcion, /mantener la vista en la boca del hablante/i);
  assert.match(feat.descripcion, /impide vigilar simultáneamente otros peligros/i);
  assert.deepEqual(feat.regla.noImpone, ["condición Fascinado","condición Desprevenido","penalizador a la CA"]);
  assert.match(feat.descripcion, /No impone condiciones ni reduce tu CA/i);
  assert.match(feat.descripcion, /no permite entender idiomas desconocidos/i);
  assert.match(feat.descripcion, /leer pensamientos/i);
});

test("Read Lips queda cubierto y no oculta dotes PF2e vecinas", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"yUuU9xyotrpwpTyC",name:"Read Lips"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"Dvz54d6aPhjsmUux",name:"Lie to Me"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"7LB00jkh6JaJr3vS",name:"Fascinating Performance"}), false);
});
