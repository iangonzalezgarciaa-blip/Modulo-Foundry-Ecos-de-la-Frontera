import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizarAngulo, diferenciaAngular, zonaPorAngulo, zonaEntreTokens, rotacionOrientacion, girarMirada, manejarRuedaMirada,
  penalizacionPorZona, aplicarPenalizacionOrientacion, fijarObjetivo, buscarPosicionInterponerse,
  puedeFijarObjetivoLocal, puedeOrientarTokenConT, tokensOrientablesConT, orientarTokensControladosConT,
  dibujarMarcaOrientacion, sincronizarPosicionesMarcasOrientacion, limpiarMarcasOrientacion
} from "../scripts/orientacion-token.js";

const grid = { size: 100, sizeX: 100, sizeY: 100, distance: 5, isHexagonal: false };
const defensor = { x: 0, y: 0, width: 1, height: 1, rotation: 0 };
const alFrente = { x: 0, y: 100, width: 1, height: 1, rotation: 0 };
const alFlanco = { x: 100, y: 0, width: 1, height: 1, rotation: 0 };
const aEspaldas = { x: 0, y: -100, width: 1, height: 1, rotation: 0 };

test("normaliza ángulos y calcula diferencias circulares", () => {
  assert.equal(normalizarAngulo(-10), 350);
  assert.equal(normalizarAngulo(725), 5);
  assert.equal(diferenciaAngular(350, 10), -20);
});


test("la mirada guardada prevalece sobre la rotación visual y gira en pasos sin mover la miniatura", async () => {
  const doc = {
    rotation: 90, flags: {},
    async update(changes) {
      this.flags["ecos-frontera"] ??= {};
      this.flags["ecos-frontera"].orientacionMirada = changes["flags.ecos-frontera.orientacionMirada"];
      return true;
    }
  };
  assert.equal(rotacionOrientacion(doc), 90, "sin una mirada guardada conserva la orientación anterior");
  assert.equal(await girarMirada(doc, -1), 105);
  assert.equal(doc.rotation, 90, "no rota el arte del token");
  assert.equal(rotacionOrientacion(doc), 105);
  assert.equal(await girarMirada(doc, 1), 90);
  assert.equal(doc.rotation, 90);
});

test("la mirada independiente determina frente, flanco y espalda", () => {
  const girado = { ...defensor, rotation: 0, flags: { "ecos-frontera": { orientacionMirada: 180 } } };
  assert.equal(zonaEntreTokens(girado, aEspaldas, { grid }), "frente");
  assert.equal(zonaEntreTokens(girado, alFrente, { grid }), "espalda");
});

