import test from "node:test";
import assert from "node:assert/strict";
import { ID_APTITUD_POLIVALENTE } from "../scripts/dotes-habilidad.js";
import {
  adaptarDotePF2e,
  adaptarDotesPF2e,
  resumenAdaptacionDotesPF2e,
  cambiosReglasPF2e,
  totalCuracionRapidaPF2e,
  calcularCuracionRapidaPF2e,
  claveTurnoCuracionRapidaPF2e,
  tieneDoteImprovisacionNoEntrenada,
  bonoSkillImprovisacionNoEntrenada,
  sumarBonoExtraHabilidad,
  aplicarBonoImprovisacionAConfig,
  aplicarImprovisacionEnTirada,
  hookImprovisacionEnTirada,
  resistenciasPlanasPF2eDeItems,
  aplicarResistenciasPlanasPF2e,
  inmunidadesPlanasPF2eDeItems,
  aplicarInmunidadesPlanasPF2e,
  modificadoresTipadosHabilidadPF2eDeItems,
  calcularBonoTipadoHabilidadPF2e,
  bonoTipadoHabilidadPF2e,
  aplicarBonoTipadoHabilidadAConfig,
  notasHabilidadPF2eDeItems,
  aplicarNotasHabilidadPF2eAConfig,
  dadosDanoAtaquePF2eDeItems,
  aplicarDadosDanoAtaquePF2eAConfig,
  debilidadesPlanasPF2eDeItems,
  aplicarDebilidadesPlanasPF2e,
  ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E,
  VERSION_DATOS_PF2E,
  VERSION_IMPORTADOR_PF2E,
  carpetaDe
} from "../scripts/pf2e-dotes.js";

test("3.93 · compendio PF2e presenta especie/linaje y linajes, no ascendencias", () => {
  const doteEspecie = {
    flags: { "ecos-frontera": { pf2e: { categoria: "ancestry", ascendencia: ["elf"], nivel: 1 } } }
  };
  const linaje = {
    flags: { "ecos-frontera": { pf2e: { tipo: "herencia", versatil: false, ascendencia: "elf" } } }
  };
  const linajeVersatil = {
    flags: { "ecos-frontera": { pf2e: { tipo: "herencia", versatil: true } } }
  };
  assert.deepEqual(carpetaDe("dotes", doteEspecie), ["De especie/linaje", "Elf"]);
  assert.deepEqual(carpetaDe("razas", linaje), ["Linajes"]);
  assert.deepEqual(carpetaDe("razas", linajeVersatil), ["Linajes versátiles"]);
});

const crearDote = (reglas, accionFuente = "passive") => ({
  _id: "pf2etest00000001",
  name: "Dote de prueba",
  type: "feat",
  img: "icons/svg/book.svg",
  effects: [],
  system: { description: { value: "<p>Beneficio de prueba.</p><p class=\"ecos-pf2e-nota\"><em>Foundry no aplica automáticamente el beneficio mecánico de esta dote. El DM debe resolverla con la adaptación D&amp;D descrita; no se ejecutan literalmente sus reglas PF2e. La automatización indicada no certifica la compatibilidad completa.</em></p>" } },
  flags: {
    "ecos-frontera": {
      pf2e: {
        categoria: "general",
        adaptacion: {
          estado: "manual",
          automaticos: [],
          pendientes: ["La fuente no contiene Rule Elements que se puedan automatizar con seguridad."],
          reglasFuente: reglas,
          accionFuente
        }
      }
    }
  }
});


test("convierte Notes estáticas e incondicionales de habilidades a mensajes de tirada", () => {
  const reglas = [{
    key: "Note",
    selector: ["skill-check"],
    title: "Escalada forestal",
    text: "Puedes trepar por el follaje a la mitad de tu velocidad."
  }];
  const resultado = cambiosReglasPF2e(reglas);
  assert.deepEqual(resultado.notasHabilidadPF2e, [{
    title: "Escalada forestal",
    text: "Puedes trepar por el follaje a la mitad de tu velocidad.",
    skills: ["*"]
  }]);
  assert.deepEqual(resultado.pendientes, []);

  const dote = adaptarDotePF2e(crearDote(reglas));
  const actor = { items: [dote] };
  assert.equal(notasHabilidadPF2eDeItems(actor.items, "ath").length, 1);
  assert.equal(notasHabilidadPF2eDeItems(actor.items, "arc").length, 1);
  const config = {};
  const message = { data: { flavor: "Prueba de habilidad" } };
  const notas = notasHabilidadPF2eDeItems(actor.items, "ath");
  assert.equal(aplicarNotasHabilidadPF2eAConfig(config, message, notas), true);
  assert.match(message.data.flavor, /Escalada forestal/);
  assert.match(message.data.flavor, /trepar por el follaje/);
  assert.equal(aplicarNotasHabilidadPF2eAConfig(config, message, notas), false);
  actor.items = [];
  assert.equal(notasHabilidadPF2eDeItems(actor.items, "ath").length, 0);
});

test("mantiene manuales Notes con predicados, grados de éxito, visibilidad o texto dinámico", () => {
  const reglas = [
    { key: "Note", selector: "athletics", text: "Nota condicionada.", predicate: ["action:climb"] },
    { key: "Note", selector: "athletics", text: "Solo al fallar.", outcome: ["failure"] },
    { key: "Note", selector: "athletics", text: "Solo GM.", visibility: "gm" },
    { key: "Note", selector: "athletics", text: "{item|name}" }
  ];
  const resultado = cambiosReglasPF2e(reglas);
  assert.equal(resultado.notasHabilidadPF2e.length, 0);
  assert.equal(resultado.pendientes.length, 4);
});


test("adapta DamageDice estáticos de strike-damage y respeta el daño crítico nativo D&D", () => {
  const reglas = [{
    key: "DamageDice",
    selector: ["strike-damage"],
    diceNumber: 2,
    dieSize: "d6",
    damageType: "fire",
    category: null,
    critical: null,
    tags: []
  }];
  const resultado = cambiosReglasPF2e(reglas);
  assert.deepEqual(resultado.dadosDanoAtaquePF2e, [{
    diceNumber: 2,
    dieSize: "d6",
    damageType: "fire",
    category: null,
    critical: null,
    selectors: ["strike-damage"]
  }]);
  assert.deepEqual(resultado.pendientes, []);

  const dote = adaptarDotePF2e(crearDote(reglas));
  const actor = { items: [dote] };
  assert.equal(dadosDanoAtaquePF2eDeItems(actor.items).length, 1);
  const config = {
    subject: { type: "attack", actor },
    rolls: [{
      data: { roll: { damage: { type: "slashing" } } },
      parts: ["1d8"],
      options: { type: "slashing", types: ["slashing"], properties: ["mgc"] }
    }]
  };
  assert.equal(aplicarDadosDanoAtaquePF2eAConfig(config), 1);
  assert.equal(config.rolls.length, 2);
  assert.deepEqual(config.rolls[1].parts, ["2d6"]);
  assert.equal(config.rolls[1].options.type, "fire");
  assert.deepEqual(config.rolls[1].options.properties, ["mgc"]);
  assert.equal(config.rolls[1].data.roll.damage.type, "fire");
  assert.equal(aplicarDadosDanoAtaquePF2eAConfig(config), 0, "no duplica dados al pasar por V1 y V2");
  actor.items = [];
  assert.equal(dadosDanoAtaquePF2eDeItems(actor.items).length, 0, "al quitar la dote deja de conceder dados");
});

test("DamageDice sin tipo explícito hereda el daño físico principal del ataque", () => {
  const dote = adaptarDotePF2e(crearDote([{
    key: "DamageDice",
    selector: "strike-damage",
    diceNumber: 1,
    damageType: null,
    category: "precision",
    critical: null
  }]));
  const actor = { items: [dote] };
  const config = {
    subject: { type: "attack", actor },
    rolls: [
      { data: { roll: {} }, parts: ["1d6"], options: { type: "fire", types: ["fire"] } },
      { data: { roll: {} }, parts: ["1d8"], options: { type: "piercing", types: ["piercing"] } }
    ]
  };
  assert.equal(aplicarDadosDanoAtaquePF2eAConfig(config), 1);
  assert.equal(config.rolls[2].options.type, "piercing");
  assert.deepEqual(config.rolls[2].parts, ["1d8"]);
  assert.ok(dote.flags["ecos-frontera"].pf2e.adaptacion.pendientes.some(p => p.includes("precisión")));
});

