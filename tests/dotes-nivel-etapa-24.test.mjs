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

test("Escurrirse con agilidad aparece en el hueco de habilidad y exige Acrobacias competente", () => {
  assert.ok(feat);
  const hueco = HUECOS_DOTE.find(item => item.cat === "skill");
  assert.deepEqual(hueco, { nivel: 7, cat: "skill" });
  assert.equal(evaluarDote(feat, hueco, contextoDe(actorBase())).ok, true);
  assert.equal(evaluarDote(feat, hueco, contextoDe(actorBase(0))).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 7 }, contextoDe(actorBase())).fuera, true);
});

test("Escurrirse con agilidad solo reduce el coste de movimiento y conserva los riesgos de apretujarse", () => {
  assert.equal(catalog.version, 24);
  assert.equal(catalog.etapa, 24);
  assert.equal(catalog.dotes.length, 88);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.req.pericias, [{ skill: "acr", rango: 1 }]);
  assert.deepEqual(feat.req.car, {});
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.tipo, "apretujarse-sin-coste-adicional-de-movimiento");
  assert.match(feat.regla.beneficio, /cada pie recorrido consume un pie de movimiento/i);
  assert.equal(feat.regla.consecuenciasConservadas.length, 3);
  assert.match(feat.regla.consecuenciasConservadas.join(" "), /desventaja en tus tiradas de ataque/i);
  assert.match(feat.regla.consecuenciasConservadas.join(" "), /salvaciones de Destreza/i);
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
