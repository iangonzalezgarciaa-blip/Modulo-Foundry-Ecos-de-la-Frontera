import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contextoDe, evaluarDote } from "../scripts/dotes-nivel.js";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const ids = ["carterista", "sustraccion-sutil", "disfraz-rapido"];
const feats = Object.fromEntries(ids.map(id => [id, catalog.dotes.find(item => item.id === id)]));

function actorBase({ sleight = 0, deception = 0, dex = 10, taken = [] } = {}) {
  const values = { slt: sleight, dec: deception };
  const skillIds = ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"];
  const skills = Object.fromEntries(skillIds.map(id => [id, { value: values[id] ?? 0 }]));
  const abilities = Object.fromEntries(["str","dex","con","int","wis","cha"].map(id => [id, { value: id === "dex" ? dex : 13 }]));
  const items = taken.map(id => ({
    type: "feat",
    name: id,
    flags: { "ecos-frontera": { doteOriginal: { id } } }
  }));
  return {
    name: "Personaje de prueba",
    system: { details: { level: 9 }, skills, abilities, attributes: { prof: 4 }, traits: { languages: { value: ["common"] } } },
    items,
    flags: {}
  };
}

test("la etapa 33 añade tres dotes y conserva sincronizados catálogo y documentos Foundry", () => {
  assert.ok(catalog.version >= 33);
  assert.ok(catalog.etapa >= 33);
  assert.ok(catalog.dotes.length >= 112);
  assert.equal(new Set(catalog.dotes.map(feat => feat.id)).size, catalog.dotes.length);

  for (const id of ids) {
    const feat = feats[id];
    assert.ok(feat, "falta la dote " + id);
    assert.equal(feat.categoria, "skill");
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, id);
  }

  assert.equal(feats.carterista.nivel, 1);
  assert.equal(feats["sustraccion-sutil"].nivel, 4);
  assert.equal(feats["disfraz-rapido"].nivel, 4);
});

test("Carterista exige Juego de manos competente y limita el beneficio a objetos accesibles", () => {
  const feat = feats.carterista;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ sleight: 1 }))).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase())).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 2 }, contextoDe(actorBase({ sleight: 1 }))).fuera, true);
  assert.match(feat.descripcion, /tienes ventaja/i);
  assert.match(feat.descripcion, /objeto pequeño y accesible/i);
  assert.match(feat.descripcion, /no garantiza el éxito/i);
});

test("Sustracción sutil exige Carterista, Destreza 13 y Pericia en Juego de manos", () => {
  const feat = feats["sustraccion-sutil"];
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contextoDe(actorBase({ sleight: 2, dex: 13 }))).ok, false);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contextoDe(actorBase({ sleight: 2, dex: 13, taken: ["carterista"] }))).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contextoDe(actorBase({ sleight: 1, dex: 13, taken: ["carterista"] }))).ok, false);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contextoDe(actorBase({ sleight: 2, dex: 12, taken: ["carterista"] }))).ok, false);
  assert.match(feat.descripcion, /observadores distintos del objetivo/i);
  assert.match(feat.descripcion, /se reduce en 5/i);
  assert.match(feat.descripcion, /no se aplica a la criatura/i);
});

test("Disfraz rápido exige Pericia en Engaño y no crea capacidades mágicas", () => {
  const feat = feats["disfraz-rapido"];
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contextoDe(actorBase({ deception: 2 }))).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contextoDe(actorBase({ deception: 1 }))).ok, false);
  assert.match(feat.descripcion, /una décima parte/i);
  assert.match(feat.descripcion, /mínimo de 1 minuto/i);
  assert.match(feat.descripcion, /no cambia tu voz mediante magia/i);
});

test("las tres entradas PF2e originales quedan ocultas para evitar elecciones duplicadas", () => {
  assert.equal(esFeatPF2eYaConvertido({ _id: "jDdOqFmZLwE4dblQ", name: "Pickpocket" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "hVZbnsDuXihggylt", name: "Subtle Theft" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "e4KB4pSkx2lDBNw3", name: "Quick Disguise" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "unconverted-example", name: "An unrelated feat" }), false);
});
