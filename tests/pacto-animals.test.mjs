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

import { progresionVinculoAnimal, progresionNinken, competenciaVinculo } from '../scripts/pacto-animals-core.js';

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


import {
  datosFichaCompanero, conservarHeridasCompanero, movimientoCompanero,
  tamanoCompanero, tipoDanoNatural, estadoAccionPacto, consumirAccionPacto
} from '../scripts/pacto-companero.js';

const perfilPrueba={nivel:9,hito:3,nombre:'Resonancia',pg:55,ca:15,ataque:6,dano:'1d10 + 3',
  cd:14,salvaciones:3,competencia:3,entrenamiento:{vigor:true,guardia:false,instinto:true,fuerza:false}};

test('la progresión ninken Inuzuka escala con su dueño sin despertar Pacto ni Modo Sabio',()=>{
  const n1=progresionNinken(1,[]);
  const n9=progresionNinken(9,[]);
  const n20=progresionNinken(20,[]);
  assert.equal(n1.tipo,'ninken');
  assert.deepEqual([1,5,9,13,17].map(n=>progresionNinken(n).hito),[1,2,3,4,5]);
  assert.deepEqual([1,5,9,13,17].map(n=>progresionNinken(n).competencia),[2,3,4,5,6]);
  assert.ok(n20.pg>n1.pg);
  assert.ok(n20.ca>n1.ca);
  assert.ok(n20.ataque>n1.ataque);
  assert.equal(n1.ordenesPorRonda,1);
  assert.equal(n1.iniciativaCompartida,true);
  assert.match(n1.reglas,/No recibe.*Modo Sabio|Modo Sabio/i);
  assert.match(n1.reglas,/no.*Pacto/i);
});
test('los cuatro adiestramientos Inuzuka mejoran el perfil del ninken y no son los IDs de Pacto',()=>{
  const base=progresionNinken(12,[]);
  const entrenado=progresionNinken(12,[
    'rastro-inuzuka-adiestramiento-vigor','rastro-inuzuka-adiestramiento-guardia',
    'rastro-inuzuka-adiestramiento-instinto','rastro-inuzuka-adiestramiento-fuerza'
  ]);
  assert.equal(entrenado.pg,base.pg+12);
  assert.equal(entrenado.ca,base.ca+1);
  assert.equal(entrenado.ataque,base.ataque+1);
  assert.match(entrenado.dano,/1d4/);
  assert.deepEqual(Object.values(entrenado.entrenamiento),[true,true,true,true]);
});
test('el compañero se crea como NPC dnd5e, DM propietario y jugador con permiso de observador',()=>{
  const data=datosFichaCompanero({
    animal:{id:'sapo',nombre:'Sapo',habitat:'estanques',santuario:'Santuario de las Mil Charcas'},
    perfil:perfilPrueba,invocadorUuid:'Actor.invocador',invocadorNombre:'Ritzuko',propietarios:['jugador-1']
  });
  assert.equal(data.type,'npc');
  assert.equal(data.ownership.default,0);
  assert.equal(data.ownership['jugador-1'],2);
  assert.ok(!Object.values(data.ownership).includes(3),'el jugador no debe recibir permiso OWNER');
  assert.equal(data.system.attributes.hp.max,55);
  assert.equal(data.system.attributes.hp.value,55);
  assert.equal(data.system.attributes.ac.flat,15);
  assert.equal(data.flags['ecos-frontera'].pactoCompanero.invocadorUuid,'Actor.invocador');
  assert.equal(data.flags['ecos-frontera'].noXP,true);
  assert.equal(data.prototypeToken.actorLink,true,'el token debe quedar enlazado al Actor PNJ');
  assert.equal(Object.keys(data.items).length,1);
  assert.equal(Object.keys(data.items[0].system.activities).length,1);
  assert.equal(data.items[0].system.activities['f0b3ca7a2e4d1c89'].activation.type,'action');
  assert.equal(data.items.some(i=>i.name==='Inventario del invocador'),false);
});
test('la ficha del ninken es NPC de clan y no se confunde con el compañero de Pacto',()=>{
  const data=datosFichaCompanero({
    animal:{id:'perro',nombre:'Akamaru',habitat:'Compañero de clan Inuzuka',santuario:'Konohagakure'},
    perfil:perfilPrueba,invocadorUuid:'Actor.inuzuka',invocadorNombre:'Kiba',
    propietarios:['jugador-inuzuka'],tipoVinculo:'ninken',vinculoId:'inuzuka'
  });
  const flag=data.flags['ecos-frontera'].pactoCompanero;
  const tokenFlag=data.prototypeToken.flags['ecos-frontera'].pactoCompanero;
  assert.equal(data.type,'npc');
  assert.equal(data.name,'Ninken Inuzuka · Akamaru');
  assert.equal(data.ownership.default,0,'el DM conserva el control de la ficha');
  assert.equal(data.ownership['jugador-inuzuka'],2,'el jugador solo puede observarla');
  assert.equal(data.prototypeToken.actorLink,true,'el token debe estar enlazado al Actor PNJ persistente');
  assert.equal(flag.tipoVinculo,'ninken');
  assert.equal(flag.vinculoId,'inuzuka');
  assert.equal(flag.animalId,'perro');
  assert.equal(flag.gestion,'dm');
  assert.equal(flag.accionCompartida,true);
  assert.equal(tokenFlag.tipoVinculo,'ninken');
  assert.equal(tokenFlag.vinculoId,'inuzuka');
  assert.match(data.system.details.biography.value,/Ninken Inuzuka/);
  assert.match(data.system.details.biography.value,/una sola acción por ronda/i);
  assert.match(data.system.details.biography.value,/no editar sus estadísticas/i);
  assert.equal(data.flags['ecos-frontera'].noXP,true);
});
test('el crecimiento de PG conserva las heridas acumuladas del compañero',()=>{
  assert.equal(conservarHeridasCompanero(6,10,18),14);
  assert.equal(conservarHeridasCompanero(0,10,18),0);
  assert.equal(conservarHeridasCompanero(null,10,18),18);
});
test('el token representa tamaños y movimiento propios de cada especie',()=>{
  assert.equal(tamanoCompanero('elefante'),'lg');
  assert.equal(tamanoCompanero('abeja'),'sm');
  assert.equal(movimientoCompanero('cuervo').fly,50);
  assert.equal(movimientoCompanero('castor').swim,40);
  assert.equal(tipoDanoNatural('tigre'),'slashing');
  assert.equal(tipoDanoNatural('elefante'),'bludgeoning');
  assert.equal(tipoDanoNatural('sapo'),'piercing');
});
test('el compañero comparte una sola acción de combate y recupera su uso en la ronda siguiente',()=>{
  const primero=consumirAccionPacto(null,{combate:'combate-1',ronda:1,actorNombre:'Sapo'});
  assert.equal(primero.ok,true);
  const segundo=consumirAccionPacto(primero.estado,{combate:'combate-1',ronda:1,actorNombre:'Sapo'});
  assert.equal(segundo.ok,false);
  const siguiente=estadoAccionPacto(primero.estado,{combate:'combate-1',ronda:2});
  assert.equal(siguiente.usada,false);
  const nuevoCombate=estadoAccionPacto(primero.estado,{combate:'combate-2',ronda:1});
  assert.equal(nuevoCombate.usada,false);
});
