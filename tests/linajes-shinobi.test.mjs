import test from "node:test";
import assert from "node:assert/strict";
import { asegurarHerenciaSenju, tecnicaSanguineaVisible } from "../scripts/linajes-shinobi.js";
import { SENJU_PROGRESION, SENJU_TECNICAS } from "../scripts/senju-kekkei.js";
import { debePreguntarDadoVida, debePreguntarTiradaD20 } from "../scripts/soul-hit-die.js";
import { accesoShinobi } from "../scripts/verbe-shinobi.js";
import { readCatalog } from "../tools/catalog.mjs";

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
