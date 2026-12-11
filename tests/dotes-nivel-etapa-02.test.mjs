import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contextoDe, evaluarDote, revisarRequisitos, metadataDoteOriginal } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));

const porId = id => catalog.dotes.find(feat => feat.id === id);
const actorBase = (items = []) => ({
  name: "Personaje de prueba",
  system: {
    details: { level: 16 },
    skills: { med: { value: 1 }, prc: { value: 1 } },
    abilities: { wis: { value: 13 } },
    tools: {}
  },
  items,
  flags: {}
});
const kit = (value = 1) => ({
  type: "equipment",
  name: "Healer's Kit",
  system: { identifier: "healers-kit", uses: { max: 10, value, spent: 10 - value }, quantity: 1 }
});

test("Triaje y Prevención exigen un kit de sanador con cargas reales", () => {
  for (const id of ["triage-de-descanso", "prevencion-de-campana"]) {
    const feat = porId(id);
    assert.deepEqual(feat.req.objetos, [{
      id: "healers-kit",
      cargas: 1,
      etiqueta: "un kit de sanador con al menos una carga"
    }]);
    const sinKit = revisarRequisitos(feat.req, contextoDe(actorBase()));
    assert.ok(sinKit.faltan.some(x => /kit de sanador/i.test(x)), id + " no debe poder elegirse sin kit");
    const agotado = revisarRequisitos(feat.req, contextoDe(actorBase([kit(0)])));
    assert.ok(agotado.faltan.some(x => /kit de sanador/i.test(x)), id + " no debe aceptar un kit agotado");
    const disponible = revisarRequisitos(feat.req, contextoDe(actorBase([kit(1)])));
    assert.deepEqual(disponible.faltan, [], id + " debe aceptar un kit con carga");
    assert.deepEqual(disponible.dudas, [], id + " no debe dejar el requisito como duda del DM");
  }
});

test("el inventario reconoce nombres localizados, identificadores y cargas de kits", () => {
  const ingles = kit(2);
  const espanol = {
    type: "equipment",
    name: "Kit de sanador",
    system: { quantity: 1, uses: { max: 0, value: 0 } }
  };
  const ctx = contextoDe(actorBase([ingles, espanol]));
  assert.equal(ctx.objetos["healers-kit"], 3);
  assert.equal(contextoDe(actorBase([kit(0)])).objetos["healers-kit"], 0);
});

test("el adaptador del selector conserva y muestra el prerrequisito de Red de señales", () => {
  const nombres = new Map(catalog.dotes.map(feat => [feat.id, feat.nombre]));
  const red = metadataDoteOriginal(porId("red-de-senales"), nombres);
  assert.deepEqual(red.prerrequisitosDotes, ["codigo-de-senales"]);
  assert.deepEqual(red.nombresPrerrequisitos, ["Código de señales"]);

  const sinCodigo = contextoDe(actorBase());
  const bloqueada = evaluarDote(red, { cat: "skill", nivel: 15 }, sinCodigo);
  assert.equal(bloqueada.ok, false);
  assert.ok(bloqueada.motivos.some(x => /Código de señales/.test(x)));

  const codigo = {
    type: "feat",
    name: "Código de señales",
    flags: { "ecos-frontera": { doteOriginal: { id: "codigo-de-senales" } } }
  };
  const conCodigo = contextoDe(actorBase([codigo]));
  const habilitada = evaluarDote(red, { cat: "skill", nivel: 15 }, conCodigo);
  assert.equal(habilitada.ok, true);
  assert.deepEqual(habilitada.motivos, []);
  assert.deepEqual(habilitada.dudas, []);
});

test("los feats de etapa 2 se pueden filtrar por sus huecos de habilidad y nivel", () => {
  const ctx = contextoDe(actorBase([kit(1)]));
  for (const feat of catalog.dotes.slice(4)) {
    const evaluacion = evaluarDote(feat, { cat: "skill", nivel: 15 }, ctx);
    if (feat.id === "red-de-senales") continue;
    assert.equal(evaluacion.fuera, false, feat.id + " debe pertenecer al hueco de habilidad");
  }
});

test("el hueco general no mezcla feats de habilidad", () => {
  const contexto = contextoDe(actorBase());
  const general = porId("codigo-de-senales");
  const habilidad = evaluarDote(general, { cat: "general", nivel: 15 }, contexto);
  assert.equal(habilidad.fuera, true, "un feat skill no debe aparecer en un hueco general");

  const conexiones = {
    id: "general-prueba",
    nombre: "Feat general de prueba",
    categoria: "general",
    nivel: 1,
    req: {},
    accion: { tipo: "passive" },
    rareza: "common"
  };
  const correcto = evaluarDote(conexiones, { cat: "general", nivel: 15 }, contexto);
  assert.equal(correcto.fuera, false);
});
