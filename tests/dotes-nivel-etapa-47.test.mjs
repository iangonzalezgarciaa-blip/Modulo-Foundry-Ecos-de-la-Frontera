import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "ojo-del-embustero");

test("la etapa 47 completa Ojo del embustero sin duplicar su ficha D&D", () => {
  assert.ok(catalog.version >= 47);
  assert.ok(catalog.etapa >= 47);
  assert.equal(catalog.dotes.length, 119);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e03x000000000074");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.version, 2);
  assert.equal(feat.nivel, 1);
  assert.equal(feat.categoria, "skill");
  assert.deepEqual(feat.req.pericias, [{skill:"dec",rango:1}]);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("Ojo del embustero sustituye Perspicacia por Engaño en diálogo bilateral", () => {
  assert.equal(feat.regla.tipo, "sustitucion-de-habilidad");
  assert.equal(feat.regla.habilidad, "dec");
  assert.equal(feat.regla.sustituye, "wis-ins");
  assert.equal(feat.regla.ambito, "detectar-mentira-deliberada-en-conversacion-bilateral");
  assert.ok(feat.regla.condiciones.includes("la afirmación se dirige directamente al personaje"));
  assert.ok(feat.regla.condiciones.includes("existe un diálogo bilateral"));
  assert.match(feat.descripcion, /prueba de Sabiduría \(Perspicacia\)/i);
  assert.match(feat.descripcion, /prueba de Carisma \(Engaño\) en su lugar/i);
});

test("Ojo del embustero conserva los límites de una conversación bilateral", () => {
  assert.ok(feat.regla.limites.includes("no analiza discursos unidireccionales"));
  assert.ok(feat.regla.limites.includes("no analiza textos ni mensajes de terceros"));
  assert.ok(feat.regla.limites.includes("no detecta omisiones ni engaños involuntarios"));
  assert.ok(feat.regla.limites.includes("no revela la verdad"));
  assert.match(feat.descripcion, /No sirve para analizar un discurso que solo escuchas/i);
  assert.match(feat.descripcion, /un texto escrito/i);
  assert.match(feat.descripcion, /una mentira transmitida por terceros/i);
  assert.match(feat.descripcion, /una omisión/i);
  assert.match(feat.descripcion, /tampoco revela cuál es la verdad/i);
});

test("Lie to Me queda cubierto sin ocultar dotes sociales vecinas", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"Dvz54d6aPhjsmUux",name:"Lie to Me"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"B6HbYsLBWb1RR6Fx",name:"Charming Liar"}), false);
});
