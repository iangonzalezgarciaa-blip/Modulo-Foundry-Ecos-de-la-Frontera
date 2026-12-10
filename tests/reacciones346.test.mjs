import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/foundry.mjs';
const { alcancePies, reaccionesEnAlcance, reaccionesDndDe, reaccionComunApta, contextoReaccionAtaque } = await import('../scripts/reacciones-verbe.js');
const { idEstable } = await import('../scripts/acciones-comunes.js');
const T = (id, alc) => ({ id, n: id, t: 'R', alc });

test('3.46 · alcance en pies: 1,5 m = 5 ft; 9 m = 30 ft; 18 m = 60 ft; «yo» = 0', () => {
  assert.equal(alcancePies('yo'), 0); assert.equal(alcancePies('9 m'), 30); assert.equal(alcancePies('18 m'), 60);
  assert.equal(alcancePies('1,5 m'), 5); assert.equal(alcancePies('150 m'), 500); assert.equal(alcancePies('toque'), null);
});
test('3.46 · las reacciones «sobre ti» solo sirven al atacado, y no repiten las defensas que ya pregunta el Verbe', () => {
  const ts = [T('palma', 'yo'), T('cortina', 'yo')];
  assert.equal(reaccionesEnAlcance({ tecnicas: ts, esBlanco: false, distBlanco: 5 }).length, 0);
  const r = reaccionesEnAlcance({ tecnicas: ts, esBlanco: true, yaPreguntadas: new Set(['cortina']) });
  assert.deepEqual(r.map(x => x.id), ['palma']);
});
test('3.46 · las de alcance sirven si estás a ese alcance del atacado o del atacante', () => {
  const ts = [T('coser', '18 m'), T('puesto', '9 m')];
  assert.deepEqual(reaccionesEnAlcance({ tecnicas: ts, distBlanco: 40, distAtacante: 80 }).map(x => x.id), ['coser']);
  assert.deepEqual(reaccionesEnAlcance({ tecnicas: ts, distBlanco: 90, distAtacante: 25 }).map(x => x.id), ['coser', 'puesto']);
  assert.equal(reaccionesEnAlcance({ tecnicas: ts, distBlanco: 90, distAtacante: 90 }).length, 0);
  assert.equal(reaccionesEnAlcance({ tecnicas: ts }).length, 0, 'sin distancias no avisa');
  assert.equal(reaccionesEnAlcance({ tecnicas: [{ ...T('x', '18 m'), t: 'A' }], distBlanco: 5 }).length, 0, 'solo reacciones');
});

test('3.81 · el selector descubre las reacciones nativas de D&D por actividad y respeta disponibilidad', () => {
  const ok = { id: "shield", name: "Escudo", activation: { type: "reaction", condition: "Cuando te impactan" }, canUse: true, type: "utility" };
  const no = { id: "no", name: "No disponible", activation: { type: "reaction" }, canUse: false, type: "utility" };
  const action = { id: "action", name: "Atacar", activation: { type: "action" }, canUse: true, type: "attack" };
  const actor = { items: [{ id: "i1", name: "Reacción de clase", system: { activities: new Map([["shield", ok], ["no", no], ["action", action]]) } }] };
  const out = reaccionesDndDe(actor);
  assert.deepEqual(out.map(r => r.activityId), ["shield"]);
  assert.equal(out[0].tipo, "dnd");
  assert.match(out[0].texto, /Cuando te impactan/);
});


test('3.92 · las reacciones universales solo aparecen ante su desencadenante', () => {
  const ataqueAliado = { tipo: 'ataque', esBlanco: false, aliadoBlancoCercano: true };
  const ataquePropio = { tipo: 'ataque', esBlanco: true, aliadoBlancoCercano: false };
  assert.equal(reaccionComunApta('interponerse', ataqueAliado), true);
  assert.equal(reaccionComunApta('interponerse', ataquePropio), false);
  assert.equal(reaccionComunApta('desviar-proyectil', ataquePropio), true);
  assert.equal(reaccionComunApta('desviar-proyectil', ataqueAliado), false);
  assert.equal(reaccionComunApta('atrapar-al-vuelo', ataquePropio), false);
  assert.equal(reaccionComunApta('identificar-conjuro', ataquePropio), false);
  assert.equal(reaccionComunApta('atrapar-al-vuelo'), true, 'sin contexto conserva su disponibilidad general');
});

test('3.92 · el selector filtra las reacciones de Ecos, pero conserva las reacciones de clase', () => {
  const actividad = (id, name) => ({ id, name, activation: { type: 'reaction', condition: 'Cuando corresponda' }, canUse: true, type: 'utility' });
  const universal = { id: 'dex', name: 'Acciones de Destreza',
    flags: { 'ecos-frontera': { accionComun: { id: 'dex' } } },
    system: { activities: new Map([
      [idEstable('ecos-accion-dex-interponerse'), actividad(idEstable('ecos-accion-dex-interponerse'), 'Interponerse')],
      [idEstable('ecos-accion-dex-desviar-proyectil'), actividad(idEstable('ecos-accion-dex-desviar-proyectil'), 'Defensa improvisada')]
    ]) }
  };
  const clase = { id: 'clase', name: 'Reacción de clase',
    system: { activities: new Map([['riposte', actividad('riposte', 'Riposte')]]) }
  };
  const propias = { items: [universal, clase] };
  const out = reaccionesDndDe(propias, { tipo: 'ataque', esBlanco: true, aliadoBlancoCercano: false });
  assert.deepEqual(out.map(x => x.activityId), [idEstable('ecos-accion-dex-desviar-proyectil'), 'riposte']);
});


test('3.92 · interponerse solo se ofrece si el tercero es aliado del blanco atacado', () => {
  assert.equal(contextoReaccionAtaque({ esBlanco: false, distBlanco: 5, disposicionActor: 1, disposicionesBlanco: [1] }).aliadoBlancoCercano, true);
  assert.equal(contextoReaccionAtaque({ esBlanco: false, distBlanco: 5, disposicionActor: 0, disposicionesBlanco: [1] }).aliadoBlancoCercano, false,
    'un neutral no se trata automáticamente como aliado de un hostil');
  assert.equal(contextoReaccionAtaque({ esBlanco: false, distBlanco: 10, disposicionActor: 1, disposicionesBlanco: [1] }).aliadoBlancoCercano, false);
  assert.equal(contextoReaccionAtaque({ esBlanco: true, distBlanco: 0, disposicionActor: 1, disposicionesBlanco: [1] }).esBlanco, true);
});
