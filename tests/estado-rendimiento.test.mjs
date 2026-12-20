import test from "node:test";
import assert from "node:assert/strict";
import { afectaPaginaEstadoActor, afectaPaginaEstadoEfecto, afectaProcesarActualizacion } from "../scripts/estado-rendimiento.js";

test("la página de estado se invalida por PG, agotamiento, dinero, nivel y oficio", () => {
  for (const cambios of [
    { "system.attributes.hp.value": 12 },
    { system: { attributes: { hp: { max: 30 } } } },
    { "system.attributes.exhaustion": 2 },
    { "system.currency.cp": 14 },
    { "system.details.level": 5 },
    { "flags.ecos-frontera.oficio": { deuda: 100 } },
    { flags: { "ecos-frontera": { oficio: { pericia: { medicina: 4 } } } } },
    { "flags.ecos-frontera.pj": true },
    { name: "Claudia" }
  ]) assert.equal(afectaPaginaEstadoActor(cambios), true, JSON.stringify(cambios));
});

test("los cambios de fichas ajenos a la página no fuerzan un recálculo global", () => {
  assert.equal(afectaPaginaEstadoActor({ "system.skills.prc.value": 7 }), false);
  assert.equal(afectaPaginaEstadoActor({ "flags.other-module.note": true }), false);
  assert.equal(afectaPaginaEstadoActor({ "flags.ecos-frontera.verbe": { valor: 20 } }), false);
  assert.equal(afectaPaginaEstadoActor({}), false);
  assert.equal(afectaPaginaEstadoActor(null), false);
});

test("solo heridas, estados, secuelas y efectos sobre PG/agotamiento refrescan la página", () => {
  for (const status of ["dead", "stable", "prone", "acechado", "malherido", "heridant"]) {
    assert.equal(afectaPaginaEstadoEfecto({ statuses: new Set([status]) }), true, status);
  }
  assert.equal(afectaPaginaEstadoEfecto({
    getFlag: (_mod, key) => key === "tipo" ? "secuela" : null
  }), true);
  assert.equal(afectaPaginaEstadoEfecto({
    changes: [{ key: "system.attributes.hp.max", value: 10 }]
  }), true);
  assert.equal(afectaPaginaEstadoEfecto({
    changes: [{ key: "system.attributes.exhaustion", value: 1 }]
  }), true);
  assert.equal(afectaPaginaEstadoEfecto({ statuses: new Set(["invisible"]), changes: [] }), false);
  assert.equal(afectaPaginaEstadoEfecto(null), false);
});

test("el procesamiento de muerte y PG solo corre con cambios de salud o efectos explícitos", () => {
  for (const cambios of [
    { "system.attributes.hp.value": 0 },
    { system: { attributes: { hp: { value: 0 } } } },
    { "system.attributes.exhaustion": 6 },
    { "system.abilities.con.value": 0 }
  ]) assert.equal(afectaProcesarActualizacion(cambios, {}), true);
  assert.equal(afectaProcesarActualizacion({ "system.skills.prc.value": 5 }, {}), false);
  assert.equal(afectaProcesarActualizacion({ "system.currency.cp": 10 }, {}), false);
  assert.equal(afectaProcesarActualizacion({}, { ecos: { golpe: { brutal: true } } }), true);
  assert.equal(afectaProcesarActualizacion({}, { ecos: { salvacion: { levanta: true } } }), true);
  assert.equal(afectaProcesarActualizacion({}, { ecosTope: { tope: 10 } }), true);
  assert.equal(afectaProcesarActualizacion({}, { ecosEco: true }), true);
  assert.equal(afectaProcesarActualizacion({}, { ecosDespierta: true }), true);
});
