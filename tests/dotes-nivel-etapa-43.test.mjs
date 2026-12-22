import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "interprete-acrobatico");

test("la etapa 43 completa Intérprete acrobático sin crear una segunda ficha", () => {
  assert.ok(catalog.version >= 43);
  assert.ok(catalog.etapa >= 43);
  assert.ok(catalog.dotes.length >= 119);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e03x000000000005");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.version, 4);
  assert.equal(feat.nivel, 1);
  assert.equal(feat.categoria, "skill");
  assert.deepEqual(feat.req.pericias, [{skill:"acr",rango:1}]);
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.por, "Acrobacias");
  assert.equal(feat.regla.bonificadorSiTieneCompetenciaEnInterpretacion, 1);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("el +1 solo se aplica si también tiene competencia en Interpretación", () => {
  assert.match(feat.descripcion, /prueba de Destreza \(Acrobacias\) en lugar de Carisma \(Interpretación\)/i);
  assert.match(feat.descripcion, /si también tienes competencia en Interpretación, suma \+1/i);
  assert.match(feat.descripcion, /solo se aplica a la actuación acrobática/i);
  assert.match(feat.descripcion, /no se aplica a discursos, música, actuación dramática/i);
});

test("Acrobatic Performer y Bon Mot quedan cubiertos sin ocultar fuentes vecinas", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"f0faBEUPtspdutKx",name:"Acrobatic Performer"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"0N8TtGSk5enoLBZ8",name:"Eye for Numbers"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"xqAdXRd2gSQcqp5E",name:"Impressive Performance"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"0GF2j54roPFIDmXf",name:"Bon Mot"}), true);
});
