import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MockActor, MockItem, resetEnvironment } from './helpers/foundry.mjs';
import { readCatalog } from '../tools/catalog.mjs';
import * as V from '../scripts/verbe.js';
import { ETAPAS, etapaDe, permisoEtapa, requisitoDescubrir, siguienteDescubrimiento, diasRestantes, modoNaturaleza } from '../scripts/verbe-etapas.js';
const D = readCatalog();
const tec = id => D.tecnicas.find(t => t.id === id);
beforeEach(() => { resetEnvironment(); V.usarDatos(D, 'activo'); });

test('las fichas de antes no tienen etapa ni modo: siguen sin límite y como estaban', () => {
  assert.equal(etapaDe({}), 4); assert.equal(modoNaturaleza({ nats: ['fuego'] }), 'visible');
  assert.equal(ETAPAS.length, 5);
});

test('la etapa limita cuántas ramas y qué grado se aprende', () => {
  const e = { etapa: 1, ordenRamas: ['forma'] };
  assert.equal(permisoEtapa(e, { rama: 'forma', grado: 1 }).ok, true);
  assert.match(permisoEtapa(e, { rama: 'forma', grado: 2 }).motivo, /Aprendiz.*grado 1/);
  assert.match(permisoEtapa(e, { rama: 'cuerpo', grado: 1 }).motivo, /permite 1 rama/);
  assert.equal(permisoEtapa({ etapa: 2, ordenRamas: ['forma'] }, { rama: 'cuerpo', grado: 3 }).ok, true);
  const iniciadoCompleto = { etapa: 3, ordenRamas: ['forma', 'cuerpo', 'sello', 'quietud'] };
  assert.match(permisoEtapa(iniciadoCompleto, { rama: 'velo', grado: 6 }).motivo, /Iniciado.*permite 4 ramas/);
  assert.equal(permisoEtapa({ etapa: 3, ordenRamas: ['forma', 'cuerpo', 'sello'] }, { rama: 'velo', grado: 6 }).ok, true);
  assert.equal(permisoEtapa({ etapa: 4 }, { rama: 'sello', grado: 11 }).ok, true);
});

test('descubrir la naturaleza pide nivel 5, o 3 con Entrenado en Forma, y etapa Practicante', () => {
  assert.equal(siguienteDescubrimiento({}, { conocidas: 0 }), 'primera');
  assert.equal(siguienteDescubrimiento({}, { conocidas: 1 }), 'segunda');
  assert.equal(siguienteDescubrimiento({ descubierta: true }, { conocidas: 2 }), null);
  assert.equal(requisitoDescubrir({ etapa: 1 }, { tipo: 'primera', nivel: 9 }).ok, false);
  assert.equal(requisitoDescubrir({ etapa: 2 }, { tipo: 'primera', nivel: 4 }).ok, false);
  assert.equal(requisitoDescubrir({ etapa: 2 }, { tipo: 'primera', nivel: 3, rangoForma: 1 }).ok, true);
  assert.equal(requisitoDescubrir({ etapa: 2 }, { tipo: 'primera', nivel: 5 }).cd, 12);
  assert.equal(requisitoDescubrir({ etapa: 2 }, { tipo: 'segunda', nivel: 4 }).ok, false);
  assert.equal(diasRestantes({ hasta: 3 * 86400 }, 86400), 2);
});

test('con la naturaleza oculta no ve ni aprende técnicas elementales; sí las de sin elemento', () => {
  const a = new MockActor(5, { nats: [], natModo: 'secreta', etapa: 2, principal: 'forma', ordenRamas: ['forma'], rangos: { forma: 1 } });
  assert.equal(V.naturalezaVisible(a, tec('fuego-aliento')), false);
  assert.match(V.requisitos(a, tec('fuego-aliento')).motivo, /Aún no descubriste tu naturaleza/);
  const pura = D.tecnicas.find(t => t.rama === 'forma' && !t.nat && t.g === 1 && !t.req && !t.previa && !t.incl && !t.soloDM);
  assert.equal(V.requisitos(a, pura).ok, true, V.requisitos(a, pura).motivo);
});

test('entrenar y superar la prueba descubre la naturaleza secreta y cobra sus Trazos', async () => {
  const a = new MockActor(5, { nats: [], natModo: 'secreta', etapa: 2, principal: 'forma', ordenRamas: ['forma'], rangos: { forma: 1 }, gastados: 0 });
  V.estado(a).oc1 = V._prueba.revolver('agua', a.id);
  assert.equal(V.ocultaPrimeraDe(a), 'agua');
  assert.equal(await V._prueba.iniciarEntrenoNaturaleza(a, {}, { aprobado: true }), true);
  assert.equal(V.estado(a).entrenoNat.dias, 3);
  assert.equal(await V._prueba.resolverEntreno(a, 8), false);
  assert.deepEqual(V.estado(a).nats, []); assert.equal(V.estado(a).intentosNat, 1); assert.equal(V.estado(a).gastados, 0);
  await V._prueba.iniciarEntrenoNaturaleza(a, {}, { aprobado: true });
  assert.equal(await V._prueba.resolverEntreno(a, 15), true);
  assert.deepEqual(V.estado(a).nats, ['agua']); assert.equal(V.estado(a).gastados, 2);
  assert.equal(V.naturalezaVisible(a, tec('agua-ola') ?? D.tecnicas.find(t => t.nat === 'agua')), true);
});

