import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HUECOS_DOTE, contextoDe, contextoParaHueco, evaluarDote, huecosDe, itemsPorHueco } from "../scripts/dotes-nivel.js";

const root = new URL("../", import.meta.url);
const read = path => fs.readFileSync(new URL(path, root), "utf8");
const manifest = JSON.parse(read("module.json"));
const catalog = JSON.parse(read("data/dotes-dnd5e-originales.json"));
const main = read("scripts/main.js");
const selector = read("scripts/dotes-nivel.js");
const packager = read("tools/package.py");

test("la pestaña de dotes está conectada al módulo que Foundry carga", () => {
  assert.ok(manifest.esmodules.includes("scripts/main.js"), "module.json debe cargar main.js");
  assert.match(main, /import\s+["']\.\/dotes-nivel\.js["'];/, "main.js debe importar el selector de dotes");
  assert.match(selector, /Hooks\.once\(["']setup["']/, "el selector debe instalar su pestaña durante setup");
  assert.match(selector, /Hooks\.on\(["']renderActorSheetV2["']/, "la pestaña debe renderizarse en la hoja actual");
});

test("el catálogo integrado existe y el empaquetador incluye la carpeta data", () => {
  assert.equal(catalog.sistema, "dnd5e");
  assert.equal(catalog.dotes.length, 106);
  assert.match(selector, /modules\/\$\{MOD\}\/data\/dotes-dnd5e-originales\.json/,
    "el selector debe leer el catálogo que viaja dentro del módulo");
  assert.match(packager, /\['data',\s*'icons',\s*'scripts'/,
    "el ZIP instalable debe incluir la carpeta data");
});

test("el hito universal de nivel 2 sigue visible y admite familias distintas sin ignorar requisitos", () => {
  const hueco = HUECOS_DOTE.find(item => item.nivel === 2);
  assert.deepEqual(hueco, { nivel: 2, cat: "all" });
  assert.ok(huecosDe({ nivel: 2 }).some(item => item.clave === "2" && item.abierto));

  const actor = {
    name: "Guerrero de prueba",
    system: {
      details: { level: 2 },
      skills: { inv: { value: 1 } },
      abilities: { int: { value: 13 } },
      tools: {}
    },
    items: [{ type: "class", name: "Guerrero", system: { identifier: "fighter", levels: 2 } }],
    flags: {}
  };
  const contexto = contextoParaHueco(hueco, contextoDe(actor), catalog.dotes);
  const alternativa = catalog.dotes.find(item => item.id === "herramienta-improvisada");
  assert.equal(evaluarDote(alternativa, hueco, contexto).ok, true);
  const doteDeHabilidad = { id: "habilidad-prueba", categoria: "skill", nivel: 1, req: {} };
  assert.equal(evaluarDote(doteDeHabilidad, hueco, contexto).ok, true);
  const doteClaseAjena = { id: "clase-ajena", categoria: "class", clase: ["wizard"], nivel: 1, req: {} };
  assert.equal(evaluarDote(doteClaseAjena, hueco, contexto).fuera, true);
});

test("una dote que ocupa el hueco de nivel 2 permanece registrada en la hoja", () => {
  const elegida = {
    type: "feat",
    name: "Dote elegida anteriormente",
    flags: { "ecos-frontera": { huecoDote: "2", doteOriginal: { id: "dote-elegida-anteriormente" } } }
  };
  const mapa = itemsPorHueco({ items: [elegida] });
  assert.equal(mapa.get("2"), elegida);
});