test("mantiene manuales DamageDice dinámicos, condicionados, persistentes, splash o de crítico especial", () => {
  const casos = [
    { key: "DamageDice", selector: "strike-damage", diceNumber: "@actor.level", dieSize: "d6" },
    { key: "DamageDice", selector: "strike-damage", diceNumber: 1, dieSize: "d6", predicate: ["target:trait:fiend"] },
    { key: "DamageDice", selector: "strike-damage", diceNumber: 1, dieSize: "d6", category: "persistent" },
    { key: "DamageDice", selector: "strike-damage", diceNumber: 1, dieSize: "d6", category: "splash" },
    { key: "DamageDice", selector: "spell-damage", diceNumber: 1, dieSize: "d6" },
    { key: "DamageDice", selector: "strike-damage", diceNumber: 1, dieSize: "d6", tags: ["magical"] }
  ];
  for (const regla of casos) {
    const resultado = cambiosReglasPF2e([regla]);
    assert.equal(resultado.dadosDanoAtaquePF2e.length, 0, JSON.stringify(regla));
    assert.ok(resultado.pendientes.length > 0, JSON.stringify(regla));
  }
});


test("DamageDice hereda el tamaño del dado del ataque cuando dieSize se omite", () => {
  const dote = adaptarDotePF2e(crearDote([{
    key: "DamageDice",
    selector: "strike-damage",
    diceNumber: 2,
    damageType: null
  }]));
  const actor = { items: [dote] };
  const config = {
    subject: { type: "attack", actor },
    rolls: [{ data: { roll: {} }, parts: ["1d8 + @mod"], options: { type: "slashing", types: ["slashing"] } }]
  };
  assert.equal(aplicarDadosDanoAtaquePF2eAConfig(config), 1);
  assert.deepEqual(config.rolls[1].parts, ["2d8"]);
  assert.equal(config.rolls[1].options.type, "slashing");
});

test("DamageDice critical=true solo añade dados en crítico y no los duplica", () => {
  const dote = adaptarDotePF2e(crearDote([{
    key: "DamageDice", selector: "strike-damage", diceNumber: 1, dieSize: "d6", critical: true
  }]));
  const actor = { items: [dote] };
  const normal = {
    isCritical: false,
    subject: { type: "attack", actor },
    rolls: [{ data: { roll: {} }, parts: ["1d8"], options: { type: "slashing" } }]
  };
  assert.equal(aplicarDadosDanoAtaquePF2eAConfig(normal), 0);
  assert.equal(normal.rolls.length, 1);
  const critico = {
    isCritical: true,
    subject: { type: "attack", actor },
    rolls: [{ data: { roll: {} }, parts: ["1d8"], options: { type: "slashing" } }]
  };
  assert.equal(aplicarDadosDanoAtaquePF2eAConfig(critico), 1);
  assert.equal(critico.rolls[1].options.isCritical, false);
});

test("DamageDice critical=false añade dados en todo impacto sin duplicarlos en crítico", () => {
  const dote = adaptarDotePF2e(crearDote([{
    key: "DamageDice", selector: "strike-damage", diceNumber: 1, dieSize: "d6", critical: false
  }]));
  const actor = { items: [dote] };
  for (const esCritico of [false, true]) {
    const config = {
      isCritical: esCritico,
      subject: { type: "attack", actor },
      rolls: [{ data: { roll: {} }, parts: ["1d8"], options: { type: "slashing" } }]
    };
    assert.equal(aplicarDadosDanoAtaquePF2eAConfig(config), 1);
    assert.equal(config.rolls[1].options.isCritical, false);
  }
});

test("DamageDice distingue selectores de ataques cuerpo a cuerpo y a distancia", () => {
  const meleeFeat = adaptarDotePF2e(crearDote([{
    key: "DamageDice", selector: "melee-strike-damage", diceNumber: 1, dieSize: "d6"
  }]));
  const rangedFeat = adaptarDotePF2e(crearDote([{
    key: "DamageDice", selector: "ranged-strike-damage", diceNumber: 1, dieSize: "d6"
  }]));
  const actor = { items: [meleeFeat] };
  const melee = {
    subject: { type: "attack", actor, attack: { type: { value: "melee" } } },
    rolls: [{ data: { roll: {} }, parts: ["1d8"], options: { type: "slashing" } }]
  };
  const ranged = {
    subject: { type: "attack", actor, attack: { type: { value: "ranged" } } },
    rolls: [{ data: { roll: {} }, parts: ["1d8"], options: { type: "piercing" } }]
  };
  assert.equal(aplicarDadosDanoAtaquePF2eAConfig(melee), 1);
  assert.equal(aplicarDadosDanoAtaquePF2eAConfig(ranged), 0);

  actor.items = [rangedFeat];
  const rangedWithFeat = {
    subject: { type: "attack", actor, attack: { type: { value: "ranged" } } },
    rolls: [{ data: { roll: {} }, parts: ["1d8"], options: { type: "piercing" } }]
  };
  assert.equal(aplicarDadosDanoAtaquePF2eAConfig(rangedWithFeat), 1);
});

test("DamageDice solo se aplica a actividades Attack y no a conjuros/actividades ajenas", () => {
  const dote = adaptarDotePF2e(crearDote([{
    key: "DamageDice",
    selector: "strike-damage",
    diceNumber: 1,
    dieSize: "d6",
    damageType: "fire"
  }]));
  const actor = { items: [dote] };
  const config = {
    subject: { type: "damage", actor },
    rolls: [{ data: { roll: {} }, parts: ["1d6"], options: { type: "fire" } }]
  };
  assert.equal(aplicarDadosDanoAtaquePF2eAConfig(config), 0);
  assert.equal(config.rolls.length, 1);
});

test("formato local y motor tienen versiones independientes", () => {
  assert.equal(VERSION_DATOS_PF2E, 3);
  assert.equal(VERSION_IMPORTADOR_PF2E, 25);
});

test("Plant Empathy y Battle Medicine reciben recetas de Ecos sin Active Effects permanentes", () => {
  const planta = crearDote([], "passive");
  planta.flags["ecos-frontera"].pf2e.id = "ahyQpMVDIqhvXkQ4";
  const empatia = adaptarDotePF2e(planta);
  const metaEmpatia = empatia.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(metaEmpatia.empatiaVegetal, true);
  assert.equal(metaEmpatia.estado, "automatica");
  assert.ok(metaEmpatia.automaticos.some(x => /Empatía vegetal/.test(x)));
  assert.equal(empatia.effects.length, 0);

  const batalla = crearDote([], "action");
  batalla.flags["ecos-frontera"].pf2e.id = "wYerMk6F1RZb0Fwt";
  const medicina = adaptarDotePF2e(batalla);
  const metaMedicina = medicina.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(metaMedicina.medicinaBatalla, true);
  assert.equal(metaMedicina.estado, "automatica");
  assert.ok(metaMedicina.automaticos.some(x => /Primeros auxilios tácticos/.test(x)));
  assert.equal(medicina.effects.length, 0);

  const recetas = [
    ["WC4xLBGmBsdOdHWu", "medicinaNatural", /Medicina natural/],
    ["3ZerjLH8ls3JT6cD", "recuperacionRobusta", /Resistencia antitóxica/],
    ["KxaYlC50zzHysJj8", "luchadorTitanico", /Presa de coloso/],
    ["dNH8OHEvx3vI9NBQ", "esquivaAgil", /Esquiva ágil/]
  ];
  for (const [id, campo, texto] of recetas) {
    const fuente = crearDote([], "passive");
    fuente.flags["ecos-frontera"].pf2e.id = id;
    const resultado = adaptarDotePF2e(fuente);
    const meta = resultado.flags["ecos-frontera"].pf2e.adaptacion;
    assert.equal(meta[campo], true, campo);
    assert.equal(meta.estado, ["recuperacionRobusta", "luchadorTitanico"].includes(campo) ? "parcial" : "automatica", campo);
    assert.ok(meta.automaticos.some(x => texto.test(x)), campo);
    assert.equal(resultado.effects.length, 0, campo);
    assert.match(resultado.system.description.value, /ecos-dote-adaptada/, campo);
    const reimportada = adaptarDotePF2e(resultado);
    assert.equal(
      (reimportada.system.description.value.match(/ecos:dote:[^:]+:inicio/g) ?? []).length,
      1,
      campo + ": el resumen de Ecos no se duplica al reimportar"
    );
  }
  const improvisacion = crearDote([], "passive");
  improvisacion.flags["ecos-frontera"].pf2e.id = ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E;
  const improvisada = adaptarDotePF2e(improvisacion);
  assert.match(improvisada.system.description.value, /Aptitud polivalente/);
  assert.match(improvisada.system.description.value, /mitad de tu bonificador de competencia/);
  assert.match(improvisada.system.description.value, /no tienes competencia/);
  assert.equal(improvisada.flags["ecos-frontera"].pf2e.adaptacion.improvisacionNoEntrenada, true);
  assert.match(medicina.system.description.value, /Primeros auxilios tácticos · regla D&D 5e de Ecos/);
  assert.match(medicina.system.description.value, /CD 12/);
  assert.match(medicina.system.description.value, /1d6 \+ tu bonificador de competencia/);
  assert.match(medicina.system.description.value, /Descanso Largo/);
  assert.match(medicina.system.description.value, /reemplaza el efecto de combate PF2e/);
  assert.doesNotMatch(medicina.system.description.value, /24 horas de tiempo de juego/);
});

