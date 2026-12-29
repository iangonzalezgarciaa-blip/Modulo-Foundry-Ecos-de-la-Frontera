import test from "node:test";
import assert from "node:assert/strict";
import { esTactil, debeMostrar, textoBono, valorSalvacion, conjuroDisponible, armarSecciones, DIRECCIONES, PESTANAS } from "../scripts/menu-tactil.js";

test("detecta tablet y deja fuera el PC con ratón", () => {
  assert.equal(esTactil({ maxTouchPoints: 5, coarse: true, hoverNone: true }), true);
  assert.equal(esTactil({ maxTouchPoints: 10, coarse: true, hoverNone: false, anyFine: false }), true);
  assert.equal(esTactil({ maxTouchPoints: 0, coarse: false, hoverNone: false, anyFine: true }), false);
  // portátil con pantalla táctil y ratón: no se fuerza
  assert.equal(esTactil({ maxTouchPoints: 10, coarse: false, hoverNone: false, anyFine: true }), false);
  assert.equal(esTactil(), false);
});

test("el DM lo apaga para todos; el jugador lo fuerza o lo oculta", () => {
  assert.equal(debeMostrar({ permitido: true, modo: "auto", tactil: true }), true);
  assert.equal(debeMostrar({ permitido: true, modo: "auto", tactil: false }), false);
  assert.equal(debeMostrar({ permitido: true, modo: "siempre", tactil: false }), true);
  assert.equal(debeMostrar({ permitido: true, modo: "nunca", tactil: true }), false);
  assert.equal(debeMostrar({ permitido: false, modo: "siempre", tactil: true }), false);
});

test("bonos y salvaciones de cualquier versión de dnd5e", () => {
  assert.equal(textoBono(3), "+3");
  assert.equal(textoBono(0), "+0");
  assert.equal(textoBono(-2), "−2");
  assert.equal(valorSalvacion({ save: { value: 5 } }), 5);
  assert.equal(valorSalvacion({ save: 2 }), 2);
  assert.equal(valorSalvacion({}), 0);
});

test("solo aparecen conjuros que se pueden lanzar", () => {
  assert.equal(conjuroDisponible({ system: { level: 0, method: "spell", prepared: 0 } }), true);
  assert.equal(conjuroDisponible({ system: { level: 1, method: "spell", prepared: 0 } }), false);
  assert.equal(conjuroDisponible({ system: { level: 1, method: "spell", prepared: 1 } }), true);
  assert.equal(conjuroDisponible({ system: { level: 2, method: "spell", prepared: 2 } }), true);
  assert.equal(conjuroDisponible({ system: { level: 3, method: "innate", prepared: 0 } }), true);
  assert.equal(conjuroDisponible({ system: { level: 1, preparation: { mode: "prepared", prepared: false } } }), false);
  assert.equal(conjuroDisponible({ system: { level: 1, method: "spell", prepared: 0 } }, true), true);
});

const actividades = n => ({ size: n });
const actor = {
  type: "character", name: "Eleonor", img: "e.webp",
  system: {
    attributes: { hp: { value: 12, max: 20, temp: 3 }, ac: { value: 15 } },
    skills: { prc: { total: 4 }, ath: { total: -1 } },
    abilities: { dex: { mod: 3, save: { value: 5 } }, str: { mod: -1, save: { value: -1 } } },
    spells: { spell1: { value: 2, max: 3 }, spell2: { value: 0, max: 0 }, pact: { value: 1, max: 1, level: 2 } }
  },
  items: [
    { id: "w1", type: "weapon", name: "Espada corta", system: { equipped: true, activities: actividades(1) }, labels: { toHit: "+5" } },
    { id: "w2", type: "weapon", name: "Arco guardado", system: { equipped: false } },
    { id: "s0", type: "spell", name: "Rayo de escarcha", system: { level: 0, method: "spell", prepared: 2 } },
    { id: "s1", type: "spell", name: "Escudo", system: { level: 1, method: "spell", prepared: 1 } },
    { id: "s1b", type: "spell", name: "Sueño", system: { level: 1, method: "spell", prepared: 0 } },
    { id: "s2", type: "spell", name: "Paso brumoso", system: { level: 2, method: "pact", prepared: 0 } },
    { id: "f1", type: "feat", name: "Canción de la espada", system: { activities: actividades(1), uses: { max: 2, spent: 1 } } },
    { id: "f2", type: "feat", name: "Pasiva", system: { activities: actividades(0) } },
    { id: "c1", type: "consumable", name: "Poción de curación", system: { quantity: 2, activities: actividades(1) } },
    { id: "c2", type: "consumable", name: "Poción vacía", system: { quantity: 0 } },
    { id: "e1", type: "equipment", name: "Capa", system: { equipped: true, activities: actividades(0) } },
    { id: "cl", type: "class", name: "Mago", system: {} }
  ]
};

test("arma las secciones de la ficha en versión simple", () => {
  const s = armarSecciones(actor, { habilidades: { prc: "Percepción", ath: "Atletismo" }, caracteristicas: { dex: "Destreza", str: "Fuerza" } });
  assert.equal(s.nombre, "Eleonor");
  assert.deepEqual(s.pg, { value: 12, max: 20, temp: 3 });
  assert.equal(s.ca, 15);
  assert.deepEqual(s.ataques.map(a => a.id), ["w1"]);
  assert.equal(s.ataques[0].detalle, "+5");
  assert.deepEqual(s.conjuros.map(g => g.etiqueta), ["Trucos", "Nivel 1", "Nivel 2"]);
  assert.deepEqual(s.conjuros[1].items.map(i => i.id), ["s1"]);
  assert.deepEqual(s.conjuros[1].espacios, { value: 2, max: 3 });
  assert.equal(s.conjuros[2].espacios, null);
  assert.deepEqual(s.conjuros[2].pacto, { value: 1, max: 1 });
  assert.deepEqual(s.rasgos.map(r => r.id), ["f1"]);
  assert.deepEqual(s.rasgos[0].usos, { value: 1, max: 2 });
  assert.deepEqual(s.objetos.map(o => o.id), ["c1"]);
  assert.deepEqual(s.habilidades.map(h => h.nombre), ["Atletismo", "Percepción"]);
  assert.deepEqual(s.salvaciones.map(h => [h.clave, h.bono]), [["str", -1], ["dex", 5]]);
  assert.deepEqual(s.pruebas.map(h => [h.clave, h.bono]), [["str", -1], ["dex", 3]]);
});

test("un PNJ ve todos sus conjuros y una ficha vacía no rompe", () => {
  const pnj = { ...actor, type: "npc" };
  assert.deepEqual(armarSecciones(pnj).conjuros[1].items.map(i => i.id).sort(), ["s1", "s1b"]);
  const s = armarSecciones(null);
  assert.deepEqual(s.ataques, []);
  assert.deepEqual(s.conjuros, []);
});

test("mando de ocho direcciones con el centro libre y pestañas sin repetir", () => {
  assert.equal(DIRECCIONES.length, 9);
  assert.equal(DIRECCIONES[4], null);
  assert.equal(DIRECCIONES.filter(Boolean).length, 8);
  assert.equal(new Set(PESTANAS.map(p => p[0])).size, PESTANAS.length);
});
