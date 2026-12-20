import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contextoDe, evaluarDote, revisarRequisitos } from "../scripts/dotes-nivel.js";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const feat = catalog.dotes.find(item => item.id === "especialidad-artesana");

function actorBase({ tools = {} } = {}) {
  const skillIds = ["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"];
  const skills = Object.fromEntries(skillIds.map(id => [id, { value: 0 }]));
  const abilities = Object.fromEntries(["str","dex","con","int","wis","cha"].map(id => [id, { value: 13 }]));
  return {
    name:"Artesano de prueba",
    system:{details:{level:3},skills,abilities,tools,attributes:{prof:2}},
    items:[],
    flags:{}
  };
}

test("la etapa 35 añade una dote y mantiene únicos los IDs del catálogo y de Foundry", () => {
  assert.ok(catalog.version >= 35);
  assert.ok(catalog.etapa >= 35);
  assert.ok(catalog.dotes.length >= 115);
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

test("Especialidad artesana exige competencia real con al menos una herramienta de artesano", () => {
  const smith = contextoDe(actorBase({tools:{smith:{value:1}}}));
  assert.equal(smith.herramientas.smith, 1);
  assert.equal(evaluarDote(feat,{cat:"skill",nivel:2},smith).ok,true);

  const carpenter = contextoDe(actorBase({tools:{carpenter:{value:1}}}));
  assert.equal(carpenter.herramientas.carpenter, 1);
  assert.equal(evaluarDote(feat,{cat:"skill",nivel:2},carpenter).ok,true);

  const sinHerramientas = contextoDe(actorBase());
  assert.equal(sinHerramientas.herramientas.smith ?? 0, 0);
  assert.equal(evaluarDote(feat,{cat:"skill",nivel:2},sinHerramientas).ok,false);

  const herramientaNoArtesana = contextoDe(actorBase({tools:{thief:{value:2}}}));
  assert.equal(herramientaNoArtesana.herramientas.thief, 2);
  assert.equal(evaluarDote(feat,{cat:"skill",nivel:2},herramientaNoArtesana).ok,false);
});

test("Especialidad artesana ofrece un beneficio limitado a fabricar objetos de una especialidad", () => {
  assert.deepEqual(feat.req.pericias,[]);
  assert.equal(feat.req.herramientasAlternativas.length,1);
  assert.equal(feat.req.herramientasAlternativas[0].length,17);
  assert.ok(feat.req.herramientasAlternativas[0].some(tool=>tool.tool==="smith"&&tool.rango===1));
  assert.ok(feat.req.herramientasAlternativas[0].some(tool=>tool.tool==="carpenter"&&tool.rango===1));
  assert.deepEqual(revisarRequisitos(feat.req,{herramientas:{smith:1}}),{faltan:[],dudas:[]});
  assert.deepEqual(revisarRequisitos(feat.req,{herramientas:{carpenter:1}}),{faltan:[],dudas:[]});
  assert.match(revisarRequisitos(feat.req,{herramientas:{thief:2}}).faltan[0],/competencia con al menos una herramienta de artesano/i);
  assert.equal(feat.regla.tipo,"especialidad-artesana-fabricacion");
  assert.equal(feat.regla.bonificador,2);
  assert.match(feat.descripcion,/elige una herramienta de artesano/i);
  assert.match(feat.descripcion,/una especialidad de objetos/i);
  assert.match(feat.descripcion,/suma \+2 al resultado/i);
  assert.match(feat.descripcion,/no crea una prueba cuando las reglas de fabricación no la requieren/i);
  assert.match(feat.descripcion,/ni reduce el tiempo, el coste, las materias primas/i);
  assert.match(feat.descripcion,/no se aplica a reparar, tasar o identificar objetos/i);
  assert.match(feat.descripcion,/ni a fabricar objetos mágicos/i);
});

test("el feat PF2e de especialidad artesana se oculta para evitar elecciones duplicadas", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"QLeMH5mQgh28sa5o",name:"Specialty Crafting"}),true);
  assert.equal(esFeatPF2eYaConvertido({_id:"ASy9AKEIRxPYUi5o",name:"Quick Repair"}),false);
  assert.equal(esFeatPF2eYaConvertido({_id:"IlOQuCQIhjJpig3S",name:"Quick Identification"}),false);
});
