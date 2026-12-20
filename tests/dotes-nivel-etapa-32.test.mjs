import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contextoDe, evaluarDote } from "../scripts/dotes-nivel.js";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const ids = ["auxiliar-de-armaduras", "charlatan-arcano", "etiqueta-cortesana"];
const feats = Object.fromEntries(ids.map(id => [id, catalog.dotes.find(item => item.id === id)]));

function actorBase({ athletics = 0, deception = 0, history = 0 } = {}) {
  const values = { ath: athletics, dec: deception, his: history };
  const skillIds = ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"];
  const skills = Object.fromEntries(skillIds.map(id => [id, { value: values[id] ?? 0 }]));
  const abilities = Object.fromEntries(["str","dex","con","int","wis","cha"].map(id => [id, { value: 13 }]));
  return {
    name: "Personaje de prueba",
    system: { details: { level: 9 }, skills, abilities, attributes: { prof: 4 }, traits: { languages: { value: ["common"] } } },
    items: [],
    flags: {}
  };
}

test("la etapa 32 añade tres dotes nuevas y mantiene sincronizados catálogo y documentos Foundry", () => {
  assert.ok(catalog.version >= 32);
  assert.ok(catalog.etapa >= 32);
  assert.ok(catalog.dotes.length >= 109);
  assert.equal(new Set(catalog.dotes.map(feat => feat.id)).size, catalog.dotes.length);

  for (const id of ids) {
    const feat = feats[id];
    assert.ok(feat, "falta la dote " + id);
    assert.equal(feat.categoria, "skill");
    assert.equal(feat.nivel, 1);
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, id);
    assert.equal(feat.item.type, "feat");
  }
});

test("Auxiliar de armaduras exige Atletismo competente y no aparece como dote general", () => {
  const feat = feats["auxiliar-de-armaduras"];
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ athletics: 1 }))).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase())).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 2 }, contextoDe(actorBase({ athletics: 1 }))).fuera, true);
  assert.match(feat.descripcion, /reduces a la mitad el tiempo normal/i);
  assert.match(feat.descripcion, /no funciona en combate/i);
});

test("Charlatán arcano exige Engaño competente y no altera el funcionamiento de los conjuros", () => {
  const feat = feats["charlatan-arcano"];
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ deception: 1 }))).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase())).ok, false);
  assert.match(feat.descripcion, /Perspicacia.*pasiva/i);
  assert.match(feat.descripcion, /Tampoco te concede capacidad para lanzar/i);
  assert.match(feat.descripcion, /modifica los componentes/i);
});

test("Etiqueta cortesana exige Historia competente y limita su efecto a protocolo nobiliario", () => {
  const feat = feats["etiqueta-cortesana"];
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ history: 1 }))).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase())).ok, false);
  assert.match(feat.descripcion, /ventaja en las pruebas de Inteligencia \(Historia\)/i);
  assert.match(feat.descripcion, /no te concede un título/i);
});

test("la fuente PF2e de las tres dotes nuevas queda oculta para evitar elecciones duplicadas", () => {
  assert.equal(esFeatPF2eYaConvertido({ _id: "Lc4dJZivRwU3QEmT", name: "Armor Assist" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "lQs2i9L09MQiZSPC", name: "Charlatan" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "JtjnFsOToBLnSRO9", name: "Courtly Graces" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "unconverted-example", name: "An unrelated feat" }), false);
});
