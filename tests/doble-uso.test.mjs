import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { aplicarDobleUso, IDS_DOBLE_USO } from '../scripts/verbe-doble-uso.js';

test('las 82 técnicas vida reciben una aplicación táctica y ninguna queda fuera',()=>{
  const D=readCatalog();
  const ids=D.tecnicas.filter(t=>t.id.startsWith('vida-')).map(t=>t.id).sort();
  assert.equal(ids.length,82);
  assert.equal(IDS_DOBLE_USO.length,82);
  assert.deepEqual([...IDS_DOBLE_USO].sort(),ids);
  aplicarDobleUso(D);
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
