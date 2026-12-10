import test from 'node:test';
import assert from 'node:assert/strict';
import { huellaReglas } from '../tools/text-audit.mjs';

test('la huella de reglas cubre herencias, ojos, hitos, tradiciones y Kekkei', () => {
  const D = { tecnicas: [], dotes: [], linajes: [], herencias: [], miradas: [], hitosShinobi: [], tradicionesShinobi: [], combos: {}, kekkeiGenkai: [], kekkeiTota: [], kekkeiMoraRelacionada: [], costo: [], gradoMax: [] };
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
  for (const [campo, valor] of cambios) { const cambiado = structuredClone(D); cambiado[campo] = valor; assert.notEqual(huellaReglas(cambiado, R), original, `la huella debe cubrir ${campo}`); }
});

test('la huella ignora solo texto informativo y conserva mecánicas', () => {
  const D = { tecnicas: [], dotes: [{ id: 'dote-prueba', texto: 'Original', textoJ: 'Original', mejora: 'Original', automatizacion: 'Original', trazos: 2 }], linajes: [], herencias: [], miradas: [], hitosShinobi: [], tradicionesShinobi: [], combos: {}, kekkeiGenkai: [], kekkeiTota: [], kekkeiMoraRelacionada: [], costo: [], gradoMax: [] };
  const R = { reliquias: [] }; const original = huellaReglas(D, R); const cambiado = structuredClone(D);
  cambiado.dotes[0].texto = 'Reescrito'; cambiado.dotes[0].textoJ = 'Reescrito'; cambiado.dotes[0].mejora = 'Reescrito'; cambiado.dotes[0].automatizacion = 'Reescrito';
  assert.equal(huellaReglas(cambiado, R), original);
});