test("Ctrl + rueda gira la mirada del token bajo el cursor con coordenadas Pixi y sin tocar la miniatura", async () => {
  const anterior = { canvas: globalThis.canvas, game: globalThis.game, PIXI: globalThis.PIXI };
  const doc = {
    x: 10, y: 20, rotation: 90,
    flags: { "ecos-frontera": { orientacionMirada: 30 } },
    canUserModify: (user, action) => user?.id === "jugador" && action === "update",
    async update(changes) {
      this.flags["ecos-frontera"].orientacionMirada = changes["flags.ecos-frontera.orientacionMirada"];
      return true;
    }
  };
  const token = { document: doc, bounds: { contains: (x, y) => x === 80 && y === 60 } };
  let mapeado = null;
  const renderer = { events: { mapPositionToPoint(point, x, y) {
    mapeado = { x, y };
    point.x = x - 20;
    point.y = y - 30;
  } } };
  globalThis.canvas = { app: { renderer }, stage: { toLocal: point => point }, tokens: { controlled: [token] } };
  globalThis.PIXI = { Point: class { constructor() { this.x = 0; this.y = 0; } } };
  globalThis.game = { user: { id: "jugador" }, settings: { get: () => true } };
  try {
    const consumido = { prevented: false, stopped: false, immediate: false };
    manejarRuedaMirada({
      ctrlKey: true, deltaY: -100, clientX: 100, clientY: 90,
      preventDefault() { consumido.prevented = true; },
      stopPropagation() { consumido.stopped = true; },
      stopImmediatePropagation() { consumido.immediate = true; }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(mapeado, { x: 100, y: 90 });
    assert.deepEqual(consumido, { prevented: true, stopped: true, immediate: true });
    assert.equal(doc.flags["ecos-frontera"].orientacionMirada, 45);
    assert.equal(doc.rotation, 90, "la miniatura conserva su rotación visual");
    assert.equal(doc.x, 10);
    assert.equal(doc.y, 20);

    const fuera = { prevented: false, stopped: false, immediate: false };
    manejarRuedaMirada({
      ctrlKey: true, deltaY: -1, clientX: 5, clientY: 5,
      preventDefault() { fuera.prevented = true; },
      stopPropagation() { fuera.stopped = true; },
      stopImmediatePropagation() { fuera.immediate = true; }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(fuera, { prevented: false, stopped: false, immediate: false },
      "no captura la rueda si el cursor está fuera del token");
  } finally {
    for (const [key, value] of Object.entries(anterior)) {
      if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
    }
  }
});

test("al pulsar T, todos los tokens controlados y editables miran al objetivo", async () => {
  const usuario = { id: "jugador-1", isGM: false };
  const objetivo = { uuid: "Scene.escena.Token.objetivo", x: 500, y: 500, width: 1, height: 1 };
  const docs = Array.from({ length: 10 }, (_, i) => ({
    id: `token-${i}`,
    uuid: `Scene.escena.Token.${i}`,
    x: i * 100, y: 0, width: 1, height: 1,
    actor: { activeOwner: { id: usuario.id }, isOwner: true },
    canUserModify: () => true,
    rotation: 90,
    cambios: null,
    async update(changes, options) { this.cambios = { changes, options }; return true; }
  }));
  const noPropietario = {
    id: "ajeno", uuid: "Scene.escena.Token.ajeno", x: 0, y: 100, width: 1, height: 1,
    actor: { activeOwner: { id: "otro-jugador" }, isOwner: false },
    canUserModify: () => false,
    async update() { throw new Error("no debe girar un token ajeno"); }
  };
  const grid = { size: 100, sizeX: 100, sizeY: 100 };
  const controlados = [...docs, objetivo, docs[0], noPropietario];
  assert.equal(puedeOrientarTokenConT(docs[0], usuario), true);
  assert.equal(puedeOrientarTokenConT(noPropietario, usuario), false);
  assert.equal(tokensOrientablesConT(controlados, objetivo, usuario).length, 10);
  const orientados = await orientarTokensControladosConT(controlados, objetivo, usuario, { grid });
  assert.equal(orientados.length, 10);
  for (const [i, doc] of docs.entries()) {
    const bearing = Math.atan2(550 - 50, 550 - (i * 100 + 50)) * 180 / Math.PI;
    const esperado = ((bearing - 90) % 360 + 360) % 360;
    assert.equal(doc.cambios.changes["flags.ecos-frontera.orientacionMirada"], esperado,
      "la mirada queda calculada desde el centro de cada token al centro del objetivo");
    assert.equal(doc.cambios.changes.rotation, undefined, "no gira la imagen de la miniatura");
    assert.equal(doc.cambios.changes.x, undefined);
    assert.equal(doc.cambios.changes.y, undefined);
    assert.equal(doc.cambios.options.ecosOrientacion, true);
  }
});

test("el DM puede orientar todos los tokens que seleccionó y T no gira el propio objetivo", () => {
  const gm = { id: "gm", isGM: true };
  const token = { uuid: "token-1", actor: { hasPlayerOwner: true } };
  const objetivo = { uuid: "objetivo", actor: {} };
  assert.equal(puedeOrientarTokenConT(token, gm), true);
  assert.deepEqual(tokensOrientablesConT([token, objetivo], objetivo, gm), [token]);
});

test("la cuadrícula cuadrada distingue frente, flanco y espalda", () => {
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 90 }), "frente");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 22.5 }), "frente");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 157.5 }), "frente");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 22.4 }), "flanco");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 22.6 }), "frente");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 337.5 }), "espalda");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 337.4 }), "espalda");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 337.6 }), "flanco");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 0 }), "flanco");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 180 }), "flanco");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 270 }), "espalda");
  assert.equal(zonaEntreTokens(defensor, alFrente, { grid }), "frente");
  assert.equal(zonaEntreTokens(defensor, alFlanco, { grid }), "flanco");
  assert.equal(zonaEntreTokens(defensor, aEspaldas, { grid }), "espalda");
});

