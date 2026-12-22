import fs from "node:fs";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const read = path => fs.readFileSync(new URL(path, root), "utf8");
const catalog = JSON.parse(read("data/mega-dones.json"));
const oldDnd = JSON.parse(read("data/dotes-dnd5e-originales.json"));
const categories = ["oficio", "fuera", "combate"];
const slots = [2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 20];
const classes = ["barbarian", "bard", "cleric", "druid", "fighter", "monk", "paladin", "ranger", "rogue", "sorcerer", "warlock", "wizard", "artificer"];

assert.equal(catalog.schemaVersion, 1);
assert.equal(catalog.totalSolitarios, 122);
assert.equal(catalog.totalEncadenados, 42);
assert.equal(catalog.megaDones.length, 164);
assert.doesNotMatch(JSON.stringify(catalog), /PF2e|Pathfinder|Paizo/i, "El catálogo jugable no debe publicar referencias de otros juegos.");
assert.match(catalog.criterioDnd5e ?? "", /D&D 5e/);
assert.equal(oldDnd.dotes.length, 145, "El catálogo D&D anterior se conserva intacto");

const ids = catalog.megaDones.map(d => d.id);
assert.equal(new Set(ids).size, ids.length, "Los IDs de mega-dones deben ser únicos");
assert.equal(new Set(catalog.megaDones.map(d => d.nombre.toLocaleLowerCase("es"))).size, ids.length,
  "Los títulos deben ser únicos");

const byId = new Map(catalog.megaDones.map(d => [d.id, d]));
const countByLevel = new Map();
const countByCategory = Object.fromEntries(categories.map(c => [c, { solitaria: 0, encadenada: 0 }]));
const classCoverage = new Set();

for (const d of catalog.megaDones) {
  assert.ok(ids.includes(d.id));
  assert.ok(Number.isInteger(d.nivel) && d.nivel >= 1 && d.nivel <= 20, d.id);
  assert.ok(categories.includes(d.categoria), d.id);
  assert.ok(["solitaria", "encadenada"].includes(d.tipo), d.id);
  assert.ok(typeof d.descripcion === "string" && d.descripcion.length >= 100, d.id);
  assert.ok(Array.isArray(d.prerrequisitosDotes), d.id);
  countByLevel.set(d.nivel, (countByLevel.get(d.nivel) ?? 0) + 1);
  countByCategory[d.categoria][d.tipo]++;

  for (const prereqId of d.prerrequisitosDotes) {
    const prereq = byId.get(prereqId);
    assert.ok(prereq, `${d.id}: prerrequisito inexistente ${prereqId}`);
    assert.ok(prereq.nivel < d.nivel, `${d.id}: el prerrequisito debe ser de un nivel inferior`);
    assert.equal(prereq.categoria, d.categoria, `${d.id}: la cadena debe conservar su clasificación`);
  }
  for (const classId of d.clase ?? []) {
    assert.ok(classes.includes(classId), `${d.id}: clase D&D desconocida ${classId}`);
    assert.equal(d.categoria, "combate", `${d.id}: una especialidad de clase debe pertenecer a combate`);
    classCoverage.add(classId);
  }
  for (const alias of d.aliases ?? []) {
    assert.ok(typeof alias === "string" && alias.length > 0, `${d.id}: alias vacío`);
  }
}

for (let level = 1; level <= 20; level++) {
  assert.equal(countByLevel.get(level), level === 1 ? 8 : slots.includes(level) ? 9 : 6,
    `Nivel ${level}: se esperan opciones suficientes y tres cadenas en los hitos`);
  const solitarias = catalog.megaDones.filter(d => d.nivel === level && d.tipo === "solitaria");
  for (const category of categories) {
    assert.equal(solitarias.filter(d => d.categoria === category).length, level === 1 && category === "combate" ? 4 : 2,
      `Nivel ${level}: deben existir dos opciones solitarias de ${category}`);
  }
}

for (const category of categories) {
  assert.equal(countByCategory[category].solitaria, category === "combate" ? 42 : 40);
  assert.equal(countByCategory[category].encadenada, 14);
}

assert.deepEqual([...classCoverage].sort(), [...classes].sort(),
  "Las trece clases de D&D deben tener una especialidad de combate");

for (const category of categories) {
  const chain = catalog.megaDones
    .filter(d => d.categoria === category && d.tipo === "encadenada")
    .sort((a, b) => a.nivel - b.nivel);
  assert.deepEqual(chain.map(d => d.nivel), slots);
  let previous = catalog.megaDones.find(d => d.id === ({oficio:"oficio-maestro-iniciado",fuera:"cronista-de-campo",combate:"guarda-de-la-frontera"}[category]));
  for (const step of chain) {
    assert.deepEqual(step.prerrequisitosDotes, [previous.id], `${step.id}: eslabón incorrecto`);
    previous = step;
  }
}

assert.equal(catalog.reglaOficios.includes("inventado"), true);
const claudia = byId.get("coloso-polimata");
const odonata = byId.get("guardiana-del-brezal");
assert.ok(claudia && odonata, "Deben existir los dos mega-dones de preservación");
assert.equal(claudia.nivel, 1);
assert.equal(odonata.nivel, 1);
assert.equal(claudia.categoria, "combate");
assert.equal(odonata.categoria, "combate");
assert.ok(claudia.aliases.includes("presa-de-coloso") && claudia.aliases.includes("aptitud-polivalente"));
assert.ok(odonata.aliases.includes("desvio-instintivo") && odonata.aliases.includes("herbolaria-de-campana"));
assert.doesNotMatch(claudia.descripcion + odonata.descripcion, /PF2e|Pathfinder|Paizo/i, "Los textos jugables son originales y D&D");

console.log(`Mega-dones validados: ${catalog.megaDones.length} total · 122 solitarios · 42 encadenados · 13 clases · 20 niveles.`);
