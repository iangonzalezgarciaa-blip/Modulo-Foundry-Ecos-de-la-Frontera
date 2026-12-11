import test,{beforeEach} from "node:test";
import assert from "node:assert/strict";
import {readCatalog} from "../tools/catalog.mjs";
import {MockActor,MockItem,MockEffect,resetEnvironment,notices} from "./helpers/foundry.mjs";
import * as V from "../scripts/verbe.js";

const MOD="ecos-frontera",FLAG="verbe",D=readCatalog();
const entries=[...(D.kekkeiNaruto?.genkai??[]),...(D.kekkeiNaruto?.touta??[])];
const links=entries.flatMap(entry=>(entry.tecnicas??[]).map(id=>({entry,id})));
const uniqueIds=new Set(links.map(x=>x.id));
const tecnica=id=>D.tecnicas.find(t=>t.id===id);
beforeEach(()=>{
  resetEnvironment();
  V.usarDatos(D,"activo");
  // El clon es una decisión opcional del usuario; el simulador elige «Ninguno».
  foundry.applications.api.DialogV2.wait=async()=>null;
});

function prepararActor(entry,t){
  const meta=t.item?.flags?.[MOD]?.[FLAG]??{};
  const access=meta.acceso??{};
  const naturalezas=new Set(["fuego","agua","tierra","viento","rayo","hielo",...(access.naturalezas??[])]);
  if(meta.nat)naturalezas.add(meta.nat);
  if(D.combos?.[meta.nat])for(const n of D.combos[meta.nat].de??[])naturalezas.add(n);
  const todasDotes=D.dotes.map(d=>d.id);
  const rangos=Object.fromEntries(D.ramas.map(r=>[r.id,5]));
  const actor=new MockActor(20,{
    despierto:true,linaje:entry.lineageId??null,fuerza:"plena",linajeVisible:true,
    progresionVersion:0,shinobiVersion:1,
    principal:"forma",ordenRamas:D.ramas.map(r=>r.id),rangos,
    valor:500,nats:[...naturalezas],natsExtra:[],combos:Object.keys(D.combos??{}),
    tradiciones:D.tradicionesShinobi.map(x=>x.id),
    hitosShinobi:D.hitosShinobi.map(x=>x.id),
    dotes:todasDotes,
    cerrojos:8,miradas:Object.fromEntries(D.miradas.map(x=>[x.id,5])),
    ojosSacrificados:{},desgasteOcular:{},trasplantes:[],
    vasija:{bestia:access.bestia??D.bestiasShinobi?.[0]?.id??null,vinculo:3},
    permisosRituales:{[t.id]:true},reservaSellada:250,
    cargasShinobi:meta.consumirCarga?{[meta.consumirCarga]:{grado:11,nonce:"simulado"}}:{},
    usosFamilia:{},estudios:{},gastados:0
  });
  for(const eye of D.miradas){
    actor.effects.push(new MockEffect({name:"Ojo de prueba "+eye.id,flags:{[MOD]:{[FLAG]:{ojo:eye.id}}}},actor));
  }
  actor.effects.push(new MockEffect({name:"Cerrojos de prueba",flags:{[MOD]:{[FLAG]:{cerrojo:8}}}},actor));
  for(const mode of new Set([access.modo,...(access.modos??[])].filter(Boolean))){
    actor.effects.push(new MockEffect({name:"Modo de prueba "+mode,flags:{[MOD]:{[FLAG]:{modo:mode,modosConcedidos:[mode]}}}},actor));
  }
  if(access.artefacto){
    actor.items.push(new MockItem({name:"Artefacto de prueba "+access.artefacto,type:"equipment",
      system:{equipped:true},flags:{[MOD]:{[FLAG]:{artefacto:access.artefacto}}}},actor));
  }
  return actor;
}

test("playtest simulado de ejecución: cada técnica Kekkei/Tōta atraviesa requisitos, gasto y posuso del runtime",async()=>{
  const issues=[];
  for(const {entry,id} of links){
    const t=tecnica(id);
    if(!t){issues.push({entry:entry.id,id,stage:"catalog",reason:"enlace inexistente"});continue;}
    try{
      const actor=prepararActor(entry,t);
      const item=new MockItem(V.datosItem(actor,t),actor);
      actor.items.push(item);
      const activities=Object.values(item.system?.activities??{});
      assert.ok(activities.length,id+" debe tener Activity");
      const antes=Number(V.estado(actor).valor);
      const usage={},message={},updates={};
      const result=V.alConsumir({actor,item},usage,message,updates);
      assert.notEqual(result,false,id+" bloqueó uso con permisos de prueba concedidos: "+(notices.at(-1)?.msg??"sin motivo"));
      assert.ok(usage.ecosVerbe,id+" no generó recibo de gasto");
      assert.equal(Number(usage.ecosVerbe.antes),antes,id+" recibo no parte del saldo inicial");
      assert.ok(Number.isFinite(Number(usage.ecosVerbe.costo))&&Number(usage.ecosVerbe.costo)>=0,id+" coste no finito/negativo");
      await actor.update(updates.actor);
      assert.equal(Number(V.estado(actor).valor),Number(usage.ecosVerbe.despues),id+" el saldo no coincide con el recibo al confirmar el gasto");
      await V._prueba.despuesDeUsar({actor,item},usage);
      if(t.item.effects?.some(e=>e.flags?.[MOD]?.[FLAG]?.aplicarUsuario)){
        assert.ok(actor.effects.length>0,id+" no creó los efectos propios previstos");
      }
    }catch(error){
      issues.push({entry:entry.id,lineage:entry.lineageId,id,stage:"runtime",reason:String(error?.stack??error).slice(0,900)});
    }
  }
  assert.deepEqual(issues,[],"Fallos en "+issues.length+"/"+links.length+" enlaces ("+uniqueIds.size+" IDs únicos):\n"+JSON.stringify(issues,null,2));
});
