import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));

test("la etapa 1 contiene cuatro feats originales de D&D y sus documentos Foundry", () => {
  assert.equal(catalog.sistema, "dnd5e");
  assert.equal(catalog.etapa, 1);
  assert.equal(catalog.dotes.length, 4);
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
