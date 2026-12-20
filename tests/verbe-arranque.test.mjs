import test from "node:test";
import assert from "node:assert/strict";
import { actoresVerbeAlInicio } from "../scripts/verbe-arranque.js";

test("la pasada de arranque combina fichas persistentes y tokens sintéticos no vinculados", () => {
  const claudia = { uuid: "Actor.claudia", name: "Claudia" };
  const guardia = { uuid: "Scene.valle.Token.guardia.Actor", name: "Guardia sintética" };
  const vinculado = { uuid: "Actor.guardian", name: "Guardia vinculada" };
  const resultado = actoresVerbeAlInicio(
    [claudia, vinculado],
    [
      { tokens: [
        { actorLink: false, actor: guardia },
        { actorLink: true, actor: vinculado },
        { actorLink: false, actor: null }
      ] }
    ]
  );
  assert.deepEqual(resultado, [
    { actor: claudia, esMundo: true },
    { actor: vinculado, esMundo: true },
    { actor: guardia, esMundo: false }
  ]);
});

test("la pasada evita duplicar una ficha por UUID sin confundir tokens sintéticos", () => {
  const npc = { uuid: "Actor.npc", name: "PNJ" };
  const sintetico = { uuid: "Scene.a.Token.x.Actor", name: "Token no vinculado" };
  const resultado = actoresVerbeAlInicio(
    [npc],
    [
      { tokens: [{ actorLink: false, actor: sintetico }] },
      { tokens: [{ actorLink: false, actor: sintetico }] }
    ]
  );
  assert.equal(resultado.length, 2);
  assert.equal(resultado[0].esMundo, true);
  assert.equal(resultado[1].esMundo, false);
});

test("no incluye escenas o tokens sin Actor sintético", () => {
  assert.deepEqual(actoresVerbeAlInicio([], [{ tokens: [{ actorLink: false }, null] }]), []);
});
