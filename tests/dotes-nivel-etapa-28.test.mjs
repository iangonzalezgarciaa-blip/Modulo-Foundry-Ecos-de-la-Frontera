import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contextoDe, evaluarDote } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "entrenamiento-fonetico");

function actorBase({ historia = 1, inteligencia = 13 } = {}) {
  const skills = Object.fromEntries(
    ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"]
      .map(id => [id, { value: id === "his" ? historia : 0 }])
  );
  const abilities = Object.fromEntries(
    ["str","dex","con","int","wis","cha"].map(id => [id, { value: id === "int" ? inteligencia : 10 }])
  );
  return {
    name: "Lingüista de prueba",
    system: { details: { level: 5 }, skills, abilities, attributes: { prof: 3 } },
    items: [],
    flags: {}
  };
}

test("Entrenamiento fonético aparece a partir del hito 5 y exige Historia e Inteligencia", () => {
  assert.ok(feat);
  assert.equal(catalog.version, 28);
  assert.equal(catalog.etapa, 28);
  assert.equal(catalog.dotes.length, 101);

  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 5 }, contexto).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 3 }, contexto).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 5 }, contexto).fuera, true);

  const sinHistoria = contextoDe(actorBase({ historia: 0 }));
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 5 }, sinHistoria).ok, false);

  const sinInteligencia = contextoDe(actorBase({ inteligencia: 12 }));
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 5 }, sinInteligencia).ok, false);
});
