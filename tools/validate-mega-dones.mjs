import fs from "node:fs";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const read = path => fs.readFileSync(new URL(path, root), "utf8");
const catalog = JSON.parse(read("data/mega-dones.json"));
const oldDnd = JSON.parse(read("data/dotes-dnd5e-originales.json"));
const categories = ["oficio", "fuera", "combate"];
const slots = [2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 20];
// Columna de cada camino (cabe en los huecos 2, 3, 5, 8, 11, 14, 17 y 20) y ramas opcionales.
const mainSpine = [2, 3, 5, 7, 11, 14, 17, 20];
const mainBranches = { 6: 5, 9: 7, 10: 7, 13: 11, 15: 14, 18: 17 };
const expansionSpine = [1, 3, 5, 7, 11, 13, 17, 19];
const expansionBranches = { 9: 7, 15: 13 };
const byIdLevel = (chain, level) => chain.find(d => d.nivel === level);
const expansionLevels = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
// Tercera ampliación (29-dic-2026): un solitario por clasificación en cada nivel de elección.
const thirdLevels = [1, 2, 3, 5, 8, 11, 14, 17, 20];
const extra = level => thirdLevels.includes(level) ? 1 : 0;
const allowedEffectKeys = /^system\.(skills\.[a-z]{3}\.value|abilities\.(str|dex|con|int|wis|cha)\.proficient|attributes\.(init\.bonus|hp\.bonuses\.level|ac\.bonus))$/;
const artisanTools = ["alchemist", "brewer", "calligrapher", "carpenter", "cartographer", "cobbler", "cook", "glassblower", "jeweler", "leatherworker", "mason", "painter", "potter", "smith", "tinker", "weaver", "woodcarver"];
const classes = ["barbarian", "bard", "cleric", "druid", "fighter", "monk", "paladin", "ranger", "rogue", "sorcerer", "warlock", "wizard", "artificer"];

assert.equal(catalog.schemaVersion, 1);
assert.equal(catalog.totalSolitarios, 239);
assert.equal(catalog.totalEncadenados, 82);
assert.equal(catalog.megaDones.length, 321);
assert.deepEqual(catalog.nivelesTerceraAmpliacion, thirdLevels);
assert.deepEqual(catalog.nivelesDeExpansion, expansionLevels);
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
  assert.ok(typeof d.resumen === "string" && d.resumen.length >= 25 && d.resumen.length <= 120, d.id + ": resumen de una frase");
  assert.match(d.resumen, /^[A-ZÁÉÍÓÚÑ¿][^]*\.$/, d.id + ": el resumen empieza en mayúscula y termina en punto");
  assert.doesNotMatch(d.resumen.slice(0, -1), /\. /, d.id + ": el resumen es una sola frase");
  for (const efecto of d.efectos ?? []) {
    assert.ok(efecto.nombre && Array.isArray(efecto.cambios) && efecto.cambios.length, d.id + ": efecto incompleto");
    for (const c of efecto.cambios) {
      assert.match(c.key, allowedEffectKeys, d.id + ": clave de efecto no revisada " + c.key);
      assert.ok([2, 4].includes(c.mode), d.id + ": modo de efecto");
    }
  }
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
  const base = level === 1 ? 8 : slots.includes(level) ? 9 : 6;
  assert.equal(countByLevel.get(level), base + (expansionLevels.includes(level) ? 13 : 0) + 3 * extra(level),
    `Nivel ${level}: cinco opciones adicionales en los hitos alternos`);
  const solitarias = catalog.megaDones.filter(d => d.nivel === level && d.tipo === "solitaria");
  for (const category of categories) {
    const baseSolitarias = level === 1 && category === "combate" ? 4 : 2;
    assert.equal(solitarias.filter(d => d.categoria === category).length, baseSolitarias + (expansionLevels.includes(level) ? 3 : 0) + extra(level),
      `Nivel ${level}: una opción solitaria adicional de ${category}`);
  }
}

for (const category of categories) {
  assert.equal(countByCategory[category].solitaria, category === "combate" ? 81 : 79);
  assert.equal(countByCategory[category].encadenada, category === "oficio" ? 34 : 24);
}

assert.deepEqual([...classCoverage].sort(), [...classes].sort(),
  "Las trece clases de D&D deben tener una especialidad de combate");

