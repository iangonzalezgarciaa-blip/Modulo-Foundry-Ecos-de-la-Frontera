import test from "node:test";
import assert from "node:assert/strict";
import { agruparSeguidos } from "../scripts/balance-encuentro.js";

const esperar = ms => new Promise(r => setTimeout(r, ms));

test("los tokens colocados seguidos se entregan en un solo lote", async () => {
  const lotes = [];
  const anotar = agruparSeguidos(l => lotes.push(l), 20);
  anotar("a"); anotar("b"); anotar("c");
  await esperar(60);
  anotar("d");
  await esperar(60);
  assert.deepEqual(lotes, [["a", "b", "c"], ["d"]]);
});
