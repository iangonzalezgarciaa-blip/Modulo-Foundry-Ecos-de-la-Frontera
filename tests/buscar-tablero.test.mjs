import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/foundry.mjs';
import { norm, palabras, escenasQueCoinciden, actoresDeConsulta, sugerirMapa, cadenaCarpetas, MAPA_INICIAL } from '../scripts/buscar-tablero.js';

const escenas = [
  { name: 'Tablero Centro', carpeta: 'Ciudad' }, { name: 'Tablero Muro', carpeta: 'Ciudad' },
  { name: 'Piso 1', carpeta: 'Bar de garrick' }, { name: 'Tablero Rio', carpeta: 'bosque salvaje' },
  { name: 'relevo quemado', carpeta: 'caminos' }, { name: 'torre de orlan', carpeta: 'Torre de orlan' }
];
const actores = [
  { id: 'a1', name: 'Garrick Roble Oscuro', cadena: ['La posada de Garrick'] },
  { id: 'a2', name: 'Cabo Ennis Hart', cadena: ['Puesto de guardia y Embajada'] },
  { id: 'a3', name: 'Lobo', cadena: ['Bestias del valle'] },
  { id: 'a4', name: 'Breck Sallow', cadena: ['Caminos y forasteros'] },
  { id: 'a5', name: 'Nutria', cadena: ['Pantano y Agua', 'Criaturas'] },
  { id: 'a6', name: 'Cambista Silas Quorn', cadena: ['Caminos y forasteros'] }
];

test('buscar por tablero: normaliza acentos y mayúsculas', () => {
  assert.equal(norm('  Leñería  Holt '), 'lenería holt'.normalize('NFD').replace(/[̀-ͯ]/g, ''));
  assert.deepEqual(palabras('La leñería y serrería Holt'), ['leneria', 'serreria', 'holt']);
});

test('buscar por tablero: escribir el tablero devuelve los NPC de sus carpetas', () => {
  const ids = actoresDeConsulta('tablero centro', escenas, MAPA_INICIAL, actores);
  assert.ok(ids.has('a2'), 'el cabo del Puesto de guardia sale en el Tablero Centro');
  assert.ok(!ids.has('a3'), 'el lobo no sale en la ciudad');
});

test('buscar por tablero: escribir la carpeta de tableros trae a todos sus tableros', () => {
  const ids = actoresDeConsulta('ciudad', escenas, MAPA_INICIAL, actores);
  assert.ok(ids.has('a2'));
});

test('buscar por tablero: carpeta anidada y NPC sueltos', () => {
  const mapa = { 'tablero rio': { carpetas: ['Criaturas'], actores: ['Breck Sallow'] } };
  const ids = actoresDeConsulta('tablero rio', escenas, mapa, actores);
  assert.deepEqual([...ids].sort(), ['a4', 'a5'], 'la nutria entra por la carpeta madre y Breck por estar suelto');
});

test('buscar por tablero: relevo quemado trae a los de Caminos', () => {
  const ids = actoresDeConsulta('relevo', escenas, { caminos: { carpetas: ['Caminos y forasteros'] } }, actores);
  assert.deepEqual([...ids].sort(), ['a4', 'a6']);
});

test('buscar por tablero: escribir poco o algo sin tablero no añade nada, y el nombre de carpeta sí', () => {
  assert.equal(actoresDeConsulta('re', escenas, MAPA_INICIAL, actores).size, 0);
  assert.equal(actoresDeConsulta('zzzz', escenas, MAPA_INICIAL, actores).size, 0);
  assert.deepEqual([...actoresDeConsulta('posada', escenas, {}, actores)], ['a1']);
  assert.equal(escenasQueCoinciden('rio', escenas).length, 1);
});

test('buscar por tablero: sugerir solo propone lo que falta, por palabras en común', () => {
  const carpetas = ['La posada de Garrick', 'La torre de vigilancia', 'Pantano y Agua', 'La leñería y serrería Holt'];
  const prop = sugerirMapa(escenas, carpetas, {});
  assert.deepEqual(prop['piso 1'].carpetas, ['La posada de Garrick']);
  assert.deepEqual(prop['torre de orlan'].carpetas, ['La torre de vigilancia']);
  assert.equal(prop['tablero rio'], undefined, 'sin palabras en común no se inventa nada');
  assert.equal(sugerirMapa(escenas, carpetas, { 'piso 1': { carpetas: [] } })['piso 1'], undefined, 'no pisa lo que ya está enlazado');
});

test('buscar por tablero: cadena de carpetas', () => {
  const doc = { folder: { name: 'Hija', folder: { name: 'Madre', folder: null } } };
  assert.deepEqual(cadenaCarpetas(doc), ['Hija', 'Madre']);
  assert.deepEqual(cadenaCarpetas({}), []);
});

test('buscar por tablero: un tablero enlazado que aún no existe como escena ya busca', () => {
  const ids = actoresDeConsulta('pantano', [], MAPA_INICIAL, actores);
  assert.ok(ids.has('a5'), 'la nutria de «Pantano y Agua» sale por «pantano combat» sin escena');
  assert.ok(MAPA_INICIAL['montana combat'] && MAPA_INICIAL['cementerio combat']);
});

test('buscar por tablero: el enlace propio del tablero manda sobre el de su carpeta', () => {
  const mapa = { caminos: { carpetas: ['Caminos y forasteros', 'Bestias del valle'] }, 'relevo quemado': { actores: ['Breck Sallow'] } };
  assert.deepEqual([...actoresDeConsulta('relevo quemado', escenas, mapa, actores)], ['a4']);
  assert.ok(actoresDeConsulta('caminos', escenas, mapa, actores).has('a3'), 'la carpeta sigue sirviendo para sus otros tableros');
});
