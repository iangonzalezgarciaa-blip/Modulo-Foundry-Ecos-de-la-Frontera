import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { tipoDote } from '../scripts/verbe-entreno.js';
import { ACCIONES_BASICAS } from '../scripts/accion-estandar.js';
import { accionesVerbePorTurno, permisoTurno } from '../scripts/verbe-progression.js';
import { ETAPAS_JUGADOR } from '../scripts/verbe-ayuda.js';
import { pasoInicial, progresoHTML } from '../scripts/verbe-ui.js';
import { planSenseiHTML } from '../scripts/plan-sensei.js';
import { HUECOS_DOTE } from '../scripts/dotes-nivel.js';

test('los cinco dones universales del despertar forman parte de D.innatos y son dones, no dotes entrenadas',()=>{
  const D=readCatalog();
  const innatos=['innato-sentido','innato-cuerpo','innato-aliento','innato-paso','moneda-al-verbe'];
  assert.deepEqual(D.innatos,innatos);
  for(const id of innatos){
    const d=D.dotes.find(x=>x.id===id);
    assert.ok(d, `existe el don universal ${id}`);
    assert.equal(d.trazos,0,`${id}: no cuesta Trazos al despertar`);
    assert.equal(tipoDote(d),'don',`${id}: se clasifica como don, no como dote entrenada`);
  }
  const moneda=D.dotes.find(x=>x.id==='moneda-al-verbe');
  assert.match(moneda.texto,/2 × tu competencia/);
  assert.match(moneda.texto,/3 × con Mano para las monedas/);
  assert.match(moneda.texto,/en combate gasta tu acción Verbe/);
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
  assert.match(ETAPAS_JUGADOR[1].mesa,/1 o 2 técnicas importantes por combate/);
  assert.match(ETAPAS_JUGADOR[1].mesa,/no un límite de 1 o 2 técnicas por encuentro/);
  const sensei=planSenseiHTML();
  assert.match(sensei,/El despertar los concede automáticamente/);
  assert.match(sensei,/Gratis · 0 Trazos\. No hay que comprarlos ni entrenarlos/);
  assert.doesNotMatch(sensei,/se tienen al comprarlos/);
});

test('FUT-V4 · los tres huecos candidatos ya existen y no se crean ni desplazan espacios',()=>{
  assert.deepEqual(HUECOS_DOTE.filter(h=>[3,7,15].includes(h.nivel)),[
    {nivel:3,cat:'general'},
    {nivel:7,cat:'skill'},
    {nivel:15,cat:'skill'}
  ]);
  assert.equal(HUECOS_DOTE.length,14,'la propuesta no añade un hueco general ni cambia el total');
});
