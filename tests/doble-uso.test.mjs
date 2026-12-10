import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { aplicarDobleUso, IDS_DOBLE_USO, IDS_DOBLE_USO_OFENSIVAS } from '../scripts/verbe-doble-uso.js';

test('las 82 técnicas vida y los usos tácticos añadidos quedan cubiertos y ninguno queda fuera',()=>{
  const D=readCatalog();
  const ids=D.tecnicas.filter(t=>t.id.startsWith('vida-')).map(t=>t.id).sort();
  assert.equal(ids.length,82);
  const idsVida = IDS_DOBLE_USO.filter(id => id.startsWith('vida-')).sort();
  assert.equal(idsVida.length,82);
  assert.deepEqual(idsVida,ids);
  assert.equal(IDS_DOBLE_USO.length,106);
  assert.equal(IDS_DOBLE_USO.filter(id => !id.startsWith('vida-')).length,24);
  const bolsillo = D.tecnicas.find(t => t.id === 'vida-umbral-bolsillo-mensajero');
  assert.ok(bolsillo, 'la técnica de referencia existe en el catálogo actual');
  aplicarDobleUso(D);
  assert.ok(bolsillo.texto.includes('[APLICACIÓN TÁCTICA]'), 'la tabla de auditoría añade la aplicación táctica al texto');
  assert.match(bolsillo.texto,/deja una llave, una carta o un componente/, 'la aplicación táctica corresponde al ID auditado');
  for(const id of ids){
    const t=D.tecnicas.find(x=>x.id===id);
    assert.match(t.item.system.description.value,/\[APLICACIÓN TÁCTICA\]/,id);
    assert.match(t.texto,/\[APLICACIÓN TÁCTICA\]/,id);
  }
});

test('la segunda lectura no añade acciones, daño, estados, alcance o coste y es idempotente',()=>{
  const D=readCatalog();
  const antes=new Map(D.tecnicas.filter(t=>t.id.startsWith('vida-')).map(t=>[
    t.id,JSON.stringify({
      activities:t.item.system.activities,
      effects:t.item.effects,
      grade:t.item.system.level,
      range:t.item.system.range,
      activation:t.item.system.activation,
      flags:t.item.flags['ecos-frontera'].verbe
    })
  ]));
  aplicarDobleUso(D);
  const textos=[...D.tecnicas.filter(t=>t.id.startsWith('vida-'))].map(t=>[t.id,t.texto,t.item.system.description.value]);
  aplicarDobleUso(D);
  for(const t of D.tecnicas.filter(x=>x.id.startsWith('vida-'))){
    assert.equal(JSON.stringify({
      activities:t.item.system.activities,
      effects:t.item.effects,
      grade:t.item.system.level,
      range:t.item.system.range,
      activation:t.item.system.activation,
      flags:t.item.flags['ecos-frontera'].verbe
    }),antes.get(t.id),`${t.id}: no se cambian reglas mecánicas`);
    const original=textos.find(x=>x[0]===t.id);
    assert.equal((t.texto.match(/\[APLICACIÓN TÁCTICA\]/g)??[]).length,1,t.id);
    assert.equal((t.item.system.description.value.match(/\[APLICACIÓN TÁCTICA\]/g)??[]).length,1,t.id);
    assert.equal(t.texto,original[1],`${t.id}: no duplica la segunda lectura`);
    assert.equal(t.item.system.description.value,original[2],`${t.id}: no duplica el HTML`);
  }
});

test('las técnicas ofensivas/control auditadas también reciben un uso contextual sin nuevas reglas',()=>{
  const D=readCatalog();
  assert.equal(IDS_DOBLE_USO_OFENSIVAS.length,87);
  for(const id of IDS_DOBLE_USO_OFENSIVAS){
    const t=D.tecnicas.find(x=>x.id===id);
    assert.ok(t,`existe ${id}`);
    const acts=Object.values(t.item.system.activities??{});
    assert.ok(acts.some(a=>['attack','save','damage'].includes(a.type)),`${id}: debe ser ofensiva o de control`);
  }
  const antes=new Map(IDS_DOBLE_USO_OFENSIVAS.map(id=>{
    const t=D.tecnicas.find(x=>x.id===id);
    return [id,JSON.stringify({
      activities:t.item.system.activities,effects:t.item.effects,
      grade:t.item.system.level,range:t.item.system.range,
      activation:t.item.system.activation,meta:t.item.flags['ecos-frontera'].verbe
    })];
  }));
  aplicarDobleUso(D);
  for(const id of IDS_DOBLE_USO_OFENSIVAS){
    const t=D.tecnicas.find(x=>x.id===id);
    assert.match(t.texto,/\[APLICACIÓN TÁCTICA\]/,id);
    assert.match(t.item.system.description.value,/\[APLICACIÓN TÁCTICA\]/,id);
    assert.equal(JSON.stringify({
      activities:t.item.system.activities,effects:t.item.effects,
      grade:t.item.system.level,range:t.item.system.range,
      activation:t.item.system.activation,meta:t.item.flags['ecos-frontera'].verbe
    }),antes.get(id),`${id}: la segunda lectura no modifica sus reglas`);
  }
});
