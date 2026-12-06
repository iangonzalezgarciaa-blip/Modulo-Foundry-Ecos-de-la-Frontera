import test from "node:test";
import assert from "node:assert/strict";
import { normalizarUnidades, asignarMiembros, quitarMiembro, resumenIniciativa } from "../scripts/unidades-combate.js";

const a = "Scene.escena1.Token.a";
const b = "Scene.escena1.Token.b";
const c = "Scene.escena1.Token.c";

test("las unidades solo aceptan UUID de tokens de escena y eliminan IDs duplicados", () => {
  const r = normalizarUnidades([{ id: "A", nombre: "  Escuadra A  ", miembros: [a, a, "Actor.npc", b] }]);
  assert.deepEqual(r[0].miembros, [a, b]);
  assert.equal(r[0].nombre, "Escuadra A");
  assert.equal(r[0].lider, a);
});

test("un token solo puede pertenecer a una unidad y al moverlo conserva una sola membresía", () => {
  const base = normalizarUnidades([
    { id: "A", nombre: "Escuadra A", miembros: [a, b] },
    { id: "B", nombre: "Escuadra B", miembros: [c] }
  ]);
  const r = asignarMiembros(base, "B", [a, c]);
  assert.deepEqual(r.find(u => u.id === "A").miembros, [b]);
  assert.deepEqual(r.find(u => u.id === "B").miembros, [c, a]);
  assert.equal(r.flatMap(u => u.miembros).filter(x => x === a).length, 1);
});

test("la normalización corrige una pertenencia duplicada entre escuadras y un líder ajeno", () => {
  const r = normalizarUnidades([
    { id: "A", nombre: "A", lider: c, miembros: [a, b] },
    { id: "B", nombre: "B", miembros: [b, c] }
  ]);
  assert.equal(r[0].lider, a);
  assert.deepEqual(r[1].miembros, [c]);
});

test("quitar al líder promueve al siguiente integrante; quitar el último deja la unidad vacía", () => {
  const base = [{ id: "A", nombre: "Escuadra A", lider: a, miembros: [a, b] }];
  const r = quitarMiembro(base, "A", a);
  assert.deepEqual(r[0].miembros, [b]);
  assert.equal(r[0].lider, b);
  const vacia = quitarMiembro(r, "A", b);
  assert.deepEqual(vacia[0].miembros, []);
  assert.equal(vacia[0].lider, "");
});

test("el resumen de iniciativa distingue pendiente, parcial, común y mixta", () => {
  assert.deepEqual(resumenIniciativa([]), { estado: "sin-combatientes", iniciativa: null, total: 0 });
  assert.deepEqual(resumenIniciativa([{ actor: {} }, { actor: {}, initiative: null }]), { estado: "pendiente", iniciativa: null, total: 2 });
  assert.deepEqual(resumenIniciativa([{ actor: {}, initiative: 15 }, { actor: {}, initiative: null }]), { estado: "parcial", iniciativa: null, total: 2, tirados: 1 });
  assert.deepEqual(resumenIniciativa([{ actor: {}, initiative: 15 }, { actor: {}, initiative: 15 }]), { estado: "comun", iniciativa: 15, total: 2 });
  assert.deepEqual(resumenIniciativa([{ actor: {}, initiative: 15 }, { actor: {}, initiative: 12 }]), { estado: "mixta", iniciativa: null, valores: [15, 12], total: 2 });
});

test("los puntos de integración del gestor y de la tarjeta mantienen sintaxis JavaScript válida", async () => {
  const { execFileSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  for (const ruta of ["../scripts/unidades-combate.js", "../scripts/panel-acciones.js", "../scripts/main.js"]) {
    execFileSync(process.execPath, ["--check", fileURLToPath(new URL(ruta, import.meta.url))], { stdio: "pipe" });
  }
});
