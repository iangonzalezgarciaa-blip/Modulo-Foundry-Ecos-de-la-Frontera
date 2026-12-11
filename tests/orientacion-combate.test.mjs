import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PENALIZACION_DEFENSA, normalizarRotacion, vectorFrente, rotacionHacia,
  sectorPorOrientacion, bonificadorPorOrientacion, elegirDestinoAlcanzable
} from '../scripts/orientacion-combate.js';

test('la rotación de Foundry usa 0 grados como sur y se normaliza a 0–360', () => {
  assert.equal(normalizarRotacion(720), 0);
  assert.equal(normalizarRotacion(-90), 270);
  assert.deepEqual(vectorFrente(0), { x: -0, y: 1 });
  assert.equal(rotacionHacia({ x: 0, y: 0 }, { x: 0, y: 100 }), 0);
  assert.equal(rotacionHacia({ x: 0, y: 0 }, { x: 100, y: 0 }), 270);
  assert.deepEqual(vectorFrente(270), { x: 1, y: 0 });
});

test('cuadrícula cuadrada: frente, flancos y espalda clasifican las ocho direcciones vecinas', () => {
  const centro = { x: 0, y: 0 };
  assert.equal(sectorPorOrientacion(0, centro, { x: 0, y: 100 }), 'frente');
  assert.equal(sectorPorOrientacion(0, centro, { x: 100, y: 100 }), 'frente');
  assert.equal(sectorPorOrientacion(0, centro, { x: -100, y: 100 }), 'frente');
  assert.equal(sectorPorOrientacion(0, centro, { x: 100, y: 0 }), 'flanco');
  assert.equal(sectorPorOrientacion(0, centro, { x: -100, y: 0 }), 'flanco');
  assert.equal(sectorPorOrientacion(0, centro, { x: 0, y: -100 }), 'espalda');
  assert.equal(sectorPorOrientacion(0, centro, { x: 100, y: -100 }), 'espalda');
  assert.equal(sectorPorOrientacion(0, centro, { x: -100, y: -100 }), 'espalda');
});

test('cuadrícula hexagonal: un frente, una espalda y cuatro flancos', () => {
  const centro = { x: 0, y: 0 };
  assert.equal(sectorPorOrientacion(0, centro, { x: 0, y: 100 }, { hexagonal: true }), 'frente');
  assert.equal(sectorPorOrientacion(0, centro, { x: 100, y: 0 }, { hexagonal: true }), 'flanco');
  assert.equal(sectorPorOrientacion(0, centro, { x: 50, y: -86.6 }, { hexagonal: true }), 'espalda');
  assert.equal(sectorPorOrientacion(0, centro, { x: -100, y: 0 }, { hexagonal: true }), 'flanco');
});

test('los ataques reciben +2 desde un flanco y +5 desde la espalda; frente no altera la CA', () => {
  const centro = { x: 0, y: 0 };
  assert.deepEqual(bonificadorPorOrientacion(0, centro, { x: 0, y: 50 }), { sector: 'frente', bono: 0 });
  assert.deepEqual(bonificadorPorOrientacion(0, centro, { x: 50, y: 0 }), { sector: 'flanco', bono: 2 });
  assert.deepEqual(bonificadorPorOrientacion(0, centro, { x: 0, y: -50 }), { sector: 'espalda', bono: 5 });
  assert.deepEqual(PENALIZACION_DEFENSA, { frente: 0, flanco: 2, espalda: 5 });
});

test('Interponerse elige el menor coste que cabe en el movimiento disponible', () => {
  const destinos = [{ id: 'largo', costo: 15 }, { id: 'corto', costo: 5 }, { id: 'inalcanzable', costo: 25 }];
  assert.equal(elegirDestinoAlcanzable(destinos, d => ({ cost: d.costo }), 10).id, 'corto');
  assert.equal(elegirDestinoAlcanzable(destinos, d => ({ cost: d.costo }), 4), null);
});
