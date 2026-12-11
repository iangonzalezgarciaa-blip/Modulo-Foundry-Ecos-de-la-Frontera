import test from "node:test";
import assert from "node:assert/strict";
import {
  ajustarPlanPorTalento, normalizarTalentos, talentoDesdeD20, textoTalentoInnato
} from "../scripts/verbe-talento.js";

test("un 1 natural se convierte en talento 0 y bloquea por completo la rama", () => {
  assert.equal(talentoDesdeD20(1), 0);
  const plan = ajustarPlanPorTalento({ unidad: "dias", exitos: 5, cd: 14 }, 0);
  assert.equal(plan.bloqueada, true);
  assert.match(textoTalentoInnato("forma", 0), /talento en Forma es 0/);
});

test("20 natural es genio y reduce el entrenamiento al mínimo", () => {
  assert.equal(talentoDesdeD20(20), 20);
  assert.deepEqual(ajustarPlanPorTalento({ unidad: "dias", exitos: 9, cd: 20 }, 20), {
    unidad: "dias", exitos: 1, cd: 16, bloqueada: false, genio: true
  });
  assert.match(textoTalentoInnato("velo", 20), /genio/);
});

test("los resultados 2–19 alteran de forma monotónica días y CD", () => {
  const base = { unidad: "dias", exitos: 5, cd: 14 };
  const bajo = ajustarPlanPorTalento(base, 2);
  const medio = ajustarPlanPorTalento(base, 10);
  const alto = ajustarPlanPorTalento(base, 19);
  assert.deepEqual([bajo.exitos, bajo.cd], [13, 18]);
  assert.deepEqual([medio.exitos, medio.cd], [5, 14]);
  assert.deepEqual([alto.exitos, alto.cd], [1, 10]);
});

test("la migración conserva puntuaciones válidas, incluido 0, y rellena ramas antiguas con valor neutral", () => {
  assert.deepEqual(normalizarTalentos({ forma: 0, cuerpo: 20, velo: 17, otro: 3 }), {
    forma: 0, cuerpo: 20, velo: 17
  });
  assert.deepEqual(normalizarTalentos({ forma: 8 }), { forma: 8, cuerpo: 10, velo: 10 });
});

test("solo acepta resultados d20 enteros entre 1 y 20", () => {
  for (const n of [0, 21, 1.5, NaN]) assert.throws(() => talentoDesdeD20(n), RangeError);
});
