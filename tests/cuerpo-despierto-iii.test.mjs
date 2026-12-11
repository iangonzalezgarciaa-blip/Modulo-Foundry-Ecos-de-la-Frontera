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

test('Cuerpo despierto III publica el bono de fallo para Midi-QOL y comparte el contador de una carga por Descanso Largo', async () => {
  resetEnvironment();
  V.usarDatos(D, 'activo');
  const actor = new MockActor(7, { dotes: [ID] });
  const dote = D.dotes.find(x => x.id === ID);
  await V._prueba.rasgoDote(actor, dote);

  const item = actor.items.find(i => i.getFlag('ecos-frontera', 'verbe')?.dote === ID);
  assert.ok(item, 'la dote se conserva como objeto en la hoja');
  assert.equal(item.system.identifier, ID);
  assert.equal(item.system.uses.max, '1');
  assert.deepEqual(item.system.uses.recovery, [{ period: 'lr', type: 'recoverAll' }]);

  const effect = item.effects[0];
  assert.equal(effect.transfer, true, 'el efecto opcional se aplica al actor');
  const changes = Object.fromEntries(effect.changes.map(c => [c.key, c.value]));
  assert.equal(changes['flags.midi-qol.optional.cuerpoDespiertoIII.count'], 'ItemUses.identifier.innato-cuerpo-3');
  assert.equal(changes['flags.midi-qol.optional.cuerpoDespiertoIII.save.fail.con'], 'reroll-query');

  item.system.uses.spent = 1; // Midi-QOL consume el objeto de uso al aceptar la repetición.
  await V._prueba.sincronizarUsoCuerpoDespiertoIII(item);
  assert.equal(V.estado(actor).usosDote[ID], true, 'el contador de Midi-QOL se refleja en el estado del Verbe');

  await V.alDescansar(actor, {}, { type: 'short' });
  assert.equal(item.system.uses.spent, 1, 'el Descanso Corto no repone la carga');
  assert.equal(V.estado(actor).usosDote[ID], true);
  await V.alDescansar(actor, {}, { type: 'long' });
  assert.equal(item.system.uses.spent, 0, 'el Descanso Largo repone el contador del objeto');
  assert.equal(V.estado(actor).usosDote[ID], false);

  game.modules.set('midi-qol', { active: true });
  const original = MockActor.prototype.rollSavingThrow;
  assert.equal(V.instalarRepeticionCuerpoDespiertoIII(), false, 'con Midi-QOL activo no se instala un segundo diálogo nativo');
  assert.equal(MockActor.prototype.rollSavingThrow, original);
});
