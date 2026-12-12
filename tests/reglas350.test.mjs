import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/foundry.mjs';
const R = await import('../scripts/reglas-dnd.js');
const T = await import('../scripts/turno-tracker.js');
const B = await import('../scripts/balance-encuentro.js');

test('3.50 · salto: largo = Fuerza en pies, alto = 3 + mod; sin carrera, la mitad', () => {
  assert.deepEqual(R.salto({ fue: 16, carrera: true }), { largo: 16, alto: 6, casillas: 3 });
  assert.deepEqual(R.salto({ fue: 16, carrera: false }), { largo: 8, alto: 3, casillas: 1 });
  assert.equal(R.salto({ fue: 8 }).alto, 2);
});
test('3.84 · al colocar un token se guarda bando y visibilidad elegidos', () => {
  assert.deepEqual(B.datosColocacion('aliado', true), { disposition: 1, 'flags.ecos-frontera.balanceBando': 'aliado', hidden: true });
  assert.deepEqual(B.datosColocacion('neutral', false), { disposition: 0, 'flags.ecos-frontera.balanceBando': 'neutral', hidden: false });
  assert.deepEqual(B.datosColocacion('enemigo', true), { disposition: -1, 'flags.ecos-frontera.balanceBando': 'enemigo', hidden: true });
  assert.equal(B.datosColocacion('invalido', false), null);
});

test('3.86 · la actitud es persistente en el Actor y se corresponde con el bando', () => {
  assert.deepEqual(R.BANDO_POR_ACTITUD, { amistoso: 'aliado', indiferente: 'neutral', hostil: 'enemigo' });
  const actor = { flags: { 'ecos-frontera': { actitud: 'hostil' } }, getFlag(mod, key) { return this.flags[mod]?.[key]; } };
  const token = { flags: { 'ecos-frontera': { actitud: 'indiferente' } }, getFlag(mod, key) { return this.flags[mod]?.[key]; } };
  assert.equal(R.actitudDe(actor, token), 'hostil', 'la actitud del Actor prevalece y acompaña al NPC entre escenas');
});

