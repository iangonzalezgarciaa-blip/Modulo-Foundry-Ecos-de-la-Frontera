import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "guardado-discreto");

test("la etapa 42 completa Guardado discreto sin crear una dote duplicada", () => {
  assert.equal(catalog.version, 42);
  assert.equal(catalog.etapa, 42);
  assert.equal(catalog.dotes.length, 119);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.item._id, "e03x000000000069");
  assert.equal(feat.nivel, 1);
  assert.equal(feat.categoria, "skill");
  assert.deepEqual(feat.req.pericias, [{skill:"slt",rango:1}]);
  assert.deepEqual(feat.req.car, {dex:13});
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.tamanoMaximo, "tiny");
  assert.equal(feat.regla.resultadoMinimoDado, 10);
  assert.equal(feat.regla.resultadoMinimoDadoConPericia, 15);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("el resultado mínimo solo protege frente a observadores pasivos", () => {
  assert.match(feat.descripcion, /resultado del d20 inferior a 10 como un 10/i);
  assert.match(feat.descripcion, /resultado inferior a 15 como un 15/i);
  assert.match(feat.descripcion, /Pericia en Juego de manos/i);
  assert.match(feat.descripcion, /registra activamente/i);
  assert.match(feat.descripcion, /te observa mientras ocultas el objeto/i);
  assert.match(feat.descripcion, /no vuelve invisible el objeto/i);
  assert.match(feat.descripcion, /no evita la detección mágica/i);
});

test("Experienced Smuggler queda cubierto sin ocultar una fuente de mecánica distinta", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"t3btih0O5RUwWynt",name:"Experienced Smuggler"}), true);
  assert.equal(esFeatPF2eYaConvertido({_id:"B9cQLRHtXoLlF0iR",name:"Concealing Legerdemain"}), false);
  assert.equal(esFeatPF2eYaConvertido({_id:"gUqvezs2zzoTXFAI",name:"Group Coercion"}), true);
});
