import test from "node:test";
import assert from "node:assert/strict";
import { reglasForma, nivelParaForma, textoCR, formaUsable, esFormaSalvaje, datosDruida, carpetaDeFormas, permisosConJugador } from "../scripts/formas-salvajes.js";

test("formas conocidas, VD y vuelo por nivel de druida (2024)", () => {
  assert.deepEqual(reglasForma(1), { nivel: 1, conocidas: 0, crMax: 0, vuelo: false, luna: false });
  assert.equal(reglasForma(2).conocidas, 4);
  assert.equal(reglasForma(3).crMax, 0.25);
  assert.equal(reglasForma(4).conocidas, 6);
  assert.equal(reglasForma(4).crMax, 0.5);
  assert.equal(reglasForma(8).conocidas, 8);
  assert.equal(reglasForma(8).vuelo, true);
  assert.equal(reglasForma(7).vuelo, false);
});

test("Círculo de la Luna: VD máximo = nivel ÷ 3 cuando es mayor", () => {
  assert.equal(reglasForma(2, true).crMax, 0.25);
  assert.equal(reglasForma(3, true).crMax, 1);
  assert.equal(reglasForma(6, true).crMax, 2);
  assert.equal(reglasForma(9, true).crMax, 3);
});

test("nivel en que se abre una forma", () => {
  assert.equal(nivelParaForma(0.25), 2);
  assert.equal(nivelParaForma(0.5), 4);
  assert.equal(nivelParaForma(0.25, true), 8);
  assert.equal(nivelParaForma(2, false, true), 6);
  assert.equal(nivelParaForma(2), null);
});

test("VD en texto", () => {
  assert.equal(textoCR(0.25), "1/4");
  assert.equal(textoCR(0.5), "1/2");
  assert.equal(textoCR(1), "1");
  assert.equal(textoCR("x"), "?");
});

test("una forma por encima del VD o voladora antes del nivel 8 sale apagada", () => {
  const r3 = reglasForma(3);
  assert.equal(formaUsable({ cr: 0.25 }, r3).ok, true);
  const alta = formaUsable({ cr: 0.5 }, r3);
  assert.equal(alta.ok, false);
  assert.match(alta.motivo, /nivel 4/);
  assert.equal(formaUsable({ cr: 0.25, vuela: true }, r3).ok, false);
  assert.equal(formaUsable({ cr: 1 }, reglasForma(3, true)).ok, true);
});

test("reconoce Forma salvaje por identificador o por nombre", () => {
  assert.equal(esFormaSalvaje({ system: { identifier: "wild-shape" }, name: "X" }), true);
  assert.equal(esFormaSalvaje({ name: "Forma salvaje" }), true);
  assert.equal(esFormaSalvaje({ name: "Wild Shape" }), true);
  assert.equal(esFormaSalvaje({ name: "Formas Salvajes" }), true);
  assert.equal(esFormaSalvaje({ name: "Forma de gas" }), false);
  assert.equal(esFormaSalvaje(null), false);
});

test("nivel de druida y Círculo de la Luna desde los objetos de la ficha", () => {
  assert.deepEqual(datosDruida([{ type: "class", name: "Druida", system: { levels: 3 } }, { type: "subclass", name: "Circle of the Moon", system: { classIdentifier: "druid" } }]), { nivel: 3, luna: true });
  assert.deepEqual(datosDruida([{ type: "class", name: "Wizard", system: { identifier: "wizard", levels: 5 } }]), { nivel: 0, luna: false });
  assert.deepEqual(datosDruida([{ type: "class", name: "Druid", system: { identifier: "druid", levels: 2 } }, { type: "subclass", name: "Círculo de la Tierra", system: { classIdentifier: "druid" } }]), { nivel: 2, luna: false });
});

test("encuentra la carpeta de formas del druida", () => {
  const carpetas = [
    { id: "a", name: "Nia", padre: "Player", bestias: 0, fichas: 1 },
    { id: "b", name: "Transformaciones de Nia", padre: "Player", bestias: 4, fichas: 4 },
    { id: "c", name: "Formas de Blake", padre: "", bestias: 4, fichas: 4 },
    { id: "d", name: "Lobos", padre: "Bestiario", bestias: 3, fichas: 3 }
  ];
  assert.equal(carpetaDeFormas("Nia", carpetas), "b");
  assert.equal(carpetaDeFormas("Blake Draconblood", carpetas), "c");
  assert.equal(carpetaDeFormas("Tayga", carpetas), null);
  assert.equal(carpetaDeFormas("Nia", [{ id: "e", name: "Formas", padre: "Nia", bestias: 4, fichas: 4 }]), "e");
  assert.equal(carpetaDeFormas("Ni", [{ id: "f", name: "Nimerios", padre: "", bestias: 4, fichas: 4 }]), null);
});

test("permisos: añade el rol Jugador y guarda los de antes", () => {
  const { nuevos, antes } = permisosConJugador({ FILES_BROWSE: [2, 3, 4], FILES_UPLOAD: [3, 4], OTRO: [4] }, ["FILES_BROWSE", "FILES_UPLOAD"]);
  assert.deepEqual(nuevos.FILES_BROWSE, [1, 2, 3, 4]);
  assert.deepEqual(nuevos.FILES_UPLOAD, [1, 3, 4]);
  assert.deepEqual(nuevos.OTRO, [4]);
  assert.deepEqual(antes, { FILES_BROWSE: [2, 3, 4], FILES_UPLOAD: [3, 4] });
  assert.deepEqual(permisosConJugador({ FILES_BROWSE: [1, 2] }, ["FILES_BROWSE"]).nuevos.FILES_BROWSE, [1, 2]);
});