test("adapta colecciones usando la versión dnd5e y no el índice de Array.map", () => {
  const original = crearDote([
    { key: "FlatModifier", selector: "athletics", value: 2 }
  ]);
  const anterior = adaptarDotesPF2e([original], "5.2.5")[0];
  const actual = adaptarDotesPF2e([original], "6.0.6")[0];
  assert.ok(anterior.effects[0].changes.some(c => c.key === "system.skills.ath.bonuses.check"));
  assert.ok(actual.effects[0].changes.some(c => c.key === "system.skills.ath.roll.bonus"));
  assert.equal(original.effects.length, 0, "la colección fuente no debe mutar");
});

test("resume los estados, Active Effects y ataques naturales que se importarán", () => {
  const automatica = crearDote([]);
  automatica.flags["ecos-frontera"].pf2e.adaptacion.estado = "automatica";
  automatica.effects = [{ transfer: true, disabled: false }, { transfer: true, disabled: true }];
  automatica.flags["ecos-frontera"].pf2e.adaptacion.runtimeActivityIds = ["strike-one"];

  const parcial = crearDote([]);
  parcial.flags["ecos-frontera"].pf2e.adaptacion.estado = "parcial";
  parcial.effects = [{ transfer: true, disabled: false }];
  parcial.flags["ecos-frontera"].pf2e.adaptacion.runtimeActivityIds = ["strike-two"];

  const manual = crearDote([]);
  manual.flags["ecos-frontera"].pf2e.adaptacion.estado = "manual";
  const sinMarca = { type: "feat", effects: [] };
  const noDote = { type: "weapon", effects: [] };

  assert.deepEqual(resumenAdaptacionDotesPF2e([automatica, parcial, manual, sinMarca, noDote]), {
    total: 4,
    automatica: 1,
    parcial: 1,
    manual: 1,
    sinMarca: 1,
    efectosTransferibles: 2,
    ataquesNaturales: 2,
    dotesConCuracionRapida: 0,
    dotesConResistenciaPlana: 0,
    dotesConDebilidadPlana: 0,
    dotesConInmunidadDano: 0,
    dotesConBonosTipadosHabilidad: 0,
    dotesConNotasHabilidad: 0,
    dotesConDadosDanoAtaque: 0
  });
});

test("adapta inmunidades PF2e directas a estados y tipos de daño, dejando excepciones manuales", () => {
  const original = crearDote([{
    key: "Immunity", type: ["paralyzed", "fire", "physical"]
  }]);
  const resultado = adaptarDotePF2e(original, "6.0.6");
  const meta = resultado.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(meta.estado, "automatica");
  assert.deepEqual(meta.inmunidadesPF2e, [
    { type: "fire", damageTypes: ["fire"] },
    { type: "physical", damageTypes: ["bludgeoning", "piercing", "slashing"] }
  ]);
  assert.ok(resultado.effects[0].changes.some(c =>
    c.key === "system.traits.ci.value" && c.value === "paralyzed"
  ));

  const parcialmenteReconocida = adaptarDotePF2e(crearDote([{
    key: "Immunity", type: ["fire", "critical-hits"]
  }]), "6.0.6");
  assert.equal(parcialmenteReconocida.flags["ecos-frontera"].pf2e.adaptacion.estado, "parcial");
  assert.ok(parcialmenteReconocida.flags["ecos-frontera"].pf2e.adaptacion.pendientes.some(x => x.includes("critical-hits")));

  const condicionada = adaptarDotePF2e(crearDote([{
    key: "Immunity", type: ["fire"], exceptions: ["silver"]
  }]), "6.0.6");
  assert.equal(condicionada.flags["ecos-frontera"].pf2e.adaptacion.estado, "manual");
  assert.deepEqual(condicionada.flags["ecos-frontera"].pf2e.adaptacion.inmunidadesPF2e, []);
});

test("inmunidad PF2e anula solo instancias de daño del tipo y se elimina al retirar la dote", () => {
  const actor = { items: [{
    type: "feat",
    flags: { "ecos-frontera": { pf2e: { adaptacion: {
      inmunidadesPF2e: [{ type: "fire", damageTypes: ["fire"] }, {
        type: "physical", damageTypes: ["bludgeoning", "piercing", "slashing"]
      }]
    } } } }
  }] };
  assert.deepEqual(inmunidadesPlanasPF2eDeItems(actor.items), [
    "fire", "bludgeoning", "piercing", "slashing"
  ]);
  const damages = [
    { type: "fire", value: 6 },
    { type: "cold", value: 4 },
    { type: "slashing", value: 3 },
    { type: "bludgeoning", value: 1 },
    { type: "poison", value: 2 }
  ];
  assert.equal(aplicarInmunidadesPlanasPF2e(actor, damages), 10);
  assert.deepEqual(damages.map(d => d.value), [0, 4, 0, 0, 2]);

  actor.items.push({
    type: "feat",
    flags: { "ecos-frontera": { pf2e: { adaptacion: {
      debilidadesPF2e: [{ type: "fire", value: 5, damageTypes: ["fire"] }],
      resistenciasPF2e: [{ type: "fire", value: 3, damageTypes: ["fire"] }]
    } } } }
  });
  const anulado = [{ type: "fire", value: 9 }];
  aplicarInmunidadesPlanasPF2e(actor, anulado);
  aplicarDebilidadesPlanasPF2e(actor, anulado);
  aplicarResistenciasPlanasPF2e(actor, anulado);
  assert.equal(anulado[0].value, 0);

  actor.items = [];
  const siguiente = [{ type: "fire", value: 9 }];
  assert.equal(aplicarInmunidadesPlanasPF2e(actor, siguiente), 0);
  assert.equal(siguiente[0].value, 9);
  assert.equal(aplicarInmunidadesPlanasPF2e(actor, [{ type: "fire", value: 9 }], { ignore: true }), 0);
});

test("adapta resistencias PF2e estáticas y deja pendientes sus excepciones", () => {
  const original = crearDote([
    { key: "Resistance", type: ["fire", "physical"], value: 5 }
  ]);
  const resultado = adaptarDotePF2e(original, "6.0.6");
  const meta = resultado.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(meta.estado, "automatica");
  assert.deepEqual(meta.resistenciasPF2e, [
    { type: "fire", value: 5, damageTypes: ["fire"] },
    { type: "physical", value: 5, damageTypes: ["bludgeoning", "piercing", "slashing"] }
  ]);
  assert.ok(meta.automaticos.some(x => x.includes("Resistencia plana 5 contra fuego")));
  assert.equal(resultado.effects.length, 0, "la resistencia se resuelve en el hook de daño, no como Active Effect");

  const condicionada = crearDote([{
    key: "Resistance", type: ["fire"], value: 5, exceptions: ["silver"]
  }]);
  const noAdaptada = adaptarDotePF2e(condicionada, "6.0.6");
  assert.equal(noAdaptada.flags["ecos-frontera"].pf2e.adaptacion.estado, "manual");
  assert.equal(noAdaptada.flags["ecos-frontera"].pf2e.adaptacion.resistenciasPF2e.length, 0);
  assert.ok(noAdaptada.flags["ecos-frontera"].pf2e.adaptacion.pendientes.some(x => x.includes("excepción")));
});

