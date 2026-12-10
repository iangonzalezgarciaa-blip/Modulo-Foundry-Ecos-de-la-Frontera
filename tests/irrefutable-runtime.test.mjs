import test,{beforeEach} from "node:test";
import assert from "node:assert/strict";
import {readCatalog} from "../tools/catalog.mjs";
import {tecnicaChocable} from "../scripts/verbe-clash.js";
import {MockActor,MockItem,resetEnvironment} from "./helpers/foundry.mjs";
import * as V from "../scripts/verbe.js";

const D=readCatalog();
beforeEach(()=>{resetEnvironment();delete globalThis.canvas;delete globalThis.window;V.usarDatos(D,"activo");});
const crearActor=()=>new MockActor(11,{valor:100,nats:["fuego","agua","viento"],principal:"forma",rangos:{forma:3}});
function agregar(actor,id){
  const tecnica=D.tecnicas.find(t=>t.id===id);
  assert.ok(tecnica,`existe la técnica ${id}`);
  const item=new MockItem(V.datosItem(actor,tecnica),actor);
  actor.items.push(item);
  return item;
}

test("Voluntad que no se reconoce queda marcada como irrefutable y no puede ser contratécnica",()=>{
  const actor=crearActor(),item=agregar(actor,"mirada-aster-voluntad");
  const meta=item.getFlag("ecos-frontera","verbe");
  assert.equal(meta.irrefutable,true);
  assert.equal(meta.sacrificarOjo,"aster");
  assert.equal(meta.desgasteOjo,null);
  assert.equal(tecnicaChocable(item),false);
  assert.equal(V._prueba.esImparable(item),true);
});

test("alConsumir aplica el precio irrefutable dentro de la transacción de uso",()=>{
  const actor=crearActor(),item=agregar(actor,"fuego-aliento");
  Object.assign(item.getFlag("ecos-frontera","verbe"),{
    irrefutable:true,
    precioForzoso:{tipo:"agotamiento",cantidad:1,descripcion:"La liberación consume tu vigor."}
  });
  const usageConfig={},updates={};
  assert.notEqual(V.alConsumir({item,actor},usageConfig,{},updates),false);
  assert.equal(updates.actor["system.attributes.exhaustion"],1);
  assert.equal(usageConfig.ecosVerbe.precioForzoso.tipo,"agotamiento");
  assert.equal(usageConfig.ecosVerbe.precioForzoso.despues,1);
});

test("el DM no puede omitir el precio irrefutable y un precio que supera Agotamiento rechaza toda la transacción",()=>{
  const actor=crearActor(),item=agregar(actor,"fuego-aliento");
  Object.assign(item.getFlag("ecos-frontera","verbe"),{
    irrefutable:true,
    precioForzoso:{tipo:"agotamiento",cantidad:1,descripcion:"La liberación consume tu vigor."}
  });
  const omision={};
  assert.equal(V.alConsumir({item,actor},{consume:false},{},omision),false);
  assert.equal(omision.actor,undefined);
  actor.system.attributes.exhaustion=6;
  const exceso={};
  assert.equal(V.alConsumir({item,actor},{},{},exceso),false);
  assert.equal(exceso.actor,undefined);
});
