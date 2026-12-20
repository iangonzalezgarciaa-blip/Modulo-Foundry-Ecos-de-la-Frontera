import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "mirada-intimidante");

test("la etapa 48 completa Mirada intimidante sin duplicar su ficha D&D", () => {
  assert.ok(catalog.version >= 48);
  assert.ok(catalog.etapa >= 48);
  assert.equal(catalog.dotes.length, 119);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e03x000000000026");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.version, 4);
  assert.equal(feat.nivel, 1);
  assert.equal(feat.categoria, "skill");
  assert.deepEqual(feat.req.pericias, [{skill:"itm",rango:1}]);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("Mirada intimidante permite amenazar mediante señales visuales sin idioma común", () => {
  assert.equal(feat.regla.tipo, "intimidacion-visual");
  assert.equal(feat.regla.ambito, "amenazas no verbales a una criatura que pueda verte");
  assert.match(feat.descripcion, /advertencia visual/i);
  assert.match(feat.descripcion, /demostración silenciosa de fuerza/i);
  assert.match(feat.descripcion, /aunque el objetivo no comparta tu idioma/i);
  assert.match(feat.descripcion, /pueda verte/i);
  assert.match(feat.descripcion, /comprenda que lo estás amenazando/i);
});

test("la amenaza visual no impone miedo ni sustituye instrucciones complejas", () => {
  assert.equal(feat.regla.limite, "no transmite instrucciones ni supera inmunidad al miedo");
  assert.match(feat.descripcion, /no transmite palabras/i);
  assert.match(feat.descripcion, /no impone la condición Asustado/i);
  assert.match(feat.descripcion, /no sustituye una prueba que dependa de explicar una amenaza compleja/i);
});

test("Intimidating Glare queda cubierto sin ocultar dotes intimidantes vecinas", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"xQMz6eDgX75WX2ce",name:"Intimidating Glare"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"XFJiGllNZp8Xebda",name:"Intimidating Prowess"}), false);
});
