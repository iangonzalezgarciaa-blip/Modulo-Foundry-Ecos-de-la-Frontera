import test from 'node:test';
import assert from 'node:assert/strict';
import { validarPrecioForzoso, prepararPrecioForzoso, metaConReglaIrrefutable, aplicarReglasIrrefutables } from '../scripts/verbe-irrefutable.js';
import { readCatalog } from '../tools/catalog.mjs';

const meta = precioForzoso => ({ id:'prueba-irrefutable', irrefutable:true, precioForzoso });
const actor = ({pg=20,temp=50,agotamiento=0}={}) => ({
  system:{attributes:{hp:{value:pg,temp},exhaustion:agotamiento}}
});

test('una técnica ordinaria no paga un precio ni necesita declararlo',()=>{
  assert.deepEqual(prepararPrecioForzoso({id:'ordinaria'},actor()),{
    ok:true,aplica:false,cambios:{},registro:null
  });
  assert.equal(validarPrecioForzoso({id:'ordinaria',precioForzoso:{tipo:'pg',cantidad:2,descripcion:'oculto'}}).ok,false);
});

test('el precio directo de PG ignora PG temporales y no puede reducirse con mitigaciones',()=>{
  const m=meta({tipo:'pg',cantidad:4,descripcion:'La técnica consume tu propia vitalidad.'});
  const r=prepararPrecioForzoso(m,actor({pg:12,temp:90}));
  assert.equal(r.ok,true);
  assert.deepEqual(r.cambios,{'system.attributes.hp.value':8});
  assert.equal(r.registro.antes,12);
  assert.equal(r.registro.despues,8);
  assert.equal(r.registro.cantidad,4);
});

test('un precio de PG no letal bloquea el lanzamiento si no puede pagarse sin caer a 0',()=>{
  const r=prepararPrecioForzoso(meta({tipo:'pg',cantidad:4,descripcion:'Paga sangre.'}),actor({pg:4}));
  assert.equal(r.ok,false);
  assert.match(r.motivo,/más de 4 PG/);
});

test('un sacrificio de PG declarado letal puede llevar al usuario a 0',()=>{
  const r=prepararPrecioForzoso(meta({tipo:'pg',cantidad:4,letal:true,descripcion:'Consume la vida restante.'}),actor({pg:4}));
  assert.equal(r.ok,true);
  assert.equal(r.cambios['system.attributes.hp.value'],0);
  assert.equal(r.registro.letal,true);
});

test('el Agotamiento obligatorio se aplica directamente y no cruza 6 sin precio letal expreso',()=>{
  const m=meta({tipo:'agotamiento',cantidad:2,descripcion:'La sangre queda exhausta.'});
  const r=prepararPrecioForzoso(m,actor({agotamiento:2}));
  assert.equal(r.ok,true);
  assert.equal(r.cambios['system.attributes.exhaustion'],4);
  const fatal=prepararPrecioForzoso(meta({tipo:'agotamiento',cantidad:2,descripcion:'La sangre se consume.'}),actor({agotamiento:5}));
  assert.equal(fatal.ok,false);
  const fatalAutorizado=prepararPrecioForzoso(meta({tipo:'agotamiento',cantidad:2,letal:true,descripcion:'La sangre se consume por completo.'}),actor({agotamiento:5}));
  assert.equal(fatalAutorizado.ok,true);
  assert.equal(fatalAutorizado.cambios['system.attributes.exhaustion'],6);
});

test('el sacrificio ocular usa la marca persistente y no se repite cuando el par ya fue perdido',()=>{
  const m=meta({tipo:'ojo',ojo:'aster',cantidad:1,descripcion:'Sacrificas permanentemente uno de tus ojos.'});
  assert.equal(validarPrecioForzoso({...m,sacrificarOjo:'aster'}).ok,true);
  const r=prepararPrecioForzoso({...m,sacrificarOjo:'aster'},actor(),{ojosSacrificados:{aster:1}});
  assert.equal(r.ok,true);
  assert.equal(r.registro.irreversible,true);
  assert.deepEqual(r.cambios,{});
  const agotado=prepararPrecioForzoso({...m,sacrificarOjo:'aster'},actor(),{ojosSacrificados:{aster:2}});
  assert.equal(agotado.ok,false);
});

test('una técnica irrefutable sin precio obligatorio, o con precio ocular desincronizado, queda inválida',()=>{
  assert.equal(validarPrecioForzoso({id:'sin-precio',irrefutable:true}).ok,false);
  assert.equal(validarPrecioForzoso(meta({tipo:'ojo',ojo:'aster',cantidad:1,descripcion:'Un ojo.'})).ok,false);
  assert.equal(validarPrecioForzoso(meta({tipo:'pg',cantidad:0,descripcion:'Nada.'})).ok,false);
});

test('Voluntad que no se reconoce es la primera facultad hereditaria irrefutable y exige sacrificar un ojo Aster',()=>{
  const D=readCatalog();
  aplicarReglasIrrefutables(D);
  const t=D.tecnicas.find(x=>x.id==='mirada-aster-voluntad');
  assert.ok(t,'la técnica Aster existe en el catálogo base');
  const m=t.item.flags['ecos-frontera'].verbe;
  assert.equal(m.irrefutable,true);
  assert.equal(m.sacrificarOjo,'aster');
  assert.equal(m.desgasteOjo,null,'el sacrificio permanente sustituye el desgaste temporal de ese uso');
  assert.deepEqual(m.precioForzoso,{tipo:'ojo',ojo:'aster',cantidad:1,descripcion:m.precioForzoso.descripcion});
  assert.match(t.item.system.description.value,/IRREFUTABLE · PRECIO OBLIGATORIO/);
  assert.match(t.texto,/sacrificas permanentemente uno de tus ojos de Aster/);
});
test('los objetos de técnica ya aprendidos reciben la regla Aster aunque sus flags sean antiguos',()=>{
  const antigua={id:'mirada-aster-voluntad',g:9,desgasteOjo:'aster'};
  const actual=metaConReglaIrrefutable(antigua);
  assert.equal(actual.irrefutable,true);
  assert.equal(actual.sacrificarOjo,'aster');
  assert.equal(actual.desgasteOjo,null);
  assert.equal(antigua.irrefutable,undefined,'la normalización no muta la ficha antigua en memoria');
});

test('Llama negra del foco es irrefutable a cambio de Agotamiento obligatorio, sin eliminar su salvación ni desgaste ocular',()=>{
  const D=readCatalog();
  aplicarReglasIrrefutables(D);
  const t=D.tecnicas.find(x=>x.id==='mirada-aster-llama-negra');
  assert.ok(t,'la facultad hereditaria existe');
  const m=t.item.flags['ecos-frontera'].verbe;
  assert.equal(m.irrefutable,true);
  assert.equal(m.precioForzoso.tipo,'agotamiento');
  assert.equal(m.precioForzoso.cantidad,1);
  assert.equal(m.desgasteOjo,'aster','mantiene el desgaste ocular propio de la técnica');
  assert.equal(m.familiaUso,'ilusion-ocular-suprema','comparte el uso diario con las demás facultades supremas Aster');
  assert.equal(prepararPrecioForzoso(m,actor({agotamiento:2})).cambios['system.attributes.exhaustion'],3);
  assert.equal(prepararPrecioForzoso(m,actor({agotamiento:5})).ok,false,'no permite alcanzar Agotamiento 6 sin declarar un precio letal');
  assert.match(t.item.system.description.value,/1 nivel\(es\) de Agotamiento/);
  assert.match(t.texto,/incluso si el objetivo supera su salvación/);
});
