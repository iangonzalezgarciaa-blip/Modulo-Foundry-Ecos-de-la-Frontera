import test from "node:test";
import assert from "node:assert/strict";
import { esActorSeleccionado, esTokenSeleccionado, esActualizacionRelevanteToken } from "../scripts/panel-acciones.js";

test("el panel reconoce al actor seleccionado por referencia o ID", () => {
  const actor = { id: "actor-1", uuid: "Actor.actor-1" };
  assert.equal(esActorSeleccionado(actor, actor), true);
  assert.equal(esActorSeleccionado({ id: "actor-1", uuid: "Actor.actor-1" }, actor), true);
  assert.equal(esActorSeleccionado({ id: "actor-2", uuid: "Actor.actor-2" }, actor), false);
  assert.equal(esActorSeleccionado(null, actor), false);
});

test("el panel solo reacciona a la ficha-token realmente seleccionada", () => {
  const seleccionado = { uuid: "Scene.escena.Token.seleccionado" };
  assert.equal(esTokenSeleccionado(seleccionado, seleccionado), true);
  assert.equal(esTokenSeleccionado({ document: { uuid: seleccionado.uuid } }, seleccionado), true);
  assert.equal(esTokenSeleccionado({ uuid: "Scene.escena.Token.otro" }, seleccionado), false);
  assert.equal(esTokenSeleccionado(null, seleccionado), false);
});

test("mover o girar un token no obliga a repintar el panel", () => {
  assert.equal(esActualizacionRelevanteToken({ x: 120, y: 250 }), false);
  assert.equal(esActualizacionRelevanteToken({ elevation: 5, rotation: 90 }), false);
  assert.equal(esActualizacionRelevanteToken({ x: 120, y: 250, hidden: true }), true);
  assert.equal(esActualizacionRelevanteToken({ "flags.ecos-frontera.unidadesCombate": ["unidad-1"] }), true);
  assert.equal(esActualizacionRelevanteToken({}), false);
  assert.equal(esActualizacionRelevanteToken(null), false);
});
