import test from "node:test";
import assert from "node:assert/strict";
import { validarPrerrequisitosFeats } from "../tools/validate-feat-prerequisites.mjs";

test("acepta cadenas de prerrequisitos válidas y ordenadas por nivel", () => {
  const errors = validarPrerrequisitosFeats([
    { id: "codigo-de-senales", nivel: 1 },
    { id: "red-de-senales", nivel: 4, prerrequisitosDotes: ["codigo-de-senales"] },
    { id: "maestro-de-senales", nivel: 8, prerrequisitosDotes: ["red-de-senales"] }
  ]);
  assert.deepEqual(errors, []);
});

test("rechaza prerrequisitos no declarados, IDs inválidos y listas mal formadas", () => {
  const errors = validarPrerrequisitosFeats([
    { id: "feat-a", nivel: 1, prerrequisitosDotes: ["no-existe"] },
    { id: "feat-b", nivel: 4, prerrequisitosDotes: "feat-a" },
    { id: "feat-c", nivel: 4, prerrequisitosDotes: ["No es un slug"] }
  ]);
  assert.ok(errors.some(x => /prerrequisito inexistente: no-existe/.test(x)));
  assert.ok(errors.some(x => /prerrequisitosDotes debe ser una lista/.test(x)));
  assert.ok(errors.some(x => /prerrequisito de feat inválido/.test(x)));
});

test("rechaza que un feat se exija a sí mismo o que el requisito no sea de nivel inferior", () => {
  const errors = validarPrerrequisitosFeats([
    { id: "base", nivel: 4, prerrequisitosDotes: ["base"] },
    { id: "igual", nivel: 4, prerrequisitosDotes: ["base"] },
    { id: "menor", nivel: 1, prerrequisitosDotes: ["base"] }
  ]);
  assert.ok(errors.some(x => /no puede exigirse a sí misma/.test(x)));
  assert.ok(errors.some(x => /debe tener un nivel inferior/.test(x)));
});

test("detecta ciclos aunque cada referencia exista", () => {
  const errors = validarPrerrequisitosFeats([
    { id: "feat-a", nivel: 1, prerrequisitosDotes: ["feat-b"] },
    { id: "feat-b", nivel: 2, prerrequisitosDotes: ["feat-a"] }
  ]);
  assert.ok(errors.some(x => /Cadena circular de prerrequisitos/.test(x)));
});

test("rechaza duplicados dentro de una misma lista de prerrequisitos", () => {
  const errors = validarPrerrequisitosFeats([
    { id: "base", nivel: 1 },
    { id: "avanzada", nivel: 4, prerrequisitosDotes: ["base", "base"] }
  ]);
  assert.ok(errors.some(x => /prerrequisito duplicado/.test(x)));
});
