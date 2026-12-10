import test from 'node:test';
import assert from 'node:assert/strict';
import {
  disponibilidadTrampaSustitucion,
  evaluarDisparoTrampaSustitucion,
  resultadoTrampaSustitucion,
  efectoCondicionNativa,
  RADIO_TRAMPA_SUSTITUCION_FT,
  FORMULA_TRAMPA_SUSTITUCION
} from '../scripts/verbe-sustitucion-trampa.js';

test('la trampa exige dote, uso disponible y un ataque directo',()=>{
  assert.equal(disponibilidadTrampaSustitucion({}).ok,false);
  assert.equal(disponibilidadTrampaSustitucion({tieneDote:true,usada:true}).ok,false);
  assert.equal(disponibilidadTrampaSustitucion({tieneDote:true,area:true}).ok,false);
  assert.equal(disponibilidadTrampaSustitucion({tieneDote:true}).ok,true);
  assert.equal(RADIO_TRAMPA_SUSTITUCION_FT,5);
  assert.equal(FORMULA_TRAMPA_SUSTITUCION,'2d6');
});

test('solo dispara si el ataque golpea el señuelo y el atacante está adyacente',()=>{
  const base={armada:true,tieneDote:true,usada:false,tipoActividad:'attack',impactoSenuelo:true,distanciaFt:5};
  assert.equal(evaluarDisparoTrampaSustitucion(base).dispara,true);
  assert.equal(evaluarDisparoTrampaSustitucion({...base,distanciaFt:5.01}).consume,false);
  assert.equal(evaluarDisparoTrampaSustitucion({...base,impactoSenuelo:false}).dispara,false);
  assert.equal(evaluarDisparoTrampaSustitucion({...base,tipoActividad:'save'}).dispara,false);
  assert.equal(evaluarDisparoTrampaSustitucion({...base,usada:true}).consume,false);
});

test('la salvación de Destreza reduce a la mitad y solo el fallo derriba',()=>{
  assert.deepEqual(resultadoTrampaSustitucion({salvacion:15,cd:14,dano:9}),{ok:true,exito:true,dano:4,derribado:false});
  assert.deepEqual(resultadoTrampaSustitucion({salvacion:13,cd:14,dano:9}),{ok:true,exito:false,dano:9,derribado:true});
  assert.equal(resultadoTrampaSustitucion({salvacion:0,cd:0,dano:9}).ok,false);
});

test('la condición Derribado usa el estado nativo prone de D&D con duración de un asalto',()=>{
  const efecto=efectoCondicionNativa({
    id:'prone',
    statusEffects:[{id:'prone',name:'DND5E.StatusProne',icon:'systems/dnd5e/icons/svg/statuses/prone.svg'}],
    localize:key=>key==='DND5E.StatusProne'?'Derribado':key,
    rounds:1
  });
  assert.equal(efecto.name,'Derribado');
  assert.equal(efecto.img,'systems/dnd5e/icons/svg/statuses/prone.svg');
  assert.deepEqual(efecto.statuses,['prone']);
  assert.deepEqual(efecto.duration,{rounds:1});
  assert.equal(efecto.flags.core.statusId,'prone');
});