test('3.50 · influir: CD por actitud (10/15/20) o la que fije el DM', () => {
  assert.deepEqual(R.resultadoInfluir(14, 'indiferente'), { cd: 15, exito: false, margen: -1 });
  assert.equal(R.resultadoInfluir(10, 'amistoso').exito, true);
  assert.equal(R.resultadoInfluir(19, 'hostil').exito, false);
  assert.equal(R.resultadoInfluir(12, 'hostil', 12).exito, true);
  assert.equal(R.resultadoInfluir(12, 'hostil', '').cd, 20);
});
test('3.50 · un conjuro con espacio por turno: los trucos, rituales y usos innatos no cuentan', () => {
  assert.equal(R.gastaEspacio({ tipo: 'spell', nivel: 1 }), true);
  assert.equal(R.gastaEspacio({ tipo: 'spell', nivel: 0 }), false);
  assert.equal(R.gastaEspacio({ tipo: 'spell', nivel: 3, ritual: true }), false);
  assert.equal(R.gastaEspacio({ tipo: 'spell', nivel: 3, consumir: false }), false);
  assert.equal(R.gastaEspacio({ tipo: 'spell', nivel: 2, metodo: 'innate' }), false);
  assert.equal(R.gastaEspacio({ tipo: 'weapon', nivel: 2 }), false);
  assert.equal(R.claveTurno(3, 1), '3-1');
});
test('3.50 · cobertura: quien ataca elige su mejor esquina; criatura en medio = media', () => {
  assert.equal(R.cobertura([{ paredes: 0 }]).nivel, 'ninguna');
  assert.equal(R.cobertura([{ paredes: 2 }]).bono, 2);
  assert.equal(R.cobertura([{ paredes: 3 }]).bono, 5);
  assert.equal(R.cobertura([{ paredes: 4 }]).nivel, 'total');
  assert.equal(R.cobertura([{ paredes: 4 }, { paredes: 1 }]).nivel, 'media');
  assert.equal(R.cobertura([{ paredes: 0, criatura: true }]).nivel, 'media');
  assert.equal(R.cobertura([]).nivel, 'ninguna');
});
test('3.50 · una línea corta o no a un rectángulo', () => {
  const r = { x: 10, y: 10, w: 10, h: 10 };
  assert.equal(R.cruzaRect({ x: 0, y: 15 }, { x: 30, y: 15 }, r), true);
  assert.equal(R.cruzaRect({ x: 0, y: 0 }, { x: 30, y: 0 }, r), false);
  assert.equal(R.cruzaRect({ x: 0, y: 0 }, { x: 5, y: 5 }, r), false);
});
test('3.50 · el movimiento cuesta lo que mide Foundry, más arrastrarse, terreno a mano y arrastrar', () => {
  assert.equal(T.costoReal({ distancia: 10 }), 10);
  assert.equal(T.costoReal({ distancia: 10, costo: 20 }), 20, 'región de terreno difícil o trepar');
  assert.equal(T.costoReal({ distancia: 10, derribado: true }), 20);
  assert.equal(T.costoReal({ distancia: 10, costo: 20, derribado: true, accion: 'crawl' }), 20, 'dnd5e ya cobra el arrastrarse');
  assert.equal(T.costoReal({ distancia: 10, terrenoManual: true }), 20);
  assert.equal(T.costoReal({ distancia: 10, costo: 20, terrenoManual: true }), 20, 'no se suma dos veces');
  assert.equal(T.costoReal({ distancia: 10, arrastra: true }), 20);
  assert.equal(T.arrastreCuesta('med', 'med'), true); assert.equal(T.arrastreCuesta('lg', 'sm'), false);
});
test('3.50 · la interacción con objeto es un pip más del turno', () => {
  assert.equal(T.turnoVacio().interaccion, false);
  assert.equal(T.aplicarCambio(T.turnoVacio(), { op: 'alternar', clave: 'interaccion' }).interaccion, true);
  assert.deepEqual(T.aplicarCambio(T.turnoVacio(), { preparada: { que: 'Atacar' } }).preparada, { que: 'Atacar' });
});


test('Impresión colectiva se recupera solo con Descanso Largo y con permisos de edición', async () => {
  const cambios = [];
  const actor = {
    isOwner: true,
    flags: { 'ecos-frontera': { impresionColectivaUsada: true } },
    getFlag(mod, key) { return this.flags?.[mod]?.[key]; },
    async unsetFlag(mod, key) {
      cambios.push([mod, key]);
      delete this.flags[mod][key];
    }
  };
  assert.equal(await R.restablecerImpresionColectivaEnDescanso(actor, { type: 'short' }, {}, { isGM: false }), false);
  assert.equal(actor.getFlag('ecos-frontera', 'impresionColectivaUsada'), true);
  assert.equal(await R.restablecerImpresionColectivaEnDescanso(actor, { type: 'long' }, {}, { isGM: false }), true);
  assert.equal(actor.getFlag('ecos-frontera', 'impresionColectivaUsada'), undefined);
  assert.deepEqual(cambios, [['ecos-frontera', 'impresionColectivaUsada']]);

  actor.flags['ecos-frontera'].impresionColectivaUsada = true;
  actor.isOwner = false;
  assert.equal(await R.restablecerImpresionColectivaEnDescanso(actor, { longRest: true }, {}, { isGM: false }), false,
    'un cliente sin propiedad no puede limpiar el flag');
  assert.equal(await R.restablecerImpresionColectivaEnDescanso(actor, { longRest: true }, {}, { isGM: true }), true,
    'el DM puede limpiar el uso al resolver el Descanso Largo');
});


