import test from 'node:test';
import assert from 'node:assert/strict';
import { ANIMALES_PACTO, TECNICAS_PACTO_ANIMAL, TECNICAS_PACTO_GENERAL } from '../tools/shinobi/pacto-animals.mjs';
import { animalPorD100, validarTablaAnimales, puedeDespertarPactoAnimal } from '../scripts/pacto-animals-core.js';
import { readCatalog } from '../tools/catalog.mjs';
import { construirShinobi } from '../tools/build-shinobi.mjs';
import { clasificarReaccionVerbe } from '../scripts/verbe-clash.js';
import { accesoShinobi } from '../scripts/verbe-shinobi.js';
import { compendioDMHTML } from '../scripts/verbe-compendio.js';

test('el d100 asigna exactamente una especie en todos sus cien resultados',()=>{
  assert.deepEqual(validarTablaAnimales(ANIMALES_PACTO),[]);
  for(let n=1;n<=100;n++)assert.ok(animalPorD100(ANIMALES_PACTO,n));
  assert.equal(animalPorD100(ANIMALES_PACTO,1).id,'sapo');
  assert.equal(animalPorD100(ANIMALES_PACTO,100).id,'libelula');
  assert.throws(()=>animalPorD100(ANIMALES_PACTO,0),RangeError);
  assert.throws(()=>animalPorD100(ANIMALES_PACTO,101),RangeError);
});
test('cada animal enseña un Modo Sabio propio y una técnica de firma exclusiva',()=>{
  assert.equal(ANIMALES_PACTO.length,40);
  assert.equal(TECNICAS_PACTO_ANIMAL.length,80 + TECNICAS_PACTO_GENERAL.length);
  const ids=new Set(TECNICAS_PACTO_ANIMAL.map(t=>t.id));
  assert.equal(ids.size,80 + TECNICAS_PACTO_GENERAL.length);
  for(const a of ANIMALES_PACTO){
    assert.ok(ids.has(a.modoTecnicaId),a.id);
    assert.ok(ids.has(a.tecnicaId),a.id);
    const modo=TECNICAS_PACTO_ANIMAL.find(t=>t.id===a.modoTecnicaId);
    const arte=TECNICAS_PACTO_ANIMAL.find(t=>t.id===a.tecnicaId);
    assert.equal(modo.rama,'pacto');assert.equal(modo.g,3);assert.equal(modo.acceso.tradicion,a.tradicionId);
    assert.equal(arte.rama,'pacto');assert.equal(arte.acceso.tradicion,a.tradicionId);assert.equal(arte.acceso.modo,a.modoId);
    assert.ok(modo.texto.length>40&&arte.texto.length>40,a.id);
    assert.ok(modo.cambios?.length,a.id);
  }
});
test('el Modo Sabio de la babosa canaliza curación real al inicio del turno',()=>{
  const modo=TECNICAS_PACTO_ANIMAL.find(t=>t.id==='pacto-modo-sabio-babosa');
  assert.equal(modo.regenera,'1d4');
});

test('el despertar es voluntario y exige talento Pacto 15 sin vínculo anterior',()=>{
  assert.equal(puedeDespertarPactoAnimal(14),false);
  assert.equal(puedeDespertarPactoAnimal(15),true);
  assert.equal(puedeDespertarPactoAnimal(20),true);
  assert.equal(puedeDespertarPactoAnimal(20,{id:'sapo'}),false);
});

test('la tortuga ofrece protección reactiva a un aliado y la nutria prepara su remolino antes del empujón',()=>{
  const D=readCatalog();
  const tortuga=D.tecnicas.find(t=>t.id==='pacto-arte-tortuga');
  assert.ok(tortuga,'falta la muralla de concha');
  assert.equal(tortuga.item?.system?.activation?.type,'reaction');
  assert.equal(clasificarReaccionVerbe(tortuga).aliado,true);
  const nutria=D.tecnicas.find(t=>t.id==='pacto-arte-nutria');
  assert.ok(nutria,'falta el remolino protector');
  assert.equal(nutria.item?.system?.activation?.type,'action');
  assert.match(nutria.item.system.description.value,/Preparas un remolino/i);
});

test('las técnicas de control no causan daño si su descripción solo desplaza o derriba',()=>{
  const D=readCatalog();
  for(const id of ['lobo','grulla','topo','leon','elefante','oso','pulpo']){
    const spec=TECNICAS_PACTO_ANIMAL.find(t=>t.id===`pacto-arte-${id}`);
    assert.ok(spec?.sinDano,`${id}: debe declarar sinDano`);
    const tecnica=construirShinobi(spec,D);
    const actividad=Object.values(tecnica.item.system.activities)[0];
    assert.equal(actividad.type,'save',id);
    assert.deepEqual(actividad.damage.parts,[],id);
    assert.equal(tecnica.dmg,null,id);
  }
});

test('los agarres breves no programan salvaciones repetidas; la red persistente sí',()=>{
  const D=readCatalog();
  for(const id of ['oso','pulpo']){
    const spec=TECNICAS_PACTO_ANIMAL.find(t=>t.id===`pacto-arte-${id}`);
    assert.equal(spec.tipo,'save');
    assert.equal(spec.sinDano,true);
    const tecnica=construirShinobi(spec,D);
    const meta=tecnica.item.flags['ecos-frontera'].verbe;
    assert.equal(meta.salvacionRepetida,undefined,id);
  }
  const araña=construirShinobi(TECNICAS_PACTO_ANIMAL.find(t=>t.id==='pacto-arte-arana'),D);
  assert.equal(araña.item.effects[0]?.flags?.['ecos-frontera']?.verbe?.salvacionRepetida,'dex');
});

