import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HUECOS_DOTE, contextoDe, contextoParaHueco, evaluarDote, huecosDe, itemsPorHueco, efectosHerramientasOficio } from "../scripts/dotes-nivel.js";

const root = new URL("../", import.meta.url);
const read = path => fs.readFileSync(new URL(path, root), "utf8");
const manifest = JSON.parse(read("module.json"));
const catalog = JSON.parse(read("data/dotes-dnd5e-originales.json"));
const main = read("scripts/main.js");
const selector = read("scripts/dotes-nivel.js");
const packager = read("tools/package.py");
const migration = read("scripts/migracion-mega-dones.js");
const common = read("scripts/acciones-comunes.js");

test("la pestaña de dotes está conectada al módulo que Foundry carga", () => {
  assert.ok(manifest.esmodules.includes("scripts/main.js"), "module.json debe cargar main.js");
  assert.match(main, /import\s+["']\.\/dotes-nivel\.js["'];/, "main.js debe importar el selector de dotes");
  assert.match(selector, /Hooks\.once\(["']setup["']/, "el selector debe instalar su pestaña durante setup");
  assert.match(selector, /Hooks\.on\(["']renderActorSheetV2["']/, "la pestaña debe renderizarse en la hoja actual");
});

test("el catálogo integrado existe y el empaquetador incluye la carpeta data", () => {
  assert.equal(catalog.sistema, "dnd5e");
  assert.ok(catalog.dotes.length >= 109);
  assert.match(selector, /modules\/\$\{MOD\}\/data\/dotes-dnd5e-originales\.json/,
    "el selector debe leer el catálogo que viaja dentro del módulo");
  assert.match(packager, /\['data',\s*'icons',\s*'scripts'/,
    "el ZIP instalable debe incluir la carpeta data");
});

test("los huecos universales de nivel 1, 2 y 3 están abiertos en sus niveles", () => {
  const inicial = HUECOS_DOTE.find(item => item.nivel === 1);
  const huecoTres = HUECOS_DOTE.find(item => item.nivel === 3);
  assert.deepEqual(inicial, { nivel: 1, cat: "all" });
  assert.deepEqual(huecoTres, { nivel: 3, cat: "all" });
  assert.ok(huecosDe({ nivel: 1 }).some(item => item.clave === "1" && item.abierto));
  assert.ok(huecosDe({ nivel: 3 }).some(item => item.clave === "3" && item.abierto));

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


test("la migración de elecciones históricas se carga desde main y las maniobras usan Coloso Polímata", () => {
  assert.match(main, /import\s+["']\.\/migracion-mega-dones\.js["'];/);
  assert.match(migration, /Hooks\.once\(["']ready["']/);
  assert.match(common, /Coloso Polímata/);
  assert.match(common, /limiteCategoriasTamanoManiobra/);
  assert.match(selector, /system\.attributes\.encumbrance\.multipliers\.overall/);
});

test("el selector D&D no expone botones ni estados del flujo de revisión anterior", () => {
  assert.doesNotMatch(selector, /aprobarPF2e|revisarPF2e|aprobar-pf2e/);
  assert.match(selector, /Diseño original D&amp;D 5e/);
});

test("los Oficios aplican competencia o Pericia transferible en herramientas D&D", () => {
  const competencia = efectosHerramientasOficio({ id: "prueba-herrero", herramientas: ["smith"] });
  assert.equal(competencia.length, 1);
  assert.equal(competencia[0].transfer, true);
  assert.deepEqual(competencia[0].changes[0], { key: "system.tools.smith.value", mode: 4, value: "1", priority: 20 });
  const pericia = efectosHerramientasOficio({ id: "prueba-artifice", herramientasPericia: ["tinker"] });
  assert.equal(pericia[0].changes[0].key, "system.tools.tinker.value");
  assert.equal(pericia[0].changes[0].value, "2");
});
test("la ficha del módulo presenta la reserva como contenido original D&D 5e", () => {
  assert.match(manifest.description, /mega-dones originales D&D 5e/i);
  assert.doesNotMatch(manifest.description, /PF2e|Pathfinder|Paizo/i);
});
