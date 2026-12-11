import test from "node:test";
import assert from "node:assert/strict";
import { asegurarHerenciaSenju, tecnicaSanguineaVisible } from "../scripts/linajes-shinobi.js";
import { SENJU_PROGRESION, SENJU_TECNICAS } from "../scripts/senju-kekkei.js";
import { debePreguntarDadoVida, debePreguntarTiradaD20 } from "../scripts/soul-hit-die.js";
import { accesoShinobi } from "../scripts/verbe-shinobi.js";
import { readCatalog } from "../tools/catalog.mjs";
import { construirShinobi } from "../tools/build-shinobi.mjs";

test("Senju se incorpora como herencia de clan y no como sangre divina", () => {
  const catalogo = { linajes: [], herencias: [] };
  assert.equal(asegurarHerenciaSenju(catalogo), true);
  const linaje = catalogo.linajes.find(x => x.id === "senju");
  const herencia = catalogo.herencias.find(x => x.nombre === "Senju");
  assert.equal(linaje.req, "Senju");
  assert.equal(linaje.herencia, "Senju");
  assert.equal(linaje.jerarquia, undefined);
  assert.equal(linaje.familia, undefined);
  assert.deepEqual(herencia.nats, ["madera"]);
  assert.equal(linaje.deidadAsociada, "maethra");
  assert.equal(linaje.kekkeiGenkai, "mokuton");
  assert.deepEqual(linaje.nats, ["madera"]);
  assert.equal(herencia.deidadAsociada, "maethra");
  assert.equal(herencia.kekkeiGenkai, "Mokuton · Madera");
  assert.equal(herencia.sangre, "senju");
  assert.match(herencia.despertar, /no concede por sí sola las técnicas/i);
  assert.equal(catalogo.linajes.some(x => x.id === "verde"), false);
  asegurarHerenciaSenju(catalogo);
  assert.equal(catalogo.linajes.filter(x => x.id === "senju").length, 1);
  assert.equal(catalogo.herencias.filter(x => x.sangre === "senju").length, 1);
});

test("las técnicas distinguen Senju de Savia en las venas", () => {
  const meta = { acceso: { herencia: "Senju" } };
  assert.equal(accesoShinobi(meta, { estado: {}, herencia: "Senju" }).ok, true);
  assert.equal(accesoShinobi(meta, { estado: {}, herencia: "Savia en las venas" }).ok, false);
});

test("la subida de nivel siempre pregunta si el PJ tiene una Moneda Antigua", () => {
  const base = { tipoActor: "character", esPJ: true, monedas: 1 };
  assert.equal(debePreguntarDadoVida(base), true);
  assert.equal(debePreguntarDadoVida({ ...base, monedas: 0 }), false);
  assert.equal(debePreguntarDadoVida({ ...base, esPJ: false }), false);
  assert.equal(debePreguntarDadoVida({ ...base, tipoActor: "npc" }), false);
});

test("el interruptor pregunta por cualquier d20, no solo por fallos; apagado conserva el 1 natural", () => {
  const base = { tipoActor: "character", esPJ: true, monedas: 1, esD20: true };
  assert.equal(debePreguntarTiradaD20({ ...base, activado: true, unoNatural: false }), true);
  assert.equal(debePreguntarTiradaD20({ ...base, activado: false, unoNatural: true }), true);
  assert.equal(debePreguntarTiradaD20({ ...base, activado: false, unoNatural: false }), false);
  assert.equal(debePreguntarTiradaD20({ ...base, activado: true, monedas: 0 }), false);
  assert.equal(debePreguntarTiradaD20({ ...base, activado: true, esPJ: false }), false);
  assert.equal(debePreguntarTiradaD20({ ...base, activado: true, esD20: false }), false);
});


test("Mokuton cubre exactamente los grados 0–11 con técnicas distintas y origen Agua + Tierra", () => {
  assert.deepEqual(SENJU_PROGRESION.origen, ["agua", "tierra"]);
  assert.equal(SENJU_PROGRESION.deidadAsociada, "maethra");
  assert.deepEqual(Object.keys(SENJU_PROGRESION.grados).map(Number), Array.from({length:12},(_,i)=>i));
  assert.ok(SENJU_TECNICAS.every(t=>t.rama===undefined || t.rama==="sangre"));
  assert.deepEqual(SENJU_TECNICAS.map(t=>t.g).sort((a,b)=>a-b), [0,1,2,4,9]);
  const ids = Object.values(SENJU_PROGRESION.grados).flat();
  assert.equal(new Set(ids).size, ids.length);
  for (const d of SENJU_TECNICAS) assert.ok(ids.includes(d.id), d.id);
});

