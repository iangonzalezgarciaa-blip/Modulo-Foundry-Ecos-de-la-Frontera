import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HUECOS_DOTE, contextoDe, evaluarDote } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "sofocar-llamas");

function actorBase({ nature = 0, survival = 0 } = {}) {
  const skills = Object.fromEntries(
    ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"]
      .map(id => [id, { value: id === "nat" ? nature : id === "sur" ? survival : 0 }])
  );
  const abilities = Object.fromEntries(
    ["str","dex","con","int","wis","cha"].map(id => [id, { value: 10 }])
  );
  return {
    name: "Personaje de prueba",
    system: { details: { level: 9 }, skills, abilities, attributes: { prof: 4 }, traits: { languages: { value: ["common"] } } },
    items: [],
    flags: {}
  };
}

test("la etapa 31 añade Sofocar llamas y conserva el catálogo coherente", () => {
  assert.equal(catalog.version, 32);
  assert.equal(catalog.etapa, 32);
  assert.equal(catalog.dotes.length, 109);
  assert.ok(feat);
  assert.equal(feat.nivel, 1);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.match(feat.descripcion, /bonificador de \+2/i);
  assert.match(feat.descripcion, /fuego no mágico/i);
  assert.match(feat.descripcion, /no apaga automáticamente/i);
});

test("Sofocar llamas admite competencia en Naturaleza o en Supervivencia, sin exigir ambas", () => {
  assert.equal(HUECOS_DOTE.some(hueco => hueco.nivel === 1), false);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ nature: 1 }))).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ survival: 1 }))).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ nature: 1, survival: 0 }))).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 2 }, contextoDe(actorBase())).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 2 }, contextoDe(actorBase({ nature: 1 }))).fuera, true);
});