for (const category of categories) {
  const chain = catalog.megaDones
    .filter(d => d.categoria === category && d.tipo === "encadenada"
      && !d.id.startsWith("cadena-taller-campana-")
      && !d.id.startsWith("cadena-mando-frontera-")
      && !d.id.startsWith("cadena-cofradia-viva-")
      && !d.id.startsWith("cadena-red-de-rastros-"))
    .sort((a, b) => a.nivel - b.nivel);
  assert.deepEqual(chain.map(d => d.nivel), slots);
  let previous = catalog.megaDones.find(d => d.id === ({oficio:"oficio-maestro-iniciado",fuera:"cronista-de-campo",combate:"guarda-de-la-frontera"}[category]));
  const byLevel = new Map(chain.map(d => [d.nivel, d]));
  for (const level of mainSpine) {
    const step = byLevel.get(level);
    assert.deepEqual(step.prerrequisitosDotes, [previous.id], `${step.id}: eslabón incorrecto`);
    previous = step;
  }
  for (const [level, from] of Object.entries(mainBranches))
    assert.deepEqual(byLevel.get(Number(level)).prerrequisitosDotes, [byLevel.get(from).id], `rama de nivel ${level}: debe exigir el eslabón de nivel ${from}`);
}

for (const [prefix, category] of [["cadena-taller-campana", "oficio"], ["cadena-mando-frontera", "combate"], ["cadena-cofradia-viva", "oficio"], ["cadena-red-de-rastros", "fuera"]]) {
  const chain = catalog.megaDones.filter(d => d.id.startsWith(prefix + "-")).sort((a, b) => a.nivel - b.nivel);
  assert.deepEqual(chain.map(d => d.nivel), expansionLevels, prefix + ": debe avanzar cada dos niveles impares");
  assert.deepEqual(chain[0].prerrequisitosDotes, [], prefix + ": la raíz se elige en nivel 1");
  assert.equal(chain[0].categoria, category);
  for (let i = 1; i < chain.length; i++) assert.equal(chain[i].categoria, category);
  for (let i = 1; i < expansionSpine.length; i++)
    assert.deepEqual(byIdLevel(chain, expansionSpine[i]).prerrequisitosDotes, [prefix + "-" + expansionSpine[i - 1]], prefix + ": cada escalón de la columna exige el anterior");
  for (const [level, from] of Object.entries(expansionBranches))
    assert.deepEqual(byIdLevel(chain, Number(level)).prerrequisitosDotes, [prefix + "-" + from], prefix + ": rama opcional");
}
for (const level of expansionLevels) {
  const added = catalog.megaDones.filter(d => d.nivel === level && (
    d.id === ({1:"boticario-de-marcha",3:"carpintero-de-guardia",5:"mecanicista-de-campo",7:"cocinero-de-compania",9:"curtidor-de-expedicion",11:"alquimista-de-campana",13:"maestro-de-monturas",15:"cirujano-de-vanguardia",17:"arquitecto-del-bastion",19:"forjador-de-obras-maestras"})[level]
    || d.id === ({1:"voz-del-mercado",3:"rastreador-de-senales",5:"negociador-de-frontera",7:"analista-de-criaturas",9:"guia-de-expediciones",11:"perito-de-escenas",13:"mediador-de-crisis",15:"infiltrador-de-salones",17:"mentor-de-caravanas",19:"cronista-de-los-reinos"})[level]
    || d.id === ({1:"guardia-del-companero",3:"tecnica-de-apertura",5:"paso-de-ruptura",7:"guardia-circular",9:"golpe-calculado",11:"llamada-a-las-armas",13:"contraataque-disciplinado",15:"cazador-de-conjuradores",17:"lider-de-formacion",19:"maestro-del-frente"})[level]
    || d.id === "cadena-taller-campana-" + level
    || d.id === "cadena-mando-frontera-" + level
  ));
  assert.equal(added.length, 5, "Nivel " + level + ": tres solitarios y dos encadenados nuevos");
}
for (const d of catalog.megaDones.filter(d => d.categoria === "oficio")) {
  if (d.herramientasElegibles?.length) {
    assert.ok(d.herramientasElegibles.length >= 15, d.id + ": debe ofrecer variedad de herramientas");
    assert.ok(d.herramientasElegibles.every(tool => artisanTools.includes(tool)), d.id + ": herramienta desconocida");
  } else {
    const toolsForFeat = [...(d.herramientas ?? []), ...(d.herramientasPericia ?? [])];
    assert.ok(toolsForFeat.length > 0, d.id + ": debe conceder dominio de una herramienta");
    assert.ok(toolsForFeat.every(tool => artisanTools.includes(tool)), d.id + ": herramienta desconocida");
  }
  assert.ok(typeof d.tecnicaOficio === "string" && d.tecnicaOficio.length >= 45, d.id + ": técnica profesional concreta");
}

assert.equal(catalog.reglaOficios.includes("herramienta"), true);
assert.equal(catalog.reglaOficios.includes("1d6"), true);
assert.equal(catalog.reglaOficios.includes("Descanso Corto"), true);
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

console.log(`Mega-dones validados: ${catalog.megaDones.length} total · 239 solitarios · 82 encadenados · 13 clases · 20 niveles.`);