test("las técnicas que comparten herencia aceptan Senju o Savia sin confundir los linajes", () => {
  const meta = { acceso: { herencias: ["Senju", "Savia en las venas"] } };
  assert.equal(accesoShinobi(meta, { estado: {}, herencia: "Senju" }).ok, true);
  assert.equal(accesoShinobi(meta, { estado: {}, herencia: "Savia en las venas" }).ok, true);
  assert.equal(accesoShinobi(meta, { estado: {}, herencia: "Sangre Antigua" }).ok, false);
});


test("cada grado de Mokuton apunta a una técnica de catálogo funcional y accesible a Senju", () => {
  const D = readCatalog();
  for (const [grado, ids] of Object.entries(SENJU_PROGRESION.grados)) {
    for (const id of ids) {
      const t = D.tecnicas.find(x => x.id === id);
      assert.ok(t, `falta técnica ${id}`);
      assert.equal(t.g, Number(grado), id);
      const meta = t.item.flags["ecos-frontera"].verbe;
      const herencias = [...(meta.acceso?.herencias ?? []), ...(meta.acceso?.herencia ? [meta.acceso.herencia] : [])];
      assert.ok(herencias.includes("Senju"), `${id} no reconoce la sangre Senju`);
      assert.ok(Object.keys(t.item.system.activities ?? {}).length > 0, `${id} no tiene actividad nativa`);
    }
  }
});


test("las técnicas de sangre solo se muestran a quien cumple una de sus herencias", () => {
  const tecnica = { id: "senju-demo", acceso: { herencias: ["Senju", "Savia en las venas"] } };
  assert.equal(tecnicaSanguineaVisible(tecnica, "Senju"), true);
  assert.equal(tecnicaSanguineaVisible(tecnica, "Savia en las venas"), true);
  assert.equal(tecnicaSanguineaVisible(tecnica, "Sangre Antigua"), false);
  assert.equal(tecnicaSanguineaVisible(tecnica, null), false);
});

test("Mokuton: el generador construye actividades nativas, costes y efectos de sus cinco técnicas desarrolladas", () => {
  const D = readCatalog();
  const construidas = new Map(SENJU_TECNICAS.map(s => [s.id, construirShinobi({ ...s, rama: "sangre", acceso: { herencia: "Senju" } }, D)]));
  assert.equal(construidas.size, 5, "cada definición desarrollada debe tener ID único");
  for (const [id, t] of construidas) {
    const fuente = SENJU_TECNICAS.find(x => x.id === id);
    const actividades = Object.values(t.item.system.activities ?? {});
    assert.equal(t.g, fuente.g, id + ": conserva su grado");
    assert.equal(t.item.system.level, fuente.g, id + ": el nivel del conjuro coincide con el grado");
    assert.equal(t.costo, D.costo[fuente.g], id + ": coste de Verbe según su grado");
    assert.equal(t.trazos, Math.max(1, fuente.g), id + ": coste de aprendizaje");
    assert.equal(actividades.length, 1, id + ": una actividad nativa principal");
    assert.ok(["attack", "save", "damage", "heal", "utility"].includes(actividades[0].type), id + ": tipo de actividad dnd5e válido");
    assert.equal(t.item.system.activation.type, fuente.t === "R" ? "reaction" : fuente.t === "AA" ? "bonus" : "action", id + ": tipo de acción nativa");
    assert.match(t.item.system.description.value, /Límites:/, id + ": límites visibles en la descripción");
    assert.match(t.item.system.description.value, /En Foundry:/, id + ": indica qué resuelve Foundry");
  }

  const semilla = construidas.get("sangre-senju-semilla");
  assert.equal(Object.values(semilla.item.system.activities)[0].type, "utility");
  assert.equal(semilla.item.system.range.units, "self");
  assert.equal(semilla.item.system.duration.units, "minute");

  const corteza = construidas.get("sangre-senju-muro-corteza");
  assert.equal(Object.values(corteza.item.system.activities)[0].type, "utility");
  assert.equal(corteza.item.system.activation.type, "reaction");
  assert.ok(corteza.item.effects.some(e => e.changes?.some(c => c.key === "system.attributes.ac.bonus" && Number(c.value) === 2)));

  const raices = construidas.get("sangre-senju-raices-presa");
  const raicesAct = Object.values(raices.item.system.activities)[0];
  assert.equal(raicesAct.type, "save");
  assert.deepEqual(raicesAct.save.ability, ["str"]);
  assert.ok(raices.item.effects.some(e => e.statuses?.includes("restrained")));
  assert.equal(raices.item.system.range.value, 9);

  const lianas = construidas.get("sangre-senju-lianas");
  const lianasAct = Object.values(lianas.item.system.activities)[0];
  assert.equal(lianasAct.type, "save");
  assert.deepEqual(lianasAct.save.ability, ["dex"]);
  assert.ok(lianas.item.system.properties.includes("concentration"));
  assert.equal(lianas.item.system.target.template.size, 3);
  assert.equal(lianas.item.system.duration.value, 1);

  const bosque = construidas.get("sangre-senju-bosque-profundo");
  const bosqueAct = Object.values(bosque.item.system.activities)[0];
  assert.equal(bosqueAct.type, "save");
  assert.deepEqual(bosqueAct.save.ability, ["str"]);
  assert.equal(bosque.item.system.target.template.size, 12);
  assert.equal(bosque.item.system.range.value, 45);
  assert.equal(bosque.item.system.uses.max, "1");
  assert.deepEqual(bosque.item.system.uses.recovery, [{ period: "lr", type: "recoverAll" }]);
});

