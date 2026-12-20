import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "examen-forense");

test("la etapa 38 completa Forensic Acumen sin crear una dote duplicada", () => {
  assert.equal(catalog.version, 38);
  assert.equal(catalog.etapa, 38);
  assert.equal(catalog.dotes.length, 117);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e03x000000000071");
  assert.equal(feat.nivel, 4);
  assert.equal(feat.categoria, "skill");
  assert.deepEqual(feat.req.pericias, [{skill:"med",rango:1}]);
  assert.deepEqual(feat.req.car, {wis:13});
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("Examen forense permite un examen de cinco minutos y un seguimiento inmediato", () => {
  assert.equal(feat.accion.tipo, "action");
  assert.equal(feat.accion.duracion, "5 minutos");
  assert.equal(feat.accion.frecuencia, "una vez por cadáver");
  assert.equal(feat.regla.prueba, "Sabiduría (Medicina)");
  assert.equal(feat.regla.cd, 15);
  assert.equal(feat.regla.bonificadorSeguimiento, 2);
  assert.match(feat.descripcion, /5 minutos/i);
  assert.match(feat.descripcion, /prueba de seguimiento/i);
  assert.match(feat.descripcion, /bonificador de \+2/i);
  assert.match(feat.descripcion, /qué característica y habilidad son pertinentes/i);
});

test("la inferencia forense sigue limitada por las pruebas y no revela datos automáticos", () => {
  assert.match(feat.descripcion, /no revela automáticamente el arma, veneno, enfermedad o responsable exactos/i);
  assert.match(feat.descripcion, /tampoco determina la hora exacta de muerte/i);
  assert.match(feat.descripcion, /causas mágicas sin evidencia adicional/i);
  assert.match(feat.descripcion, /cuerpo alterado, incompleto o deteriorado/i);
  assert.ok(feat.regla.limites.length >= 4);
});

test("Forensic Acumen queda oculto como conversión y las identificaciones mágicas siguen pendientes", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"Ws9JlysHcFoz6WAQ",name:"Forensic Acumen"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"voYr7ygVcWmlg1f4",name:"Crafter's Appraisal"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"IlOQuCQIhjJpig3S",name:"Quick Identification"}), false);
});
