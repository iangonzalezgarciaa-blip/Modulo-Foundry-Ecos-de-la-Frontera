import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contextoDe, evaluarDote, revisarRequisitos } from "../scripts/dotes-nivel.js";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "reparador-de-campo");

function actorBase({ tools = {} } = {}) {
  const skillIds = ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"];
  const skills = Object.fromEntries(skillIds.map(id => [id, { value: 0 }]));
  const abilities = Object.fromEntries(["str","dex","con","int","wis","cha"].map(id => [id, { value: 13 }]));
  return {name:"Reparador de prueba",system:{details:{level:3},skills,abilities,tools,attributes:{prof:2}},items:[],flags:{}};
}

test("la etapa 36 añade una dote y mantiene únicos los IDs de catálogo y Foundry", () => {
  assert.ok(catalog.version >= 36);
  assert.ok(catalog.etapa >= 36);
  assert.ok(catalog.dotes.length >= 116);
  assert.equal(new Set(catalog.dotes.map(item => item.id)).size, catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(item => item.item._id)).size, catalog.dotes.length);
  assert.ok(feat);
  assert.equal(feat.nivel, 1);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.item.type, "feat");
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
});

test("Reparador de campo exige competencia en una herramienta de artesano", () => {
  const herrero = contextoDe(actorBase({tools:{smith:{value:1}}}));
  assert.equal(evaluarDote(feat,{cat:"skill",nivel:2},herrero).ok,true);
  const tejedor = contextoDe(actorBase({tools:{weaver:{value:1}}}));
  assert.equal(evaluarDote(feat,{cat:"skill",nivel:2},tejedor).ok,true);
  const sinHerramienta = contextoDe(actorBase());
  assert.equal(evaluarDote(feat,{cat:"skill",nivel:2},sinHerramienta).ok,false);
  const soloLadron = contextoDe(actorBase({tools:{thief:{value:2}}}));
  assert.equal(evaluarDote(feat,{cat:"skill",nivel:2},soloLadron).ok,false);
});

test("Reparador de campo comprueba sus diecisiete herramientas alternativas", () => {
  const alternativas = feat.req.herramientasAlternativas[0];
  assert.equal(alternativas.length,17);
  assert.deepEqual(revisarRequisitos(feat.req,{herramientas:{smith:1}}),{faltan:[],dudas:[]});
  assert.deepEqual(revisarRequisitos(feat.req,{herramientas:{weaver:1}}),{faltan:[],dudas:[]});
  assert.match(revisarRequisitos(feat.req,{herramientas:{thief:2}}).faltan[0],/competencia con al menos una herramienta de artesano/i);
});

test("Reparador de campo solo bonifica reparaciones mundanas y no altera tiempos ni magia", () => {
  assert.equal(feat.regla.tipo,"reparacion-mundana-con-herramientas");
  assert.equal(feat.regla.bonificador,2);
  assert.match(feat.descripcion,/reparar un objeto no mágico dañado/i);
  assert.match(feat.descripcion,/suma \+2 al resultado/i);
  assert.match(feat.descripcion,/no reduce el tiempo ni el coste/i);
  assert.match(feat.descripcion,/no reconstruye objetos destruidos/i);
  assert.match(feat.descripcion,/Tampoco sustituye el conjuro Remendar/i);
  assert.match(feat.descripcion,/si ese conjuro resuelve la reparación sin una prueba/i);
});

test("la entrada Quick Repair se oculta y las ideas no convertidas siguen visibles", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"ASy9AKEIRxPYUi5o",name:"Quick Repair"}),true);
  assert.equal(esFeatPF2eYaConvertido({_id:"IlOQuCQIhjJpig3S",name:"Quick Identification"}),false);
  assert.equal(esFeatPF2eYaConvertido({_id:"voYr7ygVcWmlg1f4",name:"Crafter's Appraisal"}),false);
});
