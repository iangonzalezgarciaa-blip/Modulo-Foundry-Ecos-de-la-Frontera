import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { resetEnvironment } from "./helpers/foundry.mjs";
import {
  instalarPreguntaDadoVidaSoul,
  ponerToggleDadoVidaSoul,
  listarDadosVidaRepetibles,
  repetirDadoVidaGuardado,
  editarDadoVidaGuardado,
  abrirSelectorRerollDadoVida,
  ponerBotonRerollDadoVida,
  registrarMonedaAntigua,
  debePreguntarSalvacionMuerte
} from "../scripts/soul-hit-die.js";

const MOD = "ecos-frontera";
const itemClase = { type: "class", name: "Guerrero", system: { hd: { denomination: "d10" } } };

function soulDeps(actor) {
  return {
    soulCoins: a => a.coins,
    gastarSoul: async a => { if (a.coins < 1) return false; a.coins--; return true; },
    reembolsarSoul: async a => { a.coins++; return true; }
  };
}

class FakeRoll {
  constructor(total, next = null, { failReroll = false, failMessage = false } = {}) {
    this.total = total;
    this.next = next;
    this.failReroll = failReroll;
    this.failMessage = failMessage;
    this.messages = [];
  }
  async reroll() {
    if (this.failReroll) throw new Error("reroll fallido");
    return this.next;
  }
  async toMessage(data, options) {
    if (this.failMessage) throw new Error("mensaje fallido");
    this.messages.push({ data, options });
    return { id: "message-level-up" };
  }
}

function prepararActor({ type = "character", pj = true, active = true, coins = 1, roll = new FakeRoll(4), prompt = async () => false, refund = async actor => { actor.coins++; } } = {}) {
  class ActorForTest {
    constructor() {
      this.type = type;
      this.name = "PJ de prueba";
      this.pj = pj;
      this.coins = coins;
      this.isOwner = true;
      this.flags = { [MOD]: { soulAutoReroll: active } };
      this.roll = roll;
      this.originalCalls = 0;
      this.originalOptions = null;
    }
    getFlag(mod, key) { return this.flags?.[mod]?.[key]; }
    async update(changes) {
      if ("system.currency.soul" in changes) this.coins = changes["system.currency.soul"];
      return this;
    }
    async setFlag(mod, key, value) {
      this.flags[mod] ??= {};
      this.flags[mod][key] = value;
      return this;
    }
    async rollClassHitPoints(item, options = {}) {
      this.originalCalls++;
      this.originalOptions = options;
      return this.roll;
    }
    async rollHitDie() { return "dado-de-descanso"; }
  }
  globalThis.CONFIG.Actor = { documentClass: ActorForTest };
  const asks = [];
  const refunds = [];
  const installed = instalarPreguntaDadoVidaSoul({
    MOD,
    esPJ: actor => actor.pj,
    soulCoins: actor => actor.coins,
    preguntarSoul: async (actor, text) => {
      asks.push({ actor, text });
      const yes = await prompt(actor, text);
      if (yes) actor.coins--;
      return yes;
    },
    reembolsarSoul: async actor => { refunds.push(actor); await refund(actor); },
    modoActual: () => "public",
    opcionesModo: mode => ({ mode })
  });
  return { ActorForTest, actor: new ActorForTest(), asks, refunds, installed };
}

afterEach(() => {
  resetEnvironment();
  delete globalThis.document;
  delete globalThis.HTMLElement;
});

test("la moneda se registra como denominación visible y no convertible", () => {
  const config = { DND5E: { currencies: { gp: { label: "Oro", icon: "gold.webp", conversion: 1 } } } };
  assert.equal(registrarMonedaAntigua(config), true);
  assert.deepEqual(config.DND5E.currencies.soul, {
    label: "Moneda Antigua", abbreviation: "MA", icon: "modules/ecos-frontera/icons/soul-coin.svg", conversion: null
  });
  const referencia = config.DND5E.currencies.soul;
  assert.equal(registrarMonedaAntigua(config), true);
  assert.equal(config.DND5E.currencies.soul, referencia);
  assert.equal(registrarMonedaAntigua({ DND5E: {} }), false);
});

