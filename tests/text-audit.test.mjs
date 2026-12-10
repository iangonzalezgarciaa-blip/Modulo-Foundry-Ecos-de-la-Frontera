import test from 'node:test';
import assert from 'node:assert/strict';
import { huellaReglas } from '../tools/text-audit.mjs';

test('la huella de reglas cubre herencias, ojos, hitos, tradiciones y composiciones', () => {
  const D = {
    tecnicas: [], dotes: [], linajes: [], herencias: [], miradas: [],
    hitosShinobi: [], tradicionesShinobi: [], combos: {},
    kekkeiGenkai: [], kekkeiTota: [], kekkeiMoraRelacionada: [],
    costo: [], gradoMax: []
  };
  const R = { reliquias: [] };
  const original = huellaReglas(D, R);
  const cambios = [
    ['herencias', [{ id: 'herencia-prueba', nombre: 'Herencia de prueba' }]],
    ['miradas', [{ id: 'ojo-prueba', requisitosEtapa: { 4: { hito: 'hito-prueba' } } }]],
    ['hitosShinobi', [{ id: 'hito-prueba', nombre: 'Hito de prueba' }]],
    ['tradicionesShinobi', [{ id: 'tradicion-prueba', nombre: 'Tradición de prueba' }]],
    ['combos', { prueba: ['agua', 'tierra'] }],
    ['kekkeiGenkai', [{ id: 'kg-prueba', naturalezas: ['agua', 'tierra'] }]],
    ['kekkeiTota', [{ id: 'tota-prueba', naturalezas: ['tierra', 'viento', 'fuego'] }]],
    ['kekkeiMoraRelacionada', [{ id: 'mora-prueba' }]]
  ];
  for (const [campo, valor] of cambios) {
    const cambiado = structuredClone(D);
    cambiado[campo] = valor;
    assert.notEqual(huellaReglas(cambiado, R), original, `la huella debe cubrir ${campo}`);
  }
});

test('la huella de reglas no cambia por mutaciones de texto informativo excluido', () => {
  const D = {
    tecnicas: [], dotes: [{ id: 'dote-prueba', texto: 'Texto original', textoJ: 'Texto original', mejora: 'Texto original', automatizacion: 'Texto original', trazos: 2 }],
    linajes: [], herencias: [], miradas: [], hitosShinobi: [], tradicionesShinobi: [],
    combos: {}, kekkeiGenkai: [], kekkeiTota: [], kekkeiMoraRelacionada: [], costo: [], gradoMax: []
  };
  const R = { reliquias: [] };
  const original = huellaReglas(D, R);
  const cambiado = structuredClone(D);
  cambiado.dotes[0].texto = 'Texto reescrito';
  cambiado.dotes[0].textoJ = 'Texto reescrito';
  cambiado.dotes[0].mejora = 'Texto reescrito';
  cambiado.dotes[0].automatizacion = 'Texto reescrito';
  assert.equal(huellaReglas(cambiado, R), original);
});
