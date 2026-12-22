import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contextoDe, evaluarDote, slugsAscendencia, textoIndiceDote, familiasDisponiblesDotes, coincideFamiliaDote } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));

function actorConRaza(name, identifier, extras = []) {
  return {
    name: "Criatura de prueba",
    system: { details: { level: 12 }, skills: {}, abilities: {}, tools: {} },
    items: [
      { type: "race", name, system: { identifier }, flags: {} },
      ...extras
    ],
    flags: {}
  };
}

test("Thri-Kreen conserva su especie propia y no hereda dotes de Anadi o Kholo", () => {
  const actor = actorConRaza("Thri-Kreen", "thri-kreen");
  const contexto = contextoDe(actor);
  assert.ok(contexto.especiesCompatibles.includes("thri-kreen"));
  assert.deepEqual(contexto.anatomia, ["brazos-multiples"]);
  assert.equal(contexto.especiesCompatibles.includes("anadi"), false);
  assert.equal(contexto.especiesCompatibles.includes("kholo"), false);
  assert.deepEqual(slugsAscendencia({ raza: { identifier: "thri-kreen", name: "Thri-Kreen" } }), ["thri-kreen"]);
});

test("una dote de agarres múltiples solo aparece para una criatura de cuatro brazos", () => {
  const dote = {
    id: "presa-multiple-prueba",
    categoria: "ancestry",
    ascendencia: ["thri-kreen"],
    nivel: 9,
    req: { anatomia: ["brazos-multiples"] }
  };
  const thriKreen = contextoDe(actorConRaza("Thri-Kreen", "thri-kreen"));
  const elfo = contextoDe(actorConRaza("Elfo", "elf"));
  assert.equal(evaluarDote(dote, { nivel: 9, cat: "all" }, thriKreen).fuera, false);
  assert.equal(evaluarDote(dote, { nivel: 9, cat: "all" }, elfo).fuera, true);
});

test("el vuelo solo se ofrece a especies con alas registradas", () => {
  const dote = {
    id: "vuelo-con-alas-prueba",
    categoria: "ancestry",
    ascendencia: ["strix"],
    nivel: 5,
    req: { anatomia: ["alas"] }
  };
  const estrix = contextoDe(actorConRaza("Estrícido", "strix"));
  const thriKreen = contextoDe(actorConRaza("Thri-Kreen", "thri-kreen"));
  assert.equal(estrix.anatomia.includes("alas"), true);
  assert.equal(evaluarDote(dote, { nivel: 5, cat: "all" }, estrix).fuera, false);
  assert.equal(evaluarDote(dote, { nivel: 5, cat: "all" }, thriKreen).fuera, true);
});

test("Animal volador no demuestra alas por sí solo; las especies aladas y multibrazo sí se reconocen", () => {
  const animal = actorConRaza("Animal Despertado", "awakened-animal", [{
    type: "feat",
    name: "Animal volador",
    flags: { "ecos-frontera": { pf2e: { tipo: "herencia", nombre: "Animal volador", slug: "animal-volador" } } }
  }]);
  const uhrak = actorConRaza("Uhrak", "uhrak");
  const dragoncito = actorConRaza("Dragoncito", "dragonet");
  assert.equal(contextoDe(animal).anatomia.includes("alas"), false);
  assert.equal(contextoDe(dragoncito).anatomia.includes("alas"), true);
  assert.equal(contextoDe(uhrak).anatomia.includes("brazos-multiples"), true);
  assert.equal(contextoDe(actorConRaza("Thri-Kreen", "thri-kreen")).anatomia.includes("brazos-multiples"), true);
  const kashrishi = actorConRaza("Kashrishi", "kashrishi", [{
    type: "feat",
    name: "Athamasi",
    flags: { "ecos-frontera": { pf2e: { tipo: "herencia", nombre: "Athamasi", slug: "athamasi" } } }
  }]);
  assert.equal(contextoDe(kashrishi).anatomia.includes("brazos-multiples"), false);
});
test("el buscador indexa nombre, clase, especie, etiquetas, requisitos y descripción", () => {
  const texto = textoIndiceDote({
    name: "Llave del guardián",
    req: "Pericia en Atletismo",
    descripcion: "Controla una presa y protege a un aliado.",
    f: { familia: "Lucha libre", clase: ["fighter"], ascendencia: ["thri-kreen"], etiquetas: ["agarre", "tanque"], req: { car: { str: 15 } } }
  });
  for (const termino of ["llave", "atletismo", "protege", "lucha libre", "guerrero", "thri-kreen", "agarre", "fuerza"]) {
    assert.ok(texto.includes(termino), "el buscador debe indexar " + termino);
  }
});

test("el selector permite filtrar directamente por camino u oficio",()=>{
 const entradas=catalog.dotes.map(f=>({f}));
 const familias=familiasDisponiblesDotes(entradas);
 assert.ok(familias.includes("Oficios y equipo"));
 assert.ok(familias.includes("Medicina y cuidado"));
 assert.ok(familias.includes("Protección y resistencia"));
 assert.ok(familias.includes("Lucha libre"));
 assert.equal(coincideFamiliaDote({f:{familia:"Lucha libre"}},"Lucha libre"),true);
 assert.equal(coincideFamiliaDote({f:{familia:"Oficios y equipo"}},"Lucha libre"),false);
 assert.equal(coincideFamiliaDote({f:{familia:"Oficios y equipo"}},""),true);
});

test("los controles del buscador tienen etiquetas accesibles",()=>{
 const ui=fs.readFileSync(new URL("../scripts/dotes-nivel.js",import.meta.url),"utf8");
 assert.match(ui,/aria-label="Buscar mega-dones por nombre, oficio, especialidad, requisito o efecto"/);
 assert.match(ui,/aria-label="Filtrar por camino u oficio"/);
 assert.match(ui,/aria-label="Filtrar por clasificación"/);
 assert.match(ui,/aria-label="Nivel máximo"/);
 assert.match(ui,/aria-label="Mostrar siguientes 120 resultados"/);
});
