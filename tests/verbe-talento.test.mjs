import test from "node:test";
import assert from "node:assert/strict";
import {
  RAMAS_TALENTO_IDS, TALENTO_NEUTRO, normalizarTalentos, talentoDesdeD20,
  talentosDesdeResultados, ajustarPlanPorTalento, textoTalentoInnato,
  caracteristicaTecnicaCuerpo
} from "../scripts/verbe-talento.js";
import { talentosHTML, recordatorioMaestroHTML } from "../scripts/verbe-ayuda.js";

test("el Despertar asigna un d20 a cada una de las trece ramas, también a las cerradas", () => {
  const resultados = Array.from({ length: 13 }, (_, i) => i + 1);
  const talentos = talentosDesdeResultados(resultados);
  assert.equal(RAMAS_TALENTO_IDS.length, 13);
  assert.deepEqual(Object.keys(talentos), RAMAS_TALENTO_IDS);
  assert.equal(talentos.forma, 0, "un 1 natural equivale a talento 0");
  assert.equal(talentos.velo, 2);
  assert.equal(talentos.sangre, 12, "Sangre también recibe su tirada");
  assert.equal(talentos.vasija, 13, "Vasija también recibe su tirada");
});

test("rechaza resultados ajenos a un d20 y una tirada incompleta", () => {
  for (const n of [0, 21, 1.5, NaN]) assert.throws(() => talentoDesdeD20(n), RangeError);
  assert.throws(() => talentosDesdeResultados([10, 11]), RangeError);
});

test("las fichas previas migran a talento neutral sin volver a tirar", () => {
  assert.deepEqual(normalizarTalentos({ forma: 0, cuerpo: 20, velo: 17 }), {
    forma: 0, velo: 17, cuerpo: 20, sello: 10, hilo: 10, quietud: 10, rastro: 10,
    umbral: 10, mirada: 10, pacto: 10, pulso: 10, sangre: 10, vasija: 10
  });
  assert.equal(TALENTO_NEUTRO, 10);
});

test("talento 0 bloquea, 10 conserva el plan y 20 alcanza el mínimo de entrenamiento", () => {
  const base = { unidad: "dias", exitos: 5, cd: 14 };
  assert.equal(ajustarPlanPorTalento(base, 0).bloqueada, true);
  assert.deepEqual(
    [ajustarPlanPorTalento(base, 10).exitos, ajustarPlanPorTalento(base, 10).cd],
    [5, 14]
  );
  assert.deepEqual(
    [ajustarPlanPorTalento(base, 20).exitos, ajustarPlanPorTalento(base, 20).cd],
    [1, 10]
  );
  assert.deepEqual(
    [ajustarPlanPorTalento(base, 2).exitos, ajustarPlanPorTalento(base, 2).cd],
    [13, 18]
  );
  assert.deepEqual(
    [ajustarPlanPorTalento(base, 19).exitos, ajustarPlanPorTalento(base, 19).cd],
    [1, 10]
  );
  assert.match(textoTalentoInnato("sangre", 0), /Sangre: 0\/20/);
  assert.match(textoTalentoInnato("vasija", 20), /excepcional/);
});

test("las técnicas de Cuerpo usan el modificador que corresponde a su ejecución", () => {
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-martillo", nombre: "Golpe de martillo" }), "str");
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-salto", nombre: "Salto del Verbe" }), "dex");
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-tanque-carne", nombre: "Rueda del coloso" }), "con");
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-aguantar", nombre: "Aguantar el golpe" }), "strDex");
});


test("la pantalla inicial resume el talento de las trece ramas aunque estén cerradas", () => {
  const talentos = normalizarTalentos({ forma: 1, cuerpo: 20, sangre: 0 });
  const html = talentosHTML(talentos);
  for (const nombre of ["Forma", "Velo", "Cuerpo", "Sello", "Hilo", "Quietud", "Rastro", "Umbral", "Mirada", "Pacto", "Pulso", "Sangre", "Vasija"]) {
    assert.ok(html.includes(nombre), `falta la rama ${nombre}`);
  }
  assert.match(html, /Sangre<\/b>/);
  assert.match(html, /0\/20/);
});

test("el recordatorio del maestro distingue especie, Shinobi, Verbe y caminos del addon", () => {
  const html = recordatorioMaestroHTML();
  for (const concepto of ["Ningyo", "Shinobi", "Verbe", "Control del Verbe", "Trazos", "Hiden", "Kekkei Genkai", "Kekkei Tōta", "Kekkei Mōra", "Mirada", "Pacto", "Vasija", "Bestia vinculada", "Hito", "Artefacto"]) {
    assert.ok(html.includes(concepto), `falta explicar ${concepto}`);
  }
});
