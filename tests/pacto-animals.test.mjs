import test from 'node:test';
import assert from 'node:assert/strict';
import { ANIMALES_PACTO, TECNICAS_PACTO_ANIMAL } from '../tools/shinobi/pacto-animals.mjs';
import { animalPorD100, validarTablaAnimales, puedeDespertarPactoAnimal } from '../scripts/pacto-animals-core.js';
import { readCatalog } from '../tools/catalog.mjs';
import { construirShinobi } from '../tools/build-shinobi.mjs';
import { clasificarReaccionVerbe } from '../scripts/verbe-clash.js';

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
  assert.equal(TECNICAS_PACTO_ANIMAL.length,80);
  const ids=new Set(TECNICAS_PACTO_ANIMAL.map(t=>t.id));
  assert.equal(ids.size,80);
  for(const a of ANIMALES_PACTO){
    assert.ok(ids.has(a.modoTecnicaId),a.id);
    assert.ok(ids.has(a.tecnicaId),a.id);
    const modo=TECNICAS_PACTO_ANIMAL.find(t=>t.id===a.modoTecnicaId);
    const arte=TECNICAS_PACTO_ANIMAL.find(t=>t.id===a.tecnicaId);
    assert.equal(modo.rama,'pacto');assert.equal(modo.g,3);assert.equal(modo.acceso.tradicion,a.id);
    assert.equal(arte.rama,'pacto');assert.equal(arte.acceso.tradicion,a.id);assert.equal(arte.acceso.modo,a.modoId);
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

test('las reacciones de pacto animal reconocen protección de aliados y desplazamientos',()=>{
  const D=readCatalog();
  for(const id of ['pacto-arte-tortuga','pacto-arte-nutria']){
    const tecnica=D.tecnicas.find(t=>t.id===id);
    assert.ok(tecnica,`falta ${id} en el catálogo publicado`);
    assert.equal(tecnica.item?.system?.activation?.type,'reaction',`${id} debe usar Reacción`);
    const clasificacion=clasificarReaccionVerbe(tecnica);
    assert.equal(clasificacion.aliado,true,`${id}: ${clasificacion.disparador}`);
  }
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
  assert.equal(araña.item.flags['ecos-frontera'].verbe.salvacionRepetida,'dex');
  assert.equal(araña.item.flags['ecos-frontera'].verbe.salvacionRepetida,'dex');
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