test("resistencia plana más alta por tipo se aplica a cada instancia tipada y desaparece al retirar la dote", () => {
  const crearFeatResistencia = (tipo, valor, damageTypes) => ({
    type: "feat",
    flags: { "ecos-frontera": { pf2e: { adaptacion: {
      resistenciasPF2e: [{ type: tipo, value: valor, damageTypes }]
    } } } }
  });
  const menor = crearFeatResistencia("fire", 3, ["fire"]);
  const mayor = crearFeatResistencia("fire", 5, ["fire"]);
  const fisica = crearFeatResistencia("physical", 2, ["bludgeoning", "piercing", "slashing"]);
  const actor = { items: [menor, mayor, fisica] };
  assert.deepEqual(resistenciasPlanasPF2eDeItems(actor.items), [
    { damageType: "fire", type: "fire", value: 5 },
    { damageType: "bludgeoning", type: "physical", value: 2 },
    { damageType: "piercing", type: "physical", value: 2 },
    { damageType: "slashing", type: "physical", value: 2 }
  ]);

  const damages = [
    { type: "fire", value: 3 },
    { type: "fire", value: 4 },
    { type: "slashing", value: 1 },
    { type: "bludgeoning", value: 3 },
    { type: "cold", value: 8 }
  ];
  // Cada entrada es una instancia: 5 fuego se aplica a cada instancia de fuego
  // y 2 físico a cada instancia física.
  assert.equal(aplicarResistenciasPlanasPF2e(actor, damages), 10);
  assert.deepEqual(damages.map(d => d.value), [0, 0, 0, 1, 8]);

  actor.items = [];
  const siguiente = [{ type: "fire", value: 10 }];
  assert.equal(aplicarResistenciasPlanasPF2e(actor, siguiente), 0);
  assert.equal(siguiente[0].value, 10);
});

test("no aplica resistencias planas a daño numérico sin tipo ni a operaciones marcadas como ignorar", () => {
  const actor = { items: [{
    type: "feat",
    flags: { "ecos-frontera": { pf2e: { adaptacion: {
      resistenciasPF2e: [{ type: "fire", value: 5, damageTypes: ["fire"] }]
    } } } }
  }] };
  const ignored = [{ type: "fire", value: 10 }];
  assert.equal(aplicarResistenciasPlanasPF2e(actor, ignored, { ignore: true }), 0);
  assert.equal(ignored[0].value, 10);
  assert.equal(aplicarResistenciasPlanasPF2e(actor, [{ value: 10 }]), 0);
});

test("adapta debilidades PF2e estáticas directas y deja pendientes excepciones y applyOnce", () => {
  const original = crearDote([
    { key: "Weakness", type: ["fire", "electricity"], value: 5 }
  ]);
  const resultado = adaptarDotePF2e(original, "6.0.6");
  const meta = resultado.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(meta.estado, "automatica");
  assert.deepEqual(meta.debilidadesPF2e, [
    { type: "fire", value: 5, damageTypes: ["fire"] },
    { type: "electricity", value: 5, damageTypes: ["lightning"] }
  ]);
  assert.ok(meta.automaticos.some(x => x.includes("Debilidad plana +5 contra fuego")));
  assert.equal(resultado.effects.length, 0, "la debilidad se resuelve en el hook de daño");

  for (const regla of [
    { key: "Weakness", type: ["fire"], value: 5, exceptions: ["silver"] },
    { key: "Weakness", type: ["fire"], value: 5, applyOnce: true }
  ]) {
    const noAdaptada = adaptarDotePF2e(crearDote([regla]), "6.0.6");
    assert.equal(noAdaptada.flags["ecos-frontera"].pf2e.adaptacion.estado, "manual");
    assert.equal(noAdaptada.flags["ecos-frontera"].pf2e.adaptacion.debilidadesPF2e.length, 0);
    assert.ok(noAdaptada.flags["ecos-frontera"].pf2e.adaptacion.pendientes.length > 0);
  }
});

test("debilidad PF2e más alta se aplica a cada instancia tipada antes de resistencia y desaparece al retirar la dote", () => {
  const crearFeatDebilidad = (tipo, valor, damageTypes) => ({
    type: "feat",
    flags: { "ecos-frontera": { pf2e: { adaptacion: {
      debilidadesPF2e: [{ type: tipo, value: valor, damageTypes }]
    } } } }
  });
  const menor = crearFeatDebilidad("fire", 3, ["fire"]);
  const mayor = crearFeatDebilidad("fire", 7, ["fire"]);
  const frio = crearFeatDebilidad("cold", 5, ["cold"]);
  const actor = { items: [menor, mayor, frio] };
  assert.deepEqual(debilidadesPlanasPF2eDeItems(actor.items), [
    { damageType: "fire", type: "fire", value: 7 },
    { damageType: "cold", type: "cold", value: 5 }
  ]);

  const damages = [
    { type: "fire", value: 4 },
    { type: "cold", value: 3 },
    { type: "slashing", value: 2 }
  ];
  assert.equal(aplicarDebilidadesPlanasPF2e(actor, damages), 12);
  assert.deepEqual(damages.map(d => d.value), [11, 8, 2], "aplica la debilidad propia a cada instancia tipada");

  actor.items = [{
    type: "feat",
    flags: { "ecos-frontera": { pf2e: { adaptacion: {
      debilidadesPF2e: [{ type: "fire", value: 5, damageTypes: ["fire"] }]
    } } } }
  }, {
    type: "feat",
    flags: { "ecos-frontera": { pf2e: { adaptacion: {
      resistenciasPF2e: [{ type: "fire", value: 3, damageTypes: ["fire"] }]
    } } } }
  }];
  const mitigado = [{ type: "fire", value: 10 }];
  assert.equal(aplicarDebilidadesPlanasPF2e(actor, mitigado), 5);
  assert.equal(aplicarResistenciasPlanasPF2e(actor, mitigado), 3);
  assert.equal(mitigado[0].value, 12, "la debilidad aumenta antes de aplicar la resistencia plana");

  actor.items = [];
  const siguiente = [{ type: "fire", value: 10 }];
  assert.equal(aplicarDebilidadesPlanasPF2e(actor, siguiente), 0);
  assert.equal(siguiente[0].value, 10);
});

test("adapta FlatModifier tipados de habilidad solo para circunstancia, estado y objeto", () => {
  const original = crearDote([
    { key: "FlatModifier", selector: "skill-check", type: "circumstance", value: 2 },
    { key: "FlatModifier", selector: "athletics", type: "status", value: 1 },
    { key: "FlatModifier", selector: "acrobatics", type: "item", value: -1 },
    { key: "FlatModifier", selector: "diplomacy", type: "status", value: 2 },
    { key: "FlatModifier", selector: "attack-roll", type: "status", value: 2 },
    { key: "FlatModifier", selector: "skill-check", type: "proficiency", value: 1 }
  ]);
  const resultado = adaptarDotePF2e(original, "6.0.6");
  const meta = resultado.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(meta.estado, "parcial");
  assert.deepEqual(meta.modificadoresTipadosHabilidadPF2e, [
    { type: "circumstance", value: 2, skills: ["*"] },
    { type: "status", value: 1, skills: ["ath"] },
    { type: "item", value: -1, skills: ["acr"] }
  ]);
  assert.ok(meta.pendientes.some(x => x.includes("Diplomacia")));
  assert.ok(meta.pendientes.some(x => x.includes("attack-roll")));
  assert.ok(meta.pendientes.some(x => x.includes("proficiency")));
  assert.equal(resultado.effects.length, 0, "los bonos se calculan en cada tirada y no como efecto permanente");
});

test("modificadores tipados PF2e acumulan tipos distintos y eligen mejor bono/peor penalización del mismo tipo", () => {
  const modifiers = [
    { type: "circumstance", value: 2 },
    { type: "circumstance", value: 1 },
    { type: "circumstance", value: -1 },
    { type: "status", value: 3 },
    { type: "status", value: 1 },
    { type: "status", value: -2 },
    { type: "status", value: -1 },
    { type: "item", value: 1 }
  ];
  assert.equal(calcularBonoTipadoHabilidadPF2e(modifiers), 3);
});