test("la tirada de subida de nivel devuelve el nuevo Roll y lo publica como el resultado aplicable", async () => {
  const repetida = new FakeRoll(2);
  const inicial = new FakeRoll(12, repetida);
  const x = prepararActor({ roll: inicial, prompt: async () => true });
  const options = { chatMessage: false };
  const result = await x.actor.rollClassHitPoints(itemClase, options);
  assert.equal(x.installed, true);
  assert.equal(x.actor.originalCalls, 1);
  assert.equal(x.actor.originalOptions, options);
  assert.equal(x.asks.length, 1);
  assert.match(x.asks[0].text, /obtuvo <b>12<\/b>/);
  assert.match(x.asks[0].text, /aunque el resultado no sea un fallo/);
  assert.equal(result, repetida);
  assert.equal(result.total, 2);
  assert.equal(x.actor.coins, 0);
  assert.equal(x.refunds.length, 0);
  assert.equal(repetida.messages.length, 1);
  assert.equal(repetida.messages[0].data.flags[MOD].soulDe, "level-hit-die");
  assert.equal(repetida.messages[0].data.flags.dnd5e.roll.type, "hitPoints");
  assert.match(repetida.messages[0].data.flavor, /resultado anterior: 12/);
  assert.deepEqual(repetida.messages[0].options, { mode: "public" });
});

test("rechazar conserva el resultado original y no gasta moneda", async () => {
  const repetida = new FakeRoll(1);
  const inicial = new FakeRoll(10, repetida);
  const x = prepararActor({ roll: inicial, prompt: async () => false });
  const result = await x.actor.rollClassHitPoints(itemClase);
  assert.equal(result, inicial);
  assert.equal(x.asks.length, 1);
  assert.equal(x.actor.coins, 1);
  assert.equal(repetida.messages.length, 0);
  assert.equal(x.refunds.length, 0);
});

test("no pregunta por la subida de nivel de PNJ ni si no hay monedas", async () => {
  const casos = [
    { active: true, pj: false, type: "character", coins: 1 },
    { active: true, pj: true, type: "npc", coins: 1 },
    { active: true, pj: true, type: "character", coins: 0 }
  ];
  for (const caso of casos) {
    const x = prepararActor({ ...caso, prompt: async () => { throw new Error("no debía preguntar"); } });
    const inicial = x.actor.roll;
    const result = await x.actor.rollClassHitPoints(itemClase);
    assert.equal(result, inicial);
    assert.equal(x.asks.length, 0);
    assert.equal(x.actor.coins, caso.coins);
  }
});

test("si falla reroll o publicar el resultado se devuelve la moneda y se conserva el Roll inicial", async () => {
  const casos = [
    new FakeRoll(9, null),
    new FakeRoll(9, null, { failReroll: true }),
    new FakeRoll(9, new FakeRoll(2, null, { failMessage: true }))
  ];
  for (const inicial of casos) {
    const oldError = console.error;
    console.error = () => {};
    try {
      const x = prepararActor({ roll: inicial, prompt: async () => true });
      const result = await x.actor.rollClassHitPoints(itemClase);
      assert.equal(result, inicial);
      assert.equal(x.actor.coins, 1);
      assert.equal(x.refunds.length, 1);
    } finally { console.error = oldError; }
  }
});

test("instalación idempotente y no interfiere con el Dado de Golpe de descansos", async () => {
  const x = prepararActor();
  const wrapped = x.ActorForTest.prototype.rollClassHitPoints;
  const originalRestDie = x.ActorForTest.prototype.rollHitDie;
  assert.equal(instalarPreguntaDadoVidaSoul({ MOD }), false);
  assert.equal(x.ActorForTest.prototype.rollClassHitPoints, wrapped);
  assert.equal(x.ActorForTest.prototype.rollHitDie, originalRestDie);
  assert.equal(await x.actor.rollHitDie(), "dado-de-descanso");
});

