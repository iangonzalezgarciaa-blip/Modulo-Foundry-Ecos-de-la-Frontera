import test from "node:test";
import assert from "node:assert/strict";
import { debePreguntarBando } from "../scripts/balance-encuentro.js";

test("no pregunta bando por fichas que crea el módulo ni en escenas calladas", () => {
  const doc = callada => ({ actor: {}, parent: { getFlag: () => callada } });
  assert.equal(debePreguntarBando(doc(false), {}), true);
  assert.equal(debePreguntarBando(doc(false), { ecosSinBalance: true }), false);
  assert.equal(debePreguntarBando(doc(true), {}), false);
  assert.equal(debePreguntarBando({ actor: null }, {}), false);
});
