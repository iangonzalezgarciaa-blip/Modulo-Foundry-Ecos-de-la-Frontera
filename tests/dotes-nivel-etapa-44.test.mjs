import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "rastros-del-entorno");

test("la etapa 44 completa Rastros del entorno sin crear una ficha duplicada", () => {
  assert.ok(catalog.version >= 44);
  assert.ok(catalog.etapa >= 44);
  assert.equal(catalog.dotes.length, 119);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e03x000000000077");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.version, 2);
  assert.equal(feat.item.type, "feat");
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("la inspección inicial mantiene duración, alcance, CD y frecuencia", () => {
  assert.equal(feat.regla.tipo, "reconocimiento-rastros-naturales");
  assert.equal(feat.regla.duracion, "10 minutos");
  assert.equal(feat.regla.alcancePies, 300);
  assert.equal(feat.regla.prueba, "Sabiduría (Supervivencia)");
  assert.equal(feat.regla.cd, 13);
  assert.equal(feat.regla.frecuencia, "una vez por área cada 24 horas");
  assert.match(feat.descripcion, /10 minutos/i);
  assert.match(feat.descripcion, /Sabiduría \(Supervivencia\) CD 13/i);
});

test("la segunda prueba aplica −2 salvo con Pericia en Supervivencia", () => {
  assert.equal(feat.regla.pruebaConocimiento.tipo, "interpretacion-de-indicios");
  assert.equal(feat.regla.pruebaConocimiento.requisito, "primeraPruebaExitosa");
  assert.equal(feat.regla.pruebaConocimiento.penalizadorResultado, -2);
  assert.equal(feat.regla.pruebaConocimiento.sinPenalizadorCon, "Pericia en Supervivencia");
  assert.match(feat.regla.pruebaConocimiento.prueba, /habilidad apropiadas/i);
  assert.match(feat.descripcion, /segunda prueba de conocimiento apropiada/i);
  assert.match(feat.descripcion, /penalizador de −2 al resultado total/i);
  assert.match(feat.descripcion, /Pericia en Supervivencia/i);
  assert.match(feat.descripcion, /fallarla no elimina la información obtenida con la inspección inicial/i);
  assert.ok(feat.descripcion.indexOf("Con un éxito") < feat.descripcion.indexOf("Después de superar esta inspección"));
  assert.ok(feat.descripcion.indexOf("Después de superar esta inspección") < feat.descripcion.indexOf("La información debe limitarse"));
});

test("la segunda prueba no revela datos que los indicios no permitan sostener", () => {
  assert.match(feat.descripcion, /no revela automáticamente el número de criaturas/i);
  assert.match(feat.descripcion, /especie o identidad exacta/i);
  assert.match(feat.descripcion, /posición actual/i);
  assert.match(feat.descripcion, /ni si siguen en la zona/i);
  assert.match(feat.descripcion, /información debe limitarse a lo que permitan los indicios observables/i);
});

test("Survey Wildlife y Predict Weather quedan cubiertos sin ocultar dotes PF2e vecinas", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"tGIXuk0XeWmG04CX",name:"Survey Wildlife"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"BocFD2KV0qgUC76x",name:"Additional Lore"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"Peyf3L7c9esRTsgR",name:"Predict Weather"}), true);
});
