import test from 'node:test';
import assert from 'node:assert/strict';
import { alcanceSustitucion, factorDistanciaAPies, medirDistanciaSustitucion, validarSustituto, coordenadasIntercambio, validarIntercambioEspacial, puntoFueraDeArea } from '../scripts/verbe-sustitucion.js';

function token({id,x=0,y=0,width=1,height=1,scene='scene-a',marked=false,visible=true,hidden=false,owner=false,type='npc',hpValue=8,hpMax=8,combatant=false}={}) {
  const document={id,x,y,width,height,hidden,combatant,parent:{id:scene},getFlag:(_scope,key)=>key==='senueloSustitucion'?marked:false};
  return {id,name:id,x,y,width,height,visible,document,combatant,actor:{type,hasPlayerOwner:owner,system:{attributes:{hp:{value:hpValue,max:hpMax}}}}};
}

test('Sustitución usa 5 ft base, +5 ft por mejora y máximo 15 ft; lejana fija 30 ft',()=>{
  assert.equal(alcanceSustitucion(),5);
  assert.equal(alcanceSustitucion({mejoras:['sust-distancia']}),10);
  assert.equal(alcanceSustitucion({mejoras:['sust-distancia','sust-distancia','otra']}),15);
  assert.equal(alcanceSustitucion({mejoras:9}),15);
  assert.equal(alcanceSustitucion({mejoras:2,lejana:true}),30);
});

test('unidades y distancias diagonales delegan en la cuadrícula de Foundry',()=>{
  assert.equal(factorDistanciaAPies('m'),3.280839895);
  const a={center:{x:0,y:0}},b={center:{x:100,y:100}};
  assert.equal(medirDistanciaSustitucion(a,b,{tamanoCuadricula:100,distanciaCuadricula:5,grid:{units:'ft',measurePath:()=>({distance:7.5})}}),7.5);
  assert.ok(Math.abs(medirDistanciaSustitucion(a,b,{tamanoCuadricula:100,distanciaCuadricula:1,grid:{units:'m',measurePath:()=>({distance:1.5})}})-4.9212598425)<0.000001);
});

test('solo admite señuelos marcados, visibles, vivos, NPC, sin dueño y en la misma escena',()=>{
  const usuario=token({id:'pj',type:'character'}),senue=token({id:'mueble',marked:true,x:100});
  assert.equal(validarSustituto({usuario,objeto:senue,distanciaFt:5,alcanceFt:5}).ok,true);
  assert.equal(validarSustituto({usuario,objeto:token({id:'sin-marca',x:100}),distanciaFt:5,alcanceFt:5}).ok,false);
  assert.equal(validarSustituto({usuario,objeto:token({id:'oculto',x:100,marked:true,visible:false}),distanciaFt:5,alcanceFt:5}).ok,false);
  assert.equal(validarSustituto({usuario,objeto:token({id:'hidden',x:100,marked:true,hidden:true}),distanciaFt:5,alcanceFt:5}).ok,false);
  assert.equal(validarSustituto({usuario,objeto:token({id:'pj2',x:100,marked:true,type:'character'}),distanciaFt:5,alcanceFt:5}).ok,false);
  assert.equal(validarSustituto({usuario,objeto:token({id:'owned',x:100,marked:true,owner:true}),distanciaFt:5,alcanceFt:5}).ok,false);
  assert.equal(validarSustituto({usuario,objeto:token({id:'dead',x:100,marked:true,hpValue:0}),distanciaFt:5,alcanceFt:5}).ok,false);
  assert.equal(validarSustituto({usuario,objeto:token({id:'combat',x:100,marked:true}),distanciaFt:5,alcanceFt:5,enCombate:true}).ok,false);
  assert.equal(validarSustituto({usuario,objeto:token({id:'far',x:200,marked:true}),distanciaFt:10,alcanceFt:5}).ok,false);
  assert.equal(validarSustituto({usuario,objeto:token({id:'other-scene',x:100,marked:true,scene:'scene-b'}),distanciaFt:5,alcanceFt:5}).ok,false);
});

test('el intercambio evita colisiones y queda dentro de la escena',()=>{
  const pj=token({id:'pj',x:0,y:0,type:'character'}),senue=token({id:'senue',x:200,y:0,marked:true});
  const swap=coordenadasIntercambio(pj,senue,100);
  assert.deepEqual(swap,[{_id:'pj',x:200,y:0},{_id:'senue',x:0,y:0}]);
  assert.equal(validarIntercambioEspacial(pj,senue,swap,{otrosTokens:[],sceneRect:{x:0,y:0,width:500,height:500},tamanoCuadricula:100}).ok,true);
  assert.equal(validarIntercambioEspacial(pj,senue,swap,{otrosTokens:[token({id:'obstacle',x:200,y:0})],sceneRect:{x:0,y:0,width:500,height:500},tamanoCuadricula:100}).ok,false);
  assert.equal(validarIntercambioEspacial(pj,senue,[{_id:'pj',x:-100,y:0},{_id:'senue',x:0,y:0}],{otrosTokens:[],sceneRect:{x:0,y:0,width:500,height:500},tamanoCuadricula:100}).ok,false);
});

test('Sustitución amplia exige que toda la huella del señuelo quede fuera del área',()=>{
  const plantilla={object:{testPoint:({x,y})=>x>=0&&x<150&&y>=0&&y<150}};
  assert.equal(puntoFueraDeArea(plantilla,token({id:'fuera',x:200,y:200}),100),true);
  assert.equal(puntoFueraDeArea(plantilla,token({id:'dentro',x:100,y:100}),100),false);
  assert.equal(puntoFueraDeArea(plantilla,token({id:'borde',x:140,y:0}),100),false);
});
