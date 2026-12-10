import test from "node:test";
import assert from "node:assert/strict";
import {
  adaptarDotePF2e,
  adaptarDotesPF2e,
  resumenAdaptacionDotesPF2e,
  cambiosReglasPF2e,
  VERSION_DATOS_PF2E,
  VERSION_IMPORTADOR_PF2E
} from "../scripts/pf2e-dotes.js";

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

test("formato local y motor tienen versiones independientes", () => {
  assert.equal(VERSION_DATOS_PF2E, 3);
  assert.equal(VERSION_IMPORTADOR_PF2E, 14);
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
    ataquesNaturales: 2
  });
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
  assert.equal(r.pendientes.length, 2);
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
