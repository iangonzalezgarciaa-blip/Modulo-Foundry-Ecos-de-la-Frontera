import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contextoDe, evaluarDote } from "../scripts/dotes-nivel.js";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const intimidacion = catalog.dotes.find(item => item.id === "intimidacion-rapida");
const secretos = catalog.dotes.find(item => item.id === "conocedor-sociedades-secretas");

function actorBase({ intimidation = 0, arcana = 0 } = {}) {
  const values = { itm: intimidation, arc: arcana };
  const skillIds = ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"];
  const skills = Object.fromEntries(skillIds.map(id => [id, { value: values[id] ?? 0 }]));
  const abilities = Object.fromEntries(["str","dex","con","int","wis","cha"].map(id => [id, { value: 13 }]));
  return {
    name: "Personaje de prueba",
    system: { details: { level: 5 }, skills, abilities, attributes: { prof: 3 } },
    items: [],
    flags: {}
  };
}

test("la etapa 34 añade dos dotes y mantiene únicos los IDs de catálogo y Foundry", () => {
  assert.ok(catalog.version >= 34);
  assert.ok(catalog.etapa >= 34);
  assert.ok(catalog.dotes.length >= 114);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);

  for (const feat of [intimidacion, secretos]) {
    assert.ok(feat);
    assert.equal(feat.nivel, 1);
    assert.equal(feat.categoria, "skill");
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  }
});

test("Intimidación rápida exige competencia y solo acorta la conversación de coacción", () => {
  assert.equal(evaluarDote(intimidacion, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ intimidation: 1 }))).ok, true);
  assert.equal(evaluarDote(intimidacion, { cat: "skill", nivel: 2 }, contextoDe(actorBase())).ok, false);
  assert.deepEqual(intimidacion.req.pericias, [{ skill: "itm", rango: 1 }]);
  assert.equal(intimidacion.regla.tipo, "coaccion-conversada-reducir-tiempo");
  assert.equal(intimidacion.regla.tiempoReducido, "1 asalto de conversación");
  assert.match(intimidacion.descripcion, /en un asalto en lugar de 1 minuto/i);
  assert.match(intimidacion.descripcion, /no permite coaccionar durante un combate/i);
  assert.match(intimidacion.descripcion, /no impone la condición Asustado/i);
});

test("Conocedor de sociedades secretas exige Arcanos y limita las sustituciones a organizaciones secretas", () => {
  assert.equal(evaluarDote(secretos, { cat: "skill", nivel: 2 }, contextoDe(actorBase({ arcana: 1 }))).ok, true);
  assert.equal(evaluarDote(secretos, { cat: "skill", nivel: 2 }, contextoDe(actorBase())).ok, false);
  assert.deepEqual(secretos.req.pericias, [{ skill: "arc", rango: 1 }]);
  assert.equal(secretos.regla.tipo, "infiltracion-sociedades-secretas");
  assert.equal(secretos.regla.sustituciones.length, 2);
  assert.match(secretos.descripcion, /Inteligencia \(Arcanos\) en lugar de Carisma \(Persuasión\)/i);
  assert.match(secretos.descripcion, /la situación depende de reconocer sus signos/i);
  assert.match(secretos.descripcion, /no te concede membresía, acceso, credenciales/i);
});

test("los feats PF2e de la etapa 34 se ocultan para evitar elecciones duplicadas", () => {
  assert.equal(esFeatPF2eYaConvertido({ _id: "ar2DUlvDK4LDcH9J", name: "Quick Coercion" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "lEgYzFHransLkSvI", name: "Schooled in Secrets" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "unconverted-example", name: "An unrelated feat" }), false);
});
