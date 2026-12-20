import test from "node:test";
import assert from "node:assert/strict";
import { readCatalog } from "../tools/catalog.mjs";
import { TECNICAS_CLAN } from "../tools/shinobi/clanes.mjs";
import { TECNICAS_PACTO_ANIMAL } from "../tools/shinobi/pacto-animals.mjs";

import { clasificarTecnica } from "../tools/scene-use-rules.mjs";

test("la auditoría distingue ataques, utilidades y técnicas con doble uso", () => {
  const ataque = clasificarTecnica({
    texto: "Ataque: 1d10 de fuego.",
    item: { system: { activities: { a: { type: "attack", damage: { parts: [{ number: 1, denomination: 10 }] } } } } }
  });
  assert.equal(ataque.combate, true);
  assert.equal(ataque.fuera, false);

  const utilidadTactica = clasificarTecnica({
    texto: "Una mano de Verbe empuja al guardia y abre el cerrojo.",
    item: { system: { activities: { a: { type: "utility" } } } }
  });
  assert.equal(utilidadTactica.combate, true);
  assert.equal(utilidadTactica.fuera, true);

  const explicita = clasificarTecnica({
    texto: "En combate: cubres a un aliado. Fuera de combate: escondes al grupo."
  });
  assert.equal(explicita.combate, true);
  assert.equal(explicita.fuera, true);
  assert.equal(explicita.explicitoCombate, true);
  assert.equal(explicita.explicitoFuera, true);
});

test("una palabra temática aislada no convierte un ataque en utilidad", () => {
  const resultado = clasificarTecnica({
    texto: "Ataque: 2d6 de fuego contra una criatura.",
    item: { system: { activities: { a: { type: "attack" } } } }
  });
  assert.equal(resultado.combate, true);
  assert.equal(resultado.fuera, false);
});

test("reconoce reacciones y usos explícitos sin depender del tipo de actividad", () => {
  const reaccion = clasificarTecnica({ t: "R", texto: "Cuando recibes daño, lo reduces." });
  assert.equal(reaccion.combate, true);
  const social = clasificarTecnica({ texto: "Disfrazarse para infiltrarse y convencer a un guardia." });
  assert.equal(social.combate, false);
  assert.equal(social.fuera, true);
});

test("el catálogo tiene técnicas activas de grado 0–1 en las trece ramas", () => {
  const D = readCatalog();
  const activas = D.tecnicas.filter(t => !t.retirada && Number(t.g) <= 1);
  const ramas = new Set(activas.map(t => t.rama));
  assert.equal(ramas.size, 13);
  const bajas = D.kekkeiNaruto.tecnicasGradoBajo;
  assert.equal(activas.length, 214 + bajas + TECNICAS_CLAN.filter(t=>t.g<=1).length + TECNICAS_PACTO_ANIMAL.filter(t=>t.g<=1).length + D.tecnicas.filter(t=>t.umbralTactica && Number(t.g)<=1).length);
  const mano = activas.find(t => t.id === "forma-mano");
  assert.ok(mano, "Mano de Verbe debe estar presente");
  const clasificacion = clasificarTecnica(mano);
  assert.equal(clasificacion.combate, true);
  assert.equal(clasificacion.fuera, true);
});
