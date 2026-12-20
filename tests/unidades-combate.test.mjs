import test from "node:test";
import assert from "node:assert/strict";
import { normalizarUnidades, datosLiderToken, asignarMiembros, validarSeleccionEscuadra, quitarMiembros, quitarMiembro, resumenIniciativa, firmaActividadAtaque, buscarActividadAtaque, combatientesBloqueadosEnRonda, unidadesUsadasEnRonda, actorPuedeAtacar, resolverImpactoAtaque, planCierreTurnoUnidad, normalizarBusquedaEscuadra, coincideBusquedaEscuadra, validarNombreEscuadra, bonoCoordinacionEscuadra, calcularDCEscuadra, ejecutarEnSecuencia, esActualizacionSoloMovimientoToken } from "../scripts/unidades-combate.js";

const a = "Scene.escena1.Token.a";
const b = "Scene.escena1.Token.b";
const c = "Scene.escena1.Token.c";

test("el desplazamiento o giro puro de un token no requiere volver a renderizar las unidades", () => {
  assert.equal(esActualizacionSoloMovimientoToken({ x: 100, y: 200 }), true);
  assert.equal(esActualizacionSoloMovimientoToken({ x: 100, y: 200, elevation: 5, rotation: 90 }), true);
  assert.equal(esActualizacionSoloMovimientoToken({ x: 100, y: 200, hidden: true }), false);
  assert.equal(esActualizacionSoloMovimientoToken({ name: "Guardia" }), false);
  assert.equal(esActualizacionSoloMovimientoToken({}), false);
  assert.equal(esActualizacionSoloMovimientoToken(null), false);
});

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



test("la marca de líder identifica solo al token nombrado líder de su escuadra", () => {
  const unidades = [
    { id: "A", nombre: "Vanguardia", lider: a, miembros: [a, b] },
    { id: "B", nombre: "Retaguardia", lider: c, miembros: [c] }
  ];
  assert.deepEqual(datosLiderToken(unidades, a), { id: "A", nombre: "Vanguardia" });
  assert.equal(datosLiderToken(unidades, b), null);
  assert.deepEqual(datosLiderToken(unidades, c), { id: "B", nombre: "Retaguardia" });
  assert.equal(datosLiderToken(unidades, "Scene.escena1.Token.inexistente"), null);
});

test("la marca de líder se traslada al nuevo líder y desaparece del anterior", () => {
  const unidades = [{ id: "A", nombre: "Vanguardia", lider: a, miembros: [a, b] }];
  assert.equal(datosLiderToken(unidades, a)?.id, "A");
  const modificadas = unidades.map(u => ({ ...u, lider: b }));
  assert.equal(datosLiderToken(modificadas, a), null);
  assert.deepEqual(datosLiderToken(modificadas, b), { id: "A", nombre: "Vanguardia" });
});

test("la selección múltiple valida todos los tokens, elimina duplicados y rechaza una selección mixta", () => {
  const npcA = { uuid: a, name: "Guardia A", parent: { id: "escena1" }, actor: { type: "npc" } };
  const npcB = { uuid: b, name: "Guardia B", parent: { id: "escena1" }, actor: { type: "npc" } };
  const pj = { uuid: c, name: "Claudia", parent: { id: "escena1" }, actor: { type: "character" } };
  const fuera = { uuid: "Scene.otra.Token.x", name: "Otro token", parent: { id: "otra" }, actor: { type: "npc" } };
  const r = validarSeleccionEscuadra([{ document: npcA }, { document: npcB }, npcA, pj, fuera], "escena1");
  assert.deepEqual(r.docs.map(doc => doc.uuid), [a, b]);
  assert.deepEqual(r.invalidos, ["Claudia", "Otro token"]);
});

test("retirar una selección de varias escuadras promueve líderes y no deja membresías duplicadas", () => {
  const base = [
    { id: "A", nombre: "A", lider: a, miembros: [a, b] },
    { id: "B", nombre: "B", lider: c, miembros: [c] }
  ];
  const r = quitarMiembros(base, [a, c]);
  assert.deepEqual(r.find(u => u.id === "A").miembros, [b]);
  assert.equal(r.find(u => u.id === "A").lider, b);
  assert.deepEqual(r.find(u => u.id === "B").miembros, []);
  assert.equal(r.find(u => u.id === "B").lider, "");
});