test("el interruptor de la hoja muestra el estado, alterna el flag y no duplica el botón al re-renderizar", async () => {
  class FakeHTMLElement {}
  class FakeButton {
    constructor() {
      this.classList = {
        values: new Set(),
        toggle: (key, on) => on ? this.classList.values.add(key) : this.classList.values.delete(key),
        contains: key => this.classList.values.has(key)
      };
      this.dataset = {};
      this.attributes = {};
      this.listeners = {};
      this.span = { textContent: "" };
    }
    addEventListener(name, fn) { this.listeners[name] = fn; }
    querySelector(selector) { return selector === "span" ? this.span : null; }
    setAttribute(name, value) { this.attributes[name] = value; }
  }
  class FakeRoot extends FakeHTMLElement {
    constructor() {
      super();
      this.button = null;
      this.added = 0;
      this.label = { after: button => { this.button = button; this.added++; } };
      this.input = { closest: selector => selector === "label" ? this.label : null };
    }
    querySelector(selector) {
      if (selector === 'input[name="system.currency.soul"]') return this.input;
      if (selector === ".ecos-soul-hitdice-toggle") return this.button;
      return null;
    }
  }
  globalThis.HTMLElement = FakeHTMLElement;
  globalThis.document = { createElement: tag => { assert.equal(tag, "button"); return new FakeButton(); } };
  const actor = {
    type: "character",
    isOwner: true,
    flags: {},
    getFlag(mod, key) { return this.flags[mod]?.[key]; },
    async setFlag(mod, key, value) { this.flags[mod] ??= {}; this.flags[mod][key] = value; }
  };
  const root = new FakeRoot();
  assert.equal(ponerToggleDadoVidaSoul({ app: { document: actor, element: root }, MOD }), true);
  const button = root.button;
  assert.ok(button);
  assert.equal(button.type, "button");
  assert.equal(button.span.textContent, "Repetir d20: No");
  assert.equal(button.attributes["aria-pressed"], "false");
  assert.equal(button.classList.contains("activo"), false);
  await button.listeners.click({ preventDefault() {}, stopPropagation() {} });
  assert.equal(actor.getFlag(MOD, "soulAutoReroll"), true);
  assert.equal(button.span.textContent, "Repetir d20: Sí");
  assert.equal(button.attributes["aria-pressed"], "true");
  assert.equal(button.classList.contains("activo"), true);
  assert.match(button.dataset.tooltip, /No consume monedas sin confirmación/);
  await button.listeners.click({ preventDefault() {}, stopPropagation() {} });
  assert.equal(actor.getFlag(MOD, "soulAutoReroll"), false);
  assert.equal(button.span.textContent, "Repetir d20: No");
  assert.equal(ponerToggleDadoVidaSoul({ app: { document: actor, element: root }, MOD }), true);
  assert.equal(root.added, 1);
});

test("el interruptor no aparece para PNJ ni cuando la ficha no contiene el campo de Moneda Antigua", () => {
  class FakeHTMLElement {}
  globalThis.HTMLElement = FakeHTMLElement;
  const root = new FakeHTMLElement();
  root.querySelector = () => null;
  const actor = { type: "npc", isOwner: true };
  assert.equal(ponerToggleDadoVidaSoul({ app: { document: actor, element: root }, MOD }), false);
  const pj = { type: "character", isOwner: true };
  assert.equal(ponerToggleDadoVidaSoul({ app: { document: pj, element: root }, MOD }), false);
});


test("la subida de nivel pregunta incluso con el interruptor d20 apagado", async () => {
  const repetida = new FakeRoll(3);
  const inicial = new FakeRoll(8, repetida);
  const x = prepararActor({ active: false, roll: inicial, prompt: async () => true });
  const result = await x.actor.rollClassHitPoints(itemClase);
  assert.equal(x.asks.length, 1);
  assert.equal(result, repetida);
  assert.equal(x.actor.coins, 0);
});


test("la salvación de muerte usa su tarjeta nativa para ofrecer reroll voluntario sin duplicar el contador", () => {
  const base = { tipoActor: "character", esPJ: true, monedas: 1, tarjeta: true, usada: false };
  assert.equal(debePreguntarSalvacionMuerte({ ...base, auto: false, pifia: true }), true);
  assert.equal(debePreguntarSalvacionMuerte({ ...base, auto: false, pifia: false }), false);
  assert.equal(debePreguntarSalvacionMuerte({ ...base, auto: true, pifia: false }), true);
  assert.equal(debePreguntarSalvacionMuerte({ ...base, auto: true, usada: true }), false);
  assert.equal(debePreguntarSalvacionMuerte({ ...base, auto: true, monedas: 0 }), false);
  assert.equal(debePreguntarSalvacionMuerte({ ...base, auto: true, esPJ: false }), false);
  assert.equal(debePreguntarSalvacionMuerte({ ...base, auto: true, tipoActor: "npc" }), false);
});


