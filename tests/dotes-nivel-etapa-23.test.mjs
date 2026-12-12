import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HUECOS_DOTE, contextoDe, evaluarDote } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "recuperacion-comica");

function actorBase(interpretacion = 2) {
  const skills = Object.fromEntries(
    ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"]
      .map(id => [id, { value: id === "prf" ? interpretacion : 0 }])
  );
  const abilities = Object.fromEntries(["str","dex","con","int","wis","cha"].map(id => [id, { value: 10 }]));
  return {
    name: "Artista de prueba",
    system: { details: { level: 7 }, skills, abilities, attributes: { prof: 3 } },
    items: [],
    flags: {}
  };
}

test("Recuperación cómica ocupa el hueco real de habilidad y exige Interpretación competente", () => {
  assert.ok(feat);
  const hueco = HUECOS_DOTE.find(item => item.cat === "skill");
  assert.deepEqual(hueco, { nivel: 7, cat: "skill" });
  assert.equal(evaluarDote(feat, hueco, contextoDe(actorBase())).ok, true);
  assert.equal(evaluarDote(feat, hueco, contextoDe(actorBase(0))).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 7 }, contextoDe(actorBase())).fuera, true);
});

test("Recuperación cómica convierte el salvamento en reacción D&D y no importa el rider de crítico PF2e", () => {
  assert.equal(catalog.version, 23);
  assert.equal(catalog.etapa, 23);
  assert.equal(catalog.dotes.length, 87);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.req.pericias, [{ skill: "prf", rango: 1 }]);
  assert.deepEqual(feat.req.car, {});
  assert.equal(feat.accion.tipo, "reaction");
  assert.equal(feat.regla.tipo, "reaccion-evitar-tumbado-por-prueba");
  assert.equal(feat.regla.prueba, "Carisma (Interpretación)");
  assert.match(feat.regla.comparacion, /resultado total de la criatura/);
  assert.match(feat.regla.beneficio, /con éxito evitas quedar Tumbado/i);
  assert.match(feat.regla.coste, /consume tu Reacción tanto si tienes éxito como si fallas/i);
  assert.match(feat.regla.limite, /no afecta ataques, tiradas de salvación, conjuros/i);
  assert.match(feat.descripcion, /puedes usar tu Reacción/i);
  assert.match(feat.descripcion, /prueba de Carisma \\(Interpretación\\)/i);
  assert.match(feat.descripcion, /Si tienes éxito, recuperas el equilibrio/i);
  assert.match(feat.descripcion, /Gastas tu Reacción tanto si tienes éxito como si fallas/i);
  assert.match(feat.descripcion, /no sirve contra ataques, tiradas de salvación, conjuros/i);
  assert.equal(feat.item._id, "e03x000000000087");
  assert.equal(feat.item.type, "feat");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.flags["ecos-frontera"].fuentePF2e.id, "S4emcZI9KsvCjSvF");
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
  assert.equal("efectoCritico" in feat.regla, false, "no se importa la interrupción de reacciones del crítico PF2e");
  const ids = catalog.dotes.map(item => item.id);
  const foundryIds = catalog.dotes.map(item => item.item._id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(foundryIds).size, foundryIds.length);
});
