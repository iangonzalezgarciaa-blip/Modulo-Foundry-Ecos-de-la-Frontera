import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/mega-dones.json", import.meta.url), "utf8"));
const categories = ["oficio", "fuera", "combate"];
const slots = [2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 20];
// Columna de cada camino (cabe en los huecos 2, 3, 5, 8, 11, 14, 17 y 20) y ramas opcionales.
const mainSpine = [2, 3, 5, 7, 11, 14, 17, 20];
const mainBranches = { 6: 5, 9: 7, 10: 7, 13: 11, 15: 14, 18: 17 };
const expansionSpine = [1, 3, 5, 7, 11, 13, 17, 19];
const expansionBranches = { 9: 7, 15: 13 };
const expansionLevels = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
const thirdLevels = [1, 2, 3, 5, 8, 11, 14, 17, 20];
const extra = level => thirdLevels.includes(level) ? 1 : 0;
const classes = ["barbarian", "bard", "cleric", "druid", "fighter", "monk", "paladin", "ranger", "rogue", "sorcerer", "warlock", "wizard", "artificer"];

test("el catálogo reúne 321 mega-dones, sin sustituir el inventario histórico", () => {
  assert.equal(catalog.megaDones.length, 321);
  assert.equal(catalog.totalSolitarios, 239);
  assert.equal(catalog.totalEncadenados, 82);
});

test("cada nivel tiene opciones independientes de las tres clasificaciones", () => {
  for (let level = 1; level <= 20; level++) {
    const rows = catalog.megaDones.filter(d => d.nivel === level && d.tipo === "solitaria");
    assert.equal(rows.length, (level === 1 ? 8 : 6) + (expansionLevels.includes(level) ? 9 : 0) + 3 * extra(level), `nivel ${level}`);
    for (const category of categories) {
      assert.equal(rows.filter(d => d.categoria === category).length, (level === 1 && category === "combate" ? 4 : 2) + (expansionLevels.includes(level) ? 3 : 0) + extra(level), `nivel ${level} · ${category}`);
    }
  }
});

test("los tres caminos encadenados tienen una columna de ocho eslabones y ramas opcionales", () => {
  const index = new Map(catalog.megaDones.map(d => [d.id, d]));
  for (const category of categories) {
    const chain = catalog.megaDones.filter(d => d.categoria === category && d.tipo === "encadenada"
      && !d.id.startsWith("cadena-taller-campana-") && !d.id.startsWith("cadena-mando-frontera-")
      && !d.id.startsWith("cadena-cofradia-viva-") && !d.id.startsWith("cadena-red-de-rastros-"))
      .sort((a,b) => a.nivel-b.nivel);
    assert.deepEqual(chain.map(d => d.nivel), slots);
    let prior = index.get({ oficio:"oficio-maestro-iniciado", fuera:"cronista-de-campo", combate:"guarda-de-la-frontera" }[category]);
    const byLevel = new Map(chain.map(d => [d.nivel, d]));
    for (const level of mainSpine) {
      const node = byLevel.get(level);
      assert.deepEqual(node.prerrequisitosDotes, [prior.id], node.id);
      assert.ok(node.nivel > prior.nivel);
      prior = node;
    }
    for (const [level, from] of Object.entries(mainBranches)) assert.deepEqual(byLevel.get(Number(level)).prerrequisitosDotes, [byLevel.get(from).id]);
  }
});

test("cada hito alterno añade tres solitarios y dos caminos con prerrequisitos", () => {
  assert.deepEqual(catalog.nivelesDeExpansion, expansionLevels);
  for (const level of expansionLevels) {
    const nodes = catalog.megaDones.filter(d => d.nivel === level && (d.id === "cadena-taller-campana-" + level || d.id === "cadena-mando-frontera-" + level));
    assert.equal(nodes.length, 2, "nivel " + level);
  }
  for (const prefix of ["cadena-taller-campana", "cadena-mando-frontera", "cadena-cofradia-viva", "cadena-red-de-rastros"]) {
    const chain = catalog.megaDones.filter(d => d.id.startsWith(prefix + "-")).sort((a,b) => a.nivel-b.nivel);
    assert.deepEqual(chain.map(d => d.nivel), expansionLevels);
    assert.deepEqual(chain[0].prerrequisitosDotes, []);
    for (let i=1;i<expansionSpine.length;i++) assert.deepEqual(chain.find(d => d.nivel === expansionSpine[i]).prerrequisitosDotes, [prefix + "-" + expansionSpine[i-1]]);
    for (const [level, from] of Object.entries(expansionBranches)) assert.deepEqual(chain.find(d => d.nivel === Number(level)).prerrequisitosDotes, [prefix + "-" + from]);
  }
});