test("la cuadrícula hexagonal usa una dirección frontal, cuatro flancos y una trasera", () => {
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 90, hexagonal: true }), "frente");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 30, hexagonal: true }), "flanco");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 150, hexagonal: true }), "flanco");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 210, hexagonal: true }), "flanco");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 330, hexagonal: true }), "flanco");
  assert.equal(zonaPorAngulo({ rotacion: 0, bearing: 270, hexagonal: true }), "espalda");
});

test("el frente no penaliza; flanco y espalda facilitan el ataque al reducir la defensa", () => {
  assert.equal(penalizacionPorZona("frente"), 0);
  assert.equal(penalizacionPorZona("flanco"), 2);
  assert.equal(penalizacionPorZona("espalda"), 5);
  const frontRoll = { parts: [] };
  const flankRoll = { parts: [] };
  const backRoll = { parts: [] };
  assert.deepEqual(aplicarPenalizacionOrientacion(frontRoll, defensor, alFrente, { grid }), { zona: "frente", penalizacion: 0 });
  assert.deepEqual(aplicarPenalizacionOrientacion(flankRoll, defensor, alFlanco, { grid }), { zona: "flanco", penalizacion: 2 });
  assert.deepEqual(aplicarPenalizacionOrientacion(backRoll, defensor, aEspaldas, { grid }), { zona: "espalda", penalizacion: 5 });
  assert.deepEqual(frontRoll.parts, []);
  assert.deepEqual(flankRoll.parts, ["2"], "atacar desde flanco debe sumar +2, no restar");
  assert.deepEqual(backRoll.parts, ["5"], "atacar desde espalda debe sumar +5, no restar");
});

test("fijar la mirada actualiza el sector independiente; no rota ni mueve la miniatura", async () => {
  let actualizacion = null;
  const token = {
    x: 10, y: 20, width: 1, height: 1, uuid: "Scene.scene.Token.defensor",
    update: async cambios => { actualizacion = cambios; return true; }
  };
  const objetivo = { x: 110, y: 20, width: 1, height: 1, uuid: "Scene.scene.Token.objetivo" };
  assert.equal(await fijarObjetivo(token, objetivo), true);
  assert.equal(actualizacion.rotation, undefined, "el token visual permanece sin giro");
  assert.equal(actualizacion["flags.ecos-frontera.orientacionMirada"], 270);
  assert.equal(actualizacion.x, undefined);
  assert.equal(actualizacion.y, undefined);
  assert.equal(actualizacion["flags.ecos-frontera.objetivoFijado"], objetivo.uuid);
});

test("no permite orientar un token hacia sí mismo ni hacia un objetivo sin identidad", async () => {
  const token = { x: 0, y: 0, uuid: "same", update: async () => { throw new Error("no debe actualizar"); } };
  assert.equal(await fijarObjetivo(token, { x: 0, y: 0, uuid: "same" }), false);
  assert.equal(await fijarObjetivo(token, { x: 0, y: 0 }), false);
});


test("Interponerse encuentra una celda libre adyacente en la geometría nativa de la cuadrícula", async () => {
  const grid = {
    size: 100, distance: 5,
    getOffset: () => ({ i: 0, j: 0 }),
    getAdjacentOffsets: () => [{ i: 1, j: 0 }, { i: -1, j: 0 }, { i: 0, j: 1 }],
    getCenterPoint: offset => ({ x: 150 + offset.i * 100, y: 150 + offset.j * 100 }),
    measurePath: points => ({ distance: Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y) / 100 * 5 })
  };
  const atacante = { x: 100, y: 100, width: 1, height: 1, uuid: "atacante" };
  const interponedor = { x: 0, y: 0, width: 1, height: 1, uuid: "interponedor" };
  const posicion = await buscarPosicionInterponerse(interponedor, atacante, { grid, tokens: [], movimiento: 30 });
  assert.ok(posicion);
  assert.ok(posicion.coste <= 30);
  assert.equal(Number.isFinite(posicion.x), true);
  assert.equal(Number.isFinite(posicion.y), true);
});


