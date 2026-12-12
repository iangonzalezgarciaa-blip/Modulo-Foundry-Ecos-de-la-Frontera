import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HUECOS_DOTE, contextoDe, evaluarDote, huecosDe, metadataDoteOriginal } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "lector-de-formaciones");
const actorBase = () => ({
  name: "Explorador de prueba",
  system: {
    details: { level: 7 },
    skills: { his: { value: 1 } },
    abilities: { int: { value: 13 } },
    tools: {}
  },
  items: [],
  flags: {}
});

test("Lector de formaciones es una dote D&D sincronizada con nivel y requisitos correctos", () => {
  assert.ok(feat);
  assert.equal(catalog.version, 21);
  assert.equal(catalog.etapa, 21);
  assert.equal(catalog.dotes.length, 84);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 4);
  assert.deepEqual(feat.req.pericias, [{ skill: "his", rango: 1 }]);
  assert.deepEqual(feat.req.car, { int: 13 });
  assert.equal(feat.accion.tipo, "action");
  assert.equal(feat.regla.duracionObservacion, "una acción");
  assert.equal(feat.item.type, "feat");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("Lector de formaciones aparece en huecos de habilidad alcanzables y respeta sus requisitos", () => {
  const contexto = contextoDe(actorBase());
  const hueco = HUECOS_DOTE.find(item => item.nivel === 7);
  assert.deepEqual(hueco, { nivel: 7, cat: "skill" });
  assert.ok(huecosDe({ nivel: 7 }).some(item => item.clave === "7" && item.abierto));
  assert.equal(evaluarDote(feat, hueco, contexto).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 3 }, contexto).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 8 }, contexto).fuera, true);

  const sinHistoria = contextoDe(actorBase());
  sinHistoria.pericias.his = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 8 }, sinHistoria).ok, false);

  const sinInteligencia = contextoDe(actorBase());
  sinInteligencia.car.int = 12;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 8 }, sinInteligencia).ok, false);
});

test("la resolución táctica permanece narrativa y no concede penalizadores ni revela estadísticas", () => {
  const nombres = new Map(catalog.dotes.map(item => [item.id, item.nombre]));
  const meta = metadataDoteOriginal(feat, nombres);
  assert.equal(meta.id, "lector-de-formaciones");
  assert.equal(feat.regla.alcancePies, 60);
  assert.equal(feat.regla.minimoCriaturas, 3);
  assert.equal(feat.regla.cd, 15);
  assert.equal(feat.regla.frecuencia, "una vez por grupo hasta que cambie sustancialmente");
  assert.match(feat.descripcion, /una conclusión táctica útil/i);
  assert.match(feat.descripcion, /no revela estadísticas, puntos de golpe, CA/i);
  assert.match(feat.descripcion, /tampoco impone penalizadores ni modifica las tiradas/i);
  assert.equal(Object.hasOwn(feat.regla, "penalizador"), false);
  assert.equal(Object.hasOwn(feat.regla, "modificadorSalvaciones"), false);
});