test('Mentira cautivadora recupera sus objetivos solo al completar un Descanso Largo', async () => {
  const cambios = [];
  const actor = {
    isOwner: true,
    flags: { 'ecos-frontera': { mentiraCautivadoraUsados: ['guardia-1', 'mercader-2'] } },
    getFlag(mod, key) { return this.flags?.[mod]?.[key]; },
    async unsetFlag(mod, key) {
      cambios.push([mod, key]);
      delete this.flags[mod][key];
    }
  };
  assert.equal(await R.restablecerMentiraCautivadoraEnDescanso(actor, { type: 'short' }, {}, { isGM: false }), false);
  assert.deepEqual(actor.getFlag('ecos-frontera', 'mentiraCautivadoraUsados'), ['guardia-1', 'mercader-2']);
  assert.equal(await R.restablecerMentiraCautivadoraEnDescanso(actor, { type: 'long' }, {}, { isGM: false }), true);
  assert.equal(actor.getFlag('ecos-frontera', 'mentiraCautivadoraUsados'), undefined);
  assert.deepEqual(cambios, [['ecos-frontera', 'mentiraCautivadoraUsados']]);

  actor.flags['ecos-frontera'].mentiraCautivadoraUsados = ['guardia-1'];
  actor.isOwner = false;
  assert.equal(await R.restablecerMentiraCautivadoraEnDescanso(actor, { longRest: true }, {}, { isGM: false }), false);
  assert.deepEqual(actor.getFlag('ecos-frontera', 'mentiraCautivadoraUsados'), ['guardia-1']);
  assert.equal(await R.restablecerMentiraCautivadoraEnDescanso(actor, { longRest: true }, {}, { isGM: true }), true,
    'el DM también puede limpiar el registro de uso tras el Descanso Largo');
});


test('Mentira cautivadora exige prueba exitosa, autorización DM y solo cambia un NPC una vez', async () => {
  const personaje = new Actor(5, {}, { type: 'character' });
  personaje.system.skills.dec = { value: 1 };
  personaje.items.push({
    type: 'feat',
    flags: { 'ecos-frontera': { doteOriginal: { id: 'mentira-cautivadora' } } }
  });
  const npc = new Actor(1, {}, {
    type: 'npc',
    flags: { 'ecos-frontera': { actitud: 'hostil' } }
  });
  const token = {
    uuid: 'Scene.scene1.Token.token1',
    actor: npc,
    disposition: -1,
    getFlag() { return undefined; }
  };
  const prueba = {
    actorUuid: personaje.uuid,
    targetUuid: token.uuid,
    habilidad: 'dec',
    total: 18,
    cd: 15,
    exito: true
  };
  const gm = game.user;
  try {
    game.user = { ...gm, isGM: false };
    assert.equal(await R.aplicarMejoraMentiraCautivadora(personaje, token, prueba), false,
      'el jugador no puede confirmar el cambio de actitud');

    game.user = { ...gm, isGM: true };
    assert.equal(await R.aplicarMejoraMentiraCautivadora(personaje, token, { ...prueba, total: 14 }), false,
      'un resultado por debajo de la CD no permite mejorar actitud');
    assert.equal(npc.getFlag('ecos-frontera', 'actitud'), 'hostil');

    assert.equal(await R.aplicarMejoraMentiraCautivadora(personaje, token, prueba), true);
    assert.equal(npc.getFlag('ecos-frontera', 'actitud'), 'indiferente');
    assert.deepEqual(personaje.getFlag('ecos-frontera', 'mentiraCautivadoraUsados'), [npc.id]);
    assert.equal(await R.aplicarMejoraMentiraCautivadora(personaje, token, prueba), false,
      'un segundo uso contra el mismo NPC queda bloqueado');

    await R.restablecerMentiraCautivadoraEnDescanso(personaje, { type: 'long' }, {}, { isGM: true });
    assert.equal(personaje.getFlag('ecos-frontera', 'mentiraCautivadoraUsados'), undefined);
  } finally {
    game.user = gm;
  }
});
