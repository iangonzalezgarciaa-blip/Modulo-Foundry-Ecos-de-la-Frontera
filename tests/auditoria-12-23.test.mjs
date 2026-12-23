import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/foundry.mjs';

test('auditoría 23-dic: Correr, Desengancharse y Esquivar desde el menú no fallan (variable «adicional» indefinida)', async () => {
  const { usarBasica } = await import('../scripts/accion-estandar.js');
  const mensajes = [];
  const prev = { ChatMessage: globalThis.ChatMessage, combat: globalThis.game?.combat, combats: globalThis.game?.combats };
  globalThis.ChatMessage = { create: async d => { mensajes.push(d); return d; }, getSpeaker: () => ({}) };
  game.combat = null;
  const estados = [];
  const actor = { id: 'a1', name: 'Prueba', system: { attributes: { movement: { walk: 30 } } }, items: [], toggleStatusEffect: async (id, o) => estados.push([id, o?.active]) };
  try {
    for (const id of ['correr', 'desenganche', 'esquivar']) assert.notEqual(await usarBasica(actor, id), false, id);
    assert.equal(mensajes.length, 3, 'cada acción anuncia en el chat');
    assert.ok(mensajes.every(m => /Acción\)/.test(m.content)), 'gasta la Acción, no la adicional');
  } finally {
    globalThis.ChatMessage = prev.ChatMessage; game.combat = prev.combat;
  }
});

test('auditoría 23-dic: Deshacer borra de verdad las claves que ya no están (setFlag fusionaba)', async () => {
  const { updateMapa } = await import('../scripts/deshacer.js');
  const u = updateMapa('flags.ecos-frontera.turnoDnD', { c2: { accion: true } }, { c1: { accion: true }, c2: {} });
  assert.deepEqual(u['flags.ecos-frontera.turnoDnD.c2'], { accion: true });
  const borra = Object.keys(u).find(k => k !== 'flags.ecos-frontera.turnoDnD.c2');
  assert.ok(/c1$/.test(borra), 'c1 se borra');
  assert.ok(/-=c1$/.test(borra) || u[borra] !== undefined, 'con «-=» o con el operador de borrado de Foundry 14');
});

test('auditoría 23-dic: Leer el golpe / Cambio de lugar deshacen solo lo de su objetivo', async () => {
  const { separarParte } = await import('../scripts/deshacer.js');
  const d = { cambios: [], sumar: [{ uuid: 'Actor.a', sumar: {} }, { uuid: 'Actor.b', sumar: {} }], borrar: ['Actor.a.ActiveEffect.x', 'Actor.b.ActiveEffect.y', 'Actor.ab.ActiveEffect.z'] };
  const { parte, resto } = separarParte(d, 'Actor.a');
  assert.deepEqual(parte.sumar.map(x => x.uuid), ['Actor.a']);
  assert.deepEqual(parte.borrar, ['Actor.a.ActiveEffect.x'], 'Actor.ab no es Actor.a');
  assert.deepEqual(resto.borrar, ['Actor.b.ActiveEffect.y', 'Actor.ab.ActiveEffect.z']);
});

test('auditoría 23-dic: activeOwner (no existe en Foundry 14) = jugador conectado con permiso de dueño', async () => {
  const { propietarioActivoDe, instalarPropietarioActivo } = await import('../scripts/propietario-activo.js');
  const dueño = { id: 'p1', active: true, isGM: false }, otro = { id: 'p2', active: true, isGM: false }, dm = { id: 'g', active: true, isGM: true };
  const actor = { testUserPermission: u => u.id === 'p1' };
  assert.equal(propietarioActivoDe(actor, [dm, otro, dueño]), dueño);
  assert.equal(propietarioActivoDe(actor, [dm, { ...dueño, active: false }]), null, 'sin jugador conectado decide el DM');
  class A {} ; assert.equal(instalarPropietarioActivo(A), true); assert.equal(instalarPropietarioActivo(A), false, 'no pisa uno existente');
});