test("bonos tipados se recalculan al adquirir/retirar dotes y se añaden una vez al config", () => {
  const featCirc = {
    type: "feat",
    flags: { "ecos-frontera": { pf2e: { adaptacion: {
      modificadoresTipadosHabilidadPF2e: [{ type: "circumstance", value: 2, skills: ["*"] }]
    } } } }
  };
  const featStatus = {
    type: "feat",
    flags: { "ecos-frontera": { pf2e: { adaptacion: {
      modificadoresTipadosHabilidadPF2e: [{ type: "status", value: 3, skills: ["ath"] }]
    } } } }
  };
  const actor = { items: [featCirc, featStatus] };
  assert.equal(modificadoresTipadosHabilidadPF2eDeItems(actor.items, "ath").length, 2);
  assert.equal(bonoTipadoHabilidadPF2e(actor, "ath"), 5);
  assert.equal(bonoTipadoHabilidadPF2e(actor, "acr"), 2);

  const config = { bonus: 4 };
  assert.equal(aplicarBonoTipadoHabilidadAConfig(config, 5), true);
  assert.equal(config.bonus, 9);
  assert.equal(aplicarBonoTipadoHabilidadAConfig(config, 5), false);
  assert.equal(config.bonus, 9);

  actor.items = [featCirc];
  assert.equal(bonoTipadoHabilidadPF2e(actor, "ath"), 2);
  actor.items = [];
  assert.equal(bonoTipadoHabilidadPF2e(actor, "ath"), 0);
});



test("reconoce la dote directa y las dotes de ascendencia que la conceden", () => {
  const directa = {
    type: "feat",
    flags: { "ecos-frontera": { pf2e: {
      id: ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E,
      adaptacion: {}
    } } }
  };
  const concedida = {
    type: "feat",
    flags: { "ecos-frontera": { pf2e: {
      id: "KcbSxOPYC5CUqbZQ",
      adaptacion: { reglasFuente: [{
        key: "GrantItem",
        uuid: "Compendium.pf2e.feats-srd.Item." + ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E
      }] }
    } } }
  };
  const cualquiera = {
    type: "feat",
    flags: { "ecos-frontera": { pf2e: { id: "otra", adaptacion: {} } } }
  };
  assert.equal(tieneDoteImprovisacionNoEntrenada([directa]), true);
  assert.equal(tieneDoteImprovisacionNoEntrenada([{ type: "feat", flags: { "ecos-frontera": { doteOriginal: { id: ID_APTITUD_POLIVALENTE } } } }]), true,
    "Aptitud polivalente es la identidad D&D de la dote heredada");
  assert.equal(tieneDoteImprovisacionNoEntrenada([concedida]), true);
  assert.equal(tieneDoteImprovisacionNoEntrenada([cualquiera]), false);
  assert.equal(tieneDoteImprovisacionNoEntrenada([{ ...directa, type: "weapon" }]), false);
  assert.equal(tieneDoteImprovisacionNoEntrenada([{ type: "feat", name: "Improvisación no entrenada" }]), true,
    "una hoja antigua sin metadatos del importador conserva la dote por su nombre exacto");
});

test("Aptitud polivalente usa medio bonificador de competencia D&D y desaparece al retirar la dote", () => {
  const feat = { type: "feat", flags: { "ecos-frontera": { doteOriginal: { id: ID_APTITUD_POLIVALENTE, version: 1 } } } };
  const actor = {
    items: [feat],
    system: { attributes: { prof: 3 }, details: { level: 20 },
      skills: { arc: { effectValue: 0, ability: "int" }, ath: { effectValue: 0, ability: "str" }, ste: { effectValue: 1, ability: "dex" } } }
  };
  assert.equal(tieneDoteImprovisacionNoEntrenada(actor.items), true);
  assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "arc"), 1);
  assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "ath"), 1);
  assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "ste"), 0);
  actor.system.attributes.prof = 5;
  assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "arc"), 2, "usa PB, no nivel");
  actor.items = [];
  assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "arc"), 0, "retirar la dote elimina el bono");
});

test("Aptitud polivalente no inventa el bono si faltan competencia o PB verificables", () => {
  const feat = { type: "feat", name: "Improvisación no entrenada" };
  const actor = { items: [feat], system: { attributes: {}, skills: {
    arc: { effectValue: 0, ability: "int" }, ath: { ability: "str" }
  } } };
  assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "arc"), 0);
  assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "ath"), 0);
  assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "missing"), 0);
});

test("el cálculo oficial de competencia distingue pericia, competencia y media competencia", () => {
  const old = globalThis.dnd5e;
  try {
    globalThis.dnd5e = {
      dataModels: { actor: { CommonTemplate: {
        calculateSkillToolProficiency: (_actor, _ability, options) => ({
          multiplier: options.skill === "arc" ? 0 : options.skill === "ath" ? 1 : 0.5
        })
      } } }
    };
    const feat = {
      type: "feat",
      flags: { "ecos-frontera": { pf2e: {
        id: ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E,
        adaptacion: {}
      } } }
    };
    const actor = {
      items: [feat],
      system: {
        details: { level: 6 },
        attributes: { prof: 6 },
        skills: {
          arc: { ability: "int" },
          ath: { ability: "str" },
          ste: { ability: "dex" }
        }
      }
    };
    assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "arc"), 3);
    assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "ath"), 0);
    assert.equal(bonoSkillImprovisacionNoEntrenada(actor, "ste"), 0);
  } finally {
    if (old === undefined) delete globalThis.dnd5e;
    else globalThis.dnd5e = old;
  }
});

test("el bono se suma al bono actual de la tirada y no se duplica entre hooks V1/V2", () => {
  const config = { bonus: 2 };
  assert.equal(aplicarBonoImprovisacionAConfig(config, 4), true);
  assert.equal(config.bonus, 6);
  assert.equal(aplicarBonoImprovisacionAConfig(config, 4), false);
  assert.equal(config.bonus, 6);

  const formula = { bonus: "@prof + @mod" };
  assert.equal(aplicarBonoImprovisacionAConfig(formula, 2), true);
  assert.equal(formula.bonus, "(@prof + @mod) + (2)");
  assert.equal(sumarBonoExtraHabilidad("", 3), 3);
  assert.equal(sumarBonoExtraHabilidad(1, 2), 3);
});

test("el callback de habilidad aplica Aptitud polivalente a la tirada D&D y es idempotente", () => {
  const feat = { type: "feat", flags: { "ecos-frontera": { doteOriginal: { id: ID_APTITUD_POLIVALENTE, version: 1 } } } };
  const actor = { items: [feat], system: { attributes: { prof: 4 }, skills: { arc: { effectValue: 0, ability: "int" } } } };
  const config = { subject: { actor }, skill: "arc", bonus: 2 };
  const message = { data: { flavor: "Prueba de Arcanos." } };
  const oldConfig = globalThis.CONFIG;
  globalThis.CONFIG = { DND5E: { skills: { arc: { label: "Arcanos" } } } };
  try {
    assert.equal(aplicarImprovisacionEnTirada(config, null, message), true);
    assert.equal(config.bonus, 4);
    assert.match(message.data.flavor, /Aptitud versátil/);
    assert.match(message.data.flavor, /\+2 a Arcanos/);
    assert.equal(aplicarImprovisacionEnTirada(config, null, message), false);
    assert.equal(config.bonus, 4);
  } finally {
    if (oldConfig === undefined) delete globalThis.CONFIG;
    else globalThis.CONFIG = oldConfig;
  }
});

test("la regla fuente de Improvisación no entrenada se convierte sin Active Effect fijo", () => {
  const documento = crearDote([{
    key: "FlatModifier",
    selector: "skill-check",
    type: "proficiency",
    value: "@actor.level + clamp(-2,floor((@actor.level - 7) / 2),0)"
  }]);
  documento.flags["ecos-frontera"].pf2e.id = ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E;
  documento.name = "Improvisación no entrenada";
  documento.system.description.value =
    '<p>Tu bonificador por competencia para las pruebas de habilidades no entrenadas es igual a la mitad de tu nivel -2.</p>' +
    '<p class="ecos-pf2e-nota"><em>Foundry no aplica automáticamente el beneficio mecánico de esta dote. La automatización indicada no certifica la compatibilidad completa.</em></p>';

  const adaptada = adaptarDotePF2e(documento, "6.0.6");
  const meta = adaptada.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(meta.improvisacionNoEntrenada, true);
  assert.equal(meta.estado, "automatica");
  assert.equal(meta.versionMotor, VERSION_IMPORTADOR_PF2E);
  assert.ok(meta.automaticos.some(t => t.includes("Aptitud polivalente")));
  assert.ok(adaptada.system.description.value.includes("Aptitud polivalente"));
  assert.ok(adaptada.system.description.value.includes("mitad del bonificador de competencia"));
  assert.equal(adaptada.effects.length, 0, "se calcula en cada tirada y no se escribe en todas las skills");
});

