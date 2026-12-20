import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readCatalog,decodeCatalog} from '../tools/catalog.mjs';
import {potenciaTecnica} from '../tools/nimerios/potencia.mjs';
import {problemasTecnica} from '../scripts/verbe-validate.js';
const D=readCatalog(),R=decodeCatalog(fs.readFileSync(new URL('../data/reliquias.txt',import.meta.url),'utf8'));
test('las 778 técnicas anteriores conservan sus reglas estructuradas e identificadores',()=>{
 const anterior=JSON.parse(fs.readFileSync(new URL('../tools/nimerios/potencia-3.2.1.json',import.meta.url)));
 // Las corregidas a propósito en 3.5.0 (plantillas y objetivos, tarea 1.2) quedan registradas con su motivo y sin errores.
 const corregidas=JSON.parse(fs.readFileSync(new URL('../tools/nimerios/correcciones-3.5.0.json',import.meta.url)));
 const correccionesRecientes=JSON.parse(fs.readFileSync(new URL('../tools/nimerios/correcciones-3.92.18.json',import.meta.url)));
 Object.assign(corregidas,correccionesRecientes);
 // 3.30 (pedido del autor): las que hacen daño pierden un 30 % de dados y dejan una ruptura; se registran con su motivo.
 Object.assign(corregidas,Object.fromEntries(D.tecnicas.filter(t=>t.rupturaAuto&&!corregidas[t.id]).map(t=>[t.id,[`3.30: re-nivelado táctico (dados ×0,7 y ${t.rupturaAuto.tipo})`]])));
 // 3.32: las que reciben un efecto propio (se pone en quien la usa) también quedan registradas.
 Object.assign(corregidas,Object.fromEntries(D.tecnicas.filter(t=>!corregidas[t.id]&&t.item.effects?.some(e=>e.flags?.['ecos-frontera']?.verbe?.propio)).map(t=>[t.id,['3.32: efecto propio automático']])));
 // 3.39 (regla del autor): los trucos de daño de grado 0 cuestan 1 Verbe en el catálogo.
 Object.assign(corregidas,Object.fromEntries(D.tecnicas.filter(t=>!corregidas[t.id]&&Number(t.g)===0&&Number(t.costo)===1&&/\d+d\d+/.test(String(t.dmg??''))).map(t=>[t.id,['3.39: daño cuesta al menos 1 Verbe']])));
 // 3.61 en adelante (pedidos del autor): cada técnica cambiada a propósito lleva su motivo en `cambios`.
 Object.assign(corregidas,Object.fromEntries(D.tecnicas.filter(t=>!corregidas[t.id]&&t.cambios?.length).map(t=>[t.id,t.cambios])));
 // 3.91: el acceso Senju amplía elegibilidad de técnicas de Madera/Hashirama sin modificar regla ni potencia.
 Object.assign(corregidas,Object.fromEntries(D.tecnicas.filter(t=>!corregidas[t.id]&&(t.item?.flags?.['ecos-frontera']?.verbe?.acceso?.herencias??[]).includes('Senju')).map(t=>[t.id,['3.91: se amplía el acceso hereditario al clan Senju sin modificar efecto, coste ni potencia.']])));
 // 3.92.94: las técnicas de control exponen también el atributo de su salvación repetida en metadatos de ficha.
 // Esto permite que el runtime consulte la misma característica al programar la tirada de cierre del turno;
 // no cambia el resultado inicial, dificultad, daño, duración, requisito ni coste.
 Object.assign(corregidas,Object.fromEntries(D.tecnicas.filter(t=>!corregidas[t.id]&&t.item?.flags?.['ecos-frontera']?.verbe?.salvacionRepetida).map(t=>[t.id,['3.92.94: se registra el atributo de salvación repetida en los metadatos de la técnica de control.']])));
 assert.equal(Object.keys(anterior).length,778);
 for(const[id,huella]of Object.entries(anterior)){const t=D.tecnicas.find(t=>t.id===id);assert.ok(t,id);
  if(corregidas[id]){assert.ok(corregidas[id].length,id);assert.deepEqual(problemasTecnica(t).filter(p=>p.nivel==='error'),[],id);continue;}
  assert.equal(potenciaTecnica(t),huella,id);}
});
test('82 utilidades originales refuerzan primero las ramas más pequeñas sin daño o curación gratuitos',()=>{
 assert.equal(D.vida.nuevas,82);const nuevas=D.tecnicas.filter(t=>t.vida);assert.equal(nuevas.length,82);
 assert.equal(nuevas.filter(t=>t.rama==='forma').length,0);assert.equal(D.vida.ramas.umbral,16);assert.equal(D.vida.ramas.rastro,14);
 for(const t of nuevas){assert.ok(t.g<=3);assert.equal(t.item.system.level,t.g);assert.equal(t.nivelMin,[1,1,3,5][t.g]);
  for(const a of Object.values(t.item.system.activities)){assert.equal(a.type,'utility');assert.equal(a.damage,undefined);assert.equal(a.healing,undefined);assert.equal(a.consumption.spellSlot,false);}
  assert.match(t.automatizacion,/No modifica/);assert.match(t.texto,/herramientas, materiales, descansos/);
 }
});
test('nombres y textos visibles no contienen nombres de series y las claves guardadas se conservan',()=>{
 const prohibido=/Naruto|Shippuden|Made in Abyss|Sharingan|Byakugan|Rinnegan|Mangek|Susanoo|Kurama|Bondrewd|Gracefeel|Gruum|\bLyza\b|\bReg\b/i;
 for(const t of D.tecnicas){assert.doesNotMatch(t.n+' '+t.alias.join(' ')+' '+t.texto+' '+t.item.system.description.value,prohibido,t.id);assert.deepEqual(t.alias,[t.n]);}
 for(const r of R.reliquias)assert.doesNotMatch(r.nombre+' '+r.texto+' '+r.item.system.description.value,prohibido,r.id);
 assert.equal(D.bestiasShinobi.find(b=>b.id==='kurama').nombre,'Aurenox · nueve colas');
 const l=D.linajes.find(l=>l.id==='gracefeel');
 assert.equal(l.nombre,'Sangre de la Última Orilla');
 assert.equal(l.alias,l.nombre);
 assert.equal(l.referenciaDM,'Lethria');
 assert.ok(R.reliquias.find(r=>r.id==='mia-lyza-s-letter'));
});
