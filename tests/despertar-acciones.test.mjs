import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { ACCIONES_BASICAS } from '../scripts/accion-estandar.js';
import { accionesVerbePorTurno, permisoTurno } from '../scripts/verbe-progression.js';
import { ETAPAS_JUGADOR } from '../scripts/verbe-ayuda.js';
import { pasoInicial, progresoHTML } from '../scripts/verbe-ui.js';

test('el único don universal de despertar del catálogo actual es Moneda al Verbe',()=>{
  const D=readCatalog();
  assert.deepEqual(D.innatos,['moneda-al-verbe']);
  const d=D.dotes.find(x=>x.id==='moneda-al-verbe');
  assert.ok(d);
  assert.equal(d.innato,true);
  assert.equal(d.cat,'innatos');
  assert.equal(d.trazos,0);
  assert.match(d.texto,/2 × tu competencia/);
  assert.match(d.texto,/3 × con Mano para las monedas/);
  assert.match(d.texto,/en combate gasta tu acción Verbe/);
});

test('las acciones universales de D&D son un menú aparte, no dones del Verbe',()=>{
  assert.deepEqual(ACCIONES_BASICAS.map(x=>x.id),[
    'atacar','magia','correr','desenganche','esquivar','ayudar','esconderse',
    'buscar','estudiar','influir','objeto','preparar','oportunidad'
  ]);
});

test('un personaje despierto conserva la economía separada de D&D y Verbe',()=>{
  assert.equal(accionesVerbePorTurno(1),1);
  assert.equal(accionesVerbePorTurno(10),1);
  assert.equal(accionesVerbePorTurno(11),2);
  assert.equal(accionesVerbePorTurno(20),2);
  assert.equal(accionesVerbePorTurno(1,1),2,'solo un efecto explícito añade otra acción Verbe');

  const primera=permisoTurno(1,{combate:'ronda-1',estado:{},maximo:1});
  assert.equal(primera.ok,true);
  const extra=permisoTurno(1,{combate:'ronda-1',estado:primera.cambios,maximo:1,adicional:true});
  assert.equal(extra.ok,true,'la acción adicional Verbe es una economía propia');
  assert.equal(permisoTurno(1,{combate:'ronda-1',estado:primera.cambios,maximo:1}).ok,false,'la acción Verbe normal ya se gastó');
  assert.equal(permisoTurno(1,{combate:'ronda-1',estado:primera.cambios,maximo:1,reaccion:true}).ok,true,'una reacción usa su límite propio');
});

test('la guía inicial muestra progreso, pero no explica todavía la economía separada del turno',()=>{
  assert.equal(pasoInicial({naturalezas:[],natOculta:false}),1);
  assert.equal(pasoInicial({naturalezas:['fuego'],principal:null}),2);
  assert.equal(pasoInicial({naturalezas:['fuego'],principal:'forma',tecnicas:0}),3);
  assert.equal(pasoInicial({naturalezas:['fuego'],principal:'forma',tecnicas:1}),4);
  const html=progresoHTML(1);
  assert.match(html,/Elige elemento/);
  assert.match(html,/Elige especialidad/);
  assert.match(html,/Aprende una técnica/);
  assert.match(html,/Listo para jugar/);
  assert.match(ETAPAS_JUGADOR[1].mesa,/1 o 2 trucos por pelea/);
});