test("fijar objetivo guarda la identidad de combate, combatiente y turno", async () => {
  let actualizacion = null;
  const token = {
    id: "token-pj", actor: {}, x: 10, y: 20, width: 1, height: 1,
    uuid: "Scene.scene.Token.pj",
    update: async cambios => { actualizacion = cambios; return true; }
  };
  const objetivo = {
    x: 110, y: 20, width: 1, height: 1,
    uuid: "Scene.scene.Token.objetivo"
  };
  const combat = { id: "combat-42", started: true, round: 3, turn: 2 };
  const combatant = { id: "combatant-pj", tokenId: "token-pj", actor: token.actor };
  assert.equal(await fijarObjetivo(token, objetivo, { combat, combatant }), true);
  assert.deepEqual(actualizacion["flags.ecos-frontera.objetivoFijadoTurno"], {
    targetUuid: objetivo.uuid,
    combatId: "combat-42",
    combatantId: "combatant-pj",
    turnStamp: "combat-42:3:2:combatant-pj",
    reaction: false
  });
});

test("solo fija automáticamente el objetivo desde el cliente que controla el combatiente", async () => {
  const jugador = { id: "player-1", hasPlayerOwner: true, activeOwner: { id: "player-1" }, isOwner: true };
  const npc = { id: "npc-1", hasPlayerOwner: false, isOwner: true };
  const jugadorDormido = { id: "player-2", hasPlayerOwner: true, isOwner: true };
  assert.equal(puedeFijarObjetivoLocal(jugador, { id: "player-1", isGM: false }), true);
  assert.equal(puedeFijarObjetivoLocal(jugador, { id: "gm-1", isGM: true }), false);
  assert.equal(puedeFijarObjetivoLocal(npc, { id: "gm-1", isGM: true }), true);
  assert.equal(puedeFijarObjetivoLocal(jugadorDormido, { id: "gm-1", isGM: true }), false);
});


test("Interponerse prioriza el coste real de ruta sobre la distancia geométrica", async () => {
  const grid = {
    size: 100, sizeX: 100, sizeY: 100, distance: 5,
    getOffset: () => ({ i: 0, j: 0 }),
    getAdjacentOffsets: () => [{ i: 1, j: 0 }],
    getCenterPoint: offset => ({ x: 50 + offset.i * 100, y: 50 + offset.j * 100 })
  };
  const amenaza = { x: 0, y: 0, width: 1, height: 1, uuid: "amenaza" };
  const tokenDoc = { x: 200, y: 0, width: 1, height: 1, uuid: "protegido", elevation: 0 };
  const ruta = [{ x: 200, y: 0, elevation: 0 }, { x: 100, y: 0, elevation: 0 }];
  const placeable = {
    document: tokenDoc,
    findMovementPath: () => ({ promise: Promise.resolve(ruta) }),
    createTerrainMovementPath: waypoints => waypoints,
    measureMovementPath: () => ({ distance: 5, cost: 15 })
  };
  assert.equal(await buscarPosicionInterponerse(tokenDoc, amenaza, {
    grid, tokens: [placeable], movimiento: 10, token: placeable
  }), null, "15 ft reales no caben en 10 aunque la distancia sea 5");
  const posible = await buscarPosicionInterponerse(tokenDoc, amenaza, {
    grid, tokens: [placeable], movimiento: 20, token: placeable
  });
  assert.equal(posible.coste, 15);
  assert.deepEqual(posible.ruta, ruta);
});

test("Interponerse rechaza rutas parciales que no alcanzan la casilla destino", async () => {
  const grid = {
    size: 100, sizeX: 100, sizeY: 100, distance: 5,
    getOffset: () => ({ i: 0, j: 0 }),
    getAdjacentOffsets: () => [{ i: 1, j: 0 }],
    getCenterPoint: offset => ({ x: 50 + offset.i * 100, y: 50 + offset.j * 100 })
  };
  const amenaza = { x: 0, y: 0, width: 1, height: 1, uuid: "amenaza" };
  const tokenDoc = { x: 200, y: 0, width: 1, height: 1, uuid: "protegido", elevation: 0 };
  const parcial = [{ x: 200, y: 0, elevation: 0 }, { x: 150, y: 0, elevation: 0 }];
  const placeable = { document: tokenDoc, findMovementPath: () => ({ promise: Promise.resolve(parcial) }) };
  assert.equal(await buscarPosicionInterponerse(tokenDoc, amenaza, {
    grid, tokens: [placeable], movimiento: 30, token: placeable
  }), null);
});

