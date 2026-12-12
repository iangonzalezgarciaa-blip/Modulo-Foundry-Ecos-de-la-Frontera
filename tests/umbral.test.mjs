import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { tecnicaChocable, reaccionDefensiva } from '../scripts/verbe-clash.js';

const D = readCatalog();
const byId = id => {
  const t = D.tecnicas.find(x => x.id === id);
  assert.ok(t, 'falta la técnica ' + id);
  return t;
};
const itemOf = t => ({
  name: t.n,
  type: t.item.type,
  system: t.item.system,
  effects: t.item.effects,
  flags: t.item.flags,
  getFlag(scope, key) { return this.flags?.[scope]?.[key]; }
});
const activityOf = t => Object.values(t.item.system.activities ?? {})[0];

test('3.92.61 · Umbral añade decisiones ofensivas y tácticas en niveles 1, 3, 5 y 7', () => {
  const expected = [
    ['umbral-aguja-pliegue', 1, 1, 'action', 'attack'],
    ['umbral-ancla-salida', 2, 3, 'bonus', 'utility'],
    ['umbral-pua-entre-pliegues', 3, 5, 'action', 'attack'],
    ['umbral-intercambio-esquina', 3, 5, 'bonus', 'utility'],
    ['umbral-traba-horizonte', 4, 7, 'action', 'save'],
    ['umbral-retorno-anclado', 4, 7, 'reaction', 'utility']
  ];
  for (const [id, grado, nivel, activacion, actividad] of expected) {
    const t = byId(id);
    assert.equal(t.rama, 'umbral', id);
    assert.equal(t.g, grado, id);
    assert.equal(t.nivelMin, nivel, id);
    assert.equal(t.obtencion?.nivel, nivel, id);
    assert.equal(t.item.system.activation.type, activacion, id);
    assert.equal(activityOf(t)?.type, actividad, id);
  }
  assert.equal(activityOf(byId('umbral-aguja-pliegue')).damage.parts[0].number, 1);
  assert.equal(activityOf(byId('umbral-aguja-pliegue')).damage.parts[0].denomination, 6);
  assert.equal(activityOf(byId('umbral-pua-entre-pliegues')).damage.parts[0].number, 2);
  assert.equal(activityOf(byId('umbral-pua-entre-pliegues')).damage.parts[0].denomination, 4);
  assert.ok(activityOf(byId('umbral-traba-horizonte')).effects.length > 0, 'la técnica de control lleva efecto hostil');
  assert.equal(reaccionDefensiva(byId('umbral-retorno-anclado')), false, 'Retorno al ancla no se ofrece antes de confirmar el impacto');
  assert.equal(reaccionDefensiva(byId('umbral-retorno-anclado'), { fase: 'postDamage', tiposDano: ['slashing'] }), true,
    'Retorno al ancla se ofrece después del impacto y antes de aplicar el daño');
});

test('3.92.61 · el choque de Umbral distingue amenaza entrante de contratécnica', () => {
  const verifica = (id, entrante, contratécnica) => {
    const t = byId(id), item = itemOf(t), activity = activityOf(t);
    assert.equal(tecnicaChocable(item, activity, 'entrante'), entrante, id + ' entrante');
    assert.equal(tecnicaChocable(item, activity, 'contratécnica'), contratécnica, id + ' contratécnica');
  };
  verifica('umbral-aguja-pliegue', true, true);
  verifica('umbral-pua-entre-pliegues', true, true);
  verifica('umbral-flanco', false, false);
  verifica('umbral-puerta-guardia', true, false);
  verifica('umbral-traba-horizonte', true, false);
  verifica('umbral-segundo-paso', true, false);
  verifica('umbral-puerta-colapso', false, false);
  verifica('umbral-kamui-corte', false, false);
  verifica('umbral-kamui-shuriken', true, true);
});

test('3.92.61 · utilidades, intercambio y reacciones no se convierten en proyectiles de choque', () => {
  for (const id of ['umbral-ancla-salida', 'umbral-intercambio-esquina', 'umbral-retorno-anclado', 'umbral-paso-corto']) {
    const t = byId(id), item = itemOf(t);
    assert.equal(tecnicaChocable(item), false, id);
    assert.equal(tecnicaChocable(item, activityOf(t), 'entrante'), false, id);
    assert.equal(tecnicaChocable(item, activityOf(t), 'contratécnica'), false, id);
  }
});
