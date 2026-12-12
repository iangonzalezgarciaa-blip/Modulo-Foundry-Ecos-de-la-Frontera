import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HUECOS_DOTE, contextoDe, evaluarDote, revisarRequisitos } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const terreno = catalog.dotes.find(item => item.id === "conocedor-del-terreno");
const trampa = catalog.dotes.find(item => item.id === "instinto-de-desactivacion");
const huecoHabilidad = HUECOS_DOTE.find(item => item.cat === "skill");

function actorBase({ supervivencia = 1, ladron = 2 } = {}) {
  const skills = Object.fromEntries(
    ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"]
      .map(id => [id, { value: id === "sur" ? supervivencia : 0 }])
  );
  return {
    name: "Explorador de prueba",
    system: {
      details: { level: 7 },
      skills,
      abilities: Object.fromEntries(["str","dex","con","int","wis","cha"].map(id => [id, { value: 10 }])),
      tools: ladron == null ? {} : { thief: { value: ladron } },
      attributes: { prof: 3 }
    },
    items: [],
    flags: {}
  };
}

test("Conocedor del terreno encaja en el hueco real de habilidad y exige Supervivencia", () => {
  assert.ok(terreno);
  assert.deepEqual(huecoHabilidad, { nivel: 7, cat: "skill" });
  assert.equal(evaluarDote(terreno, huecoHabilidad, contextoDe(actorBase())).ok, true);
  assert.equal(evaluarDote(terreno, huecoHabilidad, contextoDe(actorBase({ supervivencia: 0 }))).ok, false);
  assert.equal(evaluarDote(terreno, { cat: "general", nivel: 7 }, contextoDe(actorBase())).fuera, true);
});

test("Conocedor del terreno conserva su elección única y el límite del +1 contextual", () => {
  assert.equal(terreno.nivel, 1);
  assert.deepEqual(terreno.req.pericias, [{ skill: "sur", rango: 1 }]);
  assert.equal(terreno.regla.tipo, "especialidad-supervivencia-terreno");
  assert.equal(terreno.regla.prueba, "Sabiduría (Supervivencia)");
  assert.equal(terreno.regla.bonificador, 1);
  assert.equal(terreno.regla.eleccionAlObtener.length, 8);
  assert.equal(new Set(terreno.regla.eleccionAlObtener).size, 8);
  assert.match(terreno.regla.limite, /solo se aplica al terreno anotado/i);
  assert.match(terreno.descripcion, /añade \+1 al resultado/i);
  assert.match(terreno.descripcion, /No concede ventaja/i);
  assert.equal(terreno.item._id, "e03x000000000085");
  assert.equal(terreno.item.type, "feat");
  assert.equal(terreno.item.flags["ecos-frontera"].doteOriginal.id, terreno.id);
  assert.equal(terreno.item.system.description.value, terreno.descripcion);
  assert.equal(terreno.item.system.requirements, terreno.requisitosTexto);
});

test("Instinto de desactivación exige Pericia real con herramientas de ladrón", () => {
  assert.ok(trampa);
  assert.equal(trampa.nivel, 2);
  assert.deepEqual(trampa.req.herramientas, [{ tool: "thief", rango: 2 }]);
  const experto = contextoDe(actorBase({ ladron: 2 }));
  assert.equal(experto.herramientas.thief, 2);
  assert.equal(evaluarDote(trampa, huecoHabilidad, experto).ok, true);

  const soloCompetencia = contextoDe(actorBase({ ladron: 1 }));
  assert.equal(soloCompetencia.herramientas.thief, 1);
  assert.equal(evaluarDote(trampa, huecoHabilidad, soloCompetencia).ok, false);

  const mediaCompetencia = contextoDe(actorBase({ ladron: 0.5 }));
  assert.equal(mediaCompetencia.herramientas.thief, 0.5);
  assert.equal(evaluarDote(trampa, huecoHabilidad, mediaCompetencia).ok, false);

  const sinHerramienta = contextoDe(actorBase({ ladron: null }));
  assert.equal(sinHerramienta.herramientas.thief ?? 0, 0);
  assert.equal(evaluarDote(trampa, huecoHabilidad, sinHerramienta).ok, false);

  assert.deepEqual(revisarRequisitos(trampa.req, { herramientas: { thief: 2 } }), { faltan: [], dudas: [] });
  assert.match(revisarRequisitos(trampa.req, { herramientas: { thief: 1 } }).faltan[0], /pericia con herramientas de ladrón/i);
});

test("Instinto de desactivación protege solo frente al primer efecto directo del fallo", () => {
  assert.equal(trampa.regla.tipo, "defensa-ante-fallo-de-desactivacion");
  assert.equal(trampa.regla.activacion.includes("falla"), true);
  assert.deepEqual(trampa.regla.eleccionEnElMomento, [
    "+2 a la CA contra el ataque inicial",
    "+2 a la primera tirada de salvación provocada por la activación"
  ]);
  assert.match(trampa.regla.limite, /no protege contra efectos posteriores/i);
  assert.match(trampa.descripcion, /no mágica/i);
  assert.match(trampa.descripcion, /\+2 a tu CA/i);
  assert.match(trampa.descripcion, /\+2 a la primera tirada de salvación/i);
  assert.match(trampa.descripcion, /No protege contra ataques posteriores/i);
  assert.equal(trampa.item._id, "e03x000000000086");
  assert.equal(trampa.item.type, "feat");
  assert.equal(trampa.item.flags["ecos-frontera"].doteOriginal.id, trampa.id);
  assert.equal(trampa.item.system.description.value, trampa.descripcion);
  assert.equal(trampa.item.system.requirements, trampa.requisitosTexto);

  const ids = catalog.dotes.map(item => item.id);
  const foundryIds = catalog.dotes.map(item => item.item._id);
  assert.equal(catalog.version, 22);
  assert.equal(catalog.etapa, 22);
  assert.equal(catalog.dotes.length, 86);
  assert.equal(new Set(ids).size, ids.length, "los ID de catálogo deben ser únicos");
  assert.equal(new Set(foundryIds).size, foundryIds.length, "los ID Foundry deben ser únicos");
});
