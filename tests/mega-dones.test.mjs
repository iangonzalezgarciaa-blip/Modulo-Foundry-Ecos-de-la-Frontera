import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/mega-dones.json", import.meta.url), "utf8"));
const categories = ["oficio", "fuera", "combate"];
const slots = [2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 20];
const classes = ["barbarian", "bard", "cleric", "druid", "fighter", "monk", "paladin", "ranger", "rogue", "sorcerer", "warlock", "wizard", "artificer"];

test("el catálogo reúne 162 mega-dones, sin sustituir el inventario histórico", () => {
  assert.equal(catalog.megaDones.length, 162);
  assert.equal(catalog.totalSolitarios, 120);
  assert.equal(catalog.totalEncadenados, 42);
});

test("cada nivel tiene opciones independientes de las tres clasificaciones", () => {
  for (let level = 1; level <= 20; level++) {
    const rows = catalog.megaDones.filter(d => d.nivel === level && d.tipo === "solitaria");
    assert.equal(rows.length, 6, `nivel ${level}`);
    for (const category of categories) {
      assert.equal(rows.filter(d => d.categoria === category).length, 2, `nivel ${level} · ${category}`);
    }
  }
});

test("los tres caminos encadenados avanzan por los 14 huecos reales", () => {
  const index = new Map(catalog.megaDones.map(d => [d.id, d]));
  for (const category of categories) {
    const chain = catalog.megaDones.filter(d => d.categoria === category && d.tipo === "encadenada")
      .sort((a,b) => a.nivel-b.nivel);
    assert.deepEqual(chain.map(d => d.nivel), slots);
    let prior = index.get({ oficio:"oficio-maestro-iniciado", fuera:"cronista-de-campo", combate:"guarda-de-la-frontera" }[category]);
    for (const node of chain) {
      assert.deepEqual(node.prerrequisitosDotes, [prior.id]);
      assert.ok(node.nivel > prior.nivel);
      prior = node;
    }
  }
});

test("las trece clases de D&D tienen una especialidad de combate restringida por nivel de clase", () => {
  const coverage = new Set(catalog.megaDones.flatMap(d => d.clase ?? []));
  assert.deepEqual([...coverage].sort(), [...classes].sort());
  for (const d of catalog.megaDones.filter(d => d.clase?.length)) {
    assert.equal(d.categoria, "combate");
    assert.ok(d.nivel >= 2);
  }
});

test("los oficios inventados y derivados son válidos, con coste y límites acordados", () => {
  assert.match(catalog.reglaOficios, /inventados/i);
  assert.match(catalog.reglaOficios, /coste/i);
  assert.match(catalog.reglaOficios, /límites/i);
  assert.ok(catalog.megaDones.some(d => d.categoria === "oficio" && /autómatas|umbral|golems/i.test(d.nombre)));
});

test("cada mega-don tiene nombre, nivel, clasificación y una regla escrita", () => {
  const ids = catalog.megaDones.map(d => d.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const d of catalog.megaDones) {
    assert.ok(d.nombre.length >= 5);
    assert.ok(Number.isInteger(d.nivel) && d.nivel >= 1 && d.nivel <= 20);
    assert.ok(categories.includes(d.categoria));
    assert.ok(d.descripcion.length >= 100);
  }
});
