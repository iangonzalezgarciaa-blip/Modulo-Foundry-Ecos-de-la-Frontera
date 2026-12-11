import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';

const D = readCatalog();
const perk = id => {
  const result = D.dotes.find(d => d.id === id);
  assert.ok(result, `falta ${id}`);
  return result;
};

test('Maethra: los diez beneficios iniciales delimitan disparador, alcance y límites de mesa', () => {
  const checks = [
    ['legado-maethra-marca', /Bestia/, /no lees sus pensamientos/, /ni puedes darle órdenes/],
    ['legado-maethra-1-1', /Descanso Largo/, /antes de que se resuelva/, /no evita el daño/, /Apresamiento/],
    ['legado-maethra-1-2', /mínimo 1/, /1,5 m/, /no aumenta el alcance/, /no se acumula/],
    ['legado-maethra-1-3', /como acción/, /radio 9 m/, /se mueve contigo/, /una vez por turno/, /No requiere Concentración/],
    ['legado-maethra-2-1', /tipo Bestia/, /no las obliga a obedecerte/],
    ['legado-maethra-2-2', /como acción/, /ya esté presente/, /no aparece una criatura de la nada/],
    ['legado-maethra-2-3', /como acción/, /durante 1 hora/, /redondeado hacia abajo/, /no concede usos, recursos ni técnicas propias/],
    ['legado-maethra-3-1', /Descanso Largo/, /1 Dado de Golpe/, /estado Hechizado/, /no te vuelve inmune a otros efectos/],
    ['legado-maethra-3-2', /como acción/, /Tu cuerpo permanece/, /10 minutos/],
    ['legado-maethra-3-3', /Descanso Corto/, /PG iguales a tu nivel/, /no lo cancela/, /no evita una muerte instantánea/]
  ];
  for (const [id, ...patterns] of checks) {
    const d = perk(id);
    for (const pattern of patterns) assert.match(d.texto, pattern, `${id}: ${pattern}`);
  }
});

test('Ikkra: los diez beneficios iniciales separan percepción, defensa y activaciones', () => {
  const checks = [
    ['legado-ikkra-marca', /a 9 m/, /no identificas/i, /nivel ni estado de ánimo/],
    ['legado-ikkra-1-1', /ataques a distancia/, /No puedes quedar Cegado/, /no te permite ver a través/],
    ['legado-ikkra-1-2', /1,5 m de piedra/, /criaturas invisibles a 9 m/, /otros materiales/, /cobertura/],
    ['legado-ikkra-1-3', /Descanso Largo/, /un único impacto/, /redondeado hacia abajo/, /ni garantiza/, /muerte instantánea/],
    ['legado-ikkra-2-1', /haya insectos/, /no puedes ser Sorprendido/, /Percepción/, /no revela/, /ni funciona/],
    ['legado-ikkra-2-2', /como acción/, /durante 1 minuto/, /empiece su turno/, /2d6/, /no daña a tus aliados/, /misma criatura en un mismo turno/],
    ['legado-ikkra-2-3', /mínimo 1/, /hasta dos enjambres/, /no duplica el número de usos/, /no se acumula/],
    ['legado-ikkra-3-1', /6 de sus 8 horas/, /2 horas restantes/, /actividad extenuante/],
    ['legado-ikkra-3-2', /bonificador de competencia/, /antes de que se lance/, /No consume tu Reacción/, /después de conocer el resultado/],
    ['legado-ikkra-3-3', /criaturas dormidas a 9 m/, /sin controlar su contenido/, /presencia general/, /distancias exactas/, /obstáculos/]
  ];
  for (const [id, ...patterns] of checks) {
    const d = perk(id);
    for (const pattern of patterns) assert.match(d.texto, pattern, `${id}: ${pattern}`);
  }
});

test('el ajuste de claridad no cambia las reglas de adquisición ni convierte beneficios manuales en automatizaciones falsas', () => {
  const ids = [
    'legado-maethra-marca', ...Array.from({length: 3}, (_, r) => [1,2,3].map(s => `legado-maethra-${r+1}-${s}`)).flat(),
    'legado-ikkra-marca', ...Array.from({length: 3}, (_, r) => [1,2,3].map(s => `legado-ikkra-${r+1}-${s}`)).flat()
  ];
  for (const id of ids) {
    const d = perk(id);
    assert.equal(d.requisitos?.dm, true, `${id}: sigue dependiendo de concesión del DM`);
    assert.ok(d.requisitos?.linajes?.length, `${id}: conserva linaje requerido`);
    assert.ok(d.requisitos?.fuerzaMin, `${id}: conserva fuerza mínima`);
    assert.match(d.automatizacion, /^En la mesa:/, `${id}: no se debe afirmar automatización inexistente`);
  }
});

import { LEGADOS } from '../tools/nimerios/legados.mjs';
import { dotesDeLegado } from '../tools/expand-legados.mjs';

test('el catálogo persistido refleja los 21 árboles de la fuente de legados', () => {
  const fuentes = LEGADOS.flatMap(legado => dotesDeLegado(legado));
  assert.equal(LEGADOS.length, 21, 'deben existir 21 árboles de legados');
  assert.equal(fuentes.length, 21 * 11, 'cada árbol aporta Marca, nueve dones y Destino');
  for (const fuente of fuentes) {
    const guardada = D.dotes.find(d => d.id === fuente.id);
    assert.ok(guardada, `falta en data/verbe.txt: ${fuente.id}`);
    assert.equal(guardada.texto, fuente.texto, `${fuente.id}: texto fuente no regenerado`);
    assert.deepEqual(guardada.requisitos, fuente.requisitos, `${fuente.id}: requisitos fuente no regenerados`);
  }
});
