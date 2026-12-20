import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "pronostico-de-intemperie");

test("la etapa 46 completa Pronóstico de intemperie sin duplicar su ficha D&D", () => {
  assert.equal(catalog.version, 46);
  assert.equal(catalog.etapa, 46);
  assert.equal(catalog.dotes.length, 119);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e02x000000000010");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.version, 3);
  assert.equal(feat.nivel, 1);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("el pronóstico conserva observación, alcance y horizonte de D&D", () => {
  assert.equal(feat.accion.tipo, "action");
  assert.equal(feat.accion.duracion, "10 minutos");
  assert.equal(feat.accion.frecuencia, "una vez cada 24 horas");
  assert.equal(feat.regla.tipo, "pronostico-clima");
  assert.equal(feat.regla.prueba, "Sabiduría (Supervivencia)");
  assert.equal(feat.regla.cd, 15);
  assert.equal(feat.regla.alcance, "5 millas");
  assert.equal(feat.regla.duracion, "24 horas");
  assert.equal(feat.regla.frecuencia, "una vez cada 24 horas");
  assert.match(feat.descripcion, /10 minutos al aire libre/i);
  assert.match(feat.descripcion, /un radio de 5 millas/i);
  assert.match(feat.descripcion, /próximas 24 horas/i);
});

test("la dificultad cambia por visibilidad sin acumular ajustes", () => {
  assert.equal(feat.regla.ajustesCD.vistaDominante, -5);
  assert.equal(feat.regla.ajustesCD.visibilidadMuyDeficiente, 10);
  assert.match(feat.regla.ajustesCD.nota, /no acumules ambos ajustes/i);
  assert.match(feat.descripcion, /reducir la CD a 10/i);
  assert.match(feat.descripcion, /aumentarla a 25/i);
});

test("un pronóstico exitoso ayuda una sola vez a preparar la respuesta", () => {
  assert.equal(feat.regla.bonoPreparacion.valor, 1);
  assert.equal(feat.regla.bonoPreparacion.prueba, "Sabiduría (Supervivencia)");
  assert.equal(feat.regla.bonoPreparacion.usos, 1);
  assert.equal(feat.regla.bonoPreparacion.caducidad, "24 horas");
  assert.match(feat.descripcion, /bonificador de \+1/i);
  assert.match(feat.descripcion, /primera prueba de Sabiduría \(Supervivencia\)/i);
  assert.match(feat.descripcion, /no se acumula consigo mismo/i);
});

test("la adaptación binaria no predice magia ni genera pronósticos falsos por fallo", () => {
  assert.ok(feat.regla.noPredice.includes("fenómenos meteorológicos mágicos"));
  assert.ok(feat.regla.noPredice.includes("cambios provocados deliberadamente"));
  assert.ok(feat.regla.limites.some(x => /no obtienes un pronóstico fiable/.test(x)));
  assert.match(feat.descripcion, /Si fallas, no obtienes un pronóstico fiable/i);
  assert.match(feat.descripcion, /no proporciona información deliberadamente falsa/i);
  assert.match(feat.descripcion, /no permite predecir fenómenos meteorológicos mágicos/i);
});

test("Predict Weather queda cubierto sin ocultar otras dotes de habilidad", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"Peyf3L7c9esRTsgR",name:"Predict Weather"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"dZDmWXzZfIoBJ53Q",name:"Tame Animal"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"Dvz54d6aPhjsmUux",name:"Lie to Me"}), false);
});
