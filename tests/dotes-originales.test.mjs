import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { evaluarDote } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));

test("las etapas 1 y 2 contienen 34 feats originales de D&D y sus documentos Foundry", () => {
  assert.equal(catalog.sistema, "dnd5e");
  assert.equal(catalog.version, 2);
  assert.equal(catalog.etapa, 2);
  assert.equal(catalog.dotes.length, 34);
  const ids = catalog.dotes.map(feat => feat.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const feat of catalog.dotes) {
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
    assert.equal(feat.item.system.description.value, feat.descripcion);
  }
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

test("la salida jugable no incluye IDs ni Rule Elements fuente", () => {
  for (const feat of catalog.dotes) {
    assert.equal("pf2eId" in feat, false);
    assert.equal("reglasFuente" in feat, false);
    assert.equal("documentoFuenteCompleto" in feat, false);
    assert.equal("pf2e" in feat.item.flags["ecos-frontera"], false);
  }
});

const idsEtapa2 = [
  "descenso-amortiguado",
  "equilibrio-sereno",
  "contorsionista-metodico",
  "escalada-fluida",
  "salto-medido",
  "rescate-vertical",
  "rastreador-persistente",
  "huellas-ocultas",
  "recolector-eficiente",
  "pronostico-de-intemperie",
  "cartografo-de-rutas",
  "fogonero-de-campana",
  "naturalista-de-campo",
  "lectura-de-toxicidad",
  "amansador-paciente",
  "lector-de-fauna",
  "montura-serena",
  "triage-de-descanso",
  "diagnostico-metodico",
  "prevencion-de-campana",
  "archivista-de-campo",
  "investigador-de-indicios",
  "analista-de-mecanismos",
  "memoria-de-testimonio",
  "lectura-labial",
  "vigia-meticuloso",
  "interrogador-paciente",
  "negociador-sereno",
  "codigo-de-senales",
  "red-de-senales"
];

test("el catálogo incluye cuatro feats iniciales y treinta originales de la etapa 2", () => {
  assert.equal(catalog.sistema, "dnd5e");
  assert.equal(catalog.version, 2);
  assert.equal(catalog.etapa, 2);
  assert.equal(catalog.dotes.length, 34);
  const ids = catalog.dotes.map(feat => feat.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("la etapa 2 contiene los treinta IDs originales previstos y solo feats de habilidad", () => {
  const feats = idsEtapa2.map(id => catalog.dotes.find(feat => feat.id === id));
  assert.equal(feats.filter(Boolean).length, 30);
  for (const feat of feats) {
    assert.equal(feat.categoria, "skill");
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.doesNotMatch(feat.descripcion, /pathfinder|pf2e|éxito crítico|fallo crítico|grado de éxito|ataques múltiples|puntos de foco/i);
  }
});

test("Red de señales exige Código de señales antes de poder elegirse", () => {
  const avanzada = catalog.dotes.find(item => item.id === "red-de-senales");
  const base = catalog.dotes.find(item => item.id === "codigo-de-senales");
  assert.ok(base);
  assert.deepEqual(avanzada.prerrequisitosDotes, ["codigo-de-senales"]);
  assert.ok(base.nivel < avanzada.nivel);
  const ctx = {
    nivel: 20, tomadas: new Set(), pericias: { prc: 1 }, car: { wis: 13 },
    nombresDotes: new Map([["codigo-de-senales", "Código de señales"]])
  };
  const sinBase = evaluarDote(avanzada, null, ctx);
  assert.equal(sinBase.ok, false);
  assert.ok(sinBase.motivos.some(m => m.includes("Código de señales")));
  ctx.tomadas.add("codigo-de-senales");
  assert.equal(evaluarDote(avanzada, null, ctx).ok, true);
});

test("los feats de tratamiento que consumen un kit declaran ese requisito para confirmación del DM", () => {
  for (const id of ["triage-de-descanso", "prevencion-de-campana"]) {
    const feat = catalog.dotes.find(item => item.id === id);
    assert.ok(feat.req.otros?.some(x => /kit de sanador con al menos una carga/i.test(x)));
  }
});
