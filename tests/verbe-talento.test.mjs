import test from "node:test";
import assert from "node:assert/strict";
import { readCatalog } from "../tools/catalog.mjs";
import {
  TALENTO_NEUTRO, ajustarPlanPorTalento, caracteristicaTecnicaCuerpo,
  normalizarTalentos, planEstudio, talentoDesdeD20, talentoDeRama
} from "../scripts/verbe-327.js";

const D = readCatalog();
const RAMAS_ESPERADAS = [
  "forma", "velo", "cuerpo", "mirada", "sello", "pacto", "pulso",
  "hilo", "quietud", "rastro", "sangre", "umbral", "vasija"
];

test("el catálogo completo tiene talento para sus trece ramas, incluidas las especiales y cerradas", () => {
  assert.deepEqual(D.ramas.map(r => r.id).sort(), [...RAMAS_ESPERADAS].sort());
  const talentos = normalizarTalentos({ forma: 4, sangre: 17, pulso: 0, inventada: 20 }, D.ramas);
  assert.equal(Object.keys(talentos).length, 13);
  assert.equal(talentos.forma, 4);
  assert.equal(talentos.sangre, 17);
  assert.equal(talentos.pulso, 0);
  for (const rama of D.ramas.filter(r => !["forma", "sangre", "pulso"].includes(r.id))) {
    assert.equal(talentos[rama.id], TALENTO_NEUTRO, `${rama.id} recibe talento neutral al migrar o inicializar`);
  }
  assert.equal(talentoDeRama(talentos, "rama-ausente"), TALENTO_NEUTRO);
});

test("el d20 de talento convierte un 1 natural en cero y conserva el resto", () => {
  assert.equal(talentoDesdeD20(1), 0);
  assert.equal(talentoDesdeD20(2), 2);
  assert.equal(talentoDesdeD20(10), 10);
  assert.equal(talentoDesdeD20(20), 20);
  for (const invalido of [0, 21, 2.5, NaN]) {
    assert.throws(() => talentoDesdeD20(invalido), RangeError);
  }
});

test("el talento modifica el esfuerzo de entrenamiento sin alterar el plan neutral antiguo", () => {
  assert.deepEqual(planEstudio(0), { exitos: 3, cd: 13 });
  assert.deepEqual(ajustarPlanPorTalento({ unidad: "dias", exitos: 3, cd: 13 }, 10), {
    unidad: "dias", exitos: 3, cd: 13
  });
  const bajo = planEstudio(0, 2);
  assert.deepEqual([bajo.exitos, bajo.cd, bajo.bloqueada], [11, 17, false]);
  const alto = planEstudio(0, 18);
  assert.ok(alto.exitos < 3);
  assert.ok(alto.cd < 13);
  const genio = planEstudio(0, 20);
  assert.deepEqual([genio.exitos, genio.cd, genio.genio], [1, 10, true]);
  assert.equal(planEstudio(0, 0).bloqueada, true);
});

test("las técnicas de Cuerpo usan Fuerza, Destreza o Constitución según su función", () => {
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-martillo" }), "str");
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-presa" }), "str");
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-salto" }), "dex");
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-postura" }), "dex");
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-guardia" }), "con");
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-magma-coraza" }), "con");
  const actor = { system: { abilities: { str: { mod: 2 }, dex: { mod: 3 } } } };
  assert.equal(caracteristicaTecnicaCuerpo({ id: "cuerpo-aguantar" }, actor), "dex",
    "Aguantar conserva su regla escrita: usa el mayor entre Fuerza y Destreza.");
  assert.equal(caracteristicaTecnicaCuerpo({
    id: "cuerpo-nueva-tecnica",
    meta: { atributoCuerpo: "con" }
  }), "con", "el catálogo puede declarar un atributo explícito");
});

test("todas las técnicas del catálogo de Cuerpo reciben un atributo físico válido", () => {
  const cuerpo = D.tecnicas.filter(t => t.rama === "cuerpo");
  assert.ok(cuerpo.length >= 60, "la auditoría debe cubrir el repertorio completo de Cuerpo");
  for (const tecnica of cuerpo) {
    const atributo = caracteristicaTecnicaCuerpo(tecnica, {
      system: { abilities: { str: { mod: 2 }, dex: { mod: 2 } } }
    });
    assert.ok(["str", "dex", "con"].includes(atributo), `${tecnica.id}: ${atributo}`);
  }
});
