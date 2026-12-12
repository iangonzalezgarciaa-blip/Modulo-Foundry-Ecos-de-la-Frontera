import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HUECOS_DOTE, contextoDe, evaluarDote } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "artista-virtuoso");

function actorBase(interpretacion = 2) {
  const skills = Object.fromEntries(
    ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"]
      .map(id => [id, { value: id === "prf" ? interpretacion : 0 }])
  );
  const abilities = Object.fromEntries(["str","dex","con","int","wis","cha"].map(id => [id, { value: 10 }]));
  return {
    name: "Artista de prueba",
    system: { details: { level: 1 }, skills, abilities, attributes: { prof: 2 } },
    items: [],
    flags: {}
  };
}

test("Artista virtuoso aparece en el primer hueco real de habilidad y exige Interpretación competente", () => {
  assert.ok(feat);
  const hueco = HUECOS_DOTE.find(item => item.cat === "skill");
  assert.deepEqual(hueco, { nivel: 7, cat: "skill" });
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, hueco, contexto).ok, true);

  const sinInterpretacion = contextoDe(actorBase(0));
  assert.equal(evaluarDote(feat, hueco, sinInterpretacion).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 7 }, contexto).fuera, true);
});

test("Artista virtuoso conserva elección, frecuencia y límites D&D en el Item Foundry", () => {
  assert.equal(catalog.version, 23);
  assert.equal(catalog.etapa, 23);
  assert.equal(catalog.dotes.length, 87);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.req.pericias, [{ skill: "prf", rango: 1 }]);
  assert.deepEqual(feat.req.car, {});
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.prueba, "Carisma (Interpretación)");
  assert.equal(feat.regla.frecuencia, "una vez por Descanso Largo");
  assert.equal(feat.regla.activacion, "antes de realizar la prueba");
  assert.equal(feat.regla.eleccionAlObtener.length, 9);
  assert.equal(new Set(feat.regla.eleccionAlObtener).size, 9);
  assert.match(feat.regla.beneficio, /ventaja en una prueba de Interpretación/i);
  assert.match(feat.regla.limite, /no concede competencia ni pericia adicional/i);
  assert.match(feat.descripcion, /elige y anota una especialidad/i);
  assert.match(feat.descripcion, /una vez por Descanso Largo/i);
  assert.match(feat.descripcion, /no concede competencia ni pericia/i);
  assert.match(feat.descripcion, /no afecta a pruebas de Persuasión, Engaño/i);
  assert.equal(feat.item._id, "e03x000000000084");
  assert.equal(feat.item.type, "feat");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
  const ids = catalog.dotes.map(item => item.item._id);
  assert.equal(new Set(ids).size, ids.length, "los IDs internos Foundry deben ser únicos");
});