test("Interponerse encuentra una posición libre para un token 2x2 sin solapar al atacante", async () => {
  const grid = {
    size: 100, sizeX: 100, sizeY: 100, distance: 5,
    getOffset: () => ({ i: 0, j: 0 }),
    getAdjacentOffsets: () => [{ i: 1, j: 0 }],
    getCenterPoint: offset => ({ x: 50 + offset.i * 100, y: 50 + offset.j * 100 })
  };
  const amenaza = { x: 0, y: 0, width: 1, height: 1, uuid: "amenaza" };
  const tokenDoc = { x: 200, y: 0, width: 2, height: 2, uuid: "protegido-grande", elevation: 0 };
  const posicion = await buscarPosicionInterponerse(tokenDoc, amenaza, {
    grid, tokens: [], movimiento: 30
  });
  assert.ok(posicion);
  assert.equal(posicion.x, 100);
  assert.equal(posicion.y, 0);
});


test("Interponerse permite a un token Grande ocupar el lado libre sin solapar al atacante", async () => {
  const grid = {
    size: 100, sizeX: 100, sizeY: 100, distance: 5,
    getOffset: () => ({ i: 0, j: 0 }),
    getAdjacentOffsets: () => [{ i: 1, j: 0 }],
    getCenterPoint: offset => ({ x: 50 + offset.i * 100, y: 50 + offset.j * 100 }),
    getTopLeftPoint: offset => ({ x: offset.i * 100, y: offset.j * 100 })
  };
  const amenaza = { x: 0, y: 0, width: 1, height: 1, uuid: "amenaza-grande-test" };
  const tokenDoc = { x: -200, y: 0, width: 2, height: 2, uuid: "guardián-grande", elevation: 0 };
  const ruta = [{ x: -200, y: 0, elevation: 0 }, { x: 100, y: 0, elevation: 0 }];
  const placeable = {
    document: tokenDoc,
    findMovementPath: () => ({ promise: Promise.resolve(ruta) }),
    measureMovementPath: () => ({ cost: 15, distance: 15 })
  };
  const posicion = await buscarPosicionInterponerse(tokenDoc, amenaza, {
    grid, tokens: [placeable], movimiento: 20, token: placeable
  });
  assert.ok(posicion);
  assert.equal(posicion.x, 100);
  assert.equal(posicion.y, 0);
  assert.equal(posicion.coste, 15);
});


class MockCanvasContainer {
  constructor(name) { this.name = name; this.children = []; }
  addChild(child) {
    child.parent?.removeChild?.(child);
    this.children.push(child);
    child.parent = this;
    return child;
  }
  removeChild(child) {
    const index = this.children.indexOf(child);
    if (index >= 0) this.children.splice(index, 1);
    if (child.parent === this) child.parent = null;
    return child;
  }
}
class MockOrientationGraphics {
  constructor() {
    this.parent = null;
    this.destroyed = false;
    this.visible = true;
    this.arcs = [];
    this.commands = [];
    this.position = { set: (x, y) => { this.x = x; this.y = y; } };
  }
  clear() { this.arcs = []; this.commands = []; return this; }
  lineStyle(...args) { this.lastLineStyle = args; this.commands.push(["lineStyle", ...args]); return this; }
  arc(...args) { this.arcs.push(args); this.commands.push(["arc", ...args]); return this; }
  moveTo(...args) { this.lastMoveTo = args; this.commands.push(["moveTo", ...args]); return this; }
  lineTo(...args) { this.lastLineTo = args; this.commands.push(["lineTo", ...args]); return this; }
  destroy() {
    this.parent?.removeChild?.(this);
    this.destroyed = true;
  }
}
function withOrientationGlobals(values, callback) {
  const previous = new Map();
  for (const [key, value] of Object.entries(values)) {
    previous.set(key, { exists: Object.prototype.hasOwnProperty.call(globalThis, key), value: globalThis[key] });
    globalThis[key] = value;
  }
  try { return callback(); }
  finally {
    for (const [key, old] of previous) {
      if (old.exists) globalThis[key] = old.value;
      else delete globalThis[key];
    }
  }
}

