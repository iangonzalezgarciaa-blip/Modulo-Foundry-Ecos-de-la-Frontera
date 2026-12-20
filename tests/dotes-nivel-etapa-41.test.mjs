import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "intimidacion-colectiva");

test("la etapa 41 registra Group Coercion sin duplicar Intimidación colectiva", () => {
  assert.equal(catalog.version, 41);
  assert.equal(catalog.etapa, 41);
  assert.equal(catalog.dotes.length, 119);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e03x000000000020");
  assert.equal(feat.nivel, 4);
  assert.equal(feat.categoria, "skill");
  assert.deepEqual(feat.req.pericias, [{skill:"itm",rango:1}]);
  assert.deepEqual(feat.req.car, {cha:13});
  assert.equal(feat.accion.tipo, "action");
  assert.equal(feat.accion.duracion, "1 minuto");
  assert.equal(feat.regla.tipo, "intimidar-multiple");
  assert.equal(feat.regla.objetivos, "hasta tu bonificador de competencia");
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("la coacción se resuelve por separado y no controla a las criaturas", () => {
  assert.match(feat.descripcion, /hasta un número de criaturas igual a tu bonificador de competencia/i);
  assert.match(feat.descripcion, /el DM compara el resultado con la CD de cada objetivo por separado/i);
  assert.match(feat.descripcion, /no impone la condición Asustado/i);
  assert.match(feat.descripcion, /ni obliga a una criatura a obedecerte, huir o actuar contra sus intereses/i);
  const impression = catalog.dotes.find(item => item.id === "impresion-colectiva");
  assert.ok(impression);
  assert.notEqual(impression.regla.tipo, feat.regla.tipo);
});

test("Group Coercion se oculta como conversión y las otras equivalencias no cambian", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"gUqvezs2zzoTXFAI",name:"Group Coercion"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"t3btih0O5RUwWynt",name:"Experienced Smuggler"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"xLD9EmkEmT8hgwv7",name:"Craft Facsimile"}), true);
});
