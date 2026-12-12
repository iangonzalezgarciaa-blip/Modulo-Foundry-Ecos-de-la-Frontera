import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/foundry.mjs';
const { estiloDe, ESTILOS, ESTILO_PNJ } = await import('../scripts/hoja-estilos.js');

test('3.92.69 · once estilos originales para PJ; sin elegir, la hoja conserva el diseño original', () => {
  assert.equal(Object.keys(ESTILOS).length, 11);
  assert.equal(estiloDe({ tipo: 'character', elegido: 'marea' }), 'marea');
  for (const id of ['shinobi', 'carmesi', 'chakra', 'arena', 'niebla', 'flor']) {
    assert.ok(ESTILOS[id], id);
    assert.equal(estiloDe({ tipo: 'character', elegido: id }), id);
    assert.match(ESTILOS[id].c, /^#[0-9a-f]{6}$/i, id + ' tiene un color de acento válido');
    assert.ok(ESTILOS[id].d, id + ' explica su paleta');
  }
  assert.equal(new Set(Object.keys(ESTILOS)).size, 11);
  assert.equal(estiloDe({ tipo: 'character', elegido: undefined }), null);
  assert.equal(estiloDe({ tipo: 'character', elegido: 'inventado' }), null);
});
test('3.51 · los PNJ llevan «Tinta» salvo que el DM elija otro u «Original»; cada usuario puede no verlos', () => {
  assert.equal(estiloDe({ tipo: 'npc' }), 'tinta');
  assert.equal(estiloDe({ tipo: 'npc', pnj: 'sombra' }), 'sombra');
  assert.equal(estiloDe({ tipo: 'npc', pnj: 'shinobi' }), 'shinobi');
  assert.equal(estiloDe({ tipo: 'npc', pnj: 'flor' }), 'flor');
  assert.equal(estiloDe({ tipo: 'npc', pnj: 'original' }), null);
  assert.equal(estiloDe({ tipo: 'character', elegido: 'llama', ver: false }), null);
  assert.equal(estiloDe({ tipo: 'vehicle' }), null);
  assert.ok(ESTILO_PNJ.tinta);
});
