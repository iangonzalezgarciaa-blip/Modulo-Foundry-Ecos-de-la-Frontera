/**
 * Normalización del catálogo unificado de dotes.
 * No copia texto de libros: los documentos oficiales se leen directamente de los compendios
 * que el usuario tiene instalados en Foundry.
 */
const normalizar = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const CATEGORIAS = Object.freeze({
  origin: "Origen",
  general: "General",
  fightingstyle: "Estilo de combate",
  "fighting-style": "Estilo de combate",
  epicboon: "Don épico",
  "epic-boon": "Don épico"
});

// IDs PF2e cuya identidad mecánica ya está representada por una dote D&D de Ecos.
const PF2E_CUBIERTOS_POR_DND = Object.freeze({
  "WC4xLBGmBsdOdHWu": ["Herbolaria de campaña"],
  "wYerMk6F1RZb0Fwt": ["Primeros auxilios tácticos"],
  "3ZerjLH8ls3JT6cD": ["Protocolo antitóxico", "Resistencia antitóxica"],
  "KxaYlC50zzHysJj8": ["Presa de coloso", "Dominio de colosos"],
  "dNH8OHEvx3vI9NBQ": ["Desvío instintivo"],
  "KpFetnUqTiweypZk": ["Impresión colectiva"],
  "wbjTkaKRygpaZS0r": ["Discurso cifrado"],
  "nowEaHgIyij7im8F": ["Adiestramiento de campo"],
  "FJK7JTLSgugRIlvS": ["Saliente rápido"],
  "FbGPETHJR9VKxf9i": ["Radiestesia de campo"],
  "jM72TjJ965jocBV8": ["Bloqueo reactivo"],
  "bh2jHyyYrkLMsIdX": ["Planificación previsora"],
  "qvLcZGsV0HP2O0CG": ["Planificador de batallas"],
  "S4emcZI9KsvCjSvF": ["Recuperación cómica"],
  "fOIUmDGa9gkeCHA0": ["Paladar experto"],
  "P04Hw8E6WAWARKHP": ["Escalada magistral"],
  "aFoVHsuInMOkTZoQ": ["Vanguardia alerta"],
  "n0S0tJiOJPQk0Rne": ["Lengua franca"],
  "Vk7BzAb3D9r226sI": ["Guía del horizonte"],
  "muMOxZyduEFv8UT6": ["Un hogar en cada puerto"],
  "dYMxP8SsHrwOze8v": ["Guía divina"],
  "Wsrw68pklQyaScMX": ["Entrenamiento fonético"],
  "aAoFc10cOpxGypOY": ["Lengua de señas"],
  "RLBYJiGMVkaGL5w9": ["Desactivación cautelosa"],
  "aJUXbe9HJVvv0Mxa": ["Control de la respiración"],
  "iOY6YfGBaOvMNAor": ["Combate subacuático"],
  "TZDQM59QbGDLheEM": ["Sofocar llamas"],
  "Lc4dJZivRwU3QEmT": ["Auxiliar de armaduras"],
  "lQs2i9L09MQiZSPC": ["Charlatán arcano"],
  "JtjnFsOToBLnSRO9": ["Etiqueta cortesana"],
  "jDdOqFmZLwE4dblQ": ["Carterista"],
  "hVZbnsDuXihggylt": ["Sustracción sutil"],
  "e4KB4pSkx2lDBNw3": ["Disfraz rápido"],
  "ar2DUlvDK4LDcH9J": ["Intimidación rápida"],
  "lEgYzFHransLkSvI": ["Conocedor de sociedades secretas"],
  "QLeMH5mQgh28sa5o": ["Especialidad artesana"],
  "ASy9AKEIRxPYUi5o": ["Reparador de campo"],
  "xT593tHyPkumPuzz": ["Remiendo provisional"],
  "Ws9JlysHcFoz6WAQ": ["Examen forense"],
  "gnH9SpdNQegDqIar": ["Aprovechamiento de la presa"],
  "xLD9EmkEmT8hgwv7": ["Facsímil de campo"],
  "gUqvezs2zzoTXFAI": ["Intimidación colectiva"],
  "t3btih0O5RUwWynt": ["Guardado discreto"],
  "f0faBEUPtspdutKx": ["Intérprete acrobático"],
  "tGIXuk0XeWmG04CX": ["Rastros del entorno"],
  "yUuU9xyotrpwpTyC": ["Lectura labial"],
  "Peyf3L7c9esRTsgR": ["Pronóstico de intemperie"],
  "Dvz54d6aPhjsmUux": ["Ojo del embustero"],
  "xQMz6eDgX75WX2ce": ["Mirada intimidante"],
  "LQw0yIMDUJJkq1nD": ["Descenso amortiguado"],
  "BV5jpSifVJsTwoO7": ["Vigía agreste"],
  "Jivt1iaqKfT6EcwV": ["Instinto antinatural"],
  "4UXyMtXLaOxuH6Js": ["Comentario oportuno"],
  "0GF2j54roPFIDmXf": ["Burla incisiva"],
  "XFJiGllNZp8Xebda": ["Presencia intimidante"]
});
const PF2E_CUBIERTOS_POR_NOMBRE = new Set(["plant empathy", "empatia vegetal"]);

