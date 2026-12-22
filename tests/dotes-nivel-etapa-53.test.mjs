import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { evaluarDote, contextoDe } from "../scripts/dotes-nivel.js";
import { esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const byId = id => catalog.dotes.find(feat => feat.id === id);

function actor(level = 9, wisdom = 16, survival = 2) {
  return {
    system: {
      details: {level},
      skills: {sur: {value: survival}, prc: {value: 1}},
      abilities: {
        str: {value: 10}, dex: {value: 14}, con: {value: 12},
        int: {value: 10}, wis: {value: wisdom}, cha: {value: 10}
      }
    },
    items: [],
    flags: {}
  };
}
const conDotes = (ctx, ids) => ({...ctx,tomadas:new Set(ids),dotesTomadas:new Set(ids)});

test("etapa 53 conserva Vigía agreste e Instinto antinatural en el catálogo actual", () => {
  assert.ok(catalog.version >= 53);
  assert.ok(catalog.etapa >= 53);
  assert.ok(catalog.dotes.length >= 144);
  const vigia=byId("vigia-agreste"), instinto=byId("instinto-antinatural");
  assert.ok(vigia);
  assert.ok(instinto);
  assert.equal(vigia.item._id.length,16);
  assert.equal(instinto.item._id.length,16);
  assert.equal(new Set(catalog.dotes.map(feat=>feat.id)).size,catalog.dotes.length);
  assert.equal(new Set(catalog.dotes.map(feat=>feat.item._id)).size,catalog.dotes.length);
  assert.equal(vigia.item.system.description.value,vigia.descripcion);
  assert.equal(instinto.item.system.description.value,instinto.descripcion);
});

test("Vigía agreste exige Conocedor del terreno, Sabiduría 13 y Pericia en Supervivencia", () => {
  const vigia=byId("vigia-agreste"), ctx=contextoDe(actor(5,13,2));
  assert.deepEqual(vigia.prerrequisitosDotes,["conocedor-del-terreno"]);
  assert.deepEqual(vigia.req.pericias,[{skill:"sur",rango:2}]);
  assert.deepEqual(vigia.req.car,{wis:13});
  const sinBase=evaluarDote(vigia,{cat:"all",nivel:5},ctx);
  assert.equal(sinBase.ok,false);
  assert.match(sinBase.motivos.join(" "),/Conocedor del terreno/);
  assert.equal(evaluarDote(vigia,{cat:"all",nivel:5},conDotes(ctx,["conocedor-del-terreno"])).ok,true);
});

test("Instinto antinatural no permite saltarse Vigía agreste", () => {
  const feat=byId("instinto-antinatural"),ctx=contextoDe(actor(9,15,2));
  assert.deepEqual(feat.prerrequisitosDotes,["vigia-agreste"]);
  assert.equal(evaluarDote(feat,{cat:"all",nivel:9},conDotes(ctx,["conocedor-del-terreno"])).ok,false);
  assert.equal(evaluarDote(feat,{cat:"all",nivel:9},conDotes(ctx,["conocedor-del-terreno","vigia-agreste"])).ok,true);
});

test("las dos dotes pierden elegibilidad si faltan Sabiduría o Pericia en Supervivencia", () => {
  const vigia=byId("vigia-agreste"),instinto=byId("instinto-antinatural");
  const sinPericia=contextoDe(actor(9,16,1)),sinSabiduria=contextoDe(actor(9,12,2));
  assert.equal(evaluarDote(vigia,{cat:"all",nivel:5},conDotes(sinPericia,["conocedor-del-terreno"])).ok,false);
  assert.equal(evaluarDote(vigia,{cat:"all",nivel:5},conDotes(sinSabiduria,["conocedor-del-terreno"])).ok,false);
  assert.equal(evaluarDote(instinto,{cat:"all",nivel:9},conDotes(sinSabiduria,["conocedor-del-terreno","vigia-agreste"])).ok,false);
});

test("las fichas combinan combate y exploración sin importar automatismos ajenos a D&D", () => {
  const vigia=byId("vigia-agreste"),instinto=byId("instinto-antinatural");
  assert.match(vigia.descripcion,/iniciativa/i);
  assert.match(vigia.descripcion,/detectar trampas/i);
  assert.match(vigia.descripcion,/desactivarla/i);
  assert.match(instinto.descripcion,/iniciativa/i);
  assert.match(instinto.descripcion,/Percepción pasiva/i);
  assert.match(instinto.descripcion,/seguir rastros/i);
  assert.match(instinto.descripcion,/no revela por sí sola/i);
  assert.equal(vigia.accion.tipo,"passive");
  assert.equal(instinto.accion.tipo,"passive");
});

test("las dos entradas PF2e dejan de aparecer como opciones separadas", () => {
  assert.equal(esFeatPF2eYaConvertido({_id:"BV5jpSifVJsTwoO7"}),true);
  assert.equal(esFeatPF2eYaConvertido({_id:"Jivt1iaqKfT6EcwV"}),true);
});
