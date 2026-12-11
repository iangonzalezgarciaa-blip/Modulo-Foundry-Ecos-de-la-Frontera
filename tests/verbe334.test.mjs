import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readCatalog } from '../tools/catalog.mjs';
import { MockActor } from './helpers/foundry.mjs';
import { textoForzarse, alcanceSustitucion, piesEscape, pruebaEscape, usaManos, recargarConMoneda } from '../scripts/verbe-334.js';
const D = readCatalog();

test('3.34 · forzarse explica la CD, el Agotamiento y cómo recuperarse', () => {
  const t = textoForzarse({ nombre: 'Golpe hondo', valor: 1, despues: -2, limite: -6, grado: 2, agotamiento: 1, recDia: 4 });
  assert.match(t.pregunta, /quedan <b>1<\/b>.*<b>-2<\/b>.*límite es -6/);
  assert.match(t.riesgo, /CD 12/); assert.match(t.riesgo, /irías a 2/);
  assert.match(t.recuperar, /mitad de la deuda/); assert.match(t.recuperar, /unos 4/);
});
test('3.34 · Sustitución: adyacente, +5 ft por mejora, 30 ft con Sustitución lejana; escapes crecen con el grado', () => {
  assert.equal(alcanceSustitucion(), 5); assert.equal(alcanceSustitucion({ mejoras: 2 }), 15); assert.equal(alcanceSustitucion({ lejana: true }), 30);
  assert.equal(piesEscape(1), 10); assert.equal(piesEscape(3), 20);
  assert.equal(pruebaEscape('velo'), 'arc'); assert.equal(pruebaEscape('cuerpo'), 'prc');
});
test('3.34 · lo de D&D que usa las manos se reconoce; las técnicas del Verbe no', () => {
  assert.equal(usaManos({ type: 'attack', item: { type: 'weapon', flags: {} } }), true);
  assert.equal(usaManos({ type: 'utility', item: { type: 'spell', flags: {}, system: { properties: new Set(['somatic']) } } }), true);
  assert.equal(usaManos({ type: 'utility', item: { type: 'spell', flags: {}, system: { properties: new Set(['vocal']) } } }), false);
  assert.equal(usaManos({ type: 'attack', item: { type: 'spell', flags: { 'ecos-frontera': { verbe: { id: 'x' } } } } }), false);
});
test('3.34 · catálogo: un escape por rama, la Moneda al Verbe es innata, lo que daña cuesta y Sombra bajo el salto no gasta movimiento', () => {
  for (const r of D.ramas) assert.ok(D.tecnicas.find(t => t.id === `${r.id}-escape` && t.item.flags['ecos-frontera'].verbe.escape), r.id);
  assert.ok(D.innatos.includes('moneda-al-verbe'));
  assert.equal(D.dotes.find(d => d.id === 'moneda-al-verbe').trazos, 0);
  assert.match(D.tecnicas.find(t => t.id === 'cuerpo-sombra-danzante').texto, /no gasta tu movimiento/);
});

test('los cinco dones se conceden al despertar y la ayuda los enumera', () => {
  const dones = ['innato-sentido', 'innato-cuerpo', 'innato-aliento', 'innato-paso', 'moneda-al-verbe'];
  for (const id of dones) {
    assert.ok(D.innatos.includes(id), `${id} debe estar en la lista de dones innatos`);
    assert.equal(D.dotes.find(d => d.id === id)?.trazos, 0, `${id} debe tener coste inicial cero`);
  }
  const guia = fs.readFileSync(new URL('../scripts/verbe.js', import.meta.url), 'utf8');
  assert.ok(guia.includes('Al despertar recibes automáticamente cinco dones innatos'));
  for (const nombre of ['Sentido del Verbe', 'Cuerpo despierto', 'Aliento del Verbe', 'Paso del Verbe', 'Moneda al Verbe']) {
    assert.ok(guia.includes(nombre), `${nombre} debe aparecer en la ayuda`);
  }
  assert.doesNotMatch(guia, /Todo el que despierta tiene cuatro dones/);
});


test('la Moneda Antigua no se consume si la acción Verbe deja de estar disponible antes del pago', async () => {
  const actor = new MockActor(5, { dotes: ['moneda-al-verbe'], turnoTecnicas: { combate: 'combate-prueba', acciones: 0 } });
  const getFlag = actor.getFlag.bind(actor);
  let lecturas = 0;
  actor.getFlag = (mod, clave) => {
    if (mod === 'ecos-frontera' && clave === 'verbe') {
      lecturas++;
      const actual = getFlag(mod, clave);
      // Simula que otra resolución consume la acción entre la comprobación previa y el gasto.
      if (lecturas >= 3) return { ...actual, turnoTecnicas: { combate: 'combate-prueba', acciones: 1 } };
      return actual;
    }
    return getFlag(mod, clave);
  };
  const anterior = game.combat;
  game.combat = { id: 'combate-prueba', started: true, combatants: [{ actor, actorId: actor.id }] };
  try {
    const monedasAntes = actor.system.currency.soul;
    const resultado = await recargarConMoneda(actor);
    assert.equal(resultado, false);
    assert.equal(actor.system.currency.soul, monedasAntes, 'la moneda permanece intacta');
    assert.equal(lecturas, 3, 'la acción cambió entre la comprobación inicial y el gasto');
  } finally {
    game.combat = anterior;
  }
});
