import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "aprovechamiento-de-la-presa");

test("la etapa 39 incorpora Aprovechamiento de la presa con IDs únicos", () => {
  assert.equal(catalog.version, 39);
  assert.equal(catalog.etapa, 39);
  assert.equal(catalog.dotes.length, 118);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e03x000000000118");
  assert.equal(feat.nivel, 1);
  assert.equal(feat.categoria, "skill");
  assert.deepEqual(feat.req.pericias, [{skill:"sur",rango:1}]);
  assert.deepEqual(feat.req.car, {});
  assert.equal(feat.requisitosTexto, "Competencia en Supervivencia.");
  assert.equal(feat.item.type, "feat");
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
});

test("la dote aprovecha una presa grande y reciente una sola vez", () => {
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.accion.duracion, "1 hora");
  assert.equal(feat.accion.frecuencia, "una vez por cadáver");
  assert.equal(feat.regla.tipo, "aprovechar-carne-presa");
  assert.equal(feat.regla.tamañoMinimo, "Grande");
  assert.equal(feat.regla.antiguedadMaximaHoras, 24);
  assert.match(feat.descripcion, /bestia de tamaño Grande o superior/i);
  assert.match(feat.descripcion, /últimas 24 horas/i);
  assert.match(feat.descripcion, /1 hora/i);
  assert.match(feat.descripcion, /criatura Mediana adicional durante un día/i);
  assert.match(feat.descripcion, /una vez por cadáver/i);
});

test("la carne no crea recursos extra ni sustituye otras reglas de aprovechamiento", () => {
  assert.match(feat.descripcion, /no vuelve comestible una carne venenosa, contaminada o deteriorada/i);
  assert.match(feat.descripcion, /no conserva los alimentos más allá de lo normal/i);
  assert.match(feat.descripcion, /tampoco extrae materiales valiosos, componentes de fabricación ni trofeos especiales/i);
  assert.ok(feat.regla.limites.length >= 5);
  const forager = catalog.dotes.find(item => item.id === "recolector-eficiente");
  assert.ok(forager);
  assert.equal(forager.regla.tipo, "forrajeo-doble");
});

test("All of the Animal queda cubierto sin ocultar fuentes distintas o conversiones mágicas pendientes", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"gnH9SpdNQegDqIar",name:"All of the Animal"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"tGIXuk0XeWmG04CX",name:"Survey Wildlife"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"voYr7ygVcWmlg1f4",name:"Crafter's Appraisal"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"IlOQuCQIhjJpig3S",name:"Quick Identification"}), false);
});