test("las marcas de orientación usan ControlsLayer y nunca contaminan TokenLayer5e", () => {
  const tokenLayer = new MockCanvasContainer("TokenLayer5e");
  const controlsLayer = new MockCanvasContainer("ControlsLayer");
  const token = {
    x: 125, y: 240, w: 100, h: 80, visible: true,
    document: { uuid: "Scene.escena.Token.marcado", rotation: 90 }
  };
  tokenLayer.addChild(token);
  tokenLayer.placeables = [token];
  const game = { settings: { get: (_module, key) => ({
    orientacionCombate: true, marcasOrientacion: true
  })[key] } };
  const canvas = {
    tokens: tokenLayer,
    interface: { layers: { controls: controlsLayer } },
    grid: { isHexagonal: false }
  };

  withOrientationGlobals({ game, canvas, PIXI: { Graphics: MockOrientationGraphics } }, () => {
    dibujarMarcaOrientacion(token);
    const graphics = token.ecosOrientacion;
    assert.ok(graphics, "crea el gráfico de orientación");
    assert.equal(graphics.parent, controlsLayer, "el gráfico pertenece a ControlsLayer");
    assert.deepEqual(tokenLayer.children, [token], "TokenLayer5e conserva exclusivamente el token");
    assert.equal(controlsLayer.children.length, 1);
    assert.equal(graphics.x, 125);
    assert.equal(graphics.y, 240);
    assert.deepEqual(graphics.arcs[0].slice(0, 2), [50, 40],
      "la geometría usa el centro local del token, no coordenadas globales duplicadas");
    assert.ok(Math.abs(graphics.arcs[0][2] - 48.45) < 1e-9,
      "el anillo queda separado del borde del token");
    const indicesArco = graphics.commands.map((c, i) => c[0] === "arc" ? i : -1).filter(i => i >= 0);
    assert.equal(indicesArco.length, graphics.arcs.length);
    assert.ok(indicesArco.every(i => graphics.commands[i - 1]?.[0] === "moveTo"),
      "cada arco empieza una subruta: no hay cuerdas que atraviesen el retrato");
    const flecha = graphics.commands.slice(-3);
    assert.deepEqual(flecha.map(c => c[0]), ["moveTo", "lineTo", "lineTo"],
      "la dirección se representa con una punta exterior");
    assert.ok(flecha.every(c => Math.hypot(c[1] - 50, c[2] - 40) >= 51.4),
      "ningún punto de la flecha invade la ilustración del token");

    // El ticker acompaña el token durante el arrastre sin dejar una copia en su posición anterior.
    const geometriaInicial = JSON.stringify(graphics.arcs);
    const placeablesOriginales = tokenLayer.placeables;
    let lecturasDePlaceables = 0;
    Object.defineProperty(tokenLayer, "placeables", {
      configurable: true,
      get() { lecturasDePlaceables++; return placeablesOriginales; }
    });
    token.x = 310;
    token.y = 75;
    sincronizarPosicionesMarcasOrientacion();
    assert.equal(lecturasDePlaceables, 0,
      "el ticker utiliza la referencia del token marcada y no vuelve a escanear todos los placeables");
    Object.defineProperty(tokenLayer, "placeables", {
      configurable: true, writable: true, value: placeablesOriginales
    });
    assert.equal(token.ecosOrientacion, graphics);
    assert.equal(graphics.x, 310);
    assert.equal(graphics.y, 75);
    assert.deepEqual(graphics.arcs, JSON.parse(geometriaInicial),
      "mover el token no vuelve a dibujar los mismos arcos");

    // Si Foundry reemplaza el PlaceableObject, se reutiliza el mismo Graphics por UUID.
    const reemplazo = {
      x: 420, y: 130, w: 100, h: 80, visible: true,
      document: token.document
    };
    tokenLayer.removeChild(token);
    tokenLayer.addChild(reemplazo);
    tokenLayer.placeables = [reemplazo];
    dibujarMarcaOrientacion(reemplazo);
    assert.equal(reemplazo.ecosOrientacion, graphics);
    assert.equal(graphics.x, 420);
    assert.equal(graphics.y, 130);
    assert.equal(controlsLayer.children.length, 1,
      "el reemplazo no deja la marca antigua pegada al canvas");

    // Cambiar la mirada sí reconstruye la geometría y conserva un solo Graphics.
    reemplazo.document.rotation = 180;
    dibujarMarcaOrientacion(reemplazo);
    assert.notDeepEqual(graphics.arcs, JSON.parse(geometriaInicial));
    assert.equal(controlsLayer.children.length, 1);
    assert.deepEqual(tokenLayer.children, [reemplazo]);
  });
});

