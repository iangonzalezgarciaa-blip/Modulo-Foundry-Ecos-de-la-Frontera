import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { evaluarDote, contextoDe } from "../scripts/dotes-nivel.js";

const catalog=JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json",import.meta.url),"utf8"));
const byId=id=>catalog.dotes.find(d=>d.id===id);
function actor(classId,level=14,anatomia=[]){
 return {
  name:"Especialista",
  system:{details:{level},skills:{ath:{value:2},prc:{value:1}},abilities:{str:{value:17},dex:{value:15},con:{value:17},int:{value:14},wis:{value:15},cha:{value:15}},tools:{tinker:{value:1}}},
  items:[{type:"class",name:classId,system:{identifier:classId,levels:level}},...(anatomia.length?[{type:"race",name:"Thri-Kreen",system:{identifier:"thri-kreen"},flags:{"ecos-frontera":{anatomia}}}]:[])],
  flags:{}
 };
}

test("etapa 52 conserva 142 dotes únicas, ordenadas por familia y con IDs únicos",()=>{
 assert.equal(catalog.version,52);
 assert.equal(catalog.etapa,52);
 assert.equal(catalog.dotes.length,142);
 assert.equal(new Set(catalog.dotes.map(d=>d.id)).size,142);
 assert.equal(new Set(catalog.dotes.map(d=>d.item._id)).size,142);
 for(const d of catalog.dotes){
  assert.equal(d.item.system.description.value,d.descripcion,d.id);
  assert.equal(d.item.system.requirements,d.requisitosTexto,d.id);
  assert.ok(d.familia,d.id+" familia");
  assert.ok(Array.isArray(d.etiquetas)&&d.etiquetas.length,d.id+" etiquetas");
 }
});

test("la cadena de guardián avanza con requisitos y no ofrece sus escalones antes de tiempo",()=>{
 const ctx=contextoDe(actor("fighter",12));
 const vigia=byId("vigia-de-la-vanguardia"),muro=byId("muro-de-la-compania"),bastion=byId("bastion-de-ultima-hora");
 assert.equal(evaluarDote(vigia,{cat:"all",nivel:2},ctx).ok,true);
 assert.equal(evaluarDote(muro,{cat:"all",nivel:6},ctx).ok,false);
 const ctxConVigia={...ctx,tomadas:new Set(["vigia-de-la-vanguardia"]),dotesTomadas:new Set(["vigia-de-la-vanguardia"])};
 assert.equal(evaluarDote(muro,{cat:"all",nivel:6},ctxConVigia).ok,true);
 const ctxConMuro={...ctxConVigia,tomadas:new Set(["vigia-de-la-vanguardia","muro-de-la-compania"]),dotesTomadas:new Set(["vigia-de-la-vanguardia","muro-de-la-compania"])};
 assert.equal(evaluarDote(bastion,{cat:"all",nivel:12},ctxConMuro).ok,true);
});

test("la cadena de lucha exige progresión y el estrangulamiento respeta las reglas de escape y respiración",()=>{
 const ctx=contextoDe(actor("fighter",14));
 assert.equal(evaluarDote(byId("agarre-de-luchador"),{cat:"all",nivel:2},ctx).ok,true);
 assert.equal(evaluarDote(byId("llave-articular"),{cat:"all",nivel:6},ctx).ok,false);
 const ctxConBase={...ctx,tomadas:new Set(["agarre-de-luchador"]),dotesTomadas:new Set(["agarre-de-luchador"])};
 assert.equal(evaluarDote(byId("llave-articular"),{cat:"all",nivel:6},ctxConBase).ok,true);
 const choke=byId("estrangulamiento-controlado").descripcion;
 assert.match(choke,/no causa daño inmediato/i);
 assert.match(choke,/aguantar la respiración y asfixia/i);
 assert.match(choke,/intentar escapar/i);
});

test("Presa múltiple solo está disponible con brazos manipuladores adicionales",()=>{
 const dote=byId("presa-multiple");
 const thri=contextoDe(actor("fighter",14,["brazos-multiples"]));
 const humano=contextoDe(actor("fighter",14));
 const thriConBase={...thri,tomadas:new Set(["agarre-de-luchador"]),dotesTomadas:new Set(["agarre-de-luchador"])};
 const humanoConBase={...humano,tomadas:new Set(["agarre-de-luchador"]),dotesTomadas:new Set(["agarre-de-luchador"])};
 assert.equal(evaluarDote(dote,{cat:"all",nivel:14},thriConBase).ok,true);
 assert.equal(evaluarDote(dote,{cat:"all",nivel:14},humanoConBase).fuera,true);
});