test("una dote de ascendencia que concede Improvisación no entrenada queda reconocida", () => {
  const documento = crearDote([{
    key: "GrantItem",
    uuid: "Compendium.pf2e.feats-srd.Item." + ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E
  }]);
  const adaptada = adaptarDotePF2e(documento, "6.0.6");
  const meta = adaptada.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(meta.improvisacionNoEntrenada, true);
  assert.equal(meta.estado, "automatica");
  assert.ok(meta.automaticos.some(x => x.includes("Aptitud polivalente")));
  assert.deepEqual(meta.pendientes, [], "GrantItem usa la equivalencia D&D original");
});

test("convierte FastHealing pasivo, numérico y positivo sin inventar otras reglas", () => {
  const r = cambiosReglasPF2e([{ key: "FastHealing", value: 20 }], "passive");
  assert.equal(r.curacionRapida, 20);
  assert.ok(r.automaticos.some(t => t.includes("Curación rápida 20 PG")));
  assert.deepEqual(r.pendientes, []);

  const condicionada = cambiosReglasPF2e([{
    key: "FastHealing", value: 20, predicate: ["self:condition:foo"]
  }], "passive");
  assert.equal(condicionada.curacionRapida, 0);
  assert.ok(condicionada.pendientes.some(p => p.includes("condicionada por predicados")));

  const invalida = cambiosReglasPF2e([{ key: "FastHealing", value: "@actor.level" }], "passive");
  assert.equal(invalida.curacionRapida, 0);
  assert.ok(invalida.pendientes.some(p => p.includes("FastHealing PF2e con valor")));
});

test("Cuerpo dorado queda parcial: automatiza curación rápida y conserva ItemAlteration pendiente", () => {
  const documento = crearDote([
    { key: "FastHealing", value: 20 },
    {
      key: "ItemAlteration", itemType: "weapon", mode: "add",
      predicate: ["item:category:unarmed"], property: "traits", value: "deadly-d12"
    }
  ]);
  const adaptada = adaptarDotePF2e(documento, "6.0.6");
  const meta = adaptada.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(meta.curacionRapida, 20);
  assert.equal(meta.estado, "parcial");
  assert.ok(meta.automaticos.some(t => t.includes("Curación rápida 20 PG")));
  assert.ok(meta.pendientes.some(p => p.includes("ItemAlteration")));
  assert.ok(adaptada.system.description.value.includes("Foundry aplica automáticamente solo"));
  assert.equal(adaptada.effects.length, 0, "la curación por turno no se falsea como un Active Effect pasivo");
});

test("la curación rápida suma dotes independientes y no cuenta objetos ajenos ni duplicados", () => {
  const una = { _id: "feat-a", type: "feat", flags: { "ecos-frontera": { pf2e: { adaptacion: { curacionRapida: 20 } } } } };
  const otra = { _id: "feat-b", type: "feat", flags: { "ecos-frontera": { pf2e: { adaptacion: { curacionRapida: 5 } } } } };
  const arma = { _id: "item-c", type: "weapon", flags: { "ecos-frontera": { pf2e: { adaptacion: { curacionRapida: 100 } } } } };
  assert.equal(totalCuracionRapidaPF2e([una, otra, una, arma]), 25);
});

test("la curación rápida respeta el mínimo de 1 PG y el máximo de la ficha", () => {
  assert.equal(calcularCuracionRapidaPF2e({ actual: 1, maximo: 100, curacion: 20 }), 20);
  assert.equal(calcularCuracionRapidaPF2e({ actual: 95, maximo: 100, curacion: 20 }), 5);
  assert.equal(calcularCuracionRapidaPF2e({ actual: 0, maximo: 100, curacion: 20 }), 0);
  assert.equal(calcularCuracionRapidaPF2e({ actual: 100, maximo: 100, curacion: 20 }), 0);
  assert.equal(calcularCuracionRapidaPF2e({ actual: 1, maximo: 100, curacion: 0 }), 0);
});

test("la clave de curación identifica un turno activo y descarta combates no iniciados", () => {
  const combate = {
    id: "combat-1", started: true, round: 2, turn: 3,
    combatant: { id: "combatant-4", actor: { uuid: "Actor.123" } }
  };
  assert.equal(claveTurnoCuracionRapidaPF2e(combate), "combat-1:2:3:combatant-4");
  assert.equal(claveTurnoCuracionRapidaPF2e({ ...combate, started: false }), null);
  assert.equal(claveTurnoCuracionRapidaPF2e({ ...combate, combatant: null }), null);
});

test("convierte bonificadores pasivos numéricos y sin predicados", () => {
  const r = cambiosReglasPF2e([
    { key: "FlatModifier", selector: ["athletics"], value: 2 },
    { key: "FlatModifier", selector: "initiative", value: 1, type: "untyped" },
    { key: "FlatModifier", selector: "saving-throw", value: 1, type: "untyped" }
  ], "passive", "6.0.6");
  assert.equal(r.cambios.length, 3);
  assert.ok(r.cambios.some(c => c.key === "system.skills.ath.roll.bonus" && c.value === 2 && c.mode === 2));
  assert.ok(r.cambios.some(c => c.key === "system.attributes.init.roll.bonus" && c.value === 1));
  assert.ok(r.cambios.some(c => c.key === "system.rolls.ability.save.bonus" && c.value === 1));
  assert.deepEqual(r.pendientes, []);
});

test("aplica selectores directos de una regla mixta y deja señalados los selectores no compatibles", () => {
  const r = cambiosReglasPF2e([{
    key: "FlatModifier",
    selector: ["athletics", "unarmed-damage"],
    value: 2
  }], "passive", "6.0.6");
  assert.ok(r.cambios.some(c => c.key === "system.skills.ath.roll.bonus" && c.value === 2));
  assert.ok(r.pendientes.some(p => p.includes("unarmed-damage")));
  assert.equal(r.cambios.length, 1);
});

test("no convierte predicados ni bonificadores PF2e tipados como si fueran permanentes", () => {
  const r = cambiosReglasPF2e([
    { key: "FlatModifier", selector: "athletics", value: 2, type: "circumstance" },
    { key: "FlatModifier", selector: "perception", value: 1, predicate: ["action:search"] }
  ]);
  assert.equal(r.cambios.length, 0);
  assert.deepEqual(r.modificadoresTipadosHabilidadPF2e, [
    { type: "circumstance", value: 2, skills: ["ath"] }
  ]);
  assert.equal(r.pendientes.length, 1);
  assert.ok(r.pendientes.some(p => p.includes("predicados PF2e")));
});

test("convierte mejoras pasivas de competencia PF2e a competencia o pericia D&D", () => {
  const r = cambiosReglasPF2e([
    { key: "ActiveEffectLike", mode: "upgrade", path: "system.skills.athletics.rank", value: 1 },
    { key: "ActiveEffectLike", mode: "upgrade", path: "system.skills.arcana.rank", value: 3 }
  ]);
  assert.deepEqual(r.cambios.map(c => [c.key, c.mode, c.value]), [
    ["system.skills.ath.value", 4, 1],
    ["system.skills.arc.value", 4, 2]
  ]);
  assert.deepEqual(r.pendientes, []);
});

test("convierte velocidades estáticas pasivas y conserva las velocidades mayores", () => {
  const r = cambiosReglasPF2e([
    { key: "BaseSpeed", selector: "climb", value: 15 },
    { key: "BaseSpeed", selector: "fly", value: 30 }
  ], "passive", "6.0.6");
  assert.ok(r.cambios.some(c => c.key === "system.attributes.movement.speeds.climb" && c.mode === 4 && c.value === 15));
  assert.ok(r.cambios.some(c => c.key === "system.attributes.movement.speeds.fly" && c.mode === 4 && c.value === 30));
  assert.deepEqual(r.pendientes, []);
});

