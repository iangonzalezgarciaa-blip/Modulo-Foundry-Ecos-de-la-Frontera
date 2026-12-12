import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contextoDe, contextoParaHueco, evaluarDote, revisarRequisitos, metadataDoteOriginal } from "../scripts/dotes-nivel.js";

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
  for (const feat of catalog.dotes.slice(4, 34)) {
    const evaluacion = evaluarDote(feat, { cat: "skill", nivel: 15 }, ctx);
    if (feat.id === "red-de-senales") continue;
    assert.equal(evaluacion.fuera, false, feat.id + " debe pertenecer al hueco de habilidad");
  }
});

test("Empatía vegetal aparece en el hueco de Druida y no en otras clases", () => {
  const druida = actorBase([
    { type: "class", name: "Druida", system: { identifier: "druid", levels: 2 } }
  ]);
  druida.system.details.level = 2;
  druida.system.skills.nat = { value: 1 };
  druida.system.abilities.wis = { value: 13 };
  const hueco = { cat: "class", nivel: 2 };
  const contextoDruida = contextoDe(druida);
  const ajustadoDruida = contextoParaHueco(hueco, contextoDruida, catalog.dotes);
  const empatia = porId("susurros-de-la-hojarasca");
  assert.equal(ajustadoDruida.sinClase, false);
  assert.equal(evaluarDote(empatia, hueco, ajustadoDruida).ok, true);

  const mago = actorBase([
    { type: "class", name: "Mago", system: { identifier: "wizard", levels: 2 } }
  ]);
  mago.system.details.level = 2;
  const contextoMago = contextoDe(mago);
  const ajustadoMago = contextoParaHueco(hueco, contextoMago, catalog.dotes);
  assert.equal(evaluarDote(empatia, hueco, ajustadoMago).fuera, true,
    "una dote de clase Druida no debe aparecerle a un Mago");
});

test("Ascenso experto exige Escalada fluida y Pericia en Atletismo", () => {
  const feat = porId("ascenso-experto");
  assert.deepEqual(feat.prerrequisitosDotes, ["escalada-fluida"]);
  const ctx = contextoDe(actorBase());
  ctx.nivel = 8;
  ctx.clases = { fighter: 8 };
  ctx.pericias.ath = 2;
  ctx.car.str = 15;
  const sinBase = evaluarDote(feat, { cat: "skill", nivel: 7 }, ctx);
  assert.ok(sinBase.motivos.some(m => /escalada-fluida/.test(m)));
  ctx.tomadas.add("escalada-fluida");
  ctx.dotesTomadas.add("escalada-fluida");
  const conBase = evaluarDote(feat, { cat: "skill", nivel: 7 }, ctx);
  assert.equal(conBase.ok, true);
});

test("el hueco general no mezcla feats de habilidad", () => {
  const contexto = contextoDe(actorBase());
  const habilidad = porId("codigo-de-senales");
  assert.equal(evaluarDote(habilidad, { cat: "general", nivel: 15 }, contexto).fuera, true,
    "un feat de habilidad no debe aparecer en un hueco general");
  const general = {
    id: "general-prueba", nombre: "Feat general de prueba",
    categoria: "general", nivel: 1, req: {}, accion: { tipo: "passive" }, rareza: "common"
  };
  assert.equal(evaluarDote(general, { cat: "general", nivel: 15 }, contexto).fuera, false);
});


test("un hueco de clase de nivel 2 no queda vacío cuando el catálogo carece de feats de clase", () => {
  const actor = actorBase([
    { type: "class", name: "Guerrero", system: { identifier: "fighter", levels: 2 } }
  ]);
  actor.system.details.level = 2;
  actor.system.skills.inv = { value: 1 };
  actor.system.abilities.int = { value: 13 };
  const hueco = { cat: "class", nivel: 2 };
  const contexto = contextoDe(actor);
  assert.equal(contexto.sinClase, false, "el personaje sí tiene una clase reconocida");

  const ajustado = contextoParaHueco(hueco, contexto, catalog.dotes);
  assert.equal(ajustado.sinClase, true, "el catálogo actual no tiene feats de clase alcanzables");
  const general = porId("herramienta-improvisada");
  const habilidad = porId("descenso-amortiguado");
  assert.equal(evaluarDote(general, hueco, ajustado).ok, true,
    "un feat general que cumple los requisitos debe aparecer en el hueco");
  actor.system.skills.acr = { value: 1 };
  const contextoConAcrobacias = contextoParaHueco(hueco, contextoDe(actor), catalog.dotes);
  assert.equal(evaluarDote(habilidad, hueco, contextoConAcrobacias).ok, true,
    "un feat de habilidad que cumple los requisitos también debe aparecer");
});

test("un hueco de especie ofrece alternativas cuando el catálogo no tiene feats para esa especie", () => {
  const actor = actorBase([
    { type: "race", name: "Elfo", system: { identifier: "elf" } }
  ]);
  actor.system.details.level = 5;
  actor.system.skills.inv = { value: 1 };
  actor.system.abilities.int = { value: 13 };
  const hueco = { cat: "ancestry", nivel: 5 };
  const contexto = contextoDe(actor);
  assert.equal(contexto.sinEspecieCompatible, false, "el elfo tiene una familia compatible");

  const ajustado = contextoParaHueco(hueco, contexto, catalog.dotes);
  assert.equal(ajustado.sinEspecieCompatible, true, "el catálogo actual no contiene feats de esa familia");
  assert.equal(evaluarDote(porId("herramienta-improvisada"), hueco, ajustado).ok, true);
});

test("el fallback no sustituye una opción de clase que sí existe para el personaje", () => {
  const actor = actorBase([
    { type: "class", name: "Guerrero", system: { identifier: "fighter", levels: 2 } }
  ]);
  actor.system.details.level = 2;
  const contexto = contextoDe(actor);
  const featClase = { id: "maniobra-firme", categoria: "class", nivel: 2, clase: ["fighter"], req: {} };
  const ajustado = contextoParaHueco({ cat: "class", nivel: 2 }, contexto, [featClase]);
  assert.equal(ajustado.sinClase, false);
  assert.equal(evaluarDote(featClase, { cat: "class", nivel: 2 }, ajustado).ok, true);
  assert.equal(evaluarDote(porId("herramienta-improvisada"), { cat: "class", nivel: 2 }, ajustado).fuera, true);
});
