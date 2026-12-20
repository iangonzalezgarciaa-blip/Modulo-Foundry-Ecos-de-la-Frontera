import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "facsimil-de-campo");

test("la etapa 40 completa Facsímil de campo con IDs de catálogo y Foundry únicos", () => {
  assert.equal(catalog.version, 40);
  assert.equal(catalog.etapa, 40);
  assert.equal(catalog.dotes.length, 119);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e03x000000000119");
  assert.equal(feat.nivel, 4);
  assert.equal(feat.categoria, "skill");
  assert.deepEqual(feat.req.car, {});
  assert.deepEqual(feat.req.herramientasAlternativas, [[{tool:"alchemist",rango:1},{tool:"brewer",rango:1},{tool:"calligrapher",rango:1},{tool:"carpenter",rango:1},{tool:"cartographer",rango:1},{tool:"cobbler",rango:1},{tool:"cook",rango:1},{tool:"glassblower",rango:1},{tool:"jeweler",rango:1},{tool:"leatherworker",rango:1},{tool:"mason",rango:1},{tool:"painter",rango:1},{tool:"potter",rango:1},{tool:"smith",rango:1},{tool:"tinker",rango:1},{tool:"weaver",rango:1},{tool:"woodcarver",rango:1} ]]);
  assert.equal(feat.accion.tipo, "action");
  assert.equal(feat.accion.duracion, "1 minuto");
  assert.equal(feat.item.type, "feat");
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
});

test("el facsímil solo reproduce el aspecto exterior de un objeto pequeño", () => {
  assert.equal(feat.regla.tipo, "facsimil-mundano");
  assert.match(feat.descripcion, /dedicar 1 minuto/i);
  assert.match(feat.descripcion, /que quepa en una mano/i);
  assert.match(feat.descripcion, /silueta, tamaño y aspecto exterior/i);
  assert.match(feat.descripcion, /puede servir como señuelo o sustituto visual/i);
  assert.match(feat.descripcion, /no reproduce el material exacto, peso preciso, contenido/i);
});

test("el facsímil no funciona ni suplanta una prueba social", () => {
  assert.match(feat.descripcion, /no funciona como llave, herramienta, arma, moneda, documento, recipiente útil u objeto mágico/i);
  assert.match(feat.descripcion, /tampoco conserva el valor económico del original/i);
  assert.match(feat.descripcion, /quien examine el facsímil descubre que es una imitación improvisada/i);
  assert.match(feat.descripcion, /reconoce automáticamente que no es auténtico/i);
  assert.match(feat.descripcion, /no garantiza que alguien crea una mentira/i);
});

test("Craft Facsimile queda cubierto y fuentes vecinas no se ocultan", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"xLD9EmkEmT8hgwv7",name:"Craft Facsimile"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"tGIXuk0XeWmG04CX",name:"Survey Wildlife"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"voYr7ygVcWmlg1f4",name:"Crafter's Appraisal"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"IlOQuCQIhjJpig3S",name:"Quick Identification"}), false);
});