export function esFeatPF2eYaConvertido(entry = {}) {
  const id = String(entry._id ?? entry.id ?? "").trim();
  const nombre = normalizar(entry.name ?? entry.nombre);
  return Object.hasOwn(PF2E_CUBIERTOS_POR_DND, id) || PF2E_CUBIERTOS_POR_NOMBRE.has(nombre);
}

const ATRIBUTOS = Object.freeze({
  strength: "str", str: "str", fuerza: "str",
  dexterity: "dex", dex: "dex", destreza: "dex",
  constitution: "con", con: "con", constitucion: "con",
  intelligence: "int", int: "int", inteligencia: "int",
  wisdom: "wis", wis: "wis", sabiduria: "wis",
  charisma: "cha", cha: "cha", carisma: "cha"
});

export function esPackCandidatoDotes(pack = {}) {
  const metadata = pack.metadata ?? pack;
  const collection = String(pack.collection ?? metadata.id ?? metadata.name ?? "");
  const label = String(metadata.label ?? metadata.name ?? "");
  const clave = normalizar(collection + " " + label);
  const id = collection.toLowerCase();

  // No confundir características/rasgos de clase, raza, trasfondo o monstruo con dotes elegibles.
  if (/^dnd5e\.(classes|classes24|classfeatures|monsterfeatures|backgrounds|races|origins24)$/.test(id)) return false;
  if (/(class.?features|monster.?features|rasgos de monstruos|rasgos de clase)/.test(clave)) return false;

  const sistema = String(metadata.system ?? metadata.package?.system ?? "").toLowerCase();
  if (sistema && sistema !== "dnd5e") return false;
  const nombreFeats = /(^|[._\s-])(feats?|dotes?)([._\s-]|$)/i.test(collection + " " + label);
  // Packs oficiales selectos: feats SRD 2014 y catálogo 2024. Otros paquetes
  // se admiten cuando se identifican expresamente como Feats/Dotes en un mundo D&D5e.
  const packNativoConocido = /^dnd5e\.(feats24|items)$/.test(id);
  return packNativoConocido || nombreFeats;
}