test("visión oscura se convierte a sentido D&D y avisa que falta configurar la visión del token", () => {
  const r = cambiosReglasPF2e([{ key: "Sense", selector: "darkvision", range: 60 }], "passive", "6.0.6");
  assert.deepEqual(r.cambios, [{
    key: "system.attributes.senses.ranges.darkvision", mode: 4, value: 60, priority: 20
  }]);
  assert.ok(r.pendientes.some(p => p.includes("visión del token")));
});

test("adapta Sense.darkvision sin rango a 60 pies y deja advertencia parcial", () => {
  const r = cambiosReglasPF2e([{ key: "Sense", selector: "darkvision" }], "passive", "6.0.6");
  assert.deepEqual(r.cambios, [{
    key: "system.attributes.senses.ranges.darkvision", mode: 4, value: 60, priority: 20
  }]);
  assert.ok(r.pendientes.some(p => p.includes("adopta 60 pies como estándar D&D 5e")));
  assert.ok(r.pendientes.some(p => p.includes("visión del token")));
});

test("convierte un aumento de PG por nivel cuando la fórmula PF2e es exactamente el nivel", () => {
  const r = cambiosReglasPF2e([{ key: "FlatModifier", selector: "hp", value: "@actor.level" }]);
  assert.deepEqual(r.cambios, [{
    key: "system.attributes.hp.bonuses.level", mode: 2, value: 1, priority: 20
  }]);
  assert.deepEqual(r.pendientes, []);
});

test("usa las rutas antiguas en dnd5e 5.2.5", () => {
  const viejo = cambiosReglasPF2e([
    { key: "FlatModifier", selector: "athletics", value: 2 },
    { key: "FlatModifier", selector: "initiative", value: 1 },
    { key: "FlatModifier", selector: "saving-throw", value: 1 },
    { key: "BaseSpeed", selector: "climb", value: 15 },
    { key: "Sense", selector: "darkvision", range: 60 }
  ], "passive", "5.2.5");
  assert.ok(viejo.cambios.some(c => c.key === "system.skills.ath.bonuses.check"));
  assert.ok(viejo.cambios.some(c => c.key === "system.attributes.init.bonus"));
  assert.ok(viejo.cambios.some(c => c.key === "system.bonuses.abilities.save"));
  assert.ok(viejo.cambios.some(c => c.key === "system.attributes.movement.climb"));
  assert.ok(viejo.cambios.some(c => c.key === "system.attributes.senses.darkvision"));
});

test("usa las rutas reales de dnd5e 6.0.6 para habilidades, salvaciones, iniciativa, movimiento y sentidos", () => {
  const actual = cambiosReglasPF2e([
    { key: "FlatModifier", selector: "athletics", value: 2 },
    { key: "FlatModifier", selector: "initiative", value: 1 },
    { key: "FlatModifier", selector: "saving-throw", value: 1 },
    { key: "FlatModifier", selector: "fortitude", value: 2 },
    { key: "BaseSpeed", selector: "climb", value: 15 },
    { key: "Sense", selector: "darkvision", range: 60 }
  ], "passive", "6.0.6");
  assert.ok(actual.cambios.some(c => c.key === "system.skills.ath.roll.bonus"));
  assert.ok(actual.cambios.some(c => c.key === "system.attributes.init.roll.bonus"));
  assert.ok(actual.cambios.some(c => c.key === "system.rolls.ability.save.bonus"));
  assert.ok(actual.cambios.some(c => c.key === "system.abilities.con.save.roll.bonus"));
  assert.ok(actual.cambios.some(c => c.key === "system.attributes.movement.speeds.climb"));
  assert.ok(actual.cambios.some(c => c.key === "system.attributes.senses.ranges.darkvision"));
});

test("dnd5e 6.1+ conserva el mismo esquema de Active Effects moderno", () => {
  const nuevo = cambiosReglasPF2e([
    { key: "FlatModifier", selector: "athletics", value: 2 },
    { key: "FlatModifier", selector: "initiative", value: 1 },
    { key: "BaseSpeed", selector: "climb", value: 15 },
    { key: "Sense", selector: "darkvision", range: 60 }
  ], "passive", "6.1.0");
  assert.ok(nuevo.cambios.some(c => c.key === "system.skills.ath.roll.bonus"));
  assert.ok(nuevo.cambios.some(c => c.key === "system.attributes.init.roll.bonus"));
  assert.ok(nuevo.cambios.some(c => c.key === "system.attributes.movement.speeds.climb"));
  assert.ok(nuevo.cambios.some(c => c.key === "system.attributes.senses.ranges.darkvision"));
});

test("convierte velocidad de vuelo igual a la velocidad terrestre sin fijarla a un número", () => {
  const r = cambiosReglasPF2e([{
    key: "BaseSpeed", selector: "fly", value: "@actor.system.movement.speeds.land.value"
  }], "passive", "6.0.6");
  assert.ok(r.cambios.some(c => c.key === "system.attributes.movement.speeds.fly" && c.mode === 4 && c.value === "@attributes.movement.speed"));
  assert.deepEqual(r.pendientes, []);
});

test("convierte tamaño estático e inmunidades de condición compatibles", () => {
  const r = cambiosReglasPF2e([
    { key: "CreatureSize", value: "large" },
    { key: "Immunity", type: ["paralyzed", "sleep"] }
  ]);
  assert.ok(r.cambios.some(c => c.key === "system.traits.size" && c.mode === 5 && c.value === "lg"));
  assert.ok(r.cambios.some(c => c.key === "system.traits.ci.value" && c.value === "paralyzed"));
  assert.ok(r.pendientes.some(p => p.includes("sleep")));
});

test("adapta la velocidad base de Trepador de árboles goblin sin activar su sinergia condicional", () => {
  const original = crearDote([], "passive");
  original.flags["ecos-frontera"].pf2e.id = "XYtnVNKt6uPcRrdH";
  original.name = "Trepador de árboles (Goblin)";
  original.system.description.value = "<p>Obtienes una velocidad de ascenso de 10 pies. Si también tienes la dote de ascendencia Trepador de cueva, tu velocidad de ascenso total aumenta a tu velocidad terrestre al trepar árboles.</p>" + original.system.description.value;
  const resultado = adaptarDotePF2e(original, "6.0.6");
  const adaptacion = resultado.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(adaptacion.estado, "parcial");
  assert.ok(resultado.effects[0].changes.some(c =>
    c.key === "system.attributes.movement.speeds.climb" && c.mode === 4 && c.value === 10
  ));
  assert.ok(adaptacion.pendientes.some(p => p.includes("Trepador de cueva")));
  assert.ok(resultado.system.description.value.includes("Foundry aplica automáticamente solo"));
});

test("adapta visión oscura permanente y explícita cuando la dote no trae Rule Elements", () => {
  const original = crearDote([], "passive");
  original.system.requirements = "visión con poca luz";
  original.system.description.value = "<p>Obtienes visión en la oscuridad.</p>" + original.system.description.value;
  const resultado = adaptarDotePF2e(original, "6.0.6");
  const adaptacion = resultado.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(adaptacion.estado, "parcial");
  assert.equal(resultado.effects.length, 1);
  assert.ok(resultado.effects[0].changes.some(c =>
    c.key === "system.attributes.senses.ranges.darkvision" && c.mode === 4 && c.value === 60
  ));
  assert.ok(adaptacion.pendientes.some(p => p.includes("60 pies como estándar D&D 5e")));
  assert.ok(resultado.system.description.value.includes("Foundry aplica automáticamente solo"));
});

test("no inventa visión oscura para efectos mayores, temporales o condicionados", () => {
  const casos = [
    "<p>Obtienes visión en la oscuridad mayor durante 1 minuto.</p>",
    "<p>Obtienes visión en la oscuridad si tu ascendencia tiene visión nocturna.</p>",
    "<p>Si aún no tienes visión en la oscuridad, la obtienes.</p>"
  ];
  for (const texto of casos) {
    const original = crearDote([], "passive");
    original.system.description.value = texto;
    const resultado = adaptarDotePF2e(original, "6.0.6");
    assert.equal(resultado.effects.length, 0, texto);
    assert.equal(resultado.flags["ecos-frontera"].pf2e.adaptacion.estado, "manual", texto);
  }
});

test("no aplica reglas de dotes activas como efectos permanentes", () => {
  const r = cambiosReglasPF2e([{ key: "BaseSpeed", selector: "fly", value: 20 }], "action");
  assert.equal(r.cambios.length, 0);
  assert.ok(r.pendientes[0].includes("vinculada a una activación"));
});

