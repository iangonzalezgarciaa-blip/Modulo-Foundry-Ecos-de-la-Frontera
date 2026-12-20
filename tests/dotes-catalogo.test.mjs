import test from "node:test";
import assert from "node:assert/strict";
import { esPackCandidatoDotes, metadataFeatNativo, claveDedupeFeat, esFeatPF2eYaConvertido } from "../scripts/dotes-catalogo.js";

test("detecta compendios de dotes D&D y excluye rasgos de clase o monstruo", () => {
  assert.equal(esPackCandidatoDotes({
    collection: "dnd5e.feats24",
    metadata: { system: "dnd5e", label: "Feats", type: "Item" }
  }), true);
  assert.equal(esPackCandidatoDotes({
    collection: "world.dotes-suplementarias",
    metadata: { system: "dnd5e", label: "Dotes de campaña", type: "Item" }
  }), true);
  assert.equal(esPackCandidatoDotes({
    collection: "dnd5e.classfeatures",
    metadata: { system: "dnd5e", label: "Class & Subclass Features", flags: { dnd5e: { types: ["feat"] } } }
  }), false);
  assert.equal(esPackCandidatoDotes({
    collection: "dnd5e.spells24",
    metadata: { system: "dnd5e", label: "Spells", flags: { dnd5e: { types: ["spell"] } } }
  }), false);
  assert.equal(esPackCandidatoDotes({
    collection: "module.supplement.feats",
    metadata: { label: "Supplement Feats", type: "Item" }
  }), true, "se incluyen compendios de dotes de terceros sin un systemId explícito en un mundo D&D5e");
  assert.equal(esPackCandidatoDotes({
    collection: "module.pf2e.dotes",
    metadata: { system: "pf2e", label: "Dotes" }
  }), false, "no se deben importar dotes PF2e por la ruta de compendios D&D nativos");
  assert.equal(esPackCandidatoDotes({
    collection: "dnd5e.classes24",
    metadata: { system: "dnd5e", label: "Classes", flags: { dnd5e: { types: ["class", "subclass", "feat"] } } }
  }), false, "las Features de clase no deben aparecer como dotes libres");
  assert.equal(esPackCandidatoDotes({
    collection: "dnd5e.items",
    metadata: { system: "dnd5e", label: "Items", flags: { dnd5e: { types: ["feat", "weapon", "equipment"] } } }
  }), true, "el pack Items de D&D contiene las dotes SRD 2014");
});

test("normaliza una dote general de 2024 con nivel, atributos alternativos y repetibilidad", () => {
  const f = metadataFeatNativo({
    _id: "grappler",
    name: "Grappler",
    type: "feat",
    system: {
      type: { value: "feat", subtype: "general" },
      prerequisites: { level: 4, repeatable: true },
      requirements: "",
      source: { rules: "2024", book: "Player's Handbook" },
      description: { value: "<p>General Feat (Prerequisite: Level 4+, Strength or Dexterity 13+)</p>" }
    }
  }, { collection: "dnd5e.feats24", label: "Feats" });

  assert.equal(f.nombre, "Grappler");
  assert.equal(f.categoria, "general");
  assert.equal(f.nivel, 4);
  assert.deepEqual(f.req.carAlternativas, [{ str: 13 }, { dex: 13 }]);
  assert.equal(f.repetible, true);
  assert.deepEqual(f.requisitosNativosPendientes, []);
  assert.equal(f.fuenteDnd.reglas, "2024");
});

test("los feats generales de reglas 2014 se abren desde nivel 4 si no indican otro nivel", () => {
  const f = metadataFeatNativo({
    _id: "athlete-old",
    name: "Athlete",
    type: "feat",
    system: {
      type: { value: "feat", subtype: "" },
      prerequisites: {},
      requirements: "Strength 13 or higher",
      source: { rules: "2014", book: "Player's Handbook (2014)" },
      description: { value: "<p>You have undergone extensive physical training.</p>" }
    }
  }, { collection: "module.dnd-content.feats", label: "Player's Handbook feats" });

  assert.equal(f.nivel, 4);
  assert.deepEqual(f.req.car, { str: 13 });
  assert.deepEqual(f.requisitosNativosPendientes, []);
  assert.equal(f.fuenteDnd.reglas, "2014");
});

test("Spellcasting or Pact Magic se convierte en un requisito alternativo comprobable", () => {
  const f = metadataFeatNativo({
    _id: "eldritch-adept",
    name: "Eldritch Adept",
    type: "feat",
    system: {
      type: { value: "feat", subtype: "" },
      prerequisites: {},
      requirements: "Spellcasting or Pact Magic feature",
      source: { rules: "2014", book: "Tasha's Cauldron of Everything" },
      description: { value: "<p>You have studied occult lore.</p>" }
    }
  }, { collection: "module.tashas.feats", label: "Tasha's Feats" });

  assert.deepEqual(f.req.itemsAlternativas, [["spellcasting", "pact-magic"]]);
  assert.deepEqual(f.requisitosNativosPendientes, []);
});