/** Convierte categoría y requisitos nativos a metadatos de selección; el documento permanece en su compendio. */
export function metadataFeatNativo(item = {}, pack = {}) {
  if (item.type !== "feat") return null;

  const system = item.system ?? {};
  const tipoSistema = normalizar(system.type?.subtype || system.type?.value || "");
  const fuenteReglas = String(system.source?.rules ?? "").trim();
  const fuente = String(system.source?.book || system.source?.custom || pack.label || pack.name || pack.collection || "Compendio D&D 5e");
  const descripcion = String(system.description?.value ?? "");
  const requisitos = String(system.requirements ?? "").trim();
  const primeraParte = descripcion.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 500);
  const prereqDescripcion = primeraParte.match(/(?:prerequisite|prerrequisito)\s*:\s*([^.;]+)/i)?.[1]?.trim() ?? "";
  const textoRequisitos = [requisitos, prereqDescripcion].filter(Boolean).join("; ");
  const tipoDnd = CATEGORIAS[tipoSistema] ? tipoSistema : (fuenteReglas === "2024" ? "general" : "legacy");
  const categoria = tipoDnd === "fightingstyle" || tipoDnd === "fighting-style" ? "class" : "general";

  const prereq = system.prerequisites ?? {};
  const nivelExplicito = Number(prereq.level);
  const matchNivel = textoRequisitos.match(/(?:level|nivel)\s*(\d+)\s*\+?/i);
  let nivel = Number.isInteger(nivelExplicito) && nivelExplicito > 0 ? nivelExplicito : (matchNivel ? Number(matchNivel[1]) : null);

  if (nivel == null) {
    if (tipoDnd === "epicboon" || tipoDnd === "epic-boon") nivel = 19;
    else if (tipoDnd === "origin") nivel = 1;
    else if (tipoDnd === "fightingstyle" || tipoDnd === "fighting-style") nivel = 1;
    else if (tipoDnd === "general" || tipoDnd === "legacy") nivel = 4;
    else nivel = 1;
  }
  nivel = Math.min(20, Math.max(1, nivel));

  const limpio = textoRequisitos
    .replace(/(?:level|nivel)\s*\d+\s*\+?/ig, "")
    .replace(/(?:prerequisite|prerrequisito)\s*:/ig, "")
    .replace(/[(),;]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const req = { pericias: [], car: {} };
  const pendientes = [];
  const itemsEstructurados = Array.isArray(prereq.items) ? prereq.items : [];
  req.items = itemsEstructurados
    .map(item => typeof item === "string" ? item : (item?.id ?? item?.slug ?? item?.value ?? ""))
    .map(item => String(item).trim()).filter(Boolean);
  const prereqPlano = normalizar(limpio);
  if (/spellcasting\s+or\s+pact magic(?:\s+feature)?/.test(prereqPlano)) {
    req.itemsAlternativas = [["spellcasting", "pact-magic"]];
  } else if (/\bspellcasting(?:\s+feature)?\b/.test(prereqPlano)) {
    req.items.push("spellcasting");
  } else if (/\bpact magic(?:\s+feature)?\b/.test(prereqPlano)) {
    req.items.push("pact-magic");
  }

  let resto = limpio;
  // Estos requisitos tienen representación verificable en la hoja D&D y no deben
  // quedar bloqueados como si fueran texto desconocido.
  if (req.items.includes("fighting-style")) resto = resto.replace(/\bfighting style feature\b/ig, " ");
  if (req.itemsAlternativas?.some(grupo => grupo.includes("spellcasting") && grupo.includes("pact-magic"))) {
    resto = resto.replace(/\bspellcasting\s+or\s+pact magic(?:\s+feature)?\b/ig, " ");
  } else {
    if (req.items.includes("spellcasting")) resto = resto.replace(/\bspellcasting(?:\s+feature)?\b/ig, " ");
    if (req.items.includes("pact-magic")) resto = resto.replace(/\bpact magic(?:\s+feature)?\b/ig, " ");
  }
  const opcionesAtributos = limpio.match(/\b(strength|dexterity|constitution|intelligence|wisdom|charisma|fuerza|destreza|constitucion|inteligencia|sabiduria|carisma)\s+or\s+(strength|dexterity|constitution|intelligence|wisdom|charisma|fuerza|destreza|constitucion|inteligencia|sabiduria|carisma)\s+(\d+)\s*\+?/i);
  const atributoSimple = limpio.match(/\b(strength|dexterity|constitution|intelligence|wisdom|charisma|fuerza|destreza|constitucion|inteligencia|sabiduria|carisma)\s+(\d+)\s*(?:or higher|or above|o superior|o más|\+)?/i);

  if (opcionesAtributos) {
    req.carAlternativas = [
      { [ATRIBUTOS[normalizar(opcionesAtributos[1])]]: Number(opcionesAtributos[3]) },
      { [ATRIBUTOS[normalizar(opcionesAtributos[2])]]: Number(opcionesAtributos[3]) }
    ];
    resto = resto.replace(opcionesAtributos[0], " ");
  } else if (atributoSimple) {
    req.car[ATRIBUTOS[normalizar(atributoSimple[1])]] = Number(atributoSimple[2]);
    resto = resto.replace(atributoSimple[0], " ");
  }

  resto = resto.replace(/\b(or higher|or above|o superior|o mas)\b/gi, " ").replace(/\s+/g, " ").trim();
  // Conserva literalmente los conectores lógicos del prerrequisito para que el DM
  // pueda comprobar «A o B» sin que el normalizador lo convierta en «A B».
  if (resto) pendientes.push(resto.replace(/\s+/g, " ").trim());
  if ((tipoDnd === "fightingstyle" || tipoDnd === "fighting-style") && !req.items.length) {
    pendientes.push("requiere la característica Estilo de combate de D&D; confirma que la ficha la posee");
  }

  const prereqDesconocidos = Object.keys(prereq).filter(key => !["level", "repeatable", "items"].includes(key) && prereq[key] != null && prereq[key] !== false && prereq[key] !== "");
  if (prereqDesconocidos.length) pendientes.push("prerrequisitos estructurados no reconocidos: " + prereqDesconocidos.join(", "));

  const reglas = fuenteReglas === "2024" ? "2024" : fuenteReglas === "2014" ? "2014" : (tipoDnd === "legacy" ? "2014" : "2024");
  const nombreCategoria = CATEGORIAS[tipoDnd] ?? "D&D clásico";
  const nombre = String(item.name ?? "").trim();
  const id = `dnd5e:${pack.collection ?? pack.id ?? pack.name ?? "pack"}:${item._id ?? normalizar(nombre)}`;
  return {
    id,
    nombre,
    categoria,
    nivel,
    clase: [],
    ascendencia: [],
    req,
    prerrequisitosDotes: [],
    requisitosNativosPendientes: [...new Set(pendientes)],
    repetible: Boolean(prereq.repeatable || /\brepeatable\b|\brepetible\b/i.test(descripcion)),
    rareza: "common",
    tipo: "dote",
    originalDnd: true,
    fuente,
    fuenteDnd: { reglas, categoria: nombreCategoria, tipo: tipoDnd },
    adaptacion: { estado: "completa" }
  };
}

export function claveDedupeFeat(nombre, fuente, reglas) {
  return [normalizar(nombre), normalizar(reglas)].join("|");
}