test("el importador adapta documentos exportados y mantiene las advertencias de compatibilidad", () => {
  const original = crearDote([
    { key: "BaseSpeed", selector: "swim", value: 20 },
    { key: "Sense", selector: "darkvision" }
  ]);
  const resultado = adaptarDotePF2e(original, "6.0.6");
  const meta = resultado.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(meta.versionMotor, VERSION_IMPORTADOR_PF2E);
  assert.equal(meta.estado, "parcial");
  assert.equal(resultado.effects.length, 1);
  assert.equal(resultado.effects[0].transfer, true);
  assert.ok(resultado.effects[0].changes.some(c => c.key === "system.attributes.movement.speeds.swim"));
  assert.ok(resultado.system.description.value.includes("Foundry aplica automáticamente solo"));
  assert.equal(original.effects.length, 0, "no debe mutar el documento fuente");
});

test("las dotes con Rule Elements exclusivos PF2e siguen pendientes y sin efectos inventados", () => {
  const original = crearDote([{ key: "AdjustDegreeOfSuccess", mode: "upgrade", selector: "saving-throw" }]);
  const resultado = adaptarDotePF2e(original, "6.0.6");
  assert.equal(resultado.effects.length, 0);
  assert.equal(resultado.flags["ecos-frontera"].pf2e.adaptacion.estado, "manual");
  assert.ok(resultado.flags["ecos-frontera"].pf2e.adaptacion.pendientes.some(p => p.includes("AdjustDegreeOfSuccess")));
});

test("la misma exportación se puede volver a importar sin duplicar el Active Effect", () => {
  const original = crearDote([{ key: "BaseSpeed", selector: "fly", value: 15 }]);
  const primera = adaptarDotePF2e(original, "6.0.6");
  const segunda = adaptarDotePF2e(primera, "6.0.6");
  assert.equal(segunda.effects.length, 1);
  assert.equal(segunda.flags["ecos-frontera"].pf2e.adaptacion.estado, "automatica");
});

test("convierte Strike pasivos simples en actividades de ataque desarmado D&D", () => {
  const original = crearDote([{
    key: "Strike",
    category: "unarmed",
    slug: "tail",
    traits: ["unarmed"],
    damage: { base: { dice: 1, die: "d6", damageType: "bludgeoning" } }
  }]);
  original.name = "Cola resistente";
  const primera = adaptarDotePF2e(original, "6.0.6");
  const meta = primera.flags["ecos-frontera"].pf2e.adaptacion;
  const ids = meta.runtimeActivityIds;
  assert.equal(ids.length, 1);
  const ataque = primera.system.activities[ids[0]];
  assert.equal(ataque.type, "attack");
  assert.equal(ataque.attack.type.value, "melee");
  assert.equal(ataque.attack.type.classification, "unarmed");
  assert.equal(ataque.attack.ability, "str");
  assert.deepEqual(ataque.damage.parts[0], {
    number: 1,
    denomination: 6,
    bonus: "@mod",
    types: ["bludgeoning"],
    custom: { enabled: false, formula: "" },
    scaling: { mode: "", number: null, formula: "" }
  });
  assert.equal(meta.estado, "automatica");
  assert.ok(primera.system.description.value.includes("Ataque desarmado: Cola"));
  const segunda = adaptarDotePF2e(primera, "6.0.6");
  assert.equal(segunda.flags["ecos-frontera"].pf2e.adaptacion.runtimeActivityIds.length, 1);
  assert.equal(Object.keys(segunda.system.activities).length, 1, "no duplica la actividad al reimportar");
});

test("no conserva el aviso genérico de Strike cuando el ataque se convirtió correctamente", () => {
  const original = crearDote([{
    key: "Strike",
    category: "unarmed",
    slug: "jaws",
    traits: ["unarmed"],
    damage: { base: { dice: 1, die: "d6", damageType: "piercing" } }
  }]);
  original.flags["ecos-frontera"].pf2e.adaptacion.pendientes = [
    "Regla PF2e Strike: sin conversión automática"
  ];
  const resultado = adaptarDotePF2e(original, "6.0.6");
  const meta = resultado.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(meta.estado, "automatica");
  assert.equal(meta.pendientes.length, 0);
  assert.equal(meta.runtimeActivityIds.length, 1);
});

test("deja Strike PF2e especiales para revisión en vez de convertirlos parcialmente mal", () => {
  const casos = [
    {
      key: "Strike", category: "unarmed", slug: "claw",
      traits: ["unarmed", "finesse"],
      damage: { base: { dice: 1, die: "d4", damageType: "slashing" } }
    },
    {
      key: "Strike", category: "unarmed", slug: "spit", range: { increment: 20 },
      traits: ["unarmed"],
      damage: { base: { dice: 1, die: "d4", damageType: "poison" } }
    },
    {
      key: "Strike", category: "unarmed", slug: "bite",
      predicate: ["self:heritage:test"],
      traits: ["unarmed"],
      damage: { base: { dice: 1, die: "d6", damageType: "piercing" } }
    }
  ];
  for (const regla of casos) {
    const resultado = adaptarDotePF2e(crearDote([regla]), "6.0.6");
    assert.equal(Object.keys(resultado.system.activities ?? {}).length, 0);
    assert.equal(resultado.flags["ecos-frontera"].pf2e.adaptacion.estado, "manual");
    assert.ok(resultado.flags["ecos-frontera"].pf2e.adaptacion.pendientes.some(p => p.includes("Strike PF2e")));
  }
});

test("no automatiza habilidades PF2e que no tienen equivalencia directa en D&D", () => {
  const reglas = [
    ...["diplomacy", "society", "occultism", "thievery"].map(selector => ({
      key: "FlatModifier", selector, value: 2, type: "untyped"
    })),
    ...["diplomacy", "society", "occultism", "thievery"].map(skill => ({
      key: "ActiveEffectLike", mode: "upgrade", path: `system.skills.${skill}.rank`, value: 1
    }))
  ];
  const r = cambiosReglasPF2e(reglas);
  assert.equal(r.cambios.length, 0);
  assert.equal(r.pendientes.length, 8);
  for (const nombre of ["Diplomacia", "Sociedad", "Ocultismo", "Latrocinio"]) {
    assert.ok(r.pendientes.some(p => p.includes(nombre)), nombre);
  }

  const documento = adaptarDotePF2e(crearDote(reglas));
  const adaptacion = documento.flags["ecos-frontera"].pf2e.adaptacion;
  assert.equal(documento.effects.length, 0);
  assert.equal(adaptacion.estado, "manual");
  assert.equal(adaptacion.versionMotor, VERSION_IMPORTADOR_PF2E);
});


test("Coloso Polímata activa Aptitud versátil D&D sin mostrar referencias de origen", () => {
  const feat = {
    type: "feat",
    name: "Coloso Polímata",
    flags: { "ecos-frontera": { doteOriginal: {
      id: "coloso-polimata",
      aliases: ["presa-de-coloso", "aptitud-polivalente"]
    } } }
  };
  const actor = {
    items: [feat],
    system: {
      attributes: { prof: 3 },
      skills: { acr: { effectValue: 0, ability: "dex" } }
    }
  };
  assert.equal(tieneDoteImprovisacionNoEntrenada(actor.items), true);
  const config = { subject: { actor }, skill: "acr", bonus: 0 };
  const message = { data: {} };
  assert.equal(aplicarImprovisacionEnTirada(config, null, message), true);
  assert.equal(config.bonus, 1);
  assert.match(message.data.flavor, /Aptitud versátil/);
  assert.doesNotMatch(message.data.flavor, /PF2e|Pathfinder|Paizo|Improvisación no entrenada/i);
});

test("el hook de Aptitud versátil nunca cancela una tirada de habilidad sin la dote", () => {
  const actor = { items: [], system: { attributes: { prof: 2 }, skills: { prc: { value: 1, ability: "wis" } } } };
  const config = { subject: { actor }, skill: "prc", bonus: "" };
  const message = { data: { flavor: "Prueba de Percepción." } };
  assert.equal(aplicarImprovisacionEnTirada(config, null, message), false);
  assert.notEqual(hookImprovisacionEnTirada(config, null, message), false);
  assert.equal(config.bonus, "");
  assert.equal(message.data.flavor, "Prueba de Percepción.");
});
