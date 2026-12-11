import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/foundry.mjs';
const { carpetaDe, PACKS, importarPF2e } = await import('../scripts/pf2e-dotes.js');
const f = x => ({ flags: { 'ecos-frontera': { pf2e: x } } });

test('3.52 · cada dote, especie y objeto de PF2e va a su carpeta', () => {
  assert.deepEqual(carpetaDe('dotes', f({ categoria: 'class', clase: ['fighter'] })), ['De clase', 'Guerrero']);
  assert.deepEqual(carpetaDe('dotes', f({ categoria: 'ancestry', ascendencia: ['kobold'] })), ['De especie/linaje', 'Kobold']);
  assert.deepEqual(carpetaDe('dotes', f({ categoria: 'skill', nivel: 4 })), ['De habilidad', 'Nivel 4']);
  assert.deepEqual(carpetaDe('razas', f({ tipo: 'herencia', versatil: true })), ['Linajes versátiles']);
  assert.deepEqual(carpetaDe('razas', f({ tipo: 'raza' })), ['Especies']);
  assert.deepEqual(carpetaDe('objetos', f({ grupo: 'Venenos' })), ['Venenos']);
  assert.equal(Object.keys(PACKS).length, 3);
});

test('las dotes normales ya no leen exportaciones locales PF2e', async () => {
  const oldGame = globalThis.game, oldFetch = globalThis.fetch, llamadas = [];
  globalThis.game = { user: { isGM: true }, users: { activeGM: { isSelf: true } } };
  globalThis.fetch = async url => { llamadas.push(String(url)); throw new Error('No debe leer datos locales'); };
  try {
    const resultado = await importarPF2e('dotes', { avisar: false });
    assert.equal(resultado.ok, true);
    assert.equal(resultado.omitido, true);
    assert.match(resultado.motivo, /data\/dotes-dnd5e-originales\.json/);
    assert.deepEqual(llamadas, []);
  } finally {
    if (oldGame === undefined) delete globalThis.game; else globalThis.game = oldGame;
    if (oldFetch === undefined) delete globalThis.fetch; else globalThis.fetch = oldFetch;
  }
});
