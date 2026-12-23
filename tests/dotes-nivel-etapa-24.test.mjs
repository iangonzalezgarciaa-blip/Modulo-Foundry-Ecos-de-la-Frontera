import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HUECOS_DOTE, contextoDe, evaluarDote } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "escurrirse-con-agilidad");

function actorBase(acrobacias = 1) {
  const skills = Object.fromEntries(
    ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"]
      .map(id => [id, { value: id === "acr" ? acrobacias : 0 }])
  );
  const abilities = Object.fromEntries(["str","dex","con","int","wis","cha"].map(id => [id, { value: 10 }]));
  return {
    name: "Acróbata de prueba",
    system: { details: { level: 7 }, skills, abilities, attributes: { prof: 3 } },
    items: [],
    flags: {}
  };
}

test("Escurrirse con agilidad puede elegirse en cualquier hito y sigue exigiendo Acrobacias competente", () => {
  assert.ok(feat);
  const hueco = HUECOS_DOTE.find(item => item.nivel === 7);
  assert.deepEqual(hueco, { nivel: 7, cat: "all" });
  assert.equal(evaluarDote(feat, hueco, contextoDe(actorBase())).ok, true);
  assert.equal(evaluarDote(feat, hueco, contextoDe(actorBase(0))).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 7 }, contextoDe(actorBase())).fuera, true);
});

test("la progresión conserva los niveles normales y abre la primera elección en nivel 1", () => {
  assert.deepEqual(HUECOS_DOTE.map(item => item.nivel), [1,2,3,5,6,7,9,10,11,13,14, 15, 17, 18, 19, 20]);
  assert.ok(HUECOS_DOTE.every(item => item.cat === "all"));
  const contexto = contextoDe(actorBase());
  const origen = { id: "origen", categoria: "general", nivel: 1, req: {} };
  const general = { id: "general", categoria: "general", nivel: 4, req: {} };
  const habilidad = { id: "habilidad", categoria: "skill", nivel: 1, req: { pericias: [{ skill: "acr", rango: 1 }] } };
  const claseAjena = { id: "clase-ajena", categoria: "class", nivel: 1, clase: ["fighter"], req: {} };
  const primerHito = HUECOS_DOTE[0];
  assert.equal(evaluarDote(origen, primerHito, contexto).ok, true);
  assert.equal(evaluarDote(general, primerHito, contexto).ok, false, "una dote general de nivel 4 no puede tomarse en nivel 1");
  assert.equal(evaluarDote(habilidad, primerHito, contexto).ok, true);
  assert.equal(evaluarDote(claseAjena, primerHito, contexto).ok, false, "los prerrequisitos de clase no deben ignorarse");
});

test("Escurrirse con agilidad solo reduce el coste de movimiento y conserva los riesgos de apretujarse", () => {
  assert.ok(catalog.version >= 32);
  assert.ok(catalog.etapa >= 32);
  assert.ok(catalog.dotes.length >= 109);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.req.pericias, [{ skill: "acr", rango: 1 }]);
  assert.deepEqual(feat.req.car, {});
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.tipo, "apretujarse-sin-coste-adicional-de-movimiento");
  assert.match(feat.regla.beneficio, /cada pie recorrido consume un pie de movimiento/i);
  assert.equal(feat.regla.consecuenciasConservadas.length, 3);
  assert.match(feat.regla.consecuenciasConservadas.join(" "), /desventaja en tus tiradas de ataque/i);
  assert.match(feat.regla.consecuenciasConservadas.join(" "), /salvación de Destreza/i);
  assert.match(feat.regla.consecuenciasConservadas.join(" "), /ventaja en las tiradas de ataque contra ti/i);
  assert.match(feat.regla.requisitoEspacio, /una categoría de tamaño menor/i);
  assert.ok(feat.regla.noConcede.some(x => /cambiar tu tamaño/i.test(x)));
  assert.ok(feat.regla.noConcede.some(x => /velocidad de trepar, nadar, excavar o volar/i.test(x)));
  assert.match(feat.descripcion, /no pagas el pie adicional/i);
  assert.match(feat.descripcion, /desventaja en tus tiradas de ataque/i);
  assert.match(feat.descripcion, /las tiradas de ataque contra ti tienen ventaja/i);
  assert.equal(feat.item._id, "e03x000000000088");
  assert.equal(feat.item.type, "feat");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
  const ids = catalog.dotes.map(item => item.id);
  const foundryIds = catalog.dotes.map(item => item.item._id);
  assert.equal(new Set(ids).size, ids.length, "los ID del catálogo deben ser únicos");
  assert.equal(new Set(foundryIds).size, foundryIds.length, "los ID internos de Foundry deben ser únicos");
});

test("los requisitos alternativos de característica se evalúan como opciones reales", () => {
  const featAlternativo = {
    id: "prueba-fuerza-o-destreza",
    categoria: "general",
    nivel: 4,
    req: { carAlternativas: [{ str: 13 }, { dex: 13 }] }
  };
  const actor = actorBase();
  assert.equal(evaluarDote(featAlternativo, { nivel: 5, cat: "all" }, contextoDe(actor)).ok, false);
  actor.system.abilities.dex.value = 13;
  assert.equal(evaluarDote(featAlternativo, { nivel: 5, cat: "all" }, contextoDe(actor)).ok, true);
});