test("asignar un grupo completo mueve todos sus miembros en una sola operación", () => {
  const base = [
    { id: "A", nombre: "A", lider: a, miembros: [a, b] },
    { id: "B", nombre: "B", lider: c, miembros: [c] },
    { id: "C", nombre: "C", miembros: [] }
  ];
  const seleccion = validarSeleccionEscuadra([
    { document: { uuid: a, parent: { id: "escena1" }, actor: { type: "npc" } } },
    { document: { uuid: b, parent: { id: "escena1" }, actor: { type: "npc" } } },
    { document: { uuid: c, parent: { id: "escena1" }, actor: { type: "npc" } } }
  ], "escena1");
  const r = asignarMiembros(base, "C", seleccion.docs.map(doc => doc.uuid));
  assert.deepEqual(r.find(u => u.id === "A").miembros, []);
  assert.deepEqual(r.find(u => u.id === "B").miembros, []);
  assert.deepEqual(r.find(u => u.id === "C").miembros, [a, b, c]);
  assert.equal(r.flatMap(u => u.miembros).length, 3);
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


test("la firma de ataque usa datos estables y no IDs internos que cambian entre copias", () => {
  const a1 = { type: "weapon", name: "Arco largo" };
  const a2 = { type: "weapon", name: "arco largo" };
  const x1 = { type: "attack", name: "Disparo" };
  const x2 = { type: "attack", name: "disparo" };
  assert.equal(firmaActividadAtaque(a1, x1), firmaActividadAtaque(a2, x2));
});

test("la actividad homóloga se encuentra por tipo y nombre y rechaza duplicados ambiguos", () => {
  const actividad = { type: "attack", name: "Disparo" };
  const actor = { items: [
    { type: "weapon", name: "Arco largo", system: { activities: [actividad] } },
    { type: "equipment", name: "Flechas", system: { activities: [] } }
  ] };
  const ref = { tipoItem: "weapon", nombreItem: "Arco largo", nombreActividad: "Disparo" };
  assert.equal(buscarActividadAtaque(actor, ref), actividad);
  actor.items.push({ type: "weapon", name: "Arco largo", system: { activities: [{ type: "attack", name: "Disparo" }] } });
  assert.equal(buscarActividadAtaque(actor, ref), null);
});

test("los bloqueos de orden colectiva son independientes por ronda", () => {
  const flags = { "4": ["combatant-a", "combatant-b"], "5": ["combatant-c"] };
  assert.deepEqual([...combatientesBloqueadosEnRonda(flags, 4)], ["combatant-a", "combatant-b"]);
  assert.deepEqual([...unidadesUsadasEnRonda({ "4": ["A"], "5": ["B"] }, 5)], ["B"]);
  assert.equal(combatientesBloqueadosEnRonda(flags, 6).size, 0);
});


test("los integrantes incapacitados, muertos o a 0 PG no reciben una orden de ataque", () => {
  const vivo = { type: "npc", system: { attributes: { hp: { value: 8 } } }, statuses: { has: () => false } };
  assert.equal(actorPuedeAtacar(vivo), true);
  assert.equal(actorPuedeAtacar({ ...vivo, system: { attributes: { hp: { value: 0 } } } }), false);
  assert.equal(actorPuedeAtacar({ ...vivo, statuses: { has: id => id === "stunned" } }), false);
  assert.equal(actorPuedeAtacar({ ...vivo, statuses: { has: id => id === "incapacitated" } }), false);
  assert.equal(actorPuedeAtacar({ ...vivo, type: "character" }), false);
});


test("la cobertura total impide que un ataque impacte incluso con 20 natural", () => {
  assert.deepEqual(
    resolverImpactoAtaque({ total: 30, natural: 20, ca: null, coberturaTotal: true }),
    { ca: null, impacta: false, critico: false }
  );
});

test("el ataque colectivo utiliza la CA del sistema cuando está disponible", () => {
  assert.deepEqual(
    resolverImpactoAtaque({ total: 17, natural: 12, ca: 16 }),
    { ca: 16, impacta: true, critico: false }
  );
  assert.deepEqual(
    resolverImpactoAtaque({ total: 17, natural: 12, ca: 18 }),
    { ca: 18, impacta: false, critico: false }
  );
});


test("cerrar una escuadra salta solo sus turnos contiguos cuando todos gastaron la Acción", () => {
  const c1 = { id: "c1", actor: { type: "npc", statuses: { has: () => false } } };
  const c2 = { id: "c2", actor: { type: "npc", statuses: { has: () => false } } };
  const otro = { id: "otro", actor: { type: "npc", statuses: { has: () => false } } };
  const plan = planCierreTurnoUnidad({
    turns: [c1, c2, otro], combatientes: [c1, c2], combatienteActual: "c1",
    turnos: { c1: { ronda: 3, accion: true }, c2: { ronda: 3, accion: true } }, ronda: 3
  });
  assert.equal(plan.ok, true);
  assert.equal(plan.siguienteTurno, 2);
  assert.equal(plan.saltar, 1);
});

test("el cierre no salta criaturas ajenas intercaladas ni permite comenzar desde un miembro posterior", () => {
  const c1 = { id: "c1", actor: { type: "npc", statuses: { has: () => false } } };
  const c2 = { id: "c2", actor: { type: "npc", statuses: { has: () => false } } };
  const otro = { id: "otro", actor: { type: "npc", statuses: { has: () => false } } };
  const turnos = { c1: { ronda: 3, accion: true }, c2: { ronda: 3, accion: true } };
  assert.deepEqual(
    planCierreTurnoUnidad({ turns: [c1, otro, c2], combatientes: [c1, c2], combatienteActual: "c1", turnos, ronda: 3 }),
    { ok: false, motivo: "intercalada" }
  );
  assert.equal(
    planCierreTurnoUnidad({ turns: [c1, c2, otro], combatientes: [c1, c2], combatienteActual: "c2", turnos, ronda: 3 }).motivo,
    "inicio"
  );
});

test("el cierre exige Acciones gastadas o incapacitación; no puede saltar turnos pendientes", () => {
  const c1 = { id: "c1", actor: { type: "npc", statuses: { has: () => false } } };
  const c2 = { id: "c2", actor: { type: "npc", statuses: { has: () => false } } };
  const otro = { id: "otro", actor: { type: "npc", statuses: { has: () => false } } };
  const pendiente = planCierreTurnoUnidad({
    turns: [c1, c2, otro], combatientes: [c1, c2], combatienteActual: "c1",
    turnos: { c1: { ronda: 3, accion: true } }, ronda: 3
  });
  assert.deepEqual(pendiente, { ok: false, motivo: "acciones", pendientes: ["c2"] });
  c2.actor.statuses.has = id => id === "stunned";
  const incapacitado = planCierreTurnoUnidad({
    turns: [c1, c2, otro], combatientes: [c1, c2], combatienteActual: "c1",
    turnos: { c1: { ronda: 3, accion: true } }, ronda: 3
  });
  assert.equal(incapacitado.ok, true);
});

test("si la escuadra está al final del orden, el atajo no cambia de ronda por su cuenta", () => {
  const c1 = { id: "c1", actor: { type: "npc", statuses: { has: () => false } } };
  const c2 = { id: "c2", actor: { type: "npc", statuses: { has: () => false } } };
  assert.deepEqual(
    planCierreTurnoUnidad({
      turns: [c1, c2], combatientes: [c1, c2], combatienteActual: "c1",
      turnos: { c1: { ronda: 3, accion: true }, c2: { ronda: 3, accion: true } }, ronda: 3
    }),
    { ok: false, motivo: "final" }
  );
});

test("los puntos de integración del gestor y de la tarjeta mantienen sintaxis JavaScript válida", async () => {
  const { execFileSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  for (const ruta of ["../scripts/unidades-combate.js", "../scripts/panel-acciones.js", "../scripts/deshacer.js", "../scripts/turno-tracker.js", "../scripts/main.js"]) {
    execFileSync(process.execPath, ["--check", fileURLToPath(new URL(ruta, import.meta.url))], { stdio: "pipe" });
  }
});


test("la búsqueda del gestor ignora tildes y encuentra nombres de integrantes", () => {
  const unidad = { id: "A", nombre: "Vanguardia Áurea" };
  assert.equal(normalizarBusquedaEscuadra("  VANGUARDÍA  "), "vanguardia");
  assert.equal(coincideBusquedaEscuadra(unidad, "aurea"), true);
  assert.equal(coincideBusquedaEscuadra(unidad, "nara", ["Nárah, exploradora"]), true);
  assert.equal(coincideBusquedaEscuadra(unidad, "hechicero", ["Nárah, exploradora"]), false);
  assert.equal(coincideBusquedaEscuadra(unidad, "   "), true);
});

test("renombrar escuadras rechaza nombres vacíos y duplicados sin distinguir tildes", () => {
  const unidades = [
    { id: "A", nombre: "Vanguardia Áurea" },
    { id: "B", nombre: "Retaguardia" }
  ];
  assert.deepEqual(validarNombreEscuadra(unidades, "B", "  Vanguardia Aurea  "), {
    ok: false, motivo: "duplicado", nombre: "Vanguardia Aurea"
  });
  assert.equal(validarNombreEscuadra(unidades, "B", "   ").motivo, "vacio");
  assert.deepEqual(validarNombreEscuadra(unidades, "A", "  Vanguardia nueva  "), {
    ok: true, motivo: null, nombre: "Vanguardia nueva"
  });
  assert.equal(validarNombreEscuadra(unidades, "A", "x".repeat(80)).nombre.length, 60);
});

test("la coordinación suma +1 por pareja y nunca supera +3", () => {
  assert.equal(bonoCoordinacionEscuadra(0), 0);
  assert.equal(bonoCoordinacionEscuadra(1), 0);
  assert.equal(bonoCoordinacionEscuadra(2), 1);
  assert.equal(bonoCoordinacionEscuadra(4), 2);
  assert.equal(bonoCoordinacionEscuadra(6), 3);
  assert.equal(bonoCoordinacionEscuadra(12), 3);
});

test("el efecto de área calcula CD con el atributo del líder y usa otra característica para la salvación", () => {
  const lider = {
    system: {
      attributes: { prof: 3, spellcasting: "int" },
      abilities: { int: { mod: 4 }, dex: { mod: 1 }, str: { mod: 2 } }
    }
  };
  const actividad = { attack: { ability: "int" }, item: { type: "spell", system: {} } };
  const cd = calcularDCEscuadra(lider, actividad, 4, "dex");
  assert.deepEqual(cd, { ability: "dex", dcAbility: "int", prof: 3, mod: 4, bono: 2, dc: 17 });
});

test("la secuencia no inicia el segundo ataque hasta que termina la primera ventana de reacción", async () => {
  const eventos = [];
  let abrirVentana;
  const ventana = new Promise(resolve => { abrirVentana = resolve; });
  const trabajo = ejecutarEnSecuencia([1, 2], async n => {
    eventos.push("inicio-" + n);
    if (n === 1) await ventana;
    eventos.push("fin-" + n);
    return n * 10;
  });
  await Promise.resolve();
  assert.deepEqual(eventos, ["inicio-1"]);
  abrirVentana();
  assert.deepEqual(await trabajo, [10, 20]);
  assert.deepEqual(eventos, ["inicio-1", "fin-1", "inicio-2", "fin-2"]);
});

test("la secuencia puede detener nuevos ataques cuando una resolución invalida el siguiente paso", async () => {
  const vistos = [];
  const r = await ejecutarEnSecuencia([1, 2, 3], async n => {
    vistos.push(n);
    return n;
  }, (_n, _i, anteriores) => anteriores.length < 2);
  assert.deepEqual(r, [1, 2]);
  assert.deepEqual(vistos, [1, 2]);
});
