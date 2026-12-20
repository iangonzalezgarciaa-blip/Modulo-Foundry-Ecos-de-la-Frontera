import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "descenso-amortiguado");

test("la etapa 49 completa Descenso amortiguado sin duplicar su ficha D&D", () => {
  assert.ok(catalog.version >= 49);
  assert.ok(catalog.etapa >= 49);
  assert.equal(catalog.dotes.length, 119);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e02x000000000001");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.version, 3);
  assert.equal(feat.nivel, 1);
  assert.equal(feat.categoria, "skill");
  assert.deepEqual(feat.req.pericias, [{skill:"acr",rango:1}]);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("Descenso amortiguado reduce la distancia efectiva de cada caída", () => {
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.tipo, "reduccion-distancia-caida");
  assert.equal(feat.regla.distanciaBasePies, 10);
  assert.equal(feat.regla.distanciaConPericiaPies, 25);
  assert.equal(feat.regla.condicionPericia, "Pericia en Acrobacias");
  assert.equal(feat.regla.frecuencia, "pasiva; cada caída");
  assert.equal(feat.regla.distanciaEfectivaMinimaPies, 0);
  assert.match(feat.descripcion, /10 pies menor/i);
  assert.match(feat.descripcion, /Pericia en Acrobacias/i);
  assert.match(feat.descripcion, /25 pies en lugar de 10/i);
  assert.match(feat.descripcion, /se aplica en cada caída/i);
});

test("el beneficio no consume Reacción ni usos y no evita otras consecuencias", () => {
  assert.equal(feat.accion.tipo, "passive");
  assert.match(feat.descripcion, /no consume una Reacción/i);
  assert.match(feat.descripcion, /ni tiene usos por descanso/i);
  assert.ok(feat.regla.noAfecta.includes("no evita que la criatura caiga"));
  assert.ok(feat.regla.noAfecta.includes("no elimina consecuencias adicionales adjudicadas por el DM"));
  assert.match(feat.descripcion, /no evita que caigas/i);
  assert.match(feat.descripcion, /no cambia tu posición final/i);
  assert.match(feat.descripcion, /ni elimina daño o efectos adicionales/i);
});

test("Cat Fall queda cubierto sin ocultar dotes de salto vecinas", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"LQw0yIMDUJJkq1nD",name:"Cat Fall"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"HJYQlmGTdtyGWr6a",name:"Powerful Leap"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"ZBhvJ9O8MvBFAlhq",name:"Quick Jump"}), false);
});
