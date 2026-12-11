import test from 'node:test';
import assert from 'node:assert/strict';
import { turnoVacio, movimientoRestante, costoTramo, separacionPies, alAlcance, provocaOportunidad, tipoActivacion, DESENGANCHE_ADICIONAL, actualizarMapaTurnos, opcionesIniciativa, DOTE_INICIATIVA_ORUN, transicionDesenganchePendiente, movimientoDebeDescontarse } from '../scripts/turno-tracker.js';

const r = (cx, cy, n = 1) => ({ x: cx * 100, y: cy * 100, w: 100 * n, h: 100 * n });
test('3.33 · el movimiento se descuenta y Correr suma la velocidad', () => {
  const t = { ...turnoVacio(), usado: 20 };
  assert.equal(movimientoRestante(t, 30), 10);
  assert.equal(movimientoRestante({ ...t, extra: 30 }, 30), 40);
  assert.equal(movimientoRestante({ ...t, usado: 50 }, 30), 0);
  assert.equal(costoTramo(10, { derribado: true }), 20, 'arrastrarse cuesta el doble');
});
test('3.33 · alcance por casillas: adyacente sí, a una casilla no; criaturas grandes cuentan su tamaño', () => {
  assert.equal(separacionPies(r(0, 0), r(1, 1)), 0);
  assert.equal(separacionPies(r(0, 0), r(2, 0)), 5);
  assert.ok(alAlcance(0)); assert.ok(!alAlcance(5)); assert.ok(alAlcance(5, 10));
  assert.equal(separacionPies(r(0, 0), r(1, 0, 2)), 0);
});
test('3.33 · alejarse del alcance de un enemigo provoca; quedarse a su lado o sin reacción, no', () => {
  const enemigos = [{ id: 'a', nombre: 'Lobo', rect: r(1, 0), alcance: 5 }, { id: 'b', nombre: 'Ogro', rect: r(5, 5), alcance: 5 }];
  assert.deepEqual(provocaOportunidad(r(0, 0), r(0, 3), enemigos).map(e => e.id), ['a']);
  assert.deepEqual(provocaOportunidad(r(0, 0), r(0, 1), enemigos).map(e => e.id), [], 'sigue adyacente');
  assert.deepEqual(provocaOportunidad(r(0, 0), r(0, 3), [{ ...enemigos[0], reaccionLibre: false }]), []);
});
test('3.33 · la activación marca la acción de D&D y los rasgos de desenganche adicional se reconocen', () => {
  assert.equal(tipoActivacion('action'), 'accion'); assert.equal(tipoActivacion('bonus'), 'adicional'); assert.equal(tipoActivacion('reaction'), 'reaccion'); assert.equal(tipoActivacion('minute'), null);
  assert.ok(DESENGANCHE_ADICIONAL.test('Acción astuta')); assert.ok(DESENGANCHE_ADICIONAL.test('Nimble Escape')); assert.ok(!DESENGANCHE_ADICIONAL.test('Ataque furtivo'));
});

test("3.39 · los cambios del turno viajan por el socket (sin funciones)", async () => {
  const { aplicarCambio, turnoVacio } = await import("../scripts/turno-tracker.js");
  const v = turnoVacio(1, 0);
  const c = JSON.parse(JSON.stringify({ op: "gastar", clave: "accion", extra: 30 }));
  const t1 = aplicarCambio(v, c, v);
  assert.equal(t1.accion, true); assert.equal(t1.extra, 30);
  assert.equal(aplicarCambio(t1, { op: "alternar", clave: "accion" }, v).accion, false);
  assert.equal(aplicarCambio(v, { op: "alternar", clave: "nada" }, v).nada, undefined);
  const t2 = aplicarCambio(aplicarCambio(v, { op: "mover", pies: 10 }, v), { op: "mover", pies: 15, levantado: true }, v);
  assert.equal(t2.usado, 25); assert.deepEqual(t2.hist, [10, 15]); assert.equal(t2.levantado, true);
  const t3 = aplicarCambio(t2, { op: "devolver" }, v);
  assert.equal(t3.usado, 10); assert.deepEqual(t2.hist, [10, 15], "no muta el original");
  assert.equal(aplicarCambio(v, { op: "mas", pies: 5 }, v).extra, 5);
  assert.deepEqual(aplicarCambio(t2, { op: "reiniciar" }, v), v);
  assert.equal(aplicarCambio(v, { reaccion: true }, v).reaccion, true);
});


test('3.93 · gastar o reiniciar el turno de uno conserva los registros de los demás', () => {
  const a = { ...turnoVacio(2, 0), accion: true, reaccion: true, usado: 15 };
  const b = { ...turnoVacio(2, 1), reaccion: true, adicional: true };
  const antes = { a, b };
  const despues = actualizarMapaTurnos(antes, 'a', { op: 'gastar', clave: 'adicional' }, turnoVacio(2, 0));
  assert.equal(despues.a.accion, true);
  assert.equal(despues.a.adicional, true);
  assert.equal(despues.a.reaccion, true);
  assert.deepEqual(despues.b, b, 'el segundo combatiente conserva su reacción y adicional');
  const reiniciado = actualizarMapaTurnos(despues, 'a', { op: 'reiniciar' }, turnoVacio(3, 0));
  assert.deepEqual(reiniciado.a, turnoVacio(3, 0), 'solo reinicia el turno del combatiente activo');
  assert.deepEqual(reiniciado.b, b);
  assert.deepEqual(antes.a, a, 'no muta el mapa original');
});


test('3.94 · Un latido antes da ventaja hereditaria y respeta la cancelación normal de D&D', () => {
  assert.equal(DOTE_INICIATIVA_ORUN, 'legado-orun-3-1');
  assert.deepEqual(opcionesIniciativa('normal'), { advantage: false, disadvantage: false });
  assert.deepEqual(opcionesIniciativa('ventaja'), { advantage: true, disadvantage: false });
  assert.deepEqual(opcionesIniciativa('desventaja'), { advantage: false, disadvantage: true });
  assert.deepEqual(opcionesIniciativa('normal', { ventajaHeredada: true }), { advantage: true, disadvantage: false });
  assert.deepEqual(opcionesIniciativa('desventaja', { ventajaHeredada: true }), { advantage: true, disadvantage: true },
    'una desventaja cancela la ventaja de sangre; no se convierte en ventaja ni desventaja acumulada');
  assert.deepEqual(opcionesIniciativa('normal', { ventajaExistente: true, desventajaExistente: true }),
    { advantage: true, disadvantage: true }, 'conserva otras fuentes que ya marcó la tirada');
});

test('3.95 · el Desenganche concedido antes del turno del aliado permanece y se consume al comenzar ese turno', () => {
  assert.deepEqual(transicionDesenganchePendiente(true), { conservarEstado: true, consumirMarca: true });
  assert.deepEqual(transicionDesenganchePendiente(false), { conservarEstado: false, consumirMarca: false });
});


test('3.96 · Interponerse descuenta movimiento aunque no sea el turno del combatiente', () => {
  assert.equal(movimientoDebeDescontarse('combatiente-activo', 'combatiente-activo'), true);
  assert.equal(movimientoDebeDescontarse('combatiente-activo', 'combatiente-reaccion'), false);
  assert.equal(movimientoDebeDescontarse('combatiente-activo', 'combatiente-reaccion', { interponerse: true }), true);
  assert.equal(movimientoDebeDescontarse(null, 'combatiente-reaccion', { interponerse: true }), true);
});
