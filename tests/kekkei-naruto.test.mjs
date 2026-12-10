import test from 'node:test';
import assert from 'node:assert/strict';
import {readCatalog,validateCatalog} from '../tools/catalog.mjs';
import {accesoShinobi} from '../scripts/verbe-shinobi.js';
import {estabilizarMiradasKekkei,OJOS} from '../tools/shinobi/kekkei.mjs';

const D=readCatalog();
const K=D.kekkeiNaruto;
const tecnica=id=>D.tecnicas.find(t=>t.id===id);

test('el registro cubre 32 Kekkei Genkai y una Kekkei Tōta',()=>{
  assert.ok(K,'registro Kekkei ausente');
  assert.equal(K.genkai.length,32);
  assert.equal(K.touta.length,1);
  assert.equal(K.touta[0].id,'jinton');
  assert.equal(K.rangos.length,6);
  assert.equal(K.rangoPorGrado.length,12);
  assert.deepEqual(K.rangos.map(r=>r.nombre),['Novato','Entrenado','Experto','Maestro','Legendario','Mítico']);
});

test('cada entrada enlaza con técnicas existentes y conserva su categoría y medio',()=>{
  for(const e of K.genkai){
    assert.ok(e.tag,e.id+' sin etiqueta canónica');
    assert.ok(e.medio,e.id+' sin medio');
    assert.ok(['naturaleza','dōjutsu','etapa de dōjutsu','corporal','corporal/mental','dōjutsu/shinjutsu','dōjutsu derivado','mental','corporal/ritual'].includes(e.tipo),e.id+' sin categoría reconocida');
    for(const id of e.tecnicas??[])assert.ok(tecnica(id),e.id+' apunta a técnica inexistente '+id);
    if(e.miradaId)assert.ok(D.miradas.some(m=>m.id===e.miradaId),e.id+' sin Mirada');
    if(e.lineageId&&!e.esEtapa&&!e.derivada)assert.ok(D.linajes.some(l=>l.id===e.lineageId),e.id+' sin linaje propio');
  }
  assert.deepEqual(validateCatalog(D),[]);
});

test('Mangekyō es una etapa del Sharingan; Tenseigan deriva del Byakugan',()=>{
  const sharingan=K.genkai.find(e=>e.id==='sharingan');
  const mangekyo=K.genkai.find(e=>e.id==='mangekyo');
  const byakugan=K.genkai.find(e=>e.id==='byakugan');
  const tensigan=K.genkai.find(e=>e.id==='tensigan');
  assert.equal(mangekyo.esEtapa,true);
  assert.equal(mangekyo.lineageId,sharingan.lineageId);
  assert.equal(tensigan.derivada,true);
  assert.equal(tensigan.lineageId,byakugan.lineageId);
});

test('Uchiha y Kaguya son linajes propios; Aster y Varro mantienen su identidad',()=>{
  const sharingan=K.genkai.find(e=>e.id==='sharingan'),mangekyo=K.genkai.find(e=>e.id==='mangekyo'),hueso=K.genkai.find(e=>e.id==='shikotsumyaku');
  assert.equal(sharingan.lineageId,'kg-uchiha');
  assert.equal(mangekyo.lineageId,'kg-uchiha');
  assert.equal(hueso.lineageId,'kg-kaguya');
  assert.ok(D.miradas.some(m=>m.id==='sharingan'));
  assert.ok(!K.genkai.find(e=>e.id==='shikotsumyaku').tecnicas.some(id=>id.startsWith('sangre-varro-')));
  assert.ok(!D.linajes.find(l=>l.id==='aster')?.kekkeiGenkai);
  assert.ok(!D.linajes.find(l=>l.id==='varro')?.kekkeiGenkai);
});

test('la hidratación Hōzuki queda relacionada, no se duplica en las 32 entradas',()=>{
  assert.ok(K.relacionadas.some(x=>x.id==='fluyente'));
  assert.equal(K.genkai.some(x=>x.id==='fluyente'),false);
  assert.ok(K.exclusiones.some(x=>x.nombre==='Kekkei Mōra'&&x.ejemplos.includes('Rinne Sharingan')));
  assert.ok(K.exclusiones.some(x=>x.nombre==='Hiden'));
});

test('la Tōta Jinton requiere Tierra, Viento, Fuego y su hito de historia',()=>{
  const t=tecnica('sangre-jinton-prisma');
  assert.ok(t);
  const m=t.item.flags['ecos-frontera'].verbe;
  const acceso=(nats,hitos=['jinton-despertado'])=>accesoShinobi(m,{estado:{nats,hitosShinobi:hitos}});
  assert.equal(acceso(['tierra','viento']).ok,false);
  assert.equal(acceso(['tierra','fuego']).ok,false);
  assert.equal(acceso(['viento','fuego']).ok,false);
  assert.equal(acceso(['tierra','viento','fuego'],[]).ok,false);
  assert.equal(acceso(['tierra','viento','fuego']).ok,true);
});

test('las etiquetas de Miradas son idempotentes y no reemplazan su nombre de campaña',()=>{
  const D={
    kekkeiNaruto:{genkai:[
      {id:'sharingan',miradaId:'sharingan',tag:'Sharingan · 写輪眼 (Uchiha)'},
      {id:'mangekyo',miradaId:'sharingan',tag:'Mangekyō Sharingan · 万華鏡写輪眼',esEtapa:true}
    ]},
    miradas:[{
      id:'sharingan',nombre:'Ojo escarlata (Sharingan · 写輪眼 (Uchiha))',
      alias:'Ojo escarlata',real:'Sharingan',
      etapas:['Primer tomoe','Segundo tomoe','Tercer tomoe','etapa alterada','Mangekyō eterno']
    }]
  };
  estabilizarMiradasKekkei(D);
  const primera=structuredClone(D);
  estabilizarMiradasKekkei(D);
  assert.deepEqual(D,primera);
  assert.equal(D.miradas[0].nombre,'Ojo escarlata (Sharingan · 写輪眼 (Uchiha))');
  assert.equal(D.miradas[0].real,'Sharingan');
  assert.equal(D.miradas[0].etapas[3],OJOS.sharingan.etapas[3]);
});
