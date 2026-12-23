import test from "node:test";
import assert from "node:assert/strict";
import { datosFichaCompanero, conservarEdicionesDM } from "../scripts/pacto-companero.js";

const animal = { id: "perro", nombre: "Perro" };
const perfil = { nombre: "Etapa 1", nivel: 3, pg: 20, ca: 13, ataque: 5, dano: "1d6+2", cd: 12, salvaciones: 2, competencia: 2 };
const nuevo = () => datosFichaCompanero({ animal, perfil, invocadorUuid: "Actor.a", invocadorNombre: "Ana" });

test("al resincronizar se conservan nombre propio, bando y notas del DM", () => {
  const base = nuevo();
  const companion = {
    name: "Kiba", prototypeToken: { name: "Kiba", disposition: 0 },
    system: { details: { biography: { value: `${base.system.details.biography.value}\n<p>Le teme al fuego.</p>`, public: base.system.details.biography.public } } }
  };
  const d = conservarEdicionesDM(nuevo(), companion);
  assert.equal(d.name, "Kiba");
  assert.equal(d.prototypeToken.disposition, 0);
  assert.match(d.system.details.biography.value, /Le teme al fuego/);
  assert.doesNotMatch(d.system.details.biography.public, /fuego/);
});

test("el nombre generado por el módulo sí se actualiza", () => {
  const d = conservarEdicionesDM(nuevo(), { name: "Compañero de Pacto · Lobo" });
  assert.equal(d.name, "Compañero de Pacto · Perro");
});