test("limpiar las marcas retira también gráficos huérfanos del canvas", () => {
  const tokenLayer = new MockCanvasContainer("TokenLayer5e");
  const controlsLayer = new MockCanvasContainer("ControlsLayer");
  const token = {
    x: 0, y: 0, w: 100, h: 100, visible: true,
    document: { uuid: "Scene.escena.Token.con-marca", rotation: 0 }
  };
  const game = { settings: { get: (_module, key) => ({
    orientacionCombate: true, marcasOrientacion: true
  })[key] } };
  const canvas = {
    tokens: tokenLayer,
    interface: { layers: { controls: controlsLayer } },
    grid: { isHexagonal: false }
  };
  tokenLayer.placeables = [token];
  withOrientationGlobals({ game, canvas, PIXI: { Graphics: MockOrientationGraphics } }, () => {
    dibujarMarcaOrientacion(token);
    const activa = token.ecosOrientacion;
    const huerfana = new MockOrientationGraphics();
    huerfana.name = "Ecos · orientación";
    controlsLayer.addChild(huerfana);
    assert.equal(controlsLayer.children.length, 2);

    limpiarMarcasOrientacion();

    assert.equal(activa.destroyed, true);
    assert.equal(huerfana.destroyed, true);
    assert.equal(token.ecosOrientacion, null);
    assert.equal(controlsLayer.children.length, 0);
    assert.deepEqual(tokenLayer.children, [], "no se inserta ningún gráfico en la capa de tokens");
  });
});

test("la actualización limpia gráficos heredados de TokenLayer5e cuando las marcas se desactivan", () => {
  const tokenLayer = new MockCanvasContainer("TokenLayer5e");
  const controlsLayer = new MockCanvasContainer("ControlsLayer");
  const token = {
    x: 0, y: 0, w: 100, h: 100, visible: true,
    document: { rotation: 0 }
  };
  const legacyGraphics = new MockOrientationGraphics();
  tokenLayer.addChild(token);
  tokenLayer.addChild(legacyGraphics);
  token.ecosOrientacion = legacyGraphics;

  const game = { settings: { get: (_module, key) => key === "marcasOrientacion" ? false : true } };
  const canvas = {
    tokens: tokenLayer,
    interface: { layers: { controls: controlsLayer } },
    grid: { isHexagonal: false }
  };
  withOrientationGlobals({ game, canvas, PIXI: { Graphics: MockOrientationGraphics } }, () => {
    dibujarMarcaOrientacion(token);
    assert.equal(legacyGraphics.destroyed, true);
    assert.equal(legacyGraphics.parent, null);
    assert.equal(token.ecosOrientacion, null);
    assert.deepEqual(tokenLayer.children, [token], "el objeto heredado se retira de la capa de tokens");
    assert.equal(controlsLayer.children.length, 0);
  });
});

test("si ControlsLayer no está disponible, las marcas se omiten sin usar TokenLayer como fallback", () => {
  const tokenLayer = new MockCanvasContainer("TokenLayer5e");
  const token = {
    x: 0, y: 0, w: 100, h: 100, visible: true,
    document: { rotation: 0 }
  };
  tokenLayer.addChild(token);
  const game = { settings: { get: () => true } };
  const canvas = { tokens: tokenLayer, interface: { layers: {} }, layers: [tokenLayer], grid: {} };
  withOrientationGlobals({ game, canvas, PIXI: { Graphics: MockOrientationGraphics } }, () => {
    dibujarMarcaOrientacion(token);
    assert.equal(token.ecosOrientacion, undefined);
    assert.deepEqual(tokenLayer.children, [token]);
  });
});

test("el grosor del anillo es configurable y el valor fino original sigue disponible", async () => {
  const mod = await import("../scripts/orientacion-token.js");
  const prev = globalThis.game;
  globalThis.game = { ...(prev ?? {}), settings: { get: (_m, k) => (k === "grosorMarcasOrientacion" ? 1.35 : undefined) } };
  assert.equal(mod.grosorMarcas(), 1.35);
  globalThis.game = { ...(prev ?? {}), settings: { get: (_m, k) => (k === "grosorMarcasOrientacion" ? 99 : undefined) } };
  assert.equal(mod.grosorMarcas(), 10);
  globalThis.game = prev;
});
