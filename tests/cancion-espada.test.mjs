import test from "node:test";
import assert from "node:assert/strict";
import { esCancion, necesitaArreglo, estaArreglado, cambiosEfecto, datosEfecto, actividadesNuevas, rompeCancion, aDosManos, ID_USAR, ID_FIN, ID_EFECTO } from "../scripts/cancion-espada.js";

const rasgo = (extra = {}) => ({ type: "feat", name: "Canción de la espada", system: { identifier: "bladesong" }, flags: {}, ...extra });

test("reconoce la Canción de la espada por identificador, nombre o nombre original", () => {
  assert.equal(esCancion(rasgo()), true);
  assert.equal(esCancion({ type: "feat", name: "Bladesong", system: {} }), true);
  assert.equal(esCancion({ type: "feat", name: "Canción de hoja", system: {} }), true);
  assert.equal(esCancion({ type: "feat", name: "Otra", system: {}, flags: { world: { traduccionOriginal: { name: "Bladesong" } } } }), true);
  assert.equal(esCancion({ type: "spell", name: "Bladesong", system: { identifier: "bladesong" } }), false);
  assert.equal(esCancion({ type: "feat", name: "Filo atronador", system: { identifier: "booming-blade" } }), false);
});

test("se arregla sola una vez; no si ya está o si el DM lo deshizo", () => {
  assert.equal(necesitaArreglo(rasgo()), true);
  const hecho = rasgo({ flags: { "ecos-frontera": { cancionEspada: { version: 1 } } } });
  assert.equal(estaArreglado(hecho), true);
  assert.equal(necesitaArreglo(hecho), false);
  assert.equal(necesitaArreglo(rasgo({ flags: { "ecos-frontera": { cancionEspada: { version: 0, deshecho: true } } } })), false);
});

test("el efecto da CA, velocidad, ventaja en Acrobacias y concentración (2024)", () => {
  const claves = Object.fromEntries(cambiosEfecto().map(c => [c.key, c.value]));
  assert.match(claves["system.attributes.ac.bonus"], /max\(1, @abilities\.int\.mod\)/);
  assert.equal(claves["system.attributes.movement.walk"], "10");
  assert.equal(claves["system.skills.acr.roll.mode"], "1");
  assert.match(claves["system.attributes.concentration.bonuses.save"], /@abilities\.int\.mod/);
  const ef = datosEfecto();
  assert.equal(ef._id, ID_EFECTO);
  assert.equal(ef._id.length, 16);
  assert.equal(ef.transfer, false);
  assert.equal(ef.duration.seconds, 60);
});

test("invocar es acción adicional, gasta un uso y aplica el efecto; terminar no cuesta nada", () => {
  const a = actividadesNuevas();
  assert.equal(ID_USAR.length, 16);
  assert.equal(ID_FIN.length, 16);
  assert.equal(a[ID_USAR].type, "utility");
  assert.equal(a[ID_USAR].activation.type, "bonus");
  assert.deepEqual(a[ID_USAR].consumption.targets.map(t => [t.type, t.value]), [["itemUses", "1"]]);
  assert.deepEqual(a[ID_USAR].effects, [{ _id: ID_EFECTO }]);
  assert.equal(a[ID_USAR].target.affects.type, "self");
  assert.equal(a[ID_FIN].activation.type, "special");
  assert.equal(a[ID_FIN].consumption.targets.length, 0);
  assert.ok(!Object.values(a).some(x => x.type === "save"));
});

test("termina con armadura o escudo equipados y con armas a dos manos", () => {
  assert.equal(rompeCancion({ type: "equipment", system: { equipped: true, type: { value: "shield" } } }), true);
  assert.equal(rompeCancion({ type: "equipment", system: { equipped: true, type: { value: "light" } } }), true);
  assert.equal(rompeCancion({ type: "equipment", system: { equipped: false, type: { value: "heavy" } } }), false);
  assert.equal(rompeCancion({ type: "equipment", system: { equipped: true, type: { value: "clothing" } } }), false);
  assert.equal(aDosManos({ type: "weapon", system: { properties: new Set(["two", "hvy"]) } }), true);
  assert.equal(aDosManos({ type: "weapon", system: { properties: new Set(["fin", "lgt"]) } }), false);
});

import { filtrarReaccionesDnd } from "../scripts/reacciones-verbe.js";
test("el aviso de reacciones no ofrece Escudo a quien no atacan, ni lo repite si Midi ya pregunta", () => {
  const lista = [{ n: "Escudo", comun: false }, { n: "Ataque de oportunidad", comun: true }];
  assert.deepEqual(filtrarReaccionesDnd(lista, { esBlanco: false }).map(o => o.n), ["Ataque de oportunidad"]);
  assert.deepEqual(filtrarReaccionesDnd(lista, { esBlanco: true, midiPregunta: true }).map(o => o.n), ["Ataque de oportunidad"]);
  assert.deepEqual(filtrarReaccionesDnd(lista, { esBlanco: true, midiPregunta: false }).map(o => o.n), ["Escudo", "Ataque de oportunidad"]);
});

import { verMenuDe } from "../scripts/panel-acciones.js";
test("el menú de acciones de la ficha de otro jugador solo lo ve el DM", () => {
  const tayga = { id: "T" }, eleonor = { id: "E" };
  const witcher = { id: "w", character: { id: "E" } }, drakense = { id: "d", character: { id: "T" } }, dm = { id: "g", isGM: true };
  const users = [witcher, drakense, dm];
  assert.equal(verMenuDe(tayga, witcher, users), false);
  assert.equal(verMenuDe(eleonor, witcher, users), true);
  assert.equal(verMenuDe(eleonor, drakense, users), false);
  assert.equal(verMenuDe(tayga, dm, users), true);
  assert.equal(verMenuDe({ id: "familiar" }, witcher, users), true);
});
