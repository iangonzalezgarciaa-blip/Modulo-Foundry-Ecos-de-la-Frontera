import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));

test("el catálogo acumulado contiene 66 feats D&D y documentos Foundry sincronizados", () => {
  assert.equal(catalog.sistema, "dnd5e");
  assert.equal(catalog.version, 5);
  assert.equal(catalog.etapa, 5);
  assert.equal(catalog.dotes.length, 66);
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
  assert.deepEqual(catalog.dotes.slice(4, 34).map(feat => feat.id), esperados);
  for (const feat of catalog.dotes.slice(4, 34)) {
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

test("Primeros auxilios tácticos exige el kit al usarlo, no para aprender la dote", () => {
  const feat = catalog.dotes.find(item => item.id === "primeros-auxilios-tacticos");
  assert.equal(Object.hasOwn(feat.req, "objetos"), false);
  assert.match(feat.descripcion, /Consume una carga de un kit de sanador/i);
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


test("Tratamiento coordinado exige Pericia en Medicina y conserva el límite de dos pacientes", () => {
  const feat = catalog.dotes.find(item => item.id === "tratamiento-coordinado");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 4);
  assert.deepEqual(feat.req.pericias, [{ skill: "med", rango: 2 }]);
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.maxPacientes, 2);
  assert.equal(feat.regla.unaTiradaCompartida, true);
  assert.equal(feat.regla.comparaCDIndividual, true);
  assert.equal(feat.regla.progresoIndividual, true);
  assert.deepEqual(feat.regla.excluye, ["naturaleza", "primeros-auxilios-tacticos"]);
  assert.match(feat.descripcion, /Pericia en Medicina/);
  assert.match(feat.descripcion, /una sola prueba de Medicina/);
  assert.match(feat.descripcion, /CD de cada paciente/);
});

test("Impresión colectiva D&D mantiene conversación de 10 minutos, PB + Carisma y Descanso Largo", () => {
  const feat = catalog.dotes.find(item => item.id === "impresion-colectiva");
  assert.equal(feat.accion.duracion, "10 minutos");
  assert.match(feat.regla.objetivos, /bonificador de competencia \+ modificador de Carisma/);
  assert.match(feat.regla.frecuencia, /Descanso Largo/);
  assert.match(feat.descripcion, /10 minutos/);
  assert.match(feat.descripcion, /compara el resultado por separado con la CD de cada criatura/);
});
