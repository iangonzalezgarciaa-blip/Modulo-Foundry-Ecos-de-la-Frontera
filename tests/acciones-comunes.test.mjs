import test from 'node:test';
import assert from 'node:assert/strict';
import { ACCIONES, ACCIONES_PLANAS, datosRasgosComunes, datosGolpe, planAcciones, dadoDeClase, tieneGolpePropio, guiaAccionesHTML, idEstable, VERSION_ACCIONES } from '../scripts/acciones-comunes.js';
import { ID_LUCHADOR_TITANICO_PF2E } from '../scripts/dotes-habilidad.js';
import { objetivoCumpleTamanoManiobra, _validarTamanoEnUsoParaPruebas } from '../scripts/acciones-comunes.js';

test('3.12: seis rasgos, uno por característica, con todas las acciones pedidas', () => {
  assert.deepEqual(ACCIONES.map(g => g.car), ['str', 'dex', 'con', 'int', 'wis', 'cha']);
  const ids = ACCIONES_PLANAS.map(a => a.id);
  for (const id of ['preparar-esfuerzo', 'sujetar-aliado', 'guardia-cerrada', 'desviar-proyectil', 'aferrar-arma', 'mantener-concentracion', 'leer-tecnica', 'vigilar-flanco', 'instinto-protector', 'cubrir-aliado', 'cambiar-objetivo-fijado', 'presa', 'derribar', 'apartar', 'zancadilla', 'desarmar', 'esquivar', 'fintar', 'intimidar', 'evaluar', 'planear', 'distraer', 'aguantar', 'rompe-guardia', 'descerrajar', 'asegurar-caida', 'afirmar-pie', 'atrapar-al-vuelo', 'equilibrio', 'cerrar-garganta', 'identificar-conjuro', 'examinar-mecanismo', 'advertir-aliado', 'orientarse', 'desescalar', 'contener-aliento'])
    assert.ok(ids.includes(id), id);
  assert.equal(new Set(ids).size, ids.length, 'sin repetidas');
});

test('cada actividad es válida para dnd5e: salvación con CD de quien actúa, prueba con pericia, efectos enlazados', () => {
  const rasgos = datosRasgosComunes(), vistos = new Set();
  for (const r of rasgos) {
    assert.equal(r.type, 'feat');
    const efectos = new Set(r.effects.map(e => e._id));
    for (const act of Object.values(r.system.activities)) {
      assert.match(act._id, /^[A-Za-z0-9]{16}$/); assert.ok(!vistos.has(act._id)); vistos.add(act._id);
      assert.ok(['action', 'bonus', 'reaction', 'special'].includes(act.activation.type));
      if (act.type === 'save') { assert.ok(act.save.ability.length); assert.ok(act.save.dc.calculation || act.save.dc.formula); }
      if (act.type === 'check') assert.ok(act.check.ability || act.check.associated.length);
      for (const e of act.effects) assert.ok(efectos.has(e._id), `${act.name}: efecto enlazado`);
    }
    for (const e of r.effects) { assert.match(e._id, /^[A-Za-z0-9]{16}$/); assert.equal(e.transfer, false); }
  }
  const presa = rasgos[0].system.activities[idEstable('ecos-accion-str-presa')];
  assert.deepEqual(presa.save.ability, ['str', 'dex']); assert.equal(presa.save.dc.calculation, 'str');
  assert.deepEqual(rasgos[0].effects.find(e => e._id === presa.effects[0]._id).statuses, ['grappled']);
});

