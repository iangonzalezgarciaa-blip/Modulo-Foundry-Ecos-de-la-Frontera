import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HUECOS_DOTE, contextoDe, evaluarDote } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const senas = catalog.dotes.find(item => item.id === "lengua-de-senas");
const cautelosa = catalog.dotes.find(item => item.id === "desactivacion-cautelosa");

function actorBase({ insight = 1, sleight = 2, dex = 15, languages = ["common"] } = {}) {
  const skills = Object.fromEntries(
    ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"]
      .map(id => [id, { value: id === "ins" ? insight : id === "slt" ? sleight : 0 }])
  );
  const abilities = Object.fromEntries(
    ["str","dex","con","int","wis","cha"].map(id => [id, { value: id === "dex" ? dex : 10 }])
  );
  return {
    name: "Personaje de prueba",
    system: {
      details: { level: 9 },
      skills,
      abilities,
      attributes: { prof: 4 },
      traits: { languages: { value: languages } }
    },
    items: [],
    flags: {}
  };
}

test("Lengua de señas se ofrece desde el hito 2 y exige Perspicacia e idioma registrado", () => {
  assert.ok(catalog.version >= 32);
  assert.ok(catalog.etapa >= 32);
  assert.ok(catalog.dotes.length >= 109);
  assert.ok(senas);
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(senas, { cat: "skill", nivel: 2 }, contexto).ok, true);
  assert.equal(HUECOS_DOTE.some(hueco => hueco.nivel === 1), true, "el primer hueco normal permite un mega-don de nivel 1");
  assert.equal(evaluarDote(senas, { cat: "general", nivel: 2 }, contexto).fuera, true);

  assert.equal(evaluarDote(senas, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ insight: 0 }))).ok, false);
  assert.equal(evaluarDote(senas, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ languages: [] }))).ok, false);
});

test("Desactivación cautelosa se ofrece desde el hito 9 y exige Pericia en Juego de Manos y Destreza 15", () => {
  assert.ok(cautelosa);
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(cautelosa, { cat: "skill", nivel: 9 }, contexto).ok, true);
  assert.equal(evaluarDote(cautelosa, { cat: "skill", nivel: 7 }, contexto).ok, false);
  assert.equal(evaluarDote(cautelosa, { cat: "general", nivel: 9 }, contexto).fuera, true);

  assert.equal(evaluarDote(cautelosa, { cat: "skill", nivel: 9 }, contextoDe(actorBase({ sleight: 1 }))).ok, false);
  assert.equal(evaluarDote(cautelosa, { cat: "skill", nivel: 9 }, contextoDe(actorBase({ dex: 14 }))).ok, false);
});
