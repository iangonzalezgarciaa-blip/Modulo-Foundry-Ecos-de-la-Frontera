import test from "node:test";
import assert from "node:assert/strict";
import { distanciaASegmento, puntoJuntoAPuerta, tramoEnBorde, tramoEnPunto, dentroDelCono, enlacesDeCadena, nuevaPuerta, PASO_VOLVER } from "../scripts/puertas-paso.js";

test("distancia de un punto a la puerta", () => {
  assert.equal(distanciaASegmento({ x: 5, y: 3 }, [0, 0, 10, 0]), 3);
  assert.equal(distanciaASegmento({ x: -4, y: 3 }, [0, 0, 10, 0]), 5);
});

test("el token llega del lado de adentro de la puerta", () => {
  const p = puntoJuntoAPuerta([0, 400, 0, 500], { x: 1000, y: 450 }, 100);
  assert.deepEqual(p, { x: 100, y: 450 });
  const q = puntoJuntoAPuerta([2000, 400, 2000, 500], { x: 1000, y: 450 }, 100);
  assert.deepEqual(q, { x: 1900, y: 450 });
});

test("entrada a la izquierda y salida a la derecha del telón", () => {
  const r = { x: 0, y: 0, width: 1000, height: 600 };
  assert.deepEqual(tramoEnBorde(r, "izquierda", 100, 50), [50, 250, 50, 350]);
  assert.deepEqual(tramoEnBorde(r, "derecha", 100, 50), [950, 250, 950, 350]);
});

test("la puerta se orienta según el borde más cercano", () => {
  const r = { x: 0, y: 0, width: 3000, height: 2000 };
  assert.deepEqual(tramoEnPunto({ x: 100, y: 1000 }, r, 80), [100, 960, 100, 1040]);
  assert.deepEqual(tramoEnPunto({ x: 1500, y: 80 }, r, 80), [1460, 80, 1540, 80]);
});

test("cono de visión: delante sí, detrás no", () => {
  const o = { x: 0, y: 0 };
  assert.equal(dentroDelCono(o, 0, 180, { x: 0, y: 100 }), true);
  assert.equal(dentroDelCono(o, 0, 180, { x: 0, y: -100 }), false);
  assert.equal(dentroDelCono(o, 180, 180, { x: 0, y: -100 }), true);
  assert.equal(dentroDelCono(o, 90, 90, { x: -100, y: 0 }), true);
  assert.equal(dentroDelCono(o, 0, 360, { x: 0, y: -100 }), true);
  assert.equal(dentroDelCono(o, 0, 180, { x: 0, y: -10 }, 20), true);
});

test("cadena de escenas: cada una enlaza con la siguiente", () => {
  assert.deepEqual(enlacesDeCadena(["a", "b", "c"]), [["a", "b"], ["b", "c"]]);
  assert.deepEqual(enlacesDeCadena(["a"]), []);
});

test("las puertas nuevas nacen ocultas y no tapan la vista", () => {
  globalThis.CONST = { WALL_DOOR_TYPES: { NONE: 0, DOOR: 1, SECRET: 2 }, WALL_DOOR_STATES: { CLOSED: 0, OPEN: 1, LOCKED: 2 }, WALL_MOVEMENT_TYPES: { NONE: 0, NORMAL: 20 }, WALL_SENSE_TYPES: { NONE: 0, NORMAL: 20 } };
  const w = nuevaPuerta([0, 0, 0, 100], PASO_VOLVER, null);
  assert.equal(w.door, 2);
  assert.equal(w.sight, 0);
  assert.equal(w.move, 0);
  assert.equal(w.flags["ecos-frontera"].paso.escena, "volver");
  assert.equal(w.flags["ecos-frontera"].pasoCreada, true);
  delete globalThis.CONST;
});
