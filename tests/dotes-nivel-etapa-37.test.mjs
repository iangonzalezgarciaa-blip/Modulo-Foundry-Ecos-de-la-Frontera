import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "remiendo-provisional");

test("la etapa 37 incorpora Remiendo provisional y conserva IDs únicos", () => {
  assert.ok(catalog.version >= 37);
  assert.ok(catalog.etapa >= 37);
  assert.ok(catalog.dotes.length >= 117);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.nivel, 4);
  assert.equal(feat.categoria, "general");
  assert.equal(feat.accion.tipo, "action");
  assert.equal(feat.item.type, "feat");
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
});

test("Remiendo provisional no exige competencia ni herramientas especializadas", () => {
  assert.deepEqual(feat.req.pericias, []);
  assert.equal(feat.req.herramientas, undefined);
  assert.equal(feat.req.herramientasAlternativas, undefined);
  assert.match(feat.requisitosTexto, /Ninguno/i);
  assert.match(feat.descripcion, /una mano libre/i);
  assert.match(feat.descripcion, /materiales improvisados adecuados/i);
});

test("el remiendo es temporal y no restaura el objeto ni sus propiedades", () => {
  assert.equal(feat.regla.tipo, "remiendo-temporal-de-objeto");
  assert.equal(feat.regla.accion, "una acción");
  assert.equal(feat.regla.duracion, "hasta que el objeto reciba daño de nuevo o sea reparado normalmente");
  assert.match(feat.descripcion, /recupera temporalmente su función mundana básica/i);
  assert.match(feat.descripcion, /no restaura puntos de golpe/i);
  assert.match(feat.descripcion, /ni repone componentes que falten/i);
  assert.match(feat.descripcion, /objeto destruido o reducido a 0 puntos de golpe/i);
  assert.match(feat.descripcion, /no funciona con objetos mágicos/i);
});

test("la conversión se oculta y Crafter's Appraisal sigue pendiente", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"xT593tHyPkumPuzz",name:"Improvised Repair"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"voYr7ygVcWmlg1f4",name:"Crafter's Appraisal"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"IlOQuCQIhjJpig3S",name:"Quick Identification"}), false);
});