test("los requisitos verdaderamente desconocidos exigen confirmación del DM y conservan su texto", () => {
  const f = metadataFeatNativo({
    _id: "secret-heritage",
    name: "Secret Heritage",
    type: "feat",
    system: {
      type: { value: "feat", subtype: "" },
      prerequisites: {},
      requirements: "A hidden heritage granted by the DM",
      source: { rules: "2014", book: "Campaign Setting" },
      description: { value: "<p>You have studied unusual traditions.</p>" }
    }
  }, { collection: "module.campaign.feats", label: "Campaign Feats" });

  assert.ok(f.requisitosNativosPendientes.some(x => /hidden heritage granted by the DM/.test(x)));
});

test("la deduplicación conserva ediciones distintas y elimina la copia duplicada de la misma edición", () => {
  assert.equal(claveDedupeFeat("Alert", "Player's Handbook", "2024"), claveDedupeFeat("Alert", "Feats SRD", "2024"));
  assert.notEqual(claveDedupeFeat("Alert", "Player's Handbook", "2024"), claveDedupeFeat("Alert", "Player's Handbook (2014)", "2014"));
});

test("convierte requisitos estructurados de característica de clase sin bloquear las dotes oficiales", () => {
  const f = metadataFeatNativo({
    _id: "archery",
    name: "Archery",
    type: "feat",
    system: {
      type: { value: "feat", subtype: "fightingStyle" },
      prerequisites: { level: null, repeatable: false, items: ["fighting-style"] },
      requirements: "",
      source: { rules: "2024", book: "Player's Handbook" },
      description: { value: "<p>Prerequisite: Fighting Style Feature</p>" }
    }
  }, { collection: "dnd5e.feats24", label: "Feats" });
  assert.equal(f.categoria, "class");
  assert.equal(f.nivel, 1);
  assert.deepEqual(f.req.items, ["fighting-style"]);
  assert.deepEqual(f.requisitosNativosPendientes, []);
});

test("Spellcasting or Pact Magic queda representado como requisito alternativo verificable", () => {
  const f = metadataFeatNativo({
    _id: "eldritch-adept",
    name: "Eldritch Adept",
    type: "feat",
    system: {
      type: { value: "feat", subtype: "" },
      prerequisites: {},
      requirements: "",
      source: { rules: "2014", book: "Tasha's Cauldron of Everything" },
      description: { value: "<p>Prerequisite: Spellcasting or Pact Magic feature</p>" }
    }
  }, { collection: "module.tashas.feats", label: "Tasha's Feats" });
  assert.deepEqual(f.req.itemsAlternativas, [["spellcasting", "pact-magic"]]);
  assert.deepEqual(f.requisitosNativosPendientes, []);
});
test("oculta la ficha PF2e cuando su conversión D&D ya existe en el catálogo de Ecos", () => {
  assert.equal(esFeatPF2eYaConvertido({ _id: "WC4xLBGmBsdOdHWu", name: "Natural Medicine" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "wYerMk6F1RZb0Fwt", name: "Battle Medicine" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "3ZerjLH8ls3JT6cD", name: "Robust Recovery" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "KxaYlC50zzHysJj8", name: "Titan Wrestler" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "dNH8OHEvx3vI9NBQ", name: "Nimble Dodge" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "KpFetnUqTiweypZk", name: "Group Impression" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "wbjTkaKRygpaZS0r", name: "Secret Speech" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "nowEaHgIyij7im8F", name: "Train Animal" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "FJK7JTLSgugRIlvS", name: "Rapid Mantel" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "FbGPETHJR9VKxf9i", name: "Folk Dowsing" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "jM72TjJ965jocBV8", name: "Shield Block" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "bh2jHyyYrkLMsIdX", name: "Prescient Planner" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "qvLcZGsV0HP2O0CG", name: "Battle Planner" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "fOIUmDGa9gkeCHA0", name: "Supertaster" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "P04Hw8E6WAWARKHP", name: "Quick Climb" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "aFoVHsuInMOkTZoQ", name: "Incredible Scout" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "n0S0tJiOJPQk0Rne", name: "Legendary Linguist" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "Vk7BzAb3D9r226sI", name: "Legendary Guide" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "muMOxZyduEFv8UT6", name: "A Home in Every Port" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "dYMxP8SsHrwOze8v", name: "Divine Guidance" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "S4emcZI9KsvCjSvF", name: "Comical Recovery" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "aAoFc10cOpxGypOY", name: "Sign Language" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "RLBYJiGMVkaGL5w9", name: "Wary Disarmament" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "unknown", name: "Plant Empathy" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "unknown", name: "A feat not converted yet" }), false);
});


test("las adaptaciones de la etapa 30 ocultan sus dos entradas PF2e de origen", () => {
  assert.equal(esFeatPF2eYaConvertido({ _id: "aJUXbe9HJVvv0Mxa", name: "Breath Control" }), true);
  assert.equal(esFeatPF2eYaConvertido({ _id: "iOY6YfGBaOvMNAor", name: "Underwater Marauder" }), true);
});


test("la adaptación de Sofocar llamas oculta su entrada PF2e de origen", () => {
  assert.equal(esFeatPF2eYaConvertido({ _id: "TZDQM59QbGDLheEM", name: "Stifle Flames" }), true);
});