test('en modo «elige» el jugador elige al descubrirla; el DM abre etapas con registro', async () => {
  const a = new MockActor(5, { nats: [], natModo: 'elige', etapa: 2, principal: 'forma', ordenRamas: ['forma'], rangos: { forma: 1 } });
  await V._prueba.iniciarEntrenoNaturaleza(a, {}, { aprobado: true });
  await V._prueba.resolverEntreno(a, 20);
  assert.equal(V.estado(a).elegirNat, 'primera');
  assert.equal(await V.cambiarEtapa(a, 1, 'Maestra Ilse'), true);
  assert.equal(V.estado(a).etapa, 3); assert.equal(V.estado(a).maestros.at(-1).quien, 'Maestra Ilse');
  await V.cambiarEtapa(a, 1); await V.cambiarEtapa(a, 1);
  assert.equal(V.estado(a).etapa, 4);
});

test('Cambiar naturaleza del Verbe: 3 Trazos para aprenderla; usarla pide 7 días y CD 15', async () => {
  const t = tec('forma-cambiar-naturaleza');
  assert.equal(t.trazos, 3); assert.equal(t.nivelMin, 5);
  const a = new MockActor(6, { nats: ['fuego'], etapa: 4, principal: 'forma', ordenRamas: ['forma'], rangos: { forma: 2 } });
  a.items.push(new MockItem(V.datosItem(a, t), a));
  assert.equal(await V._prueba.iniciarEntrenoNaturaleza(a, { tipo: 'cambio', de: 'fuego', a: 'rayo' }, { aprobado: true }), true);
  assert.equal(V.estado(a).entrenoNat.cd, 15); assert.equal(V.estado(a).entrenoNat.dias, 7);
  await V._prueba.resolverEntreno(a, 16);
  assert.deepEqual(V.estado(a).nats, ['rayo']);
});

test('una sola sangre: un linaje y una Mirada heredada distinta no se juntan; un trasplante sí', async () => {
  const lin = D.linajes.find(l => l.req && !l.mirada);
  const ojo = D.miradas[0];
  const a = new MockActor(10, { nats: ['fuego'], linaje: lin.id, fuerza: 'plena', linajeVisible: false, miradas: {}, trasplantes: [] });
  assert.match(V.conflictoSangre(a, { ojo: ojo.id }), /Ya tiene una sangre/);
  assert.equal(await V.despertarOjo(a, ojo.id, 1), false);
  await V.despertarOjo(a, ojo.id, 1, true);
  assert.equal(V.estado(a).miradas[ojo.id], 1);
  assert.equal(V.conflictoSangre(a), null);
  const b = new MockActor(10, { nats: ['fuego'], linaje: 'ninguno', fuerza: 'ninguna', miradas: {}, trasplantes: [] });
  await V.despertarOjo(b, ojo.id, 1);
  assert.equal(V.estado(b).linaje, ojo.linaje);
  assert.equal(V.sangreDe(b).tipo, 'mirada');
  assert.match(V.conflictoSangre(b, { linaje: lin.id }), /Mirada heredada/);
});

test('activar las técnicas familiares las hace visibles y deja registro', async () => {
  const lin = D.linajes.find(l => l.req && !l.mirada);
  const a = new MockActor(10, { nats: ['fuego'], linaje: lin.id, fuerza: 'plena', linajeVisible: false });
  assert.equal(await V.activarFamilia(a, 'una carta de su madre'), true);
  assert.equal(V.estado(a).linajeVisible, true);
  assert.equal(V.estado(a).familiaActiva.nota, 'una carta de su madre');
  assert.equal(await V.activarFamilia(new MockActor(3, { linaje: 'ninguno' })), false);
});


test('despertar Jōgan, Kokugan y Senrigan concede la técnica de apertura incluida en su etapa', async () => {
  const casos=[
    ['jogan','kg-jogan-abrir','kg-jogan'],
    ['kokugan','kg-kokugan-abrir','kg-kokugan'],
    ['senrigan','kg-senrigan-abrir','kg-senrigan']
  ];
  for(const [ojo,tecnica,linaje] of casos){
    const a=new MockActor(20,{linaje:'ninguno',fuerza:'ninguna',nats:['fuego'],miradas:{},trasplantes:[],gastados:0,hitosShinobi:[]});
    await V.despertarOjo(a,ojo,1);
    assert.equal(V.estado(a).miradas[ojo],1,ojo+' debe registrar su etapa inicial');
    assert.equal(V.estado(a).linaje,linaje,ojo+' debe asociar la sangre correcta');
    assert.equal(V.conoce(a,tecnica),true,ojo+' debe recibir su apertura incluida');
  }
});

test('Mangekyō y Tenseigan exigen la etapa ocular previa y el hito narrativo antes de asignar la etapa avanzada', async () => {
  for(const [ojo,hito] of [['aster','mangekyo-despertar'],['ikkra','tensigan-despertar']]){
    const sinHito=new MockActor(20,{linaje:ojo,fuerza:'plena',nats:['fuego'],miradas:{[ojo]:3},hitosShinobi:[],trasplantes:[],gastados:0});
    await V.despertarOjo(sinHito,ojo,4);
    assert.equal(V.estado(sinHito).miradas[ojo],3,ojo+': no debe saltarse el hito');
    V.estado(sinHito).hitosShinobi=[hito];
    const sinEtapaPrevia=new MockActor(20,{linaje:ojo,fuerza:'plena',nats:['fuego'],miradas:{[ojo]:2},hitosShinobi:[hito],trasplantes:[],gastados:0});
    await V.despertarOjo(sinEtapaPrevia,ojo,4);
    assert.equal(V.estado(sinEtapaPrevia).miradas[ojo],2,ojo+': no debe saltarse la etapa 3');
    await V.despertarOjo(sinHito,ojo,4);
    assert.equal(V.estado(sinHito).miradas[ojo],4,ojo+': el hito y la etapa previa deben permitir el ascenso');
  }
});
