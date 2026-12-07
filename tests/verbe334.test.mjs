import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { MockActor, resetEnvironment } from './helpers/foundry.mjs';
import * as V from '../scripts/verbe.js';
import { textoForzarse, alcanceSustitucion, piesEscape, pruebaEscape, usaManos, recargarConMoneda } from '../scripts/verbe-334.js';
const D = readCatalog();
test.beforeEach(() => { resetEnvironment(); V.usarDatos(D, 'activo'); });

test('3.34 · forzarse explica la CD, el Agotamiento y cómo recuperarse', () => {
  const t = textoForzarse({ nombre: 'Golpe hondo', valor: 1, despues: -2, limite: -6, grado: 2, agotamiento: 1, recDia: 4 });
  assert.match(t.pregunta, /quedan <b>1<\/b>.*<b>-2<\/b>.*límite es -6/);
  assert.match(t.riesgo, /CD 12/); assert.match(t.riesgo, /irías a 2/);
  assert.match(t.recuperar, /mitad de la deuda/); assert.match(t.recuperar, /unos 4/);
});
test('3.34 · Sustitución: 3 m base, +5 ft por mejora, 30 ft con Sustitución lejana; escapes crecen con el grado', () => {
  assert.equal(alcanceSustitucion(), 10); assert.equal(alcanceSustitucion({ mejoras: 2 }), 20); assert.equal(alcanceSustitucion({ lejana: true }), 30);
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

test('3.34 · recargar con Moneda aborta si la Acción Verbe deja de estar libre antes del cobro', async () => {
  const actor = new MockActor(5, { dotes: ['moneda-al-verbe'], valor: 5 });
  game.combat = { started: true, id: 'combate', combatants: [{ actor, actorId: actor.id }] };

  // Simula que otra operación consume la Acción Verbe entre la vista previa del botón
  // y el gasto transaccional. turnoVerbe lee el contador dos veces; gastarAccionVerbe lo lee después.
  const getFlag = actor.getFlag.bind(actor);
  let lecturas = 0;
  actor.getFlag = (mod, key) => {
    const actual = getFlag(mod, key);
    if (mod !== 'ecos-frontera' || key !== 'verbe' || !actual) return actual;
    return {
      ...actual,
      get turnoTecnicas() {
        lecturas += 1;
        return { combate: 'combate', acciones: lecturas <= 2 ? 0 : 1, adicionales: 0, mayores: 0 };
      }
    };
  };

  const resultado = await recargarConMoneda(actor);
  assert.equal(resultado, false, 'la recarga se cancela cuando no se pudo pagar la Acción Verbe');
  assert.equal(actor.system.currency.soul, 1, 'no se consume la Moneda Antigua');
  assert.equal(V.estado(actor).valor, 5, 'no se recupera Verbe sin pagar');
  assert.equal(lecturas, 3, 'la tercera lectura representa la comprobación transaccional');
});