test("una dote de cada una de las trece clases queda limitada a su clase",()=>{
 const specs=[["barbarian","rugido-de-la-manada"],["bard","cadencia-de-avance"],["cleric","refugio-compartido"],["druid","sendero-de-raices"],["fighter","orden-de-vanguardia"],["monk","paso-de-la-corriente"],["paladin","voto-de-amparo"],["ranger","marca-del-rastro"],["rogue","deslizamiento-de-sombra"],["sorcerer","eco-de-la-esencia"],["warlock","ojo-del-patron"],["wizard","runa-de-contingencia"],["artificer","calibracion-de-campo"]];
 for(const [cls,id] of specs){
  const ctx=contextoDe(actor(cls,4)), feat=byId(id);
  assert.equal(feat.categoria,"class");
  assert.deepEqual(feat.clase,[cls]);
  assert.equal(evaluarDote(feat,{cat:"all",nivel:4},ctx).ok,true,cls);
  const other=contextoDe(actor("fighter",4));
  if(cls!=="fighter") assert.equal(evaluarDote(feat,{cat:"all",nivel:4},other).fuera,true,cls);
 }
});

test("la progresión acuática ya no repite el beneficio de combate de la dote anterior",()=>{
 const base=byId("estilo-de-combate-acuatico");
 const advanced=byId("combate-subacuatico");
 assert.equal(base.nivel,1);
 assert.match(base.descripcion,/no sufres desventaja/i);
 assert.equal(advanced.nivel,2);
 assert.deepEqual(advanced.prerrequisitosDotes,["estilo-de-combate-acuatico"]);
 assert.equal(advanced.regla.tipo,"velocidad-nado-condicionada");
 assert.match(advanced.descripcion,/velocidad de nado igual a tu velocidad caminando/i);
 assert.match(advanced.descripcion,/no te permite respirar bajo el agua/i);
 assert.notEqual(base.regla.tipo,advanced.regla.tipo);
});

test("una dote de ascendencia sin especie compatible no se ofrece como universal",()=>{
 const ctx=contextoDe(actor("fighter",14));
 const invalid={id:"ancestry-sin-raza",categoria:"ancestry",nivel:1,ascendencia:[],req:{}};
 assert.equal(evaluarDote(invalid,{cat:"all",nivel:4},ctx).fuera,true);
});

test("el guardián completa su camino de resistencia sin saltarse Bastión de última hora",()=>{
 const ctx=contextoDe(actor("fighter",17));
 const feat=byId("baluarte-inamovible");
 assert.equal(feat.nivel,17);
 assert.deepEqual(feat.prerrequisitosDotes,["bastion-de-ultima-hora"]);
 assert.equal(evaluarDote(feat,{cat:"all",nivel:17},ctx).ok,false);
 const ids=["vigia-de-la-vanguardia","muro-de-la-compania","bastion-de-ultima-hora"];
 const conCadena={...ctx,tomadas:new Set(ids),dotesTomadas:new Set(ids)};
 assert.equal(evaluarDote(feat,{cat:"all",nivel:17},conCadena).ok,true);
 assert.match(feat.descripcion,/empujen o arrastren/i);
 assert.match(feat.descripcion,/apuntalas una puerta/i);
});

test("Aplastamiento simultáneo amplía la lucha múltiple y exige cuatro brazos reales",()=>{
 const feat=byId("aplastamiento-simultaneo");
 const ctx=contextoDe(actor("fighter",17,["brazos-multiples"]));
 const humano=contextoDe(actor("fighter",17));
 const ids=["agarre-de-luchador","llave-articular","aplastamiento-metodico","presa-multiple"];
 const conCadena={...ctx,tomadas:new Set(ids),dotesTomadas:new Set(ids)};
 const sinBrazos={...humano,tomadas:new Set(ids),dotesTomadas:new Set(ids)};
 assert.deepEqual(feat.req.anatomia,["brazos-multiples"]);
 assert.equal(evaluarDote(feat,{cat:"all",nivel:17},conCadena).ok,true);
 assert.equal(evaluarDote(feat,{cat:"all",nivel:17},sinBrazos).fuera,true);
 assert.match(feat.descripcion,/dos de ellas/i);
 assert.match(feat.descripcion,/2d6 de daño contundente/i);
 assert.match(feat.descripcion,/una vez por Descanso Corto o Largo/i);
});
