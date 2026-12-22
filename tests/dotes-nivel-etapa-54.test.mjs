import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { evaluarDote, contextoDe } from "../scripts/dotes-nivel.js";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const byId = id => catalog.dotes.find(feat => feat.id === id);

function actor(level=5, charisma=16, persuasion=1, performance=0, insight=1) {
  return {
    system:{
      details:{level},
      skills:{per:{value:persuasion},prf:{value:performance},ins:{value:insight}},
      abilities:{
        str:{value:10},dex:{value:14},con:{value:12},
        int:{value:10},wis:{value:14},cha:{value:charisma}
      }
    },
    items:[],
    flags:{}
  };
}
const taken = (ctx,ids) => ({...ctx,tomadas:new Set(ids),dotesTomadas:new Set(ids)});

test("etapa 54 integra Burla incisiva y actualiza Comentario oportuno sin duplicarlo",()=>{
  assert.equal(catalog.version,54);
  assert.equal(catalog.etapa,54);
  assert.equal(catalog.dotes.length,145);
  assert.equal(new Set(catalog.dotes.map(d=>d.id)).size,145);
  assert.equal(new Set(catalog.dotes.map(d=>d.item._id)).size,145);
  for(const d of catalog.dotes){
    assert.equal(d.item.system.description.value,d.descripcion,d.id);
    assert.equal(d.item.system.requirements,d.requisitosTexto,d.id);
  }
});

test("Comentario oportuno acepta Persuasión o Interpretación, pero exige una de las dos",()=>{
  const base=byId("comentario-agudo");
  assert.deepEqual(base.req.pericias,[]);
  assert.deepEqual(base.req.periciasAlternativas,[[
    {skill:"per",rango:1},{skill:"prf",rango:1}
  ]]);
  assert.equal(evaluarDote(base,{cat:"all",nivel:2},contextoDe(actor(2,13,1,0))).ok,true);
  assert.equal(evaluarDote(base,{cat:"all",nivel:2},contextoDe(actor(2,13,0,1))).ok,true);
  assert.equal(evaluarDote(base,{cat:"all",nivel:2},contextoDe(actor(2,13,0,0))).ok,false);
});

test("Burla incisiva exige Comentario oportuno, Carisma 15 y Persuasión o Interpretación",()=>{
  const feat=byId("burla-incisiva");
  const ctx=contextoDe(actor(5,15,1,0));
  assert.deepEqual(feat.prerrequisitosDotes,["comentario-agudo"]);
  assert.equal(evaluarDote(feat,{cat:"all",nivel:5},ctx).ok,false);
  assert.equal(evaluarDote(feat,{cat:"all",nivel:5},taken(ctx,["comentario-agudo"])).ok,true);
  const performance=contextoDe(actor(5,15,0,1));
  assert.equal(evaluarDote(feat,{cat:"all",nivel:5},taken(performance,["comentario-agudo"])).ok,true);
  const lowCharisma=contextoDe(actor(5,14,1,0));
  assert.equal(evaluarDote(feat,{cat:"all",nivel:5},taken(lowCharisma,["comentario-agudo"])).ok,false);
});

test("Burla incisiva tiene un efecto limitado para combate y otro para interacción social",()=>{
  const feat=byId("burla-incisiva");
  assert.equal(feat.accion.tipo,"action");
  assert.equal(feat.regla.frecuencia,"una vez por Descanso Corto");
  assert.match(feat.descripcion,/siguiente salvación de Sabiduría/i);
  assert.match(feat.descripcion,/siguiente prueba de Sabiduría \(Perspicacia\)/i);
  assert.match(feat.descripcion,/no interrumpe la Concentración automáticamente/i);
  assert.match(feat.descripcion,/no obliga al objetivo a obedecerte/i);
});

test("las adaptaciones de comentario no ocultan dotes intimidantes vecinas",()=>{
  assert.equal(esFeatPF2eYaConvertido({_id:"4UXyMtXLaOxuH6Js"}),true);
  assert.equal(esFeatPF2eYaConvertido({_id:"0GF2j54roPFIDmXf"}),true);
  assert.equal(esFeatPF2eYaConvertido({_id:"XFJiGllNZp8Xebda",name:"Intimidating Prowess"}),false);
});