test('Fuego fatuo no aplica Cegado y Aceite de sapo no deja daño adicional permanente',()=>{
  const D=readCatalog();
  const zorro=construirShinobi(TECNICAS_PACTO_ANIMAL.find(t=>t.id==='pacto-arte-zorro'),D);
  assert.equal(zorro.item.effects.some(e=>e.statuses?.includes('blinded')),false);
  assert.match(zorro.automatizacion,/retira la reacción/);
  assert.match(zorro.item.system.description.value,/No aplica Cegado/);
  const sapo=construirShinobi(TECNICAS_PACTO_ANIMAL.find(t=>t.id==='pacto-arte-sapo'),D);
  assert.equal(sapo.item.effects.flatMap(e=>e.changes??[]).some(c=>c.key==='system.bonuses.mwak.damage'),false);
  assert.match(sapo.automatizacion,/solo al primer impacto/);
  const leon=ANIMALES_PACTO.find(a=>a.id==='leon');
  assert.ok(leon.cambios.some(([key,,value])=>key==='system.bonuses.mwak.damage'&&value==='1d4[bludgeoning]'));
});

test('los efectos condicionales no automatizados quedan descritos para el DM',()=>{
  const D=readCatalog();
  for(const [id,needle] of [
    ['pacto-arte-mantis','no puede realizar reacciones'],
    ['pacto-arte-tigre','ya está Derribado'],
    ['pacto-arte-pantera','espacio libre visible'],
    ['pacto-arte-rinoceronte','salva Fuerza'],
    ['pacto-arte-cabra','salva Fuerza'],
    ['pacto-arte-cocodrilo','prueba enfrentada']
  ]){
    const tecnica=D.tecnicas.find(t=>t.id===id);
    assert.ok(tecnica, id);
    assert.match(tecnica.automatizacion,new RegExp(needle,'i'),id);
  }
});

import { progresionVinculoAnimal, competenciaVinculo } from '../scripts/pacto-animals-core.js';

test('la progresión de la bestia sigue automáticamente los cinco tramos de nivel del invocador',()=>{
  assert.deepEqual([1,5,9,13,17].map(n=>progresionVinculoAnimal(n).hito),[1,2,3,4,5]);
  assert.deepEqual([1,5,9,13,17].map(competenciaVinculo),[2,3,4,5,6]);
  const uno=progresionVinculoAnimal(1),veinte=progresionVinculoAnimal(20);
  assert.ok(veinte.pg>uno.pg);
  assert.ok(veinte.ca>uno.ca);
  assert.ok(veinte.ataque>uno.ataque);
  assert.equal(uno.ordenesPorRonda,1);
  assert.equal(uno.iniciativaCompartida,true);
});
test('las técnicas universales son aprendibles por cualquier vínculo y no exigen Modo Sabio',()=>{
  assert.ok(TECNICAS_PACTO_GENERAL.length>=7);
  for(const t of TECNICAS_PACTO_GENERAL){
    assert.equal(t.rama,'pacto');
    assert.equal(t.acceso?.vinculoAnimal,true,t.id);
    assert.equal(t.acceso?.modo,undefined,t.id);
    assert.equal(t.acceso?.tradicion,undefined,t.id);
  }
  assert.ok(ANIMALES_PACTO.every(a=>a.tradicionId.startsWith('pacto-animal-')));
  assert.equal(new Set(ANIMALES_PACTO.map(a=>a.tradicionId)).size,ANIMALES_PACTO.length);
});
test('los cuatro adiestramientos mejoran atributos reales del perfil del compañero',()=>{
  const trained=[
    'pacto-entrenamiento-vigor','pacto-entrenamiento-guardia',
    'pacto-entrenamiento-instinto','pacto-entrenamiento-fuerza'
  ];
  const base=progresionVinculoAnimal(12,[]);
  const mejora=progresionVinculoAnimal(12,trained);
  assert.equal(mejora.pg,base.pg+12);
  assert.equal(mejora.ca,base.ca+1);
  assert.equal(mejora.ataque,base.ataque+1);
  assert.match(mejora.dano,/1d4/);
});

test('las técnicas universales requieren un despertar animal real en la ficha',()=>{
  const meta={acceso:{vinculoAnimal:true}};
  assert.equal(accesoShinobi(meta,{estado:{}}).ok,false);
  assert.equal(accesoShinobi(meta,{estado:{pactoAnimal:{id:'sapo'}}}).ok,true);
});
test('la expansión conserva las tradiciones Hiden y suma tradiciones animales independientes',()=>{
  const D=readCatalog();
  assert.equal(D.pactosAnimales.length,40);
  assert.ok(D.tradicionesShinobi.some(t=>t.id==='colmillo'));
  assert.ok(D.tradicionesShinobi.some(t=>t.id==='pacto-animal-general'));
  for(const a of D.pactosAnimales)assert.ok(D.tradicionesShinobi.some(t=>t.id===a.tradicionId&&t.animal));
  assert.ok(D.tradicionesShinobi.some(t=>t.id==='tenro-manada'));
});

test('el compendio privado del DM documenta el d100, la progresión y las enseñanzas comunes',()=>{
  const html=compendioDMHTML(readCatalog());
  assert.match(html,/Despertar animal de Pacto · d100/);
  assert.match(html,/Progresión del vínculo/);
  assert.match(html,/Enseñanzas comunes · cualquier bestia/);
  for(const a of ANIMALES_PACTO)assert.ok(html.includes(a.santuario),a.id);
  for(const tecnica of TECNICAS_PACTO_GENERAL)assert.ok(html.includes(tecnica.nombre),tecnica.id);
});