function claseConDados({ id = "clase-guerrero", name = "Guerrero", levels = 4, values = { "1": "max", "2": 4, "3": "avg", "4": 6 }, denomination = "d10" } = {}) {
  const item = {
    id, _id: id, type: "class", name,
    system: { levels, hd: { denomination }, advancement: [{ _id: "avance-pg", type: "HitPoints", value: { ...values } }, { _id: "otro", type: "Trait", value: {} }] },
    toObject() { return { _id: this.id, id: this.id, type: this.type, name: this.name, system: structuredClone(this.system) }; },
    async update(changes) { this.system.advancement = structuredClone(changes["system.advancement"]); return this; }
  };
  return item;
}

test("lista solo resultados numéricos guardados de cada nivel y excluye Máximo/Promedio", () => {
  const x = prepararActor();
  const guerrero = claseConDados();
  const mago = claseConDados({ id: "clase-mago", name: "Mago", levels: 2, values: { "1": "max", "2": 3 }, denomination: "d6" });
  x.actor.items = [guerrero, mago];
  const lista = listarDadosVidaRepetibles(x.actor);
  assert.deepEqual(lista.map(d => [d.className, d.level, d.die, d.result]), [
    ["Guerrero", 2, "d10", 4], ["Guerrero", 4, "d10", 6], ["Mago", 2, "d6", 3]
  ]);
  assert.equal(lista.length, 3);
});

test("el reroll sustituye solo el nivel seleccionado, ajusta PG con CON y consume una Moneda Antigua", async () => {
  const repeticion = new FakeRoll(9);
  const x = prepararActor({ coins: 2, roll: repeticion, prompt: async () => { throw new Error("No debe activar el prompt de subida de nivel"); } });
  const guerrero = claseConDados();
  x.actor.items = [guerrero];
  x.actor.system = { attributes: { hp: { value: 15 } }, abilities: { con: { mod: 2 } } };
  x.actor.update = async changes => { x.actor.system.attributes.hp.value = changes["system.attributes.hp.value"]; return x.actor; };
  const entrada = listarDadosVidaRepetibles(x.actor).find(d => d.level === 2);
  const resultado = await repetirDadoVidaGuardado(x.actor, entrada.key, { MOD, ...soulDeps(x.actor) });
  assert.equal(resultado.previous, 4);
  assert.equal(resultado.result, 9);
  assert.equal(resultado.hpDifference, 5);
  assert.equal(resultado.hpBefore, 15);
  assert.equal(resultado.hpAfter, 20);
  assert.equal(resultado.monedasGastadas, 1);
  assert.equal(x.actor.system.attributes.hp.value, 20);
  assert.equal(guerrero.system.advancement[0].value["2"], 9);
  assert.equal(guerrero.system.advancement[0].value["1"], "max");
  assert.equal(guerrero.system.advancement[0].value["3"], "avg");
  assert.equal(guerrero.system.advancement[0].value["4"], 6);
  assert.equal(x.actor.coins, 1);
  assert.equal(x.asks.length, 0);
  assert.equal(x.actor.originalOptions.ecosSkipSoulHitDie, true);
  assert.equal(repeticion.messages.length, 1);
  assert.match(repeticion.messages[0].data.flavor, /Coste: 1 Moneda Antigua/);
  assert.equal(repeticion.messages[0].data.flags[MOD].hitDieReroll.level, 2);
  assert.equal(repeticion.messages[0].data.flags[MOD].hitDieReroll.previous, 4);
});

