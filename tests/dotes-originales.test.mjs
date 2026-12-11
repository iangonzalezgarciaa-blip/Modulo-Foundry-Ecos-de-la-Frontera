import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { evaluarDote, revisarRequisitos, metadataDoteOriginal } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));

test("el catálogo acumulado contiene 34 feats D&D y documentos Foundry sincronizados", () => {
  assert.equal(catalog.sistema, "dnd5e");
  assert.equal(catalog.version, 2);
  assert.equal(catalog.etapa, 2);
  assert.equal(catalog.dotes.length, 34);
  const ids = catalog.dotes.map(feat => feat.id);
  const foundryIds = catalog.dotes.map(feat => feat.item._id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(foundryIds).size, foundryIds.length);
  for (const feat of catalog.dotes) {
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
    assert.ok(Array.isArray(feat.req.pericias));
    assert.ok(["passive", "action", "bonusAction", "reaction"].includes(feat.accion.tipo));
  }
});

test("la etapa 2 conserva los 30 feats de habilidad elegidos y sus requisitos", () => {
  const esperados = [
    "descenso-amortiguado", "equilibrio-sereno", "contorsionista-metodico", "escalada-fluida",
    "salto-medido", "rescate-vertical", "rastreador-persistente", "huellas-ocultas",
    "recolector-eficiente", "pronostico-de-intemperie", "cartografo-de-rutas", "fogonero-de-campana",
    "naturalista-de-campo", "lectura-de-toxicidad", "amansador-paciente", "lector-de-fauna",
    "montura-serena", "triage-de-descanso", "diagnostico-metodico", "prevencion-de-campana",
    "archivista-de-campo", "investigador-de-indicios", "analista-de-mecanismos", "memoria-de-testimonio",
    "lectura-labial", "vigia-meticuloso", "interrogador-paciente", "negociador-sereno",
    "codigo-de-senales", "red-de-senales"
  ];
  assert.deepEqual(catalog.dotes.slice(4).map(feat => feat.id), esperados);
  for (const feat of catalog.dotes.slice(4)) {
    assert.equal(feat.categoria, "skill", feat.id);
    assert.ok([1, 4].includes(feat.nivel), feat.id);
  }
  const red = catalog.dotes.find(feat => feat.id === "red-de-senales");
  assert.deepEqual(red.prerrequisitosDotes, ["codigo-de-senales"]);
});

test("Desvío instintivo se declara antes de tirar y solo modifica ese ataque", () => {
  const feat = catalog.dotes.find(item => item.id === "desvio-instintivo");
  assert.equal(feat.accion.tipo, "reaction");
  assert.match(feat.accion.disparador, /te elige como objetivo.*antes de que tire/);
  assert.equal(feat.regla.bonusCA, 2);
  assert.equal(feat.regla.objetivo, "ataque-disparador");
  assert.match(feat.descripcion, /antes de que tire/);
  assert.match(feat.descripcion, /no alcanza tu nueva CA/);
  assert.doesNotMatch(feat.descripcion, /te impacta con una tirada de ataque/);
});

test("Primeros auxilios tácticos usa solo éxito/fallo, una CD fija y un Descanso Largo", () => {
  const feat = catalog.dotes.find(item => item.id === "primeros-auxilios-tacticos");
  assert.equal(feat.accion.tipo, "action");
  assert.equal(feat.regla.cd, 12);
  assert.equal(feat.regla.recuperacion, "longRest");
  assert.doesNotMatch(feat.descripcion, /crítico|±10|grados de éxito/i);
});

test("Red de señales exige Código de señales y muestra su nombre en el bloqueo", () => {
  const avanzada = catalog.dotes.find(item => item.id === "red-de-senales");
  const nombresDotes = new Map(catalog.dotes.map(item => [item.id, item.nombre]));
  const meta = metadataDoteOriginal(avanzada, nombresDotes);
  const ctx = {
    nivel: 20,
    tomadas: new Set(),
    dotesTomadas: new Set(),
    pericias: { prc: 1 },
    car: { wis: 13 },
    nombresDotes
  };
  const sinBase = evaluarDote(meta, null, ctx);
  assert.equal(sinBase.ok, false);
  assert.ok(sinBase.motivos.some(m => m.includes("Código de señales")));
  ctx.tomadas.add("codigo-de-senales");
  ctx.dotesTomadas.add("codigo-de-senales");
  assert.equal(evaluarDote(meta, null, ctx).ok, true);
});

test("Triaje y Prevención requieren kit con cargas disponibles en el inventario", () => {
  for (const id of ["triage-de-descanso", "prevencion-de-campana"]) {
    const feat = catalog.dotes.find(item => item.id === id);
    assert.ok(feat.req.objetos?.some(o => o.id === "healers-kit" && o.cargas === 1), id);
    const base = { pericias: { med: 1 }, car: { wis: 13 } };
    const sinKit = revisarRequisitos(feat.req, { ...base, objetos: {} });
    assert.ok(sinKit.faltan.some(x => /kit de sanador con al menos una carga/i.test(x)), id);
    const conKit = revisarRequisitos(feat.req, { ...base, objetos: { "healers-kit": 1 } });
    assert.deepEqual(conKit.faltan, [], id);
  }
});

test("la salida jugable no incluye IDs ni Rule Elements fuente", () => {
  for (const feat of catalog.dotes) {
    assert.equal("pf2eId" in feat, false);
    assert.equal("reglasFuente" in feat, false);
    assert.equal("documentoFuenteCompleto" in feat, false);
    assert.equal("pf2e" in feat.item.flags["ecos-frontera"], false);
  }
});