test("los Oficios conceden herramientas reales y una mejora utilizable", () => {
  const office = catalog.megaDones.filter(d => d.categoria === "oficio");
  assert.ok(office.length >= 70);
  for (const d of office) {
    assert.ok(d.herramientasElegibles?.length || d.herramientas?.length || d.herramientasPericia?.length, d.id);
    assert.ok(d.tecnicaOficio?.length >= 45, d.id + " necesita técnica exclusiva");
  }
  assert.ok(office.filter(d => d.herramientasPericia?.length).length >= 12);
  for (const d of office) assert.ok(d.tecnicaOficio?.length >= 45, d.id + " necesita técnica exclusiva");
  assert.match(catalog.reglaOficios, /1d6/);
  assert.match(catalog.reglaOficios, /Descanso Corto/);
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
  assert.match(catalog.reglaOficios, /inventado/i);
  assert.match(catalog.reglaOficios, /coste/i);
  assert.match(catalog.reglaOficios, /límites/i);
  assert.ok(catalog.megaDones.some(d => d.categoria === "oficio" && /autómatas|umbral|golems/i.test(d.nombre)));
});

test("los dos mega-dones de preservación conservan las cuatro elecciones previas con reglas D&D originales", () => {
  const claudia = catalog.megaDones.find(d => d.id === "coloso-polimata");
  const odonata = catalog.megaDones.find(d => d.id === "guardiana-del-brezal");
  assert.ok(claudia && odonata);
  assert.equal(claudia.nivel, 1);
  assert.equal(odonata.nivel, 1);
  assert.ok(claudia.aliases.includes("presa-de-coloso"));
  assert.ok(claudia.aliases.includes("aptitud-polivalente"));
  assert.ok(odonata.aliases.includes("desvio-instintivo"));
  assert.ok(odonata.aliases.includes("herbolaria-de-campana"));
  assert.doesNotMatch(claudia.descripcion + odonata.descripcion, /PF2e|Pathfinder|Paizo/i);
});