test("rechaza selección obsoleta y devuelve la moneda si falla el guardado de PG", async () => {
  const x = prepararActor({ coins: 1, roll: new FakeRoll(8) });
  const guerrero = claseConDados();
  x.actor.items = [guerrero];
  x.actor.system = { attributes: { hp: { value: 12 } }, abilities: { con: { mod: 1 } } };
  x.actor.update = async () => { throw new Error("fallo de escritura"); };
  const entrada = listarDadosVidaRepetibles(x.actor).find(d => d.level === 2);
  guerrero.system.advancement[0].value["2"] = 7;
  await assert.rejects(() => repetirDadoVidaGuardado(x.actor, entrada.key, { MOD, ...soulDeps(x.actor) }), /ya no está disponible/);
  assert.equal(x.actor.originalCalls, 0);
  assert.equal(x.actor.coins, 1, "la selección obsoleta no consume moneda");

  const actual = listarDadosVidaRepetibles(x.actor).find(d => d.level === 2);
  const oldError = console.error; console.error = () => {};
  try {
    await assert.rejects(() => repetirDadoVidaGuardado(x.actor, actual.key, { MOD, ...soulDeps(x.actor) }), /No se pudo guardar/);
  } finally { console.error = oldError; }
  assert.equal(guerrero.system.advancement[0].value["2"], 7);
  assert.equal(x.actor.coins, 1, "la moneda se devuelve cuando falla el ajuste de PG");
});

test("el selector muestra cada clase, nivel y resultado guardado individualmente", async () => {
  const x = prepararActor();
  game.user.isGM = false;
  x.actor.items = [claseConDados(), claseConDados({ id: "mago", name: "Mago", levels: 2, values: { "1": "max", "2": 2 }, denomination: "d6" })];
  let options;
  class FakeDialog {
    constructor(data) { options = data; this.element = { addEventListener() {} }; }
    async render() { return this; }
    async close() {}
  }
  foundry.applications.api.DialogV2 = FakeDialog;
  const dlg = await abrirSelectorRerollDadoVida(x.actor, MOD);
  assert.ok(dlg);
  assert.match(options.content, /Guerrero · nivel 2 · d10 · resultado actual 4/);
  assert.match(options.content, /Mago · nivel 2 · d6 · resultado actual 2/);
  assert.match(options.content, /data-ecos-hp-reroll-choice/);
  assert.match(options.content, /data-ecos-hp-reroll-soul/);
  assert.doesNotMatch(options.content, /data-ecos-hp-reroll-soul checked/,
    "la casilla debe empezar desmarcada; el jugador autoriza el coste expresamente");
  assert.match(options.content, /Gastar 1 Moneda Antigua/);
  assert.match(options.content, /data-ecos-hp-reroll-apply/);
  assert.doesNotMatch(options.content, /ecos-hp-manual-edit/, "el jugador no ve el editor del DM");
});

test("el botón se inserta en la cabecera del bloque de PG y no se duplica al re-renderizar", () => {
  const x = prepararActor();
  x.actor.items = [claseConDados()];
  class FakeButton {
    constructor() { this.dataset = {}; this.listeners = {}; this.parentElement = null; }
    addEventListener(name, fn) { this.listeners[name] = fn; }
  }
  const label = {
    children: [],
    append(button) { this.children.push(button); button.parentElement = this; }
  };
  const group = { querySelector: selector => selector === ":scope > .label" ? label : null };
  const meter = { closest: selector => selector === ".meter-group" ? group : null };
  const root = {
    querySelector(selector) {
      if (selector === ".ecos-hp-reroll-button") return label.children[0] ?? null;
      if (selector === ".meter-group .meter.hit-points") return meter;
      return null;
    }
  };
  globalThis.document = { createElement: tag => { assert.equal(tag, "button"); return new FakeButton(); } };
  const app = { document: x.actor, element: root };
  assert.equal(ponerBotonRerollDadoVida({ app, MOD }), true);
  assert.equal(label.children.length, 1);
  assert.equal(label.children[0].className, "ecos-hp-reroll-button");
  assert.equal(ponerBotonRerollDadoVida({ app, MOD }), true);
  assert.equal(label.children.length, 1);
});


