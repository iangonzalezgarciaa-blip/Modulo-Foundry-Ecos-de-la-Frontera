import test from "node:test";
import assert from "node:assert/strict";
import { revertirRama, revertirNaturaleza } from "../scripts/deshacer-compra.js";

const c = (tipo, datos, id = "c1") => ({ id, tipo, datos, trazos: 2 });

test("deshacer una rama que aún se entrena quita el entrenamiento", () => {
  const e = { entrenosDote: { "rama:hilo": {} }, abiertas: [], compras: [c("rama", { rama: "hilo" })] };
  assert.deepEqual(revertirRama(e, e.compras[0]).borrar, ["entrenosDote.rama:hilo"]);
});

test("deshacer una rama ya abierta la cierra, salvo que tenga rangos", () => {
  const e = { abiertas: ["hilo", "forma"], ordenRamas: ["forma", "hilo"], rangos: {}, compras: [c("rama", { rama: "hilo" })] };
  const r = revertirRama(e, e.compras[0]);
  assert.deepEqual(r.cambios, { abiertas: ["forma"], ordenRamas: ["forma"] });
  assert.match(revertirRama({ ...e, rangos: { hilo: 1 } }, e.compras[0]).error, /rango/);
});

test("deshacer una naturaleza vuelve a lo que había antes", () => {
  const antes = { nats: [], natsExtra: [], oc: "x", descubierta: false };
  const compra = c("naturaleza", { tipo: "primera", antes });
  const r = revertirNaturaleza({ nats: ["katon"], oc: "y", compras: [compra] }, compra);
  assert.deepEqual(r.cambios, { nats: [], natsExtra: [], oc: "x", descubierta: false, tirarNat: null, elegirNat: null });
});

test("primero se deshace la naturaleza más reciente; las compras antiguas avisan", () => {
  const a = c("naturaleza", { tipo: "primera" }, "a"), b = c("naturaleza", { tipo: "segunda" }, "b");
  assert.match(revertirNaturaleza({ compras: [a, b] }, a).error, /reciente/);
  assert.match(revertirNaturaleza({ compras: [a] }, a).aviso, /a mano/);
});