test('el golpe sin armas respeta la clase: dado de monje o pugilista, y no se duplica si ya hay uno', () => {
  assert.equal(datosGolpe().system.damage.base.custom.formula, '1');
  assert.equal(dadoDeClase({ scale: { monk: { 'martial-arts': { die: '1d6' } } } }), '@scale.monk.martial-arts');
  assert.equal(dadoDeClase({ scale: { pugilist: { fisticuffs: '1d8' } } }), '@scale.pugilist.fisticuffs');
  assert.equal(dadoDeClase({ scale: { fighter: { 'second-wind': 1 } } }), null);
  const monje = planAcciones([], { scale: { monk: { 'martial-arts': {} } } }).crear[0];
  assert.equal(monje.system.damage.base.custom.formula, '@scale.monk.martial-arts'); assert.deepEqual(monje.system.properties, ['fin']);
  assert.equal(tieneGolpePropio([{ type: 'weapon', name: 'Unarmed Strike', system: {} }]), true);
  assert.equal(planAcciones([{ type: 'weapon', name: 'Golpe sin armas', system: { identifier: 'unarmed-strike' } }], {}).crear.some(d => d.type === 'weapon'), false);
});

test('una hoja que ya las tiene no recibe nada; una versión vieja se rehace', () => {
  const todas = planAcciones([], {}).crear;
  assert.equal(todas.length, 7);
  const ya = todas.map((d, i) => ({ ...d, _id: 'id' + i }));
  assert.deepEqual(planAcciones(ya, {}), { crear: [], actualizar: [] });
  const vieja = ya.map(d => ({ ...d, flags: { 'ecos-frontera': { accionComun: { ...d.flags['ecos-frontera'].accionComun, v: VERSION_ACCIONES - 1 } } } }));
  assert.equal(planAcciones(vieja, {}).actualizar.length, 7);
});