test("el catálogo activo contiene solo reglas originales presentadas para D&D 5e", () => {
  assert.equal(typeof catalog.criterioDnd5e, "string");
  assert.doesNotMatch(JSON.stringify(catalog), /PF2e|Pathfinder|Paizo/i);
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

test("la segunda ampliación añade cinco opciones por hito impar", () => {
  const lvls = [1,3,5,7,9,11,13,15,17,19];
  const solo = [
    {1:"oficio-herbolario-de-senda",3:"oficio-alfarero-de-provisiones",5:"oficio-ingeniero-de-travesia",7:"oficio-marinero-de-guardia",9:"oficio-ritualista-de-vidrio",11:"oficio-curtidor-de-guerra",13:"oficio-restaurador-de-campana",15:"oficio-artesano-de-rescate",17:"oficio-maestro-de-puentes",19:"oficio-arconte-de-taller"},
    {1:"memoria-de-rostros",3:"negociador-de-fogatas",5:"investigador-de-siniestros",7:"guia-de-rutas-imposibles",9:"lector-de-ruinas",11:"diplomatico-de-fronteras",13:"observador-de-conspiraciones",15:"maestro-de-mensajeros",17:"navegante-de-destinos",19:"cronista-de-epocas"},
    {1:"paso-del-escudo",3:"respuesta-veloz",5:"quiebra-de-guardia",7:"cazador-de-flancos",9:"golpe-de-ruptura",11:"disciplina-de-centinela",13:"protector-de-conjuros",15:"ofensiva-coordinada",17:"baluarte-viviente",19:"voluntad-inquebrantable"}
  ];
  for (const level of lvls) {
    const options = solo.map(map => catalog.megaDones.find(d => d.id === map[level]));
    assert.equal(options.filter(Boolean).length, 3);
    assert.deepEqual(options.map(d => d.categoria).sort(), ["combate","fuera","oficio"]);
    assert.ok(catalog.megaDones.some(d => d.id === "cadena-cofradia-viva-" + level));
    assert.ok(catalog.megaDones.some(d => d.id === "cadena-red-de-rastros-" + level));
  }
  for (const prefix of ["cadena-cofradia-viva","cadena-red-de-rastros"]) {
    const chain = catalog.megaDones.filter(d=>d.id.startsWith(prefix+"-")).sort((a,b)=>a.nivel-b.nivel);
    assert.deepEqual(chain.map(d=>d.nivel), lvls);
    assert.deepEqual(chain[0].prerrequisitosDotes, []);
    for(let i=1;i<expansionSpine.length;i++) assert.deepEqual(chain.find(d => d.nivel === expansionSpine[i]).prerrequisitosDotes,[prefix + "-" + expansionSpine[i-1]]);
  }
});


test("la expansión de vida comunitaria cubre los diez hitos con tres mega-dones originales por nivel", () => {
  const levels = [1,3,5,7,9,11,13,15,17,19];
  for (const level of levels) {
    const rows = catalog.megaDones.filter(d => d.nivel === level && ["despensa-viviente","voz-del-vecindario","defensor-de-civiles","maestro-de-aprendices","educador-popular","evacuacion-disciplinada","constructor-de-pozos","jurista-de-frontera","custodio-de-prisioneros","guardián-de-graneros","mediador-de-familias","rescate-bajo-fuego","tasador-de-mercados","diplomatico-de-comunidades","circulo-de-proteccion-civil","conservador-de-archivos","investigador-de-linajes","mando-de-refugio","ingeniero-de-acueductos","mediador-de-conflictos-publicos","escolta-de-lideres","fundador-de-gremio","consejero-de-sucesion","retirada-de-compania","arquitecto-de-refugios","veedor-de-instituciones","baluarte-de-refugiados","maestro-de-obras-publicas","estadista-de-frontera","ultima-linea-de-evacuacion"].includes(d.id));
    assert.equal(rows.length, 3, "nivel " + level);
    assert.deepEqual(rows.map(d => d.categoria).sort(), ["combate","fuera","oficio"]);
  }
});

test("cada mega-don dice en una frase lo que permite hacer", () => {
  for (const d of catalog.megaDones) {
    assert.equal(typeof d.resumen, "string", d.id);
    assert.ok(d.resumen.length >= 25 && d.resumen.length <= 120, d.id);
    assert.ok(d.resumen.endsWith("."), d.id);
    assert.doesNotMatch(d.resumen.slice(0, -1), /\. /, d.id + " tiene más de una frase");
  }
  assert.equal(new Set(catalog.megaDones.map(d => d.resumen)).size, catalog.megaDones.length, "no se repiten resúmenes");
});

test("la tercera ampliación añade un solitario por clasificación en cada nivel de elección", () => {
  const nuevos = ["oficio-remendon-de-caminos","oficio-pintor-de-senales","oficio-flechero-de-la-marca","oficio-caligrafo-de-cifras","oficio-tejedor-de-lonas","oficio-maestro-fundidor","oficio-destilador-de-esencias","oficio-ceramista-de-hornos-altos","oficio-gran-relojero",
    "lector-del-cielo","lengua-de-senas-de-frontera","amigo-de-las-bestias","jugador-de-ventaja","ojo-de-contrabandista","caminante-de-nieves-y-arenas","confesor-de-viajeros","memoria-de-mil-mapas","conocido-en-todas-partes",
    "reflejos-de-centinela","piel-curtida","presa-de-hierro","desvio-de-proyectiles","mente-templada","torbellino-de-acero","aliento-de-hierro","impulso-del-vencedor","inmortal-del-frente"];
  const rows = nuevos.map(id => catalog.megaDones.find(d => d.id === id));
  assert.ok(rows.every(Boolean));
  assert.deepEqual(catalog.nivelesTerceraAmpliacion, thirdLevels);
  for (const level of thirdLevels) {
    assert.deepEqual(rows.filter(d => d.nivel === level).map(d => d.categoria).sort(), ["combate", "fuera", "oficio"], "nivel " + level);
  }
  for (const d of rows) {
    assert.equal(d.tipo, "solitaria");
    assert.deepEqual(d.prerrequisitosDotes, []);
  }
  const automaticos = rows.filter(d => d.efectos?.length);
  assert.ok(automaticos.length >= 8, "los nuevos que pueden automatizarse llevan su efecto de Foundry");
  for (const d of automaticos) assert.match(d.descripcion, /Foundry/, d.id + " avisa de que Foundry lo aplica");
});