test("las 19 técnicas de Mokuton conservan ambos accesos hereditarios, costes, actividad y efectos", () => {
  const D = readCatalog();
  const expected = {
    "sangre-senju-semilla": ["utility", 0],
    "sangre-senju-muro-corteza": ["utility", 1],
    "sangre-senju-raices-presa": ["save", 1],
    "madera-estacas": ["attack", 2],
    "madera-casa": ["utility", 0],
    "sello-madera-raices": ["save", 1],
    "sangre-senju-lianas": ["save", 1],
    "madera-muro": ["utility", 0],
    "sello-madera-prision": ["save", 1],
    "forma-clon-madera": ["utility", 1],
    "sello-madera-dragon": ["save", 1],
    "sello-madera-bosque": ["utility", 0],
    "quietud-modo-bosque": ["utility", 1],
    "sello-madera-flores": ["save", 1],
    "hilo-madera-coloso": ["utility", 1],
    "quietud-puertas-dios": ["save", 1],
    "sangre-senju-bosque-profundo": ["save", 1],
    "quietud-mil-brazos": ["utility", 1],
    "quietud-brazos-corona": ["save", 1]
  };
  const ids = Object.values(SENJU_PROGRESION.grados).flat();
  assert.deepEqual(Object.keys(expected).sort(), [...ids].sort(), "la matriz de auditoría cubre los 19 identificadores sin omisiones");
  for (const id of ids) {
    const t = D.tecnicas.find(x => x.id === id);
    assert.ok(t, id + ": técnica presente");
    const meta = t.item.flags["ecos-frontera"].verbe;
    const herencias = [...(meta.acceso?.herencias ?? []), ...(meta.acceso?.herencia ? [meta.acceso.herencia] : [])];
    assert.ok(herencias.includes("Senju"), id + ": reconoce al clan Senju");
    assert.ok(herencias.includes("Savia en las venas"), id + ": conserva la herencia Savia");
    assert.equal(tecnicaSanguineaVisible(t, "Senju"), true, id + ": visible para Senju");
    assert.equal(tecnicaSanguineaVisible(t, "Savia en las venas"), true, id + ": visible para Savia");
    assert.equal(tecnicaSanguineaVisible(t, "Sangre Antigua"), false, id + ": no se abre a una tercera sangre");
    assert.ok(Number.isSafeInteger(t.trazos) && t.trazos >= 0, id + ": coste de aprendizaje válido");
    assert.equal(t.trazos, Math.max(1, t.g) + (t.rara ? 1 : 0), id + ": Trazos corresponden al grado y rareza");
    assert.equal(t.costo, D.costo[t.g], id + ": coste de Verbe coincide con la tabla por grado");
    const [tipoEsperado, efectosEsperados] = expected[id];
    assert.equal(Object.values(t.item.system.activities).length, 1, id + ": una única actividad nativa");
    assert.equal(Object.values(t.item.system.activities)[0].type, tipoEsperado, id + ": actividad nativa correcta");
    assert.equal(t.item.effects.length, efectosEsperados, id + ": cantidad de efectos declarados coincide con catálogo auditado");
    assert.equal(meta.id, id, id + ": identificador de metadatos sincronizado");
    assert.equal(meta.g, t.g, id + ": grado de metadatos sincronizado");
    assert.equal(t.item.system.level, t.g, id + ": nivel nativo sincronizado");
    assert.ok(t.item.system.activation?.type, id + ": tiene activación nativa");
    assert.ok(Object.keys(t.item.system.activities ?? {}).length, id + ": tiene actividad nativa");
    const contextoCompleto = {
      estado: { fuerza: "plena", nats: ["madera"] },
      herencia: "Senju",
      naturalezas: ["agua", "tierra", "madera"],
      modos: ["sabio", "mil-brazos"]
    };
    assert.equal(accesoShinobi(meta, contextoCompleto).ok, true, id + ": sus puertas aceptan un Senju con sus requisitos cubiertos");
    assert.equal(accesoShinobi(meta, { ...contextoCompleto, herencia: "Savia en las venas" }).ok, true, id + ": conserva el acceso de Savia");
    assert.equal(accesoShinobi(meta, { ...contextoCompleto, herencia: "Sangre Antigua" }).ok, false, id + ": bloquea herencias ajenas");
  }

  const modoBosque = D.tecnicas.find(t => t.id === "quietud-modo-bosque");
  const metaModoBosque = modoBosque.item.flags["ecos-frontera"].verbe;
  assert.ok(modoBosque.item.effects.some(e => e.flags?.["ecos-frontera"]?.verbe?.modo === "sabio"), "modo-bosque: el estado concede el modo sabio");
  assert.equal(metaModoBosque.grupo, null);

  const puertas = D.tecnicas.find(t => t.id === "quietud-puertas-dios").item.flags["ecos-frontera"].verbe;
  assert.equal(puertas.acceso.modo, "sabio", "puertas-dios: exige el modo sabio al usar");

  const milBrazos = D.tecnicas.find(t => t.id === "quietud-mil-brazos");
  const metaMilBrazos = milBrazos.item.flags["ecos-frontera"].verbe;
  assert.equal(metaMilBrazos.acceso.modo, "sabio", "mil-brazos: exige haber activado el Modo Sabio");
  assert.equal(metaMilBrazos.familiaUso, "avatar-sabio");
  assert.ok(milBrazos.item.effects.some(e => e.flags?.["ecos-frontera"]?.verbe?.modo === "mil-brazos" &&
    e.flags?.["ecos-frontera"]?.verbe?.modosConcedidos?.includes("sabio") &&
    e.flags?.["ecos-frontera"]?.verbe?.modosConcedidos?.includes("mil-brazos")),
    "mil-brazos: sustituye el estado sabio por el avatar y concede ambos identificadores");

  const corona = D.tecnicas.find(t => t.id === "quietud-brazos-corona").item.flags["ecos-frontera"].verbe;
  assert.deepEqual(corona.acceso.modos, ["sabio", "mil-brazos"], "corona: exige el modo sabio y el avatar activo");
  assert.equal(corona.familiaUso, "remate-sabio");
});