function claseConDadosFormatoDnd6(options = {}) {
  const clase = claseConDados(options);
  const registros = Object.fromEntries(clase.system.advancement.map(entry => [entry._id, structuredClone(entry)]));
  clase.system.advancement = registros;
  clase.advancement = {
    byId: Object.fromEntries(Object.entries(registros).map(([id, entry]) => [id, {
      ...entry,
      toObject() { return structuredClone(registros[id]); }
    }]))
  };
  clase.toObject = function () {
    return {
      _id: this.id,
      id: this.id,
      type: this.type,
      name: this.name,
      system: structuredClone(this.system)
    };
  };
  clase.updateAdvancementCalls = [];
  clase.updateAdvancement = async function (id, updates) {
    this.updateAdvancementCalls.push({ id, updates: structuredClone(updates) });
    const current = this.system.advancement[id];
    if (!current) throw new Error("avance inexistente");
    const nextValue = updates.value
      ? { ...current.value, ...updates.value }
      : current.value;
    this.system.advancement[id] = { ...current, ...updates, value: nextValue };
    this.advancement.byId[id] = {
      ...this.system.advancement[id],
      toObject: () => structuredClone(this.system.advancement[id])
    };
    return this;
  };
  return clase;
}

test("el reroll funciona con el almacenamiento por ID de dnd5e 6 y usa updateAdvancement", async () => {
  const repeticion = new FakeRoll(9);
  const x = prepararActor({ coins: 2, roll: repeticion, prompt: async () => {
    throw new Error("No debe pedir Moneda Antigua");
  } });
  const guerrero = claseConDadosFormatoDnd6();
  x.actor.items = [guerrero];
  x.actor.system = {
    attributes: { hp: { value: 15 } },
    abilities: { con: { mod: 2 } }
  };
  x.actor.update = async changes => {
    x.actor.system.attributes.hp.value = changes["system.attributes.hp.value"];
    return x.actor;
  };

  const entrada = listarDadosVidaRepetibles(x.actor).find(d => d.level === 2);
  assert.ok(entrada, "debe detectar el HitPoints guardado dentro del mapa de dnd5e 6");
  const resultado = await repetirDadoVidaGuardado(x.actor, entrada.key, { MOD, ...soulDeps(x.actor) });

  assert.equal(resultado.previous, 4);
  assert.equal(resultado.result, 9);
  assert.equal(resultado.hpAfter, 20);
  assert.equal(guerrero.system.advancement["avance-pg"].value["2"], 9);
  assert.equal(guerrero.system.advancement["avance-pg"].value["1"], "max");
  assert.equal(guerrero.system.advancement["avance-pg"].value["3"], "avg");
  assert.equal(guerrero.system.advancement.otro.type, "Trait", "no debe modificar otros avances");
  assert.equal(guerrero.updateAdvancementCalls.length, 1);
  assert.equal(guerrero.updateAdvancementCalls[0].id, "avance-pg");
  assert.equal(guerrero.updateAdvancementCalls[0].updates.value["2"], 9);
  assert.equal(x.actor.system.attributes.hp.value, 20);
  assert.equal(x.actor.coins, 1, "el reroll consume exactamente una Moneda Antigua");
});


test("solo el DM puede editar directamente el resultado y no gasta Moneda Antigua", async () => {
  const x = prepararActor({ coins: 3 });
  const guerrero = claseConDados();
  x.actor.items = [guerrero];
  x.actor.system = { attributes: { hp: { value: 15 } }, abilities: { con: { mod: 2 } } };
  x.actor.update = async changes => { x.actor.system.attributes.hp.value = changes["system.attributes.hp.value"]; return x.actor; };
  const entrada = listarDadosVidaRepetibles(x.actor).find(d => d.level === 2);
  game.user.isGM = false;
  await assert.rejects(() => editarDadoVidaGuardado(x.actor, entrada.key, 8, { MOD }), /Solo el DM/);
  game.user.isGM = true;
  const resultado = await editarDadoVidaGuardado(x.actor, entrada.key, 8, { MOD });
  assert.equal(resultado.previous, 4);
  assert.equal(resultado.result, 8);
  assert.equal(resultado.hpDifference, 4);
  assert.equal(resultado.hpAfter, 19);
  assert.equal(guerrero.system.advancement[0].value["2"], 8);
  assert.equal(x.actor.coins, 3);
});
