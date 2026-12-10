import test from 'node:test';
import assert from 'node:assert/strict';
import { MockActor, resetEnvironment, messages } from './helpers/foundry.mjs';
import { readCatalog } from '../tools/catalog.mjs';
const V = await import('../scripts/verbe.js');
const D = readCatalog();
const ID = 'innato-cuerpo-3';

test('Cuerpo despierto III solo permite repetir una salvación de Constitución fallida y con CD conocida', () => {
  assert.equal(V.puedeRepetirSalvacionCuerpoDespiertoIII({ habilidad: 'con', total: 8, cd: 13 }), true);
  assert.equal(V.puedeRepetirSalvacionCuerpoDespiertoIII({ habilidad: 'con', total: 13, cd: 13 }), false);
  assert.equal(V.puedeRepetirSalvacionCuerpoDespiertoIII({ habilidad: 'con', total: 18, cd: 13 }), false);
  assert.equal(V.puedeRepetirSalvacionCuerpoDespiertoIII({ habilidad: 'dex', total: 3, cd: 13 }), false);
  assert.equal(V.puedeRepetirSalvacionCuerpoDespiertoIII({ habilidad: 'con', total: 3 }), false);
  assert.equal(V.puedeRepetirSalvacionCuerpoDespiertoIII({ habilidad: 'con', total: 3, cd: 13, usada: true }), false);
});

test('Cuerpo despierto III devuelve la nueva tirada, consume un uso y lo renueva solo con Descanso Largo', async () => {
  resetEnvironment();
  V.usarDatos(D, 'activo');
  game.user = game.users.get('player');

  const originalSave = MockActor.prototype.rollSavingThrow;
  const originalConfirm = foundry.applications.api.DialogV2.confirm;
  let confirmaciones = 0;
  foundry.applications.api.DialogV2.confirm = async () => { confirmaciones++; return true; };
  MockActor.prototype.rollSavingThrow = async function () { return Array.isArray(this.rollActual) ? this.rollActual : [this.rollActual]; };

  try {
    assert.equal(V.instalarRepeticionCuerpoDespiertoIII(), true);
    const actor = new MockActor(7, { dotes: [ID] });
    const repetida = {
      total: 17,
      options: { target: 14, rollMode: 'publicroll' },
      toMessage: async data => { messages.push({ content: data.flavor }); }
    };
    const fallida = {
      total: 8,
      options: { target: 14, rollMode: 'publicroll' },
      reroll: async () => repetida
    };
    const tiradaAdicional = { total: 12, options: { target: 14 } };
    actor.rollActual = [fallida, tiradaAdicional];

    let resultado = await actor.rollSavingThrow({ ability: 'con', target: 14 });
    assert.equal(resultado[0], repetida, 'el sistema recibe el resultado repetido, no el fallo inicial');
    assert.equal(resultado[1], tiradaAdicional, 'se conservan las tiradas adicionales del mismo proceso');
    assert.equal(confirmaciones, 1);
    assert.equal(V.estado(actor).usosDote[ID], true);
    assert.match(messages.at(-1).content, /Se usa este resultado/);

    await V.alDescansar(actor, {}, { type: 'short' });
    assert.equal(V.estado(actor).usosDote[ID], true, 'un Descanso Corto no renueva el uso');
    resultado = await actor.rollSavingThrow({ ability: 'con', target: 14 });
    assert.equal(resultado[0], fallida);
    assert.equal(confirmaciones, 1, 'no ofrece una segunda repetición antes del largo');

    await V.alDescansar(actor, {}, { type: 'long' });
    assert.equal(V.estado(actor).usosDote[ID], false, 'el Descanso Largo renueva el uso');
    resultado = await actor.rollSavingThrow({ ability: 'con', target: 14 });
    assert.equal(resultado[0], repetida);
    assert.equal(confirmaciones, 2);
  } finally {
    MockActor.prototype.rollSavingThrow = originalSave;
    foundry.applications.api.DialogV2.confirm = originalConfirm;
  }
});