test('la guía para todos nombra cada acción y no tiene restos', () => {
  const html = guiaAccionesHTML();
  for (const a of ACCIONES_PLANAS.filter(a => a.id !== 'plan')) assert.ok(html.includes(a.nombre), a.nombre);
  assert.doesNotMatch(html, /undefined|NaN|\[object/);
  assert.match(html, /8 \+ tu total en la habilidad de la acción/);
  assert.match(html, /regla base del Manual: Presa/);
});

test('3.14: lo que ya es de D&D se resuelve como en el Manual y lo de Ecos usa la pericia', () => {
  const por = id => ACCIONES_PLANAS.find(a => a.id === id);
  assert.equal(por('presa').cd, 'str'); assert.equal(por('presa').base, 'Presa (Golpe sin armas)');
  assert.match(por('apartar').texto, /empujas 5 ft/); assert.doesNotMatch(por('apartar').texto, /10 ft|\d m\b/, '3.27: en pies');
  assert.deepEqual(por('fintar').cdPericia, ['dec']); assert.deepEqual(por('birlar').cdPericia, ['slt']);
  assert.deepEqual(por('desarmar').cdPericia, ['ath', 'acr']);
  const rasgos = datosRasgosComunes();
  const act = (car, nombre) => Object.values(rasgos.find(r => r.flags['ecos-frontera'].accionComun.id === car).system.activities).find(a => a.name === nombre);
  assert.equal(act('cha', 'Fintar').save.dc.formula, '8 + @skills.dec.total');
  assert.equal(act('dex', 'Desarmar').save.dc.formula, '8 + max(@skills.ath.total, @skills.acr.total)');
  assert.equal(act('str', 'Presa').save.dc.calculation, 'str');
  // Ponerse a cubierto mejora la cobertura del Manual un paso; no la repite.
  const cub = rasgos.find(r => r.flags['ecos-frontera'].accionComun.id === 'dex').effects.find(e => e.name === 'A cubierto');
  assert.deepEqual(cub.statuses, ['coverThreeQuarters']);
});

test('3.85 · crecen solo las acciones adicionales y las reacciones, con efectos enlazados', () => {
  assert.equal(VERSION_ACCIONES, 14);
  assert.equal(ACCIONES_PLANAS.filter(a => a.act === 'bonus').length, 8);
  assert.equal(ACCIONES_PLANAS.filter(a => a.act === 'reaction').length, 15);
  const ids = ['preparar-esfuerzo', 'guardia-cerrada', 'vigilar-flanco', 'desviar-proyectil', 'aferrar-arma', 'mantener-concentracion', 'instinto-protector'];
  const rasgos = datosRasgosComunes();
  for (const id of ids) {
    const def = ACCIONES_PLANAS.find(a => a.id === id);
    const rasgo = rasgos.find(r => r.flags['ecos-frontera'].accionComun.id === def.grupo);
    const actividad = Object.values(rasgo.system.activities).find(a => a.name === def.nombre);
    assert.equal(actividad.activation.type, def.act, id);
    assert.equal(actividad.effects.length, 1, id);
    assert.ok(rasgo.effects.some(e => e._id === actividad.effects[0]._id), id);
  }
  const normales = ACCIONES_PLANAS.filter(a => a.act === 'action');
  assert.ok(normales.length >= 20, 'se conservan las acciones normales existentes');
});

test('3.81 · el repertorio universal sube de versión para migrar también las hojas antiguas', () => {
  assert.equal(VERSION_ACCIONES, 14);
});

test('3.94 · compatibilidad de Titan Wrestler heredado: solo Grapple y Shove', () => {
  const crearActor = (ath, withFeat = true) => ({
    items: withFeat ? [{
      type: 'feat',
      flags: { 'ecos-frontera': { pf2e: { id: ID_LUCHADOR_TITANICO_PF2E } } }
    }] : [],
    system: { skills: { ath: { value: ath } }, traits: { size: 'med' } }
  });
  const legado = crearActor(1);
  const items = planAcciones([], {}, legado).crear;
  const fuerza = items.find(item => item.flags['ecos-frontera'].accionComun.id === 'str');
  const actividad = nombre => Object.values(fuerza.system.activities).find(a => a.name === nombre);
  assert.match(actividad('Presa').description.chatFlavor, /dos categorías de tamaño mayor/);
  assert.match(actividad('Empujón: derribar').description.chatFlavor, /dos categorías de tamaño mayor/);
  assert.match(actividad('Empujón: apartar').description.chatFlavor, /dos categorías de tamaño mayor/);

  const destreza = items.find(item => item.flags['ecos-frontera'].accionComun.id === 'dex');
  assert.match(Object.values(destreza.system.activities).find(a => a.name === 'Desarmar').description.chatFlavor,
    /no sea más de una categoría de tamaño mayor/);
  assert.match(Object.values(destreza.system.activities).find(a => a.name === 'Zancadilla').description.chatFlavor,
    /no sea más de una categoría de tamaño mayor/);

  const enorme = { system: { traits: { size: 'huge' } } };
  const gargantuesco = { system: { traits: { size: 'grg' } } };
  assert.equal(objetivoCumpleTamanoManiobra(legado, enorme, 'presa'), true);
  assert.equal(objetivoCumpleTamanoManiobra(legado, enorme, 'derribar'), true);
  assert.equal(objetivoCumpleTamanoManiobra(legado, enorme, 'apartar'), true);
  assert.equal(objetivoCumpleTamanoManiobra(legado, gargantuesco, 'presa'), false);
  assert.equal(objetivoCumpleTamanoManiobra(legado, enorme, 'desarmar'), true);
  assert.equal(objetivoCumpleTamanoManiobra(legado, enorme, 'zancadilla'), true);

  const experto = crearActor(2);
  const fuerzaExperta = planAcciones([], {}, experto).crear.find(item => item.flags['ecos-frontera'].accionComun.id === 'str');
  assert.match(Object.values(fuerzaExperta.system.activities).find(a => a.name === 'Presa').description.chatFlavor,
    /tres categorías de tamaño mayor/);
  assert.equal(objetivoCumpleTamanoManiobra(experto, gargantuesco, 'apartar'), true);

  const normal = crearActor(2, false);
  const fuerzaNormal = planAcciones([], {}, normal).crear.find(item => item.flags['ecos-frontera'].accionComun.id === 'str');
  assert.match(Object.values(fuerzaNormal.system.activities).find(a => a.name === 'Presa').description.chatFlavor,
    /no sea más de una categoría de tamaño mayor/);
  assert.equal(objetivoCumpleTamanoManiobra(normal, enorme, 'presa'), false);

  const vieja = items.map(item => ({
    ...item,
    flags: { 'ecos-frontera': { accionComun: { ...item.flags['ecos-frontera'].accionComun, v: 10, tamanoManiobra: 1 } } }
  }));
  const migrada = planAcciones(vieja, {}, legado);
  assert.equal(migrada.actualizar.length, 7, 'migra los seis rasgos y el golpe sin armas');
  assert.equal(VERSION_ACCIONES, 14);
});


test('3.92 · las reacciones universales nunca superan +1 y no reemplazan defensas especializadas', () => {
  const reacciones = ACCIONES_PLANAS.filter(a => a.act === 'reaction');
  for (const a of reacciones) for (const [, , valor] of a.efecto?.cambios ?? []) {
    const bono = Number(valor);
    if (bono > 0) assert.ok(bono <= 1, `${a.id}: bono universal +${bono}`);
  }
  const por = id => ACCIONES_PLANAS.find(a => a.id === id);
  assert.doesNotMatch(por('interponerse').texto, /el daño lo recibes tú/i);
  assert.match(por('interponerse').texto, /\+1 a la CA/i);
  assert.match(por('desviar-proyectil').texto, /criatura que ves te ataca/i);
  assert.match(por('desviar-proyectil').texto, /no se acumula/i);
});


test('3.92 · la descripción y el efecto de cada reacción dicen la misma bonificación', () => {
  const por = id => ACCIONES_PLANAS.find(a => a.id === id);
  for (const [id, regex] of [
    ['aferrar-arma', /\+1 a la salvación de Fuerza o Destreza/],
    ['cerrar-garganta', /\+1 a la siguiente salvación de Constitución/],
    ['mantener-concentracion', /\+1 a esa salvación de Constitución/],
    ['advertir-aliado', /\+1 a su siguiente salvación de Destreza/],
    ['instinto-protector', /\+1 a esa salvación/]
  ]) assert.match(por(id).texto, regex, id);
});

test('3.93 · las 27 acciones normales tienen instrucciones claras y nombran quién tira y qué ocurre', () => {
  const normales = ACCIONES_PLANAS.filter(a => a.act === 'action');
  assert.equal(normales.length, 27);
  for (const a of normales) {
    assert.ok(a.texto.length >= 90, `${a.id}: descripción suficiente`);
    assert.doesNotMatch(a.texto, /(?:^|[.;]\s*)Si falla,/i, `${a.id}: no deja implícito quién falla`);
    if (a.tipo === 'save') {
      assert.match(a.texto, /objetivo hace una salvación|el objetivo hace una salvación/i, `${a.id}: identifica quién salva`);
      assert.match(a.texto, /Si falla la salvación|Si falla,|Si falla la salvación/i, `${a.id}: explica el fallo`);
    }
  }
  assert.match(ACCIONES_PLANAS.find(a => a.id === 'serenarse').texto, /salvación original/);
  assert.match(ACCIONES_PLANAS.find(a => a.id === 'parlamentar').texto, /puntuación de Inteligencia/);
});


test('Coloso Polímata bloquea en preUseActivity un blanco demasiado grande y no altera otras acciones', () => {
  const oldGame = globalThis.game;
  const oldUi = globalThis.ui;
  const avisos = [];
  const titan = {
    items: [{ type: 'feat', flags: { 'ecos-frontera': { pf2e: { id: ID_LUCHADOR_TITANICO_PF2E } } } }],
    system: { skills: { ath: { value: 1 } }, traits: { size: 'med' } }
  };
  const sinDote = {
    items: [],
    system: { skills: { ath: { value: 2 } }, traits: { size: 'med' } }
  };
  const enorme = { system: { traits: { size: 'grg' } } };
  globalThis.ui = { notifications: { warn: mensaje => avisos.push(mensaje) } };
  try {
    globalThis.game = { user: { targets: new Set([{ actor: enorme }]) } };
    const activity = actor => ({
      item: { flags: { 'ecos-frontera': { accionComun: { id: 'str' } } } },
      name: 'Presa',
      actor
    });
    assert.equal(_validarTamanoEnUsoParaPruebas(activity(titan)), false,
      'Atletismo entrenado + Titan permite dos categorías, no cuatro');
    assert.match(avisos.at(-1), /Coloso Polímata/);
    assert.equal(_validarTamanoEnUsoParaPruebas(activity(sinDote)), false,
      'sin Titan, ni Pericia basta para cambiar el límite base');
    assert.equal(_validarTamanoEnUsoParaPruebas({
      ...activity(titan), name: 'Parlamentar'
    }), undefined, 'otras actividades no se bloquean por tamaño');
  } finally {
    if (oldGame === undefined) delete globalThis.game; else globalThis.game = oldGame;
    if (oldUi === undefined) delete globalThis.ui; else globalThis.ui = oldUi;
  }
});

test('3.94 · Coloso Polímata amplía solo Presa y Empujón con Atletismo experto', () => {
  const crearActor = (atletismo, feats = []) => ({
    items: feats.map(id => ({
      type: 'feat',
      flags: { 'ecos-frontera': { doteOriginal: { id } } }
    })),
    system: { skills: { ath: { value: atletismo } }, traits: { size: 'med' } }
  });
  const entrenado = crearActor(1, ['presa-de-coloso']);
  const items = planAcciones([], {}, entrenado).crear;
  const fuerza = items.find(item => item.flags['ecos-frontera'].accionComun.id === 'str');
  const act = nombre => Object.values(fuerza.system.activities).find(activity => activity.name === nombre);
  assert.match(act('Presa').description.chatFlavor, /dos categorías de tamaño mayor/);
  assert.match(act('Empujón: derribar').description.chatFlavor, /dos categorías de tamaño mayor/);
  assert.match(act('Empujón: apartar').description.chatFlavor, /dos categorías de tamaño mayor/);

  const destreza = items.find(item => item.flags['ecos-frontera'].accionComun.id === 'dex');
  const desarmar = Object.values(destreza.system.activities).find(activity => activity.name === 'Desarmar');
  const zancadilla = Object.values(destreza.system.activities).find(activity => activity.name === 'Zancadilla');
  assert.match(desarmar.description.chatFlavor, /no sea más de una categoría de tamaño mayor/);
  assert.match(zancadilla.description.chatFlavor, /no sea más de una categoría de tamaño mayor/);

  const enorme = { system: { traits: { size: 'huge' } } };
  const gargantuesco = { system: { traits: { size: 'grg' } } };
  assert.equal(objetivoCumpleTamanoManiobra(entrenado, enorme, 'presa'), true);
  assert.equal(objetivoCumpleTamanoManiobra(entrenado, enorme, 'derribar'), true);
  assert.equal(objetivoCumpleTamanoManiobra(entrenado, enorme, 'apartar'), true);
  assert.equal(objetivoCumpleTamanoManiobra(entrenado, gargantuesco, 'presa'), false);
  assert.equal(objetivoCumpleTamanoManiobra(entrenado, enorme, 'desarmar'), true,
    'el límite propio de Desarmar no se amplía');
  assert.equal(objetivoCumpleTamanoManiobra(entrenado, enorme, 'zancadilla'), true,
    'el límite propio de Zancadilla no se amplía');

  const experto = crearActor(2, ['presa-de-coloso', 'dominio-de-colosos']);
  const expertos = planAcciones([], {}, experto).crear;
  const fuerzaExperta = expertos.find(item => item.flags['ecos-frontera'].accionComun.id === 'str');
  assert.match(Object.values(fuerzaExperta.system.activities).find(activity => activity.name === 'Presa').description.chatFlavor,
    /tres categorías de tamaño mayor/);
  assert.equal(objetivoCumpleTamanoManiobra(experto, gargantuesco, 'apartar'), true);

  const normal = crearActor(2, []);
  const accionesNormales = planAcciones([], {}, normal).crear;
  const fuerzaNormal = accionesNormales.find(item => item.flags['ecos-frontera'].accionComun.id === 'str');
  assert.match(Object.values(fuerzaNormal.system.activities).find(activity => activity.name === 'Presa').description.chatFlavor,
    /no sea más de una categoría de tamaño mayor/);
  assert.equal(objetivoCumpleTamanoManiobra(normal, enorme, 'presa'), false);

  const vieja = items.map(item => ({
    ...item,
    flags: { 'ecos-frontera': { accionComun: { ...item.flags['ecos-frontera'].accionComun, v: 11, tamanoManiobra: 1 } } }
  }));
  const migrada = planAcciones(vieja, {}, entrenado);
  assert.equal(migrada.actualizar.length, 7, 'migra los seis rasgos con las descripciones corregidas y el golpe sin armas');
});

test('3.96 · el hook de actividad bloquea solo Presa y Empujón cuando exceden el nuevo límite', () => {
  const oldGame = globalThis.game;
  const oldUi = globalThis.ui;
  const avisos = [];
  const actor = {
    items: [{ type: 'feat', flags: { 'ecos-frontera': { doteOriginal: { id: 'presa-de-coloso' } } } }],
    system: { skills: { ath: { value: 1 } }, traits: { size: 'med' } }
  };
  const normal = { items: [], system: { skills: { ath: { value: 2 } }, traits: { size: 'med' } } };
  const gargantuesco = { system: { traits: { size: 'grg' } } };
  globalThis.ui = { notifications: { warn: mensaje => avisos.push(mensaje) } };
  try {
    globalThis.game = { user: { targets: new Set([{ actor: gargantuesco }]) } };
    const activity = (who, name) => ({
      item: { flags: { 'ecos-frontera': { accionComun: { id: 'str' } } } },
      name, actor: who
    });
    assert.equal(_validarTamanoEnUsoParaPruebas(activity(actor, 'Presa')), false);
    assert.match(avisos.at(-1), /Coloso Polímata/);
    assert.equal(_validarTamanoEnUsoParaPruebas(activity(actor, 'Empujón: derribar')), false);
    assert.equal(_validarTamanoEnUsoParaPruebas(activity(actor, 'Empujón: apartar')), false);
    assert.equal(_validarTamanoEnUsoParaPruebas(activity(actor, 'Zancadilla')), undefined);
    assert.equal(_validarTamanoEnUsoParaPruebas(activity(actor, 'Desarmar')), undefined);
    assert.equal(_validarTamanoEnUsoParaPruebas(activity(normal, 'Presa')), false);
    assert.equal(_validarTamanoEnUsoParaPruebas(activity(actor, 'Parlamentar')), undefined);
  } finally {
    if (oldGame === undefined) delete globalThis.game; else globalThis.game = oldGame;
    if (oldUi === undefined) delete globalThis.ui; else globalThis.ui = oldUi;
  }
});



test('3.95 · las nuevas reacciones de orientación están en Destreza y conservan Interponerse como reacción', () => {
  const por = id => ACCIONES_PLANAS.find(a => a.id === id);
  assert.equal(VERSION_ACCIONES, 14);
  assert.equal(ACCIONES_PLANAS.filter(a => a.act === 'reaction').length, 15);
  assert.equal(por('interponerse').act, 'reaction');
  assert.match(por('interponerse').texto, /movimiento suficiente para alcanzar/);
  assert.match(por('cubrir-aliado').texto, /Desengancharse o Esquivar/);
  assert.match(por('cubrir-aliado').texto, /sin gastar su Acción ni su propia reacción/);
  assert.match(por('cambiar-objetivo-fijado').texto, /gastar tu reacción/);
});

test("26-dic · las acciones propias sin alcance (Defensa improvisada) se aplican a quien las usa", async () => {
  const { datosRasgosComunes } = await import("../scripts/acciones-comunes.js");
  const acts = datosRasgosComunes().flatMap(it => Object.values(it.system.activities));
  const defensa = acts.find(a => a.name === "Defensa improvisada");
  assert.equal(defensa.target.affects.type, "self");
  const propias = acts.filter(a => a.type === "utility" && a.range?.override === false);
  assert.ok(propias.length > 0);
  assert.ok(propias.every(a => a.target.affects?.type === "self"));
  const advertir = acts.find(a => a.name === "Advertir al aliado");
  assert.equal(advertir.target.affects.type, "creature");
});