test("la tienda muestra una técnica compartida por Varro y Shikotsumyaku sin aceptar una sangre ajena", () => {
  const tecnicaOsea = {
    req: "Hueso vivo",
    acceso: { herencias: ["Hueso vivo", "Shikotsumyaku"] }
  };
  assert.equal(tecnicaSanguineaVisible(tecnicaOsea, "Varro", ["Shikotsumyaku"]), true);
  assert.equal(tecnicaSanguineaVisible(tecnicaOsea, "Hueso vivo", ["Shikotsumyaku"]), true);
  assert.equal(tecnicaSanguineaVisible(tecnicaOsea, "Sangre Antigua"), false);
});

test("una herencia genérica permite ver técnicas sin requisito hereditario específico", () => {
  const generica = { req: "una herencia", acceso: {} };
  assert.equal(tecnicaSanguineaVisible(generica, "Senju"), true);
  assert.equal(tecnicaSanguineaVisible(generica, null), false);

  const especifica = { req: "una herencia", acceso: { herencia: "Savia en las venas" } };
  assert.equal(tecnicaSanguineaVisible(especifica, "Senju"), false);
  assert.equal(tecnicaSanguineaVisible(especifica, "Savia en las venas"), true);
});

test("el validador de uso y la lista de la tienda aceptan las mismas herencias compartidas", () => {
  const meta = { acceso: { herencias: ["Hueso vivo", "Shikotsumyaku"] } };
  const varro = { estado: {}, herencia: "Varro", aliasHerencias: ["Shikotsumyaku"] };
  const kaguya = { estado: {}, herencia: "Hueso vivo", aliasHerencias: ["Shikotsumyaku"] };
  const ajena = { estado: {}, herencia: "Sangre Antigua" };

  assert.equal(tecnicaSanguineaVisible({ acceso: meta.acceso }, varro.herencia, varro.aliasHerencias), true);
  assert.equal(accesoShinobi(meta, varro).ok, true);
  assert.equal(tecnicaSanguineaVisible({ acceso: meta.acceso }, kaguya.herencia, kaguya.aliasHerencias), true);
  assert.equal(accesoShinobi(meta, kaguya).ok, true);
  assert.equal(tecnicaSanguineaVisible({ acceso: meta.acceso }, ajena.herencia), false);
  assert.equal(accesoShinobi(meta, ajena).ok, false);
});
