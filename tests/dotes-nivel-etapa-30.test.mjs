import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HUECOS_DOTE, contextoDe, evaluarDote } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const respiracion = catalog.dotes.find(item => item.id === "control-de-la-respiracion");
const subacuatico = catalog.dotes.find(item => item.id === "combate-subacuatico");

function actorBase({ athletics = 1, constitution = 13 } = {}) {
  const skills = Object.fromEntries(
    ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"]
      .map(id => [id, { value: id === "ath" ? athletics : 0 }])
  );
  const abilities = Object.fromEntries(
    ["str","dex","con","int","wis","cha"].map(id => [id, { value: id === "con" ? constitution : 10 }])
  );
  return {
    name: "Personaje de prueba",
    system: { details: { level: 9 }, skills, abilities, attributes: { prof: 4 }, traits: { languages: { value: ["common"] } } },
    items: [],
    flags: {}
  };
}

test("la etapa 30 conserva sus dos dotes y el catálogo actual conserva al menos 109 entradas", () => {
  assert.ok(catalog.version >= 32);
  assert.ok(catalog.etapa >= 32);
  assert.ok(catalog.dotes.length >= 109);
  assert.ok(respiracion);
  assert.ok(subacuatico);
  assert.equal(respiracion.item.system.description.value, respiracion.descripcion);
  assert.equal(subacuatico.item.system.description.value, subacuatico.descripcion);
  assert.equal(respiracion.item.flags["ecos-frontera"].doteOriginal.id, respiracion.id);
  assert.equal(subacuatico.item.flags["ecos-frontera"].doteOriginal.id, subacuatico.id);
});

test("la progresión acuática exige aprender primero el estilo y después desbloquea la natación", () => {
  assert.equal(HUECOS_DOTE.some(hueco => hueco.nivel === 1), false);
  const contexto = contextoDe(actorBase());
  const estilo = catalog.dotes.find(item => item.id === "estilo-de-combate-acuatico");
  assert.ok(estilo);
  assert.equal(evaluarDote(estilo, { cat: "skill", nivel: 2 }, contexto).ok, true);
  assert.equal(evaluarDote(subacuatico, { cat: "skill", nivel: 2 }, contexto).ok, false);
  assert.equal(evaluarDote(subacuatico, { cat: "skill", nivel: 3 }, contexto).ok, false);
  const conEstilo = {
    ...contexto,
    tomadas: new Set(["estilo-de-combate-acuatico"]),
    dotesTomadas: new Set(["estilo-de-combate-acuatico"])
  };
  assert.equal(evaluarDote(subacuatico, { cat: "skill", nivel: 3 }, conEstilo).ok, true);
  assert.equal(evaluarDote(subacuatico, { cat: "skill", nivel: 3 }, contextoDe(actorBase({ athletics: 0 }))).ok, false);
  assert.equal(evaluarDote(subacuatico, { cat: "general", nivel: 3 }, conEstilo).fuera, true);
  assert.match(estilo.descripcion, /no sufres desventaja/i);
  assert.match(subacuatico.descripcion, /velocidad de nado igual a tu velocidad caminando/i);
  assert.match(subacuatico.descripcion, /no te permite respirar bajo el agua/i);
  assert.deepEqual(subacuatico.prerrequisitosDotes, ["estilo-de-combate-acuatico"]);
});

test("Control de la respiración se ofrece desde el hito 5 y exige Atletismo y Constitución 13", () => {
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(respiracion, { cat: "skill", nivel: 5 }, contexto).ok, true);
  assert.equal(evaluarDote(respiracion, { cat: "skill", nivel: 3 }, contexto).ok, false);
  assert.equal(evaluarDote(respiracion, { cat: "skill", nivel: 5 }, contextoDe(actorBase({ constitution: 12 }))).ok, false);
  assert.equal(evaluarDote(respiracion, { cat: "skill", nivel: 5 }, contextoDe(actorBase({ athletics: 0 }))).ok, false);
  assert.match(respiracion.descripcion, /diez veces el tiempo normal/i);
  assert.match(respiracion.descripcion, /ventaja en las tiradas de salvación contra venenos inhalados/i);
  assert.match(respiracion.descripcion, /no te permite respirar en un ambiente sin aire/i);
});
