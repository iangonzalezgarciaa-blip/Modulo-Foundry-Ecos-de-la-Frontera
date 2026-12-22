/**
 * Mega-dones por nivel · regla opcional de progresión de Ecos.
 * Los feats normales jugables se cargan desde data/dotes-dnd5e-originales.json,
 * incluido en el propio módulo y diseñado para D&D 5e. No depende de JSON locales.
 * La distribución por huecos es una regla de campaña, no la progresión básica de D&D.
 * Las opciones de linaje heredadas mantienen compatibilidad con los compendios antiguos.
 * Se revierte: «Quitar» en cada hueco o «Deshacer» en el chat; el ajuste del mundo apaga la pestaña.
 */
import { PACKS } from "./pf2e-dotes.js";
import { esPackCandidatoDotes, metadataFeatNativo, claveDedupeFeat, esFeatPF2eYaConvertido } from "./dotes-catalogo.js";

const MOD = "ecos-frontera";
export const PESTANA = "ecosDotes";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const lista = x => Array.from(x?.contents ?? x ?? []);
const sinTildes = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
export const slug = s => sinTildes(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Cada hito abre una elección universal. Las categorías pasan a ser filtros, no bloqueos. */
export const HUECOS_DOTE = Object.freeze([
  { nivel: 1, cat: "all" }, { nivel: 2, cat: "all" }, { nivel: 3, cat: "all" }, { nivel: 5, cat: "all" }, { nivel: 6, cat: "all" },
  { nivel: 7, cat: "all" }, { nivel: 9, cat: "all" }, { nivel: 10, cat: "all" }, { nivel: 11, cat: "all" },
  { nivel: 13, cat: "all" }, { nivel: 14, cat: "all" }, { nivel: 15, cat: "all" }, { nivel: 17, cat: "all" },
  { nivel: 18, cat: "all" }, { nivel: 20, cat: "all" }
]);
export const NOMBRE_CAT = { all: "Mega-don", oficio: "Oficios", fuera: "Fuera de combate", combate: "Dentro de combate", class: "De clase/combate", ancestry: "De especie/linaje", skill: "De habilidad", general: "General", herencia: "Linaje" };
/** Compatibilidad histórica: las dotes antiguas mantienen sus categorías; los huecos nuevos cargan un catálogo exclusivo de mega-dones. */
export const CATS_HUECO = { all: ["class", "ancestry", "skill", "general"], class: ["class"], ancestry: ["ancestry"], skill: ["skill"], general: ["general"] };
export const CLASE_ES = { barbarian: "Bárbaro", bard: "Bardo", paladin: "Paladín", cleric: "Clérigo", druid: "Druida", fighter: "Guerrero", monk: "Monje",
  ranger: "Explorador", rogue: "Pícaro", sorcerer: "Hechicero", wizard: "Mago", warlock: "Brujo", artificer: "Artífice" };
const NOMBRE_PERICIA = { acr: "Acrobacias", arc: "Arcanos", ath: "Atletismo", dec: "Engaño", per: "Persuasión", itm: "Intimidación", med: "Medicina",
  nat: "Naturaleza", prf: "Interpretación", rel: "Religión", his: "Historia", ste: "Sigilo", sur: "Supervivencia", slt: "Juego de manos",
  prc: "Percepción", ins: "Perspicacia", inv: "Investigación", ani: "Trato con animales", crafting: "herramientas de artesano" };
const NOMBRE_HERRAMIENTA = {
  thief: "herramientas de ladrón",
  alchemist: "suministros de alquimista",
  brewer: "suministros de cervecero",
  calligrapher: "suministros de calígrafo",
  carpenter: "herramientas de carpintero",
  cartographer: "herramientas de cartógrafo",
  cobbler: "herramientas de zapatero",
  cook: "utensilios de cocinero",
  glassblower: "herramientas de soplador de vidrio",
  jeweler: "herramientas de joyero",
  leatherworker: "herramientas de peletero",
  mason: "herramientas de albañil",
  painter: "suministros de pintor",
  potter: "herramientas de alfarero",
  smith: "herramientas de herrero",
  tinker: "herramientas de hojalatero",
  weaver: "herramientas de tejedor",
  woodcarver: "herramientas de tallador de madera"
};
const CAR_ES = { str: "Fuerza", dex: "Destreza", con: "Constitución", int: "Inteligencia", wis: "Sabiduría", cha: "Carisma" };
const ARTE = new Set(["alchemist", "brewer", "calligrapher", "carpenter", "cartographer", "cobbler", "cook", "glassblower", "jeweler",
  "leatherworker", "mason", "painter", "potter", "smith", "tinker", "weaver", "woodcarver"]);
const RE_KIT_SANADOR = /healer'?s kit|kit de sanador|equipo de sanador|kit de curandero|kit m[eé]dico|botiqu/i;
function cargasDisponibles(item) {
  const usos = item?.system?.uses;
  if (Number(usos?.max) > 0) return Math.max(0, Number(usos.value ?? (Number(usos.max) - Number(usos.spent ?? 0))) || 0);
  return Math.max(0, Number(item?.system?.quantity ?? 0) || 0);
}
function inventarioRequisitos(items) {
  const cargasKit = items.reduce((total, item) => {
    const esKit = RE_KIT_SANADOR.test(item?.name ?? "")
      || RE_KIT_SANADOR.test(item?.flags?.babele?.originalName ?? "")
      || item?.system?.identifier === "healers-kit";
    return total + (esKit ? cargasDisponibles(item) : 0);
  }, 0);
  return { "healers-kit": cargasKit };
}

/** Los huecos de una hoja de nivel `nivel`; `abierto` si ya llegó a ese nivel. Puro. */
export function huecosDe({ nivel = 1, herencia = false } = {}) {
  const l = HUECOS_DOTE.map(h => ({ clave: String(h.nivel), nivel: h.nivel, cat: h.cat, abierto: nivel >= h.nivel }));
  if (herencia) l.unshift({ clave: "herencia", nivel: 1, cat: "herencia", abierto: true });
  return l;
}
/** Los huecos que se abren al pasar de `antes` a `ahora`. Puro. */
export const huecosNuevos = (antes, ahora) => HUECOS_DOTE.filter(h => h.nivel > (Number(antes) || 0) && h.nivel <= (Number(ahora) || 0));

/**
 * Compatibilidad entre especies D&D y rasgos de ascendencia/linaje PF2e.
 *
 * «Ascendencia» es una categoría del contenido fuente PF2e, no una categoría nativa
 * de D&D 5e. En la interfaz se presenta como dote de especie/linaje y se filtra por
 * la especie real del actor. Solo se aceptan identificadores y alias explícitos:
 * nunca se infiere una ascendencia por encontrar una palabra dentro de un ID propio.
 *
 * Las correspondencias temáticas (warforged/automaton, triton/azarketi, etc.) son
 * aproximaciones visibles en el catálogo; el DM puede añadir o retirar compatibilidad.
 */
export const ESPECIE_DND_A_LINAJES_PF2E = Object.freeze({
  dwarf: ["dwarf"], "hill-dwarf": ["dwarf"], "mountain-dwarf": ["dwarf"], duergar: ["dwarf"], "gray-dwarf": ["dwarf"],
  elf: ["elf"], "high-elf": ["elf"], "wood-elf": ["elf"], "dark-elf": ["elf"], drow: ["elf"],
  "sea-elf": ["elf"], eladrin: ["elf"], "shadar-kai": ["elf"],
  gnome: ["gnome"], "forest-gnome": ["gnome"], "rock-gnome": ["gnome"], "deep-gnome": ["gnome"], svirfneblin: ["gnome"],
  halfling: ["halfling"], "lightfoot-halfling": ["halfling"], "stout-halfling": ["halfling"], "ghostwise-halfling": ["halfling"],
  human: ["human"], "variant-human": ["human"],
  orc: ["orc"],
  dragonborn: ["dragonblood"], "chromatic-dragonborn": ["dragonblood"], "gem-dragonborn": ["dragonblood"], "metallic-dragonborn": ["dragonblood"],
  aasimar: ["nephilim"], "fallen-aasimar": ["nephilim"], "protector-aasimar": ["nephilim"], "scourge-aasimar": ["nephilim"],
  tiefling: ["nephilim"], "abyssal-tiefling": ["nephilim"], "chthonic-tiefling": ["nephilim"], "infernal-tiefling": ["nephilim"],
  goliath: ["jotunborn"], firbolg: ["firbolg"],
  "half-elf": ["human", "elf", "aiuvarin"], "half-orc": ["human", "orc", "dromaar"],
  goblin: ["goblin"], kobold: ["kobold"], hobgoblin: ["hobgoblin"], bugbear: ["bugbear"], lizardfolk: ["lizardfolk"],
  tabaxi: ["catfolk"], kenku: ["tengu"], centaur: ["centaur"], minotaur: ["minotaur"],
  warforged: ["automaton"], triton: ["azarketi"], owlin: ["strix"], shifter: ["beastkin"], fairy: ["sprite"],
  "air-genasi": ["sylph"], "earth-genasi": ["oread"], "fire-genasi": ["naari"], "water-genasi": ["undine"],
  aarakocra: ["strix"],
  // Thri-Kreen es una especie propia: no hereda dotes de Anadi, Kholo ni otras especies.
  "thri-kreen": [],
  strix: ["strix"]
});
/** No se conceden familias de otras especies por progresar como Thri-Kreen. */
export const ESPECIE_DND_A_LINAJES_PF2E_POR_NIVEL = Object.freeze({});
// Alias histórico para consumidores externos; el contenido sigue siendo el inventario PF2e.
export const ASC_DND = ESPECIE_DND_A_LINAJES_PF2E;
const ASC_ES = Object.freeze({
  enano: "dwarf", "enano de las colinas": "hill-dwarf", "enano de las montanas": "mountain-dwarf",
  elfo: "elf", "elfo alto": "high-elf", "elfo de los bosques": "wood-elf", "elfo oscuro": "dark-elf", drow: "drow", "elfo marino": "sea-elf",
  gnomo: "gnome", "gnomo de los bosques": "forest-gnome", "gnomo de las rocas": "rock-gnome", "gnomo de las profundidades": "deep-gnome",
  mediano: "halfling", "mediano ligero": "lightfoot-halfling", "mediano fornido": "stout-halfling",
  humano: "human", orco: "orc", draconido: "dragonborn", "draconido cromatico": "chromatic-dragonborn",
  aasimar: "aasimar", "aasimar caido": "fallen-aasimar", tiefling: "tiefling", tiflin: "tiefling", goliat: "goliath",
  semielfo: "half-elf", semiorco: "half-orc", goblin: "goblin", kobold: "kobold", hobgoblin: "hobgoblin",
  osgo: "bugbear", tabaxi: "tabaxi", kenku: "kenku", centauro: "centaur", minotauro: "minotaur",
  forjado: "warforged", "forjado de guerra": "warforged", triton: "triton", "hombre buho": "owlin", owlin: "owlin",
  cambiaformas: "shifter", shifter: "shifter", hada: "fairy", fairy: "fairy",
  "genasi de aire": "air-genasi", "genasi de tierra": "earth-genasi", "genasi de fuego": "fire-genasi", "genasi de agua": "water-genasi",
  "aarakocra": "aarakocra", firbolg: "firbolg"
});
export const NOMBRE_ASC = {
  dwarf: "Enano", elf: "Elfo", gnome: "Gnomo", halfling: "Mediano", human: "Humano", orc: "Orco",
  dragonblood: "Linaje dracónico (dracónido)", nephilim: "Linaje nefilim (aasimar/tiefling)",
  jotunborn: "Linaje gigante (goliat)", aiuvarin: "Linaje semielfo", dromaar: "Linaje semiorco",
  automaton: "Autómata (forjado de guerra)", azarketi: "Linaje acuático (tritón)", strix: "Linaje aviar (owlin/aarakocra)",
  beastkin: "Linaje cambiaformas (shifter)", sprite: "Linaje feérico", sylph: "Genasi de aire", oread: "Genasi de tierra",
  naari: "Genasi de fuego", undine: "Genasi de agua",
  goblin: "Goblin", kobold: "Kóbold", hobgoblin: "Hobgoblin", bugbear: "Osgo",
  anadi: "Anadi (artrópodo y veneno)", kholo: "Kholo (incluye la herencia Ant Kholo)", grippli: "Grippli (agilidad y salto)",
  lizardfolk: "Iruxi (hombre lagarto)", vishkanya: "Vishkanya (toxinas)", kashrishi: "Kashrishi (rasgos psiónicos e insectiles)",
  catfolk: "Tabaxi/catfolk", tengu: "Kenku/tengu",
  centaur: "Centauro", minotaur: "Minotauro", changeling: "Linaje cambiante", dhampir: "Linaje dhampir", firbolg: "Firbolg",
  duskwalker: "Linaje del umbral", fetchling: "Linaje sombrío"
};

/**
 * Anatomía comprobada para dotes que dependen de alas o extremidades manipuladoras.
 * Las especies no incluidas no reciben esos rasgos por semejanza narrativa o de nombre.
 * El DM puede declararlos explícitamente en flags.ecos-frontera.anatomia de la especie.
 */
export const ANATOMIA_ESPECIE = Object.freeze({
  "thri-kreen": ["brazos-multiples"],
  uhrak: ["brazos-multiples"],
  dragonet: ["alas"],
  strix: ["alas"],
  sprite: ["alas"],
  fairy: ["alas"],
  owlin: ["alas"],
  aarakocra: ["alas"],
  "winged-tiefling": ["alas"]
});
const ANATOMIA_HERENCIA = Object.freeze({
  // Las herencias que ralentizan una caída no prueban por sí solas que existan alas.
});
const ANATOMIA_PF2E = Object.freeze({
  "ER19TNTiYbNvkhw8": ["alas"], // Desplegar las alas
  "FUOUyhHufNH4ri7H": ["alas"], // Alas de aire
  "J2CPfHKPvu6RGfY6": ["alas"], // Completamente volado
  "JrBqOxHZX20b8gTT": ["alas"], // Muñeco altísimo
  "Tl8yckXeTCHnwrlM": ["alas"], // Vuelo altísimo
  "UuVz1QY7QXD5cnLu": ["alas"], // Vuelo incipiente
  "WZC2XXQo6Pu2GQeo": ["alas"], // Forma altísima
  "XbsmAJ4fOCTVvrtf": ["alas"], // ¡Zas! ¡Zum!
  "YgytD4HGjWNFwiev": ["alas"], // Propulsión arcana: no se ofrece como vuelo sin alas
  "ZOlwVqWa4hfv44xX": ["alas"], // Alas de héroe
  "agvMFNvvuQFAveP8": ["alas"], // Alzar el vuelo
  "cmhfYMEM4uzrNIiV": ["alas"], // Energizar las alas
  "eWQCoF7zeYSyLgB5": ["alas"], // Alas fuertes
  "fhpCUQUKRNtJMnf6": ["alas"], // Hacia el cielo
  "hNr4OrMdCMhQLbtB": ["alas"], // Vuelo del Wyrmling
  "jXi4pZiYVakeqEXF": ["alas"], // Vuelo de dragón verdadero
  "nN2zGODUOmkoxZgj": ["alas"], // Vuelo pleno
  "pe6cHJzzMm5Tr25G": ["alas"], // Vuelo juvenil
  "ryRpqixE7cN8svwB": ["alas"], // Alas evanescentes
  "vtCrMziYxNyj8kP7": ["alas"], // Alas divinas
  "zQgdTW7CPYw8km5F": ["alas"] // Vuelo del dragón
});
function anatomiaDeFicha(actor, raza, items) {
  const anatomia = new Set();
  const agregar = valores => {
    for (const valor of Array.isArray(valores) ? valores : valores ? [valores] : []) {
      const id = slug(valor);
      if (id) anatomia.add(id);
    }
  };
  const idsEspecie = [
    raza?.system?.identifier,
    raza?.name,
    raza?.flags?.[MOD]?.pf2e?.slug
  ].map(slug).filter(Boolean);
  for (const id of idsEspecie) agregar(ANATOMIA_ESPECIE[id]);
  agregar(raza?.flags?.[MOD]?.anatomia);
  agregar(actor?.flags?.[MOD]?.anatomia);
  for (const item of items) {
    const meta = item.flags?.[MOD]?.pf2e ?? {};
    const ids = [meta.slug, meta.nombre, item.system?.identifier, item.name].map(slug).filter(Boolean);
    for (const id of ids) agregar(ANATOMIA_HERENCIA[id]);
    agregar(item.flags?.[MOD]?.anatomia);
    agregar(meta.anatomia);
  }
  return [...anatomia];
}

/** Devuelve los linajes PF2e compatibles con la especie D&D del actor y sus linajes versátiles. */
export function slugsAscendencia({ raza = null, herencias = [], manual = null, nivel = 20 } = {}) {
  const s = new Set();
  const nivelActual = Math.max(1, Number(nivel) || 1);
  let claveEspecie = null;
  for (const m of [manual].flat()) if (m) s.add(slug(m));
  if (raza?.pf2e) {
    s.add(slug(raza.pf2e));
  } else if (raza) {
    const id = slug(raza.identifier ?? "");
    const nombre = sinTildes(raza.name ?? "");
    // Coincidencia exacta por identifier primero; luego alias de nombre en español.
    const nombreSlug = slug(raza.name ?? "");
    claveEspecie = Object.hasOwn(ESPECIE_DND_A_LINAJES_PF2E, id)
      ? id
      : Object.hasOwn(ESPECIE_DND_A_LINAJES_PF2E, nombreSlug)
        ? nombreSlug
        : ASC_ES[nombre] ?? null;
    const familiasCompatibles = ESPECIE_DND_A_LINAJES_PF2E[claveEspecie] ?? [];
    if (claveEspecie && familiasCompatibles.length === 0) s.add(claveEspecie);
    for (const x of familiasCompatibles) s.add(x);
    for (const etapa of ESPECIE_DND_A_LINAJES_PF2E_POR_NIVEL[claveEspecie] ?? []) {
      if (nivelActual >= Number(etapa.nivel)) for (const x of etapa.linajes ?? []) s.add(x);
    }
  }
  for (const h of herencias) if (h?.versatil && h.nombre) s.add(slug(h.nombre));
  return [...s];
}

/** Requisitos de una dote contra un personaje. `faltan`: lo que no cumple; `dudas`: lo que decide el DM. Puro. */
export function revisarRequisitos(req = {}, ctx = {}) {
  const faltan = [], dudas = [];
  for (const p of req.pericias ?? []) {
    const tiene = p.skill === "crafting" ? (ctx.arte ?? 0) : (ctx.pericias?.[p.skill] ?? 0);
    const pide = p.rango >= 2 ? 2 : 1;
    if (tiene < pide) faltan.push(`${pide === 2 ? "pericia" : "competencia"} en ${NOMBRE_PERICIA[p.skill] ?? p.skill}`);
    if (p.rango >= 3) dudas.push(`El rango ${p.rango === 3 ? "maestro" : "legendario"} de PF2e se adapta a Pericia de D&D; confirma esta equivalencia.`);
    if (p.aproximada) dudas.push(`La habilidad PF2e de esta dote se ha aproximado a ${NOMBRE_PERICIA[p.skill] ?? p.skill}; confirma la equivalencia.`);
  }
  for (const alternativa of req.periciasAlternativas ?? []) {
    const opciones = Array.isArray(alternativa) ? alternativa : [];
    const cumple = opciones.some(p => {
      const tiene = p?.skill === "crafting" ? (ctx.arte ?? 0) : (ctx.pericias?.[p?.skill] ?? 0);
      return tiene >= (p?.rango >= 2 ? 2 : 1);
    });
    if (!cumple) {
      const nombres = opciones.map(p => NOMBRE_PERICIA[p?.skill] ?? p?.skill).filter(Boolean);
      faltan.push(`competencia en ${nombres.join(" o ") || "una de las habilidades alternativas"}`);
    }
  }
  for (const h of req.herramientas ?? []) {
    const id = String(h?.tool ?? "").trim();
    const pide = h?.rango >= 2 ? 2 : 1;
    const tiene = Number(ctx.herramientas?.[id] ?? 0) || 0;
    const nombre = NOMBRE_HERRAMIENTA[id] ?? (id ? `herramientas de ${id}` : "herramienta sin identificar");
    if (!id || tiene < pide) faltan.push(`${pide === 2 ? "pericia" : "competencia"} con ${nombre}`);
    if (h?.rango >= 3) dudas.push(`El rango ${h.rango === 3 ? "maestro" : "legendario"} de PF2e se adapta a Pericia de D&D; confirma esta equivalencia.`);
  }
  for (const alternativa of req.herramientasAlternativas ?? []) {
    const opciones = Array.isArray(alternativa) ? alternativa : [];
    const cumple = opciones.some(h => {
      const id = String(h?.tool ?? "").trim();
      const tiene = Number(ctx.herramientas?.[id] ?? 0) || 0;
      return Boolean(id) && tiene >= (h?.rango >= 2 ? 2 : 1);
    });
    if (!cumple) {
      const nombres = opciones
        .map(h => NOMBRE_HERRAMIENTA[String(h?.tool ?? "").trim()] ?? h?.tool)
        .filter(Boolean);
      faltan.push("competencia con al menos una herramienta de artesano" + (nombres.length ? ": " + nombres.join(", ") : ""));
    }
  }
  for (const objeto of req.objetos ?? []) {
    const id = String(objeto?.id ?? "").trim();
    const pide = Math.max(1, Number(objeto?.cargas ?? objeto?.cantidad ?? 1) || 1);
    const tiene = Number(ctx.objetos?.[id] ?? 0) || 0;
    if (!id || tiene < pide) faltan.push(objeto?.etiqueta ?? `un requisito de equipo: ${id || "desconocido"}`);
  }
  for (const [c, v] of Object.entries(req.car ?? {})) if ((ctx.car?.[c] ?? 10) < v) faltan.push(`${CAR_ES[c] ?? c} ${v}`);
  for (const item of req.items ?? []) {
    const id = slug(item);
    if (!ctx.requisitosItems?.has?.(id)) faltan.push(`la característica ${String(item).replace(/-/g, " ")}`);
  }
  const idiomasNecesarios = Math.max(0, Number(req.idiomas) || 0);
  if (idiomasNecesarios > (ctx.idiomas?.size ?? 0)) {
    faltan.push(`conocer al menos ${idiomasNecesarios} idiomas (tu ficha registra ${ctx.idiomas?.size ?? 0})`);
  }
  for (const alternativa of req.itemsAlternativas ?? []) {
    if (!alternativa.some(item => ctx.requisitosItems?.has?.(slug(item)))) {
      faltan.push(`una de estas características: ${alternativa.map(item => String(item).replace(/-/g, " ")).join(" o ")}`);
    }
  }
  for (const o of req.otros ?? []) {
    const k = String(o).toLowerCase().replace(/\s+heritage$/, "").trim();
    if (ctx.conocidas?.has?.(k)) { if (!ctx.dotesTomadas?.has?.(k)) faltan.push(`«${ctx.conocidas.get(k)}»`); }
    else dudas.push(String(o));
  }
  return { faltan, dudas };
}

/** ¿Puede tomar esta dote en este hueco? `fuera`: no corresponde a este hueco; `motivos`: por qué todavía no. Puro. */
export function evaluarDote(f = {}, hueco = null, ctx = {}) {
  if (ctx.tomadas?.has?.(f.id) && !f.repetible) return { ok: false, fuera: true, motivos: ["ya la tienes"], dudas: [] };
  // La anatomía es un requisito excluyente: no se puede saltar con «Tomar igual» ni por ser DM.
  const anatomiaRequerida = f.req?.anatomia ?? [];
  if (anatomiaRequerida.some(rasgo => !(ctx.anatomia ?? []).includes(rasgo))) {
    return { ok: false, fuera: true, motivos: [], dudas: [] };
  }
  const motivos = [], dudas = [], nivel = Number(f.nivel) || 1;
  if (hueco) {
    let cats = hueco.cat === "all" ? CATS_HUECO.all : (CATS_HUECO[hueco.cat] ?? []);
    // Compatibilidad con huecos antiguos: si la familia especializada no tiene
    // opciones alcanzables, se habilita el fallback general/habilidad.
    if (hueco.cat === "class" && ctx.sinClase) cats = ["general", "skill"];
    if (hueco.cat === "ancestry" && (ctx.sinEspecieCompatible ?? ctx.sinAscendencia)) cats = ["general", "skill"];
    if (!f.megaDon && !cats.includes(f.categoria)) return { ok: false, fuera: true, motivos: [], dudas: [] };
    if ((f.categoria === "class" || f.categoria === "combate") && (f.clase ?? []).length) {
      const nc = Math.max(0, ...(f.clase ?? []).map(c => Number(ctx.clases?.[c]) || 0));
      if (!nc) return { ok: false, fuera: true, motivos: [], dudas: [] };
      const tope = Math.min(hueco.nivel, nc);
      if (nivel > tope) motivos.push(`es de nivel ${nivel}; aquí entran hasta nivel ${tope}`);
    } else if (nivel > hueco.nivel) motivos.push(`es de nivel ${nivel}; este hueco es de nivel ${hueco.nivel}`);
    if (f.categoria === "ancestry") {
      const ascendencias = f.ascendencia ?? [];
      if (!ascendencias.length || !ascendencias.some(a => (ctx.especiesCompatibles ?? ctx.ascendencias ?? []).includes(a))) {
        return { ok: false, fuera: true, motivos: [], dudas: [] };
      }
    }
  } else if (nivel > (Number(ctx.nivel) || 20)) motivos.push(`es de nivel ${nivel}`);
  if (f.rareza && f.rareza !== "common" && !ctx.raras) motivos.push(f.rareza === "rare" ? "rara: con permiso del DM" : "poco común: con permiso del DM");
  for (const previo of f.prerrequisitosDotes ?? []) {
    const id = String(previo ?? "").trim();
    const clave = id.toLowerCase();
    if (id && !ctx.tomadas?.has?.(id) && !ctx.dotesTomadas?.has?.(clave)) {
      const indice = (f.prerrequisitosDotes ?? []).indexOf(previo);
      const nombre = ctx.nombresDotes?.get?.(clave)
        ?? ctx.conocidas?.get?.(clave)
        ?? f.nombresPrerrequisitos?.[indice]
        ?? id;
      motivos.push(`te falta la dote «${nombre}»`);
    }
  }
  const r = revisarRequisitos(f.req, ctx);
  motivos.push(...r.faltan.map(x => `te falta ${x}`));
  dudas.push(...r.dudas);
  if (f.req?.carAlternativas?.length) {
    const cumpleAlternativa = f.req.carAlternativas.some(opcion =>
      Object.entries(opcion).every(([caracteristica, valor]) => Number(ctx.car?.[caracteristica] ?? 10) >= Number(valor))
    );
    if (!cumpleAlternativa) motivos.push("te falta cumplir al menos una alternativa de característica (por ejemplo, Fuerza o Destreza 13)");
  }
  dudas.push(...(f.requisitosNativosPendientes ?? []));
  return { ok: !motivos.length, fuera: false, motivos, dudas };
}
/** Solo una dote sin dudas ni requisitos incumplidos se puede tomar directamente por un jugador. */
export function puedeTomarDoteComoJugador(evaluacion = {}) {
  return Boolean(
    !evaluacion.fuera
    && evaluacion.ok
    && !(evaluacion.motivos ?? []).length
    && !(evaluacion.dudas ?? []).length
  );
}

/**
 * Aplica la alternativa de categoría documentada para los huecos de Ecos.
 * Si el catálogo no contiene ninguna dote de clase/especie compatible y alcanzable
 * para ese personaje y nivel, el hueco acepta dotes generales o de habilidad.
 * No sustituye una opción de clase/especie existente que el personaje todavía no cumpla.
 */
export function contextoParaHueco(hueco, ctx = {}, feats = []) {
  if (hueco?.cat === "class") {
    const hayOpcion = feats.some(f => {
      if (f?.categoria !== "class") return false;
      const nivelDote = Number(f.nivel) || 1;
      if (nivelDote > (Number(hueco.nivel) || 20)) return false;
      return (f.clase ?? []).some(id => (Number(ctx.clases?.[id]) || 0) >= nivelDote);
    });
    if (!hayOpcion) return { ...ctx, sinClase: true };
  }
  if (hueco?.cat === "ancestry") {
    const compatibles = ctx.especiesCompatibles ?? ctx.ascendencias ?? [];
    const hayOpcion = feats.some(f =>
      f?.categoria === "ancestry"
      && (Number(f.nivel) || 1) <= (Number(hueco.nivel) || 20)
      && (f.ascendencia ?? []).some(id => compatibles.includes(id))
    );
    if (!hayOpcion) return { ...ctx, sinEspecieCompatible: true, sinAscendencia: true };
  }
  return ctx;
}

/** Linajes: los propios de la especie y los versátiles con compatibilidad expresa. Puro. */
export function evaluarHerencia(f = {}, ctx = {}) {
  if (ctx.tomadas?.has?.(f.id)) return { ok: false, fuera: true, motivos: [], dudas: [] };
  const compatibles = ctx.especiesCompatibles ?? ctx.ascendencias ?? [];
  // Un linaje versátil PF2e no equivale a un linaje D&D aplicable a toda especie.
  // Solo se ofrece si la especie real del personaje (o el permiso expreso del DM)
  // tiene registrada esa correspondencia.
  const linajeVersatil = f.versatil ? slug(f.nombre ?? "") : null;
  const compatible = f.versatil
    ? Boolean(linajeVersatil && compatibles.includes(linajeVersatil))
    : Boolean(f.ascendencia && compatibles.includes(f.ascendencia));
  return compatible
    ? { ok: true, fuera: false, motivos: [], dudas: [] }
    : { ok: false, fuera: true, motivos: [], dudas: [] };
}

/** Lo que la hoja aporta para elegir: nivel, clases, pericias, características, especie, dotes ya tomadas. */
export function contextoDe(actor, { conocidas = new Map(), raras = false } = {}) {
  const sys = actor?.system ?? {}, items = lista(actor?.items), fl = actor?.flags?.[MOD] ?? {};
  const nivel = Number(sys.details?.level) || Math.max(1, Math.ceil(Number(sys.details?.cr) || 1));
  const clases = {};
  for (const it of items) if (it.type === "class") { const id = it.system?.identifier || slug(it.name); clases[id] = (clases[id] ?? 0) + (Number(it.system?.levels) || 0); }
  if (fl.dotesClase) clases[fl.dotesClase] = Math.max(clases[fl.dotesClase] ?? 0, nivel);
  const pericias = {};
  for (const [k, s] of Object.entries(sys.skills ?? {})) pericias[k] = Number(s?.value ?? s?.proficient ?? 0) || 0;
  const herramientas = {};
  for (const [k, t] of Object.entries(sys.tools ?? {})) herramientas[k] = Number(t?.value ?? t?.proficient ?? 0) || 0;
  let arte = 0;
  for (const [k, t] of Object.entries(sys.tools ?? {})) if (ARTE.has(k)) arte = Math.max(arte, Number(t?.value ?? 0) || 0);
  const objetos = inventarioRequisitos(items);
  const car = {};
  for (const [k, a] of Object.entries(sys.abilities ?? {})) car[k] = Number(a?.value) || 10;
  const requisitosItems = new Set();
  for (const item of items) {
    for (const id of [item.system?.identifier, item.name, item.flags?.dnd5e?.identifier, item.flags?.[MOD]?.identifier]) {
      const key = slug(id);
      if (key) requisitosItems.add(key);
    }
  }
  // Spellcasting y Pact Magic se comprueban como rasgos reales de la ficha.
  // No se infieren solo por la clase: multiclase, subclase y nivel pueden cambiar el acceso.
  // La competencia con escudos vive en traits.armorProf, no como un Item independiente.
  const proficienciasArmadura = lista(actor.system?.traits?.armorProf?.value);
  if (proficienciasArmadura.some(value => ["shl", "shield", "shields"].includes(slug(value)))) {
    requisitosItems.add("shield-proficiency");
  }
  const datosIdiomas = sys.traits?.languages ?? {};
  const idiomasDeclarados = Array.isArray(datosIdiomas.value) ? datosIdiomas.value
    : typeof datosIdiomas.value === "string" ? datosIdiomas.value.split(/[;,]/) : [];
  const idiomasPersonalizados = typeof datosIdiomas.custom === "string" ? datosIdiomas.custom.split(/[;,]/) : [];
  const idiomas = new Set([...idiomasDeclarados, ...idiomasPersonalizados].map(value => slug(value)).filter(Boolean));
  const raza = items.find(i => i.type === "race");
  const herencias = items.map(i => i.flags?.[MOD]?.pf2e).filter(p => p?.tipo === "herencia");
  const especiesCompatibles = slugsAscendencia({ raza: raza ? { identifier: raza.system?.identifier, name: raza.name, pf2e: raza.flags?.[MOD]?.pf2e?.slug } : null,
    herencias: herencias.map(h => ({ versatil: h.versatil, nombre: h.nombre })), manual: fl.dotesAscendencia, nivel });
  const anatomia = anatomiaDeFicha(actor, raza, items);
  const tomadas = new Set(items.flatMap(i => [
    i.flags?.[MOD]?.pf2e?.id,
    i.flags?.[MOD]?.doteOriginal?.id,
    ...(i.flags?.[MOD]?.doteOriginal?.aliases ?? []),
    i.flags?.[MOD]?.doteDnd5e?.id
  ]).filter(Boolean));
  const dotesTomadas = new Set(items.flatMap(i => [
    i.flags?.[MOD]?.pf2e?.nombre,
    i.flags?.[MOD]?.doteOriginal?.id,
    ...(i.flags?.[MOD]?.doteOriginal?.aliases ?? []),
    i.flags?.[MOD]?.doteDnd5e?.id,
    i.flags?.babele?.originalName,
    i.name
  ]).filter(Boolean).map(s => String(s).toLowerCase().trim()));
  return { nivel, clases, pericias, herramientas, arte, objetos, car, requisitosItems, idiomas, especiesCompatibles, ascendencias: especiesCompatibles, anatomia,
    sinClase: !Object.keys(clases).some(c => c in CLASE_ES), sinEspecieCompatible: !especiesCompatibles.length,
    sinAscendencia: !especiesCompatibles.length, tomadas, dotesTomadas, conocidas, raras };
}
/** ¿Esta hoja tiene hueco de herencia? Las especies importadas de PF2e sí; las demás si el DM habilita el hueco. */
export const tieneHuecoHerencia = actor => !!(lista(actor?.items).find(i => i.type === "race")?.flags?.[MOD]?.pf2e?.tipo === "raza" || actor?.flags?.[MOD]?.dotesHuecoHerencia);
/** Las dotes de cada hueco. */
export function itemsPorHueco(actor) {
  const m = new Map();
  for (const i of lista(actor?.items)) { const c = i.flags?.[MOD]?.huecoDote; if (c != null && !m.has(String(c))) m.set(String(c), i); }
  return m;
}

/* ---------------- Foundry ---------------- */
const leer = (k, d) => { try { return game.settings.get(MOD, k); } catch { return d; } };
const activo = () => leer("dotesPorNivel", true) !== false && game.system?.id === "dnd5e";
const CACHE = {};
/** Metadatos D&D que usa el selector; conserva explícitamente las dependencias originales del catálogo. */
export function metadataDoteOriginal(item = {}, nombres = new Map()) {
  const prerrequisitosDotes = [...(item.prerrequisitosDotes ?? [])];
  return {
    id: item.id,
    nombre: item.nombre,
    categoria: item.categoria,
    nivel: item.nivel,
    familia: item.familia ?? "",
    etiquetas: item.etiquetas ?? [],
    clase: item.clase ?? [],
    ascendencia: item.ascendencia ?? [],
    req: item.req ?? {},
    prerrequisitosDotes,
    nombresPrerrequisitos: prerrequisitosDotes.map(id => nombres.get(id) ?? id),
    rareza: item.rareza ?? "common",
    repetible: Boolean(item.repetible),
    tipo: "dote",
    originalDnd: true,
    adaptacion: { estado: "completa" }
  };
}

/** Carga feats originales desde el JSON incluido en el propio módulo; no usa Data local ni compendios PF2e. */
async function indiceDotesOriginales() {
  const c = CACHE.dotesOriginales;
  if (c?.hora > Date.now() - 5 * 60e3) return c.lista;
  const url = `modules/${MOD}/data/dotes-dnd5e-originales.json`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`No se pudo leer el catálogo integrado de feats (${response.status}).`);
  const catalogo = await response.json();
  if (catalogo?.sistema !== "dnd5e" || !Array.isArray(catalogo.dotes)) {
    throw new Error("El catálogo integrado de feats no tiene un esquema D&D 5e válido.");
  }
  const nombres = new Map(catalogo.dotes.map(item => [item.id, item.nombre]));
  const l = catalogo.dotes.map(item => ({
    _id: item.item?._id,
    name: item.nombre,
    img: item.img ?? item.item?.img,
    req: item.requisitosTexto ?? "",
    descripcion: item.descripcion ?? item.item?.system?.description?.value ?? "",
    item: item.item,
    f: metadataDoteOriginal(item, nombres)
  }));
  if (l.some(e => !e._id || !e.name || !e.item || !e.f.id)) {
    throw new Error("Hay feats originales incompletos en el catálogo integrado.");
  }
  CACHE.dotesOriginales = { hora: Date.now(), lista: l };
  return l;
}

/**
 * Reúne el catálogo propio, las dotes presentes en los compendios D&D5e instalados
 * y dotes especiales revisadas por el DM. Los libros no se copian al módulo:
 * los documentos oficiales se leen directamente desde el compendio del mundo.
 */
async function indiceDotesNativas() {
  const cache = CACHE.dotesNativas;
  if (cache?.hora > Date.now() - 5 * 60e3) return cache.lista;
  const resultado = [], vistos = new Set();
  const packs = [...(game.packs ?? [])].filter(pack =>
    pack.documentName === "Item" && esPackCandidatoDotes({ collection: pack.collection, metadata: pack.metadata })
  ).sort((a, b) => {
    const prioridad = p => p.collection === "dnd5e.feats24" ? 0 : p.collection === "dnd5e.items" ? 1 : 2;
    return prioridad(a) - prioridad(b) || String(a.collection).localeCompare(String(b.collection));
  });

  for (const pack of packs) {
    let indice;
    try {
      indice = await pack.getIndex({ fields: [
        "type", "img", "system.requirements", "system.prerequisites", "system.type",
        "system.source", "system.description.value"
      ] });
    } catch (error) {
      console.warn(`${MOD} | no se pudo indexar el compendio ${pack.collection}`, error);
      continue;
    }
    for (const entry of lista(indice)) {
      if (entry.type !== "feat") continue;
      const f = metadataFeatNativo(entry, { ...pack.metadata, collection: pack.collection });
      if (!f) continue;
      const key = claveDedupeFeat(f.nombre, f.fuente, f.fuenteDnd.reglas);
      if (vistos.has(key)) continue;
      vistos.add(key);
      resultado.push({
        _id: entry._id, name: entry.name, img: entry.img,
        req: entry.system?.requirements ?? f.requisitosNativosPendientes.join("; "),
        descripcion: entry.system?.description?.value ?? "",
        item: null, f, origen: "compendium", packCollection: pack.collection
      });
    }
  }
  CACHE.dotesNativas = { hora: Date.now(), lista: resultado };
  return resultado;
}

/** Indexa las conversiones PF2e y su estado de aprobación individual; las pendientes solo las ve el DM. */
async function indiceDotesPF2eConRevision() {
  const pack = game.packs.get(`world.${PACKS.dotes.name}`);
  if (!pack) return [];
  const cache = CACHE.dotesPF2eConRevision;
  if (cache?.pack === pack && cache.hora > Date.now() - 5 * 60e3) return cache.lista;
  const idx = await pack.getIndex({ fields: [`flags.${MOD}.pf2e`, "system.requirements"] });
  const listaDotes = [];
  for (const entry of lista(idx)) {
    // Si su equivalente D&D ya está en el catálogo de Ecos, no ofrecer de nuevo
    // el documento PF2e antiguo como una segunda dote seleccionable.
    if (esFeatPF2eYaConvertido(entry)) continue;
    const meta = entry.flags?.[MOD]?.pf2e ?? {};
    // Esta opción exigía visión en la oscuridad y solo volvía a conceder el mismo sentido.
    if (String(meta.id ?? entry._id) === "akCO62yBCJLjjCZJ") continue;
    const revision = meta.revisionIndividual ?? meta.adaptacion?.revisionIndividual;
    const compatibilidad = meta.compatibilidadDnd ?? meta.adaptacion?.compatibilidadDnd;
    const aprobada = ["aprobada", "approved"].includes(String(revision).toLowerCase())
      && ["verificada", "verified"].includes(String(compatibilidad).toLowerCase());
    const categoria = ["class", "ancestry", "skill", "general"].includes(meta.categoria) ? meta.categoria : "general";
    const pendientes = aprobada ? [] : ["Pendiente de revisión individual y verificación de compatibilidad con D&D 5e."];
    const idFuente = String(meta.id ?? entry._id);
    const req = { ...(meta.req ?? {}) };
    const requisitosDeAnatomia = ANATOMIA_PF2E[idFuente] ?? [];
    if (requisitosDeAnatomia.length) req.anatomia = [...new Set([...(req.anatomia ?? []), ...requisitosDeAnatomia])];
    const nombreAnatomia = rasgo => rasgo === "alas" ? "alas funcionales" : rasgo === "brazos-multiples" ? "cuatro brazos manipuladores" : rasgo;
    const reqTexto = [
      entry.system?.requirements ?? "",
      ...requisitosDeAnatomia.map(nombreAnatomia)
    ].filter(Boolean).join("; ");
    const f = {
      ...meta, id: meta.id ?? `pf2e-${entry._id}`, nombre: meta.nombre ?? entry.name,
      categoria, nivel: Math.max(1, Number(meta.nivel) || 1), req,
      prerrequisitosDotes: meta.prerrequisitosDotes ?? [], tipo: "dote",
      revisionEstado: aprobada ? "aprobada" : "pendiente",
      requisitosNativosPendientes: pendientes,
      adaptacion: { ...meta.adaptacion, estado: meta.adaptacion?.estado ?? "manual" }
    };
    listaDotes.push({
      _id: entry._id, name: entry.name, img: entry.img,
      req: reqTexto, descripcion: "",
      item: null, f, origen: "pf2e", packCollection: pack.collection
    });
  }
  CACHE.dotesPF2eConRevision = { pack, hora: Date.now(), lista: listaDotes };
  return listaDotes;
}

function metadataMegaDon(d = {}, nombres = new Map()) {
  const prerrequisitosDotes = [...(d.prerrequisitosDotes ?? [])];
  return {
    id: d.id, nombre: d.nombre, categoria: d.categoria, nivel: d.nivel,
    familia: d.familia ?? "", oficio: d.oficio ?? "",
    tipoMegaDon: d.tipo ?? "solitaria", megaDon: true,
    clase: [...(d.clase ?? [])], req: d.req ?? { pericias: [], car: {}, otros: [] },
    prerrequisitosDotes,
    nombresPrerrequisitos: prerrequisitosDotes.map(id => nombres.get(id) ?? id),
    aliases: [...(d.aliases ?? [])], rareza: "common", repetible: false,
    tipo: "mega-don", adaptacion: { estado: "completa" }
  };
}

/** En los huecos de progresión solo aparecen mega-dones. Las dotes antiguas se conservan para asignación manual del DM y compatibilidad. */
async function indiceMegaDones() {
  const cache = CACHE.megaDones;
  if (cache?.hora > Date.now() - 5 * 60e3) return cache.lista;
  const url = `modules/${MOD}/data/mega-dones.json`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`No se pudo leer el catálogo de mega-dones (${response.status}).`);
  const catalogo = await response.json();
  if (catalogo?.schemaVersion !== 1 || !Array.isArray(catalogo.megaDones)) {
    throw new Error("El catálogo de mega-dones no tiene un esquema válido.");
  }
  const nombres = new Map(catalogo.megaDones.map(d => [d.id, d.nombre]));
  const uid = value => {
    let hash = 2166136261;
    for (const char of String(value)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    return (hash >>> 0).toString(16).padStart(8, "0").repeat(2).slice(0, 16);
  };
  const listaMega = catalogo.megaDones.map(d => {
    const f = metadataMegaDon(d, nombres);
    const requisitos = [
      `Nivel ${d.nivel}`,
      d.clase?.length ? `Nivel ${d.nivel} de ${d.clase.map(id => CLASE_ES[id] ?? id).join(" o ")}` : "",
      d.prerrequisitosDotes?.length ? `Requiere: ${d.prerrequisitosDotes.map(id => nombres.get(id) ?? id).join(", ")}` : ""
    ].filter(Boolean).join("; ");
    const detalle = [
      `<p><strong>Clasificación:</strong> ${esc(NOMBRE_CAT[d.categoria] ?? d.categoria)} · <strong>Nivel:</strong> ${d.nivel}</p>`,
      `<p><strong>Camino:</strong> ${esc(d.familia ?? "Especialidad independiente")}</p>`,
      `<p>${esc(d.descripcion)}</p>`,
      d.oficio ? `<p><strong>Oficio elegido:</strong> ${esc(d.oficio)}. Los oficios derivados e inventados también son válidos cuando su práctica, materiales, coste y límites se acuerdan con el DM.</p>` : "",
      d.prerrequisitosDotes?.length ? `<p><strong>Prerrequisito:</strong> ${esc(d.prerrequisitosDotes.map(id => nombres.get(id) ?? id).join(", "))}</p>` : "",
      d.clase?.length ? `<p><strong>Especialidad de clase:</strong> ${esc(d.clase.map(id => CLASE_ES[id] ?? id).join(" o "))}.</p>` : "",
      `<p><em>${d.tipo === "encadenada" ? "Camino encadenado: ocupa un hueco y exige haber elegido el eslabón anterior." : "Mega-don solitario: puedes elegirlo sin invertir elecciones anteriores."}</em></p>`
    ].filter(Boolean).join("");
    const efectos = d.id === "coloso-polimata" ? [{
      _id: "colosoPalanca001",
      name: "Palanca poderosa",
      img: "icons/svg/up.svg",
      origin: null,
      disabled: false,
      transfer: true,
      changes: [{
        key: "system.attributes.encumbrance.multipliers.overall",
        mode: 1,
        value: "2",
        priority: 20
      }]
    }] : [];
    const item = {
      _id: uid(d.id), name: d.nombre, type: "feat",
      img: d.categoria === "oficio" ? "icons/svg/item-bag.svg" : d.categoria === "fuera" ? "icons/svg/book.svg" : "icons/svg/sword.svg",
      effects: efectos,
      system: {
        description: { value: `<h3>${esc(d.nombre)}</h3>${detalle}` },
        requirements: requisitos,
        type: { value: "feat", subtype: "" },
        source: { custom: "Ecos de la Frontera · mega-don original" }
      },
      flags: { [MOD]: {
        doteOriginal: { id: d.id, aliases: [...(d.aliases ?? [])], version: 1 },
        megaDon: { id: d.id, categoria: d.categoria, nivel: d.nivel, tipo: d.tipo, familia: d.familia ?? "", oficio: d.oficio ?? "" }
      } }
    };
    return { _id: item._id, name: d.nombre, img: item.img, req: requisitos, descripcion: item.system.description.value, item, f, origen: "ecos" };
  });
  if (listaMega.length !== catalogo.totalSolitarios + catalogo.totalEncadenados) {
    throw new Error("El total de mega-dones no coincide con el manifiesto del catálogo.");
  }
  CACHE.megaDones = { hora: Date.now(), lista: listaMega };
  return listaMega;
}

async function indiceDotesUnificadas() {
  const cache = CACHE.dotesUnificadas;
  if (cache?.hora > Date.now() - 5 * 60e3) return cache.lista;
  // La reserva jugable se compone exclusivamente de Items originales compatibles con D&D 5e.
  const [propias, nativas] = await Promise.all([
    indiceDotesOriginales(), indiceDotesNativas()
  ]);
  const listaUnificada = [
    ...propias.map(e => ({ ...e, origen: "ecos" })),
    ...nativas
  ];
  CACHE.dotesUnificadas = { hora: Date.now(), lista: listaUnificada };
  return listaUnificada;
}

/** El selector reúne D&D nativo y conversiones PF2e aprobadas; los linajes conservan su compendio. */
export async function indicePF2e(tipo) {
  if (tipo === "dotes") return indiceDotesUnificadas();
  const pack = game.packs.get(`world.${PACKS[tipo].name}`);
  if (!pack) return null;
  const c = CACHE[tipo];
  if (c?.pack === pack && c.hora > Date.now() - 5 * 60e3) return c.lista;
  const idx = await pack.getIndex({ fields: [`flags.${MOD}.pf2e`, "system.requirements"] });
  const l = lista(idx).map(e => ({ _id: e._id, name: e.name, img: e.img, req: e.system?.requirements ?? "", f: e.flags?.[MOD]?.pf2e ?? {} }));
  CACHE[tipo] = { pack, hora: Date.now(), lista: l };
  return l;
}
async function conocidasPF2e() {
  const m = new Map();
  for (const t of ["dotes", "razas"]) for (const e of (await indicePF2e(t).catch(() => null)) ?? []) if (e.f?.nombre) m.set(String(e.f.nombre).toLowerCase().trim(), e.name);
  return m;
}
const SIN_DATOS = "No se pudo cargar el catálogo de feats originales incluido en el módulo. Comprueba que la versión instalada contiene data/dotes-dnd5e-originales.json y avisa al DM.";

function metaDote(f) {
  const p = [`Nivel ${f.nivel ?? 1}`, NOMBRE_CAT[f.categoria] ?? ""];
  if (f.megaDon) p.push(f.tipoMegaDon === "encadenada" ? "Camino encadenado" : "Mega-don solitario");
  if (f.familia) p.push(f.familia);
  if (f.oficio) p.push(`Oficio: ${f.oficio}`);
  if (f.etiquetas?.length) p.push(f.etiquetas.join(", "));
  if (f.req?.anatomia?.length) p.push("Anatomía: " + f.req.anatomia.map(r => r === "alas" ? "alas" : r === "brazos-multiples" ? "cuatro brazos manipuladores" : r).join(", "));
  if (f.fuenteDnd) p.push(`D&D ${f.fuenteDnd.reglas} · ${f.fuenteDnd.categoria}`);
  if (f.fuente) p.push(f.fuente);
  if (f.clase?.length) p.push(f.clase.map(c => CLASE_ES[c] ?? c).join(" / "));
  if (f.categoria === "ancestry" && f.ascendencia?.length) p.push(f.ascendencia.slice(0, 2).map(a => NOMBRE_ASC[a] ?? a.replace(/^./, x => x.toUpperCase())).join(" / "));
  if (f.tipo === "herencia") p.splice(0, 2, f.versatil ? "Linaje versátil" : `Linaje · ${NOMBRE_ASC[f.ascendencia] ?? f.ascendencia ?? ""}`);
  if (f.rareza === "uncommon") p.push("Poco común"); else if (f.rareza === "rare") p.push("Rara");
  if (f.prerrequisitosDotes?.length) p.push(`Requiere: ${(f.nombresPrerrequisitos ?? f.prerrequisitosDotes).join(", ")}`);
  if (f.requisitosNativosPendientes?.length) p.push("Requisito complejo · confirmar con el DM");
  if (f.tipo === "dote") {
    const estado = f.adaptacion?.estado;
    p.push(f.fuenteDnd
      ? "Feat nativo D&D · documento original del compendio"
      : f.originalDnd && estado === "completa"
        ? "Diseño original · compatible con D&D 5e"
        : estado === "automatica" ? "Efecto automático en ficha · falta validación individual"
          : estado === "parcial" ? "Automatización parcial · falta adaptación D&D" : "Efecto manual · adaptar a D&D");
  }
  return p.filter(Boolean).join(" · ");
}
function textoHueco(actor, hueco) {
  if (!hueco) return `Asignar a mano a <b>${esc(actor.name)}</b>: cualquier feat original de D&D, sin hueco.`;
  if (hueco.cat === "herencia") return `<b>Linaje</b> de ${esc(actor.name)} (nivel 1): opciones ligadas a su especie y linajes versátiles.`;
  return `Hueco de <b>nivel ${hueco.nivel}</b> de ${esc(actor.name)} · elige <b>un solo mega-don</b> de Oficios, Fuera de combate o Dentro de combate.`;
}

/** Texto normalizado para buscar por nombre, clase, especie, familia, etiquetas, requisitos o descripción. */
export function textoIndiceDote(entrada = {}) {
  const f = entrada.f ?? entrada;
  const nombresCar = { str: "Fuerza", dex: "Destreza", con: "Constitución", int: "Inteligencia", wis: "Sabiduría", cha: "Carisma" };
  const clases = (f.clase ?? []).map(id => CLASE_ES[id] ?? id);
  const atributos = Object.keys(f.req?.car ?? {}).map(id => nombresCar[id] ?? id);
  const valores = [
    entrada.name, entrada.nombre, f.nombre, f.familia, NOMBRE_CAT[f.categoria],
    entrada.req, entrada.descripcion, f.descripcion,
    f.fuente, clases.join(" "), (f.clase ?? []).join(" "), f.ascendencia?.join?.(" "),
    f.etiquetas?.join?.(" "), f.rasgos?.join?.(" "),
    atributos.join(" "), typeof f.req === "string" ? f.req : JSON.stringify(f.req ?? {}),
    f.prerrequisitosDotes?.join?.(" "),
    (f.nombresPrerrequisitos ?? []).join?.(" "),
    (f.requisitosNativosPendientes ?? []).join?.(" ")
  ];
  return sinTildes(valores.filter(Boolean).join(" "));
}

/** Familias disponibles para filtrar caminos, oficios y estilos sin recorrer toda la lista. */
export function familiasDisponiblesDotes(entradas = []) {
  return [...new Set(entradas.map(entrada => entrada?.f?.familia ?? entrada?.familia ?? "").filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "es"));
}

/** Mantiene todas las dotes si no se eligió una familia; si se eligió, exige coincidencia exacta. */
export function coincideFamiliaDote(entrada = {}, familia = "") {
  if (!familia) return true;
  return (entrada?.f?.familia ?? entrada?.familia ?? "") === familia;
}

let Selector = null;
function claseSelector() {
  if (Selector) return Selector;
  Selector = class SelectorDotes extends foundry.applications.api.ApplicationV2 {
    static DEFAULT_OPTIONS = { classes: ["ecos-selector-dotes"], window: { icon: "fa-solid fa-medal", resizable: true }, position: { width: 880, height: 680 } };
    constructor(actor, hueco, datos) {
      super({ id: `ecos-dotes-${actor.id}-${hueco?.clave ?? "libre"}`, window: { title: hueco ? `Elegir ${hueco.cat === "herencia" ? "linaje" : "mega-don"} · ${actor.name}` : `Sumar dotes históricas · ${actor.name}` } });
      this.actor = actor; this.hueco = hueco; this.datos = datos;
      this._buscarTimer = null;
      this.f = { texto: "", todas: false, sinFiltros: false, revisarPF2e: false, cat: "", familia: "", limite: 120, nivel: hueco ? "" : String(contextoDe(actor).nivel) };
      this.sel = null;
    }
    filas() {
      const ctxBase = contextoDe(this.actor, { conocidas: this.datos.conocidas, raras: leer("dotesRaras", false) || game.user.isGM });
      const ctx = contextoParaHueco(this.hueco, ctxBase, this.datos.indice.map(e => e.f));
      const herencia = this.hueco?.cat === "herencia", libre = !this.hueco || this.f.sinFiltros;
      const consulta = sinTildes(this.f.texto ?? "");
      const out = [];
      for (const e of this.datos.indice) {
        if (herencia !== (e.f.tipo === "herencia")) continue;
        if (consulta && !textoIndiceDote(e).includes(consulta)) continue;
        if (e.origen === "pf2e" && e.f.revisionEstado === "pendiente" && !(game.user.isGM && this.f.revisarPF2e)) continue;
        if (!herencia && this.f.cat && e.f.categoria !== this.f.cat) continue;
        if (!coincideFamiliaDote(e, this.f.familia)) continue;
        let ev;
        if (herencia) ev = this.f.sinFiltros ? { ok: true, motivos: [], dudas: [] } : evaluarHerencia(e.f, ctx);
        else if (libre) {
          if (this.f.cat && e.f.categoria !== this.f.cat) continue;
          if (this.f.nivel && (Number(e.f.nivel) || 1) > Number(this.f.nivel)) continue;
          ev = evaluarDote(e.f, null, { ...ctx, nivel: 20 });
        } else ev = evaluarDote(e.f, this.hueco, ctx);
        if (ev.fuera) continue;
        if (!ev.ok && !this.f.todas && !libre) continue;
        out.push({ e, ev });
      }
      return out.sort((a, b) => (b.ev.ok - a.ev.ok) || ((Number(b.e.f.nivel) || 0) - (Number(a.e.f.nivel) || 0)) || a.e.name.localeCompare(b.e.name, "es"));
    }
    async _prepareContext() { return { filas: this.filas() }; }
    async _renderHTML({ filas }) {
      const gm = game.user.isGM, libre = !this.hueco;
      const limite = Math.max(120, Number(this.f.limite) || 120);
      const visibles = filas.slice(0, limite);
      const fila = ({ e, ev }) => {
        const puedeTomar = puedeTomarDoteComoJugador(ev);
        const pendientePF2e = e.origen === "pf2e" && e.f.revisionEstado === "pendiente";
        const nombreBoton = pendientePF2e ? "Revisar" : puedeTomar ? "Tomar" : gm ? "Tomar igual" : ev.dudas?.length ? "Lo confirma el DM" : "No aún";
        return `<li class="ecos-sd-fila ${ev.ok ? "ok" : "no"} ${this.sel === e._id ? "sel" : ""}" data-id="${e._id}" data-texto="${esc(sinTildes(`${e.name} ${e.f.nombre ?? ""} ${e.req}`))}">
        <img src="${esc(e.img || "icons/svg/book.svg")}" loading="lazy" alt="">
        <div class="ecos-sd-info" data-sd="ver"><b>${esc(e.name)}</b><span class="ecos-sd-meta">${esc(metaDote(e.f))}</span>
          ${e.req ? `<small>Requisitos: ${esc(e.req)}</small>` : ""}${ev.motivos.length ? `<small class="ecos-sd-falta">${esc(ev.motivos.join(" · "))}</small>` : ""}
          ${ev.dudas.length ? `<small class="ecos-sd-duda">Lo confirma el DM: ${esc(e.req || ev.dudas.join("; "))}</small>` : ""}</div>
        <button type="button" data-sd="tomar" ${pendientePF2e ? (gm ? "" : "disabled") : puedeTomar || gm ? "" : "disabled"}>${nombreBoton}</button></li>`;
      };
      const familias = familiasDisponiblesDotes(this.datos.indice);
      const selectorFamilia = `<select name="familia" aria-label="Filtrar por camino u oficio"><option value="">Todos los caminos y oficios</option>${familias.map(familia => `<option value="${esc(familia)}" ${this.f.familia === familia ? "selected" : ""}>${esc(familia)}</option>`).join("")}</select>`;
      const categorias = this.hueco?.cat === "herencia" ? [] : this.hueco ? ["oficio", "fuera", "combate"] : ["class", "ancestry", "skill", "general"];
      const cats = `${categorias.length ? `<select name="cat" aria-label="Filtrar por clasificación"><option value="">Todas las clasificaciones</option>${categorias.map(c => `<option value="${c}" ${this.f.cat === c ? "selected" : ""}>${NOMBRE_CAT[c]}</option>`).join("")}</select>` : ""}${selectorFamilia}${libre ? `<label>Hasta nivel <input type="number" name="nivel" aria-label="Nivel máximo" min="1" max="20" value="${esc(this.f.nivel)}" style="width:4em"></label>` : this.hueco?.cat === "herencia" ? "" : `<span>Mega-dones hasta nivel ${this.hueco.nivel}</span>`}`
      const cuenta = filas.length > limite
        ? `${filas.length} resultados · mostrando ${limite}; afina la búsqueda para localizar el resto.`
        : `${filas.length} ${filas.length === 1 ? "resultado" : "resultados"}`;
      return `<div class="ecos-sd">
        <header class="ecos-sd-cab"><p class="ecos-sd-hueco">${textoHueco(this.actor, this.hueco)}</p>
          <div class="ecos-sd-filtros"><input type="search" name="texto" aria-label="Buscar mega-dones por nombre, oficio, especialidad, requisito o efecto" value="${esc(this.f.texto)}" placeholder="Buscar mega-don, oficio, especialidad, requisito o efecto…">
            ${cats}${libre ? "" : `<label><input type="checkbox" name="todas" ${this.f.todas ? "checked" : ""}> Ver también las que todavía no puedes tomar</label>`}
            ${gm ? `<label class="ecos-sd-dm"><input type="checkbox" name="revisarPF2e" ${this.f.revisarPF2e ? "checked" : ""}> Mostrar opciones pendientes de revisión (solo DM)</label>` : ""}
            ${gm && !libre ? `<label class="ecos-sd-dm"><input type="checkbox" name="sinFiltros" ${this.f.sinFiltros ? "checked" : ""}> Sin filtros (DM)</label>` : ""}</div>
          <p class="ecos-sd-cuenta">${cuenta}</p></header>
        <div class="ecos-sd-cuerpo"><div class="ecos-sd-resultados"><ol class="ecos-sd-lista">${visibles.map(fila).join("") || `<li class="ecos-sd-vacio">No hay ${this.hueco?.cat === "herencia" ? "linajes" : "mega-dones"} para este hueco con estos filtros.</li>`}</ol>${filas.length > limite ? `<button type="button" class="ecos-sd-mas" data-sd="mas" aria-label="Mostrar siguientes 120 resultados">Mostrar ${Math.min(120, filas.length - limite)} más</button>` : ""}</div>
          <aside class="ecos-sd-detalle"><p class="ecos-sd-vacio">Toca ${this.hueco?.cat === "herencia" ? "un linaje" : "un mega-don"} para leerla entera.</p></aside></div></div>`;
    }
    _replaceHTML(html, contenido) {
      contenido.innerHTML = html;
      const buscar = contenido.querySelector('input[name="texto"]');
      buscar?.addEventListener("input", () => {
        this.f.texto = buscar.value;
        this.f.limite = 120;
        const posicion = buscar.selectionStart ?? buscar.value.length;
        if (this._buscarTimer) clearTimeout(this._buscarTimer);
        this._buscarTimer = setTimeout(() => {
          this.render().then(() => {
            const nuevo = this.element?.querySelector('input[name="texto"]');
            if (!nuevo) return;
            nuevo.focus();
            nuevo.setSelectionRange?.(posicion, posicion);
          }).catch(error => console.error(MOD + " | búsqueda de dotes", error));
        }, 120);
      });
      for (const inp of contenido.querySelectorAll('input[type="checkbox"], select, input[type="number"]'))
        inp.addEventListener("change", () => { this.f[inp.name] = inp.type === "checkbox" ? inp.checked : inp.value; this.f.limite = 120; if (inp.name === "revisarPF2e" && inp.checked) this.f.todas = true; this.render(); });
      contenido.querySelector('[data-sd="mas"]')?.addEventListener("click", () => {
        this.f.limite = (Number(this.f.limite) || 120) + 120;
        this.render();
      });
      contenido.querySelector(".ecos-sd-lista")?.addEventListener("click", ev => {
        const li = ev.target.closest(".ecos-sd-fila"); if (!li) return;
        const e = this.datos.indice.find(x => x._id === li.dataset.id); if (!e) return;
        if (ev.target.closest('[data-sd="tomar"]')) { ev.preventDefault(); if (e.origen === "pf2e" && e.f.revisionEstado === "pendiente") this.ver(e, li); else this.tomar(e); return; }
        this.ver(e, li);
      });
      contenido.querySelector(".ecos-sd-detalle")?.addEventListener("click", ev => {
        const boton = ev.target.closest('[data-sd="aprobar-pf2e"]');
        if (!boton) return;
        ev.preventDefault();
        const e = this.datos.indice.find(x => x._id === boton.dataset.id);
        if (e) this.aprobarPF2e(e);
      });
      if (this.sel) { const li = contenido.querySelector(`.ecos-sd-fila[data-id="${this.sel}"]`); const e = this.datos.indice.find(x => x._id === this.sel); if (li && e) this.ver(e, li); }
      buscar?.focus();
    }
    async ver(e, li) {
      this.sel = e._id;
      this.element.querySelectorAll(".ecos-sd-fila.sel").forEach(x => x.classList.remove("sel")); li.classList.add("sel");
      const aside = this.element.querySelector(".ecos-sd-detalle"); if (!aside) return;
      const doc = e.origen === "compendium" || e.origen === "pf2e"
        ? await game.packs.get(e.packCollection)?.getDocument(e._id)
        : e.item;
      const TE = foundry.applications?.ux?.TextEditor?.implementation ?? globalThis.TextEditor;
      const descripcion = e.origen === "ecos" ? e.descripcion : (doc?.system?.description?.value ?? e.descripcion ?? "");
      const html = await TE.enrichHTML(descripcion, { relativeTo: doc?.uuid ? doc : null });
      if (this.sel !== e._id) return;
      const pendientePF2e = e.origen === "pf2e" && e.f.revisionEstado === "pendiente";
      const aprobacion = pendientePF2e && game.user.isGM
        ? '<section class="ecos-sd-dm"><p><b>Revisión pendiente.</b> Revisa el efecto, los costes, usos, alcance, duración, requisitos y equilibrio de esta opción.</p><button type="button" data-sd="aprobar-pf2e" data-id="' + esc(e._id) + '">Confirmar revisión individual y compatibilidad D&amp;D</button></section>'
        : e.origen === "pf2e" && e.f.revisionEstado === "aprobada"
          ? '<p class="ecos-sd-meta">Revisión individual aprobada · compatibilidad D&amp;D verificada.</p>' : "";
      aside.innerHTML = '<h3><img src="' + esc(e.img) + '" alt=""> ' + esc(e.name) + '</h3><p class="ecos-sd-meta">' + esc(metaDote(e.f)) + '</p>' + html + aprobacion;
    }
    async aprobarPF2e(e) {
      if (!game.user.isGM || e?.origen !== "pf2e" || e.f?.revisionEstado !== "pendiente") return;
      const confirmar = globalThis.confirm?.("¿Confirmas que revisaste individualmente «" + e.name + "» y verificaste que su adaptación es compatible y equilibrada con D&D 5e? Esta marca permitirá que los jugadores la elijan cuando cumplan sus requisitos.");
      if (!confirmar) return;
      try {
        const doc = await game.packs.get(e.packCollection)?.getDocument(e._id);
        if (!doc) throw new Error("No se encontró la dote en el compendio PF2e convertido.");
        const meta = foundry.utils.deepClone(doc.flags?.[MOD]?.pf2e ?? {});
        meta.revisionIndividual = "aprobada";
        meta.compatibilidadDnd = "verificada";
        meta.adaptacion = { ...(meta.adaptacion ?? {}), revisionIndividual: "aprobada", compatibilidadDnd: "verificada", revisadoPor: game.user.id, fechaRevision: Date.now() };
        await doc.update({ ["flags." + MOD + ".pf2e"]: meta });
        e.f.revisionIndividual = "aprobada";
        e.f.compatibilidadDnd = "verificada";
        e.f.revisionEstado = "aprobada";
        e.f.requisitosNativosPendientes = [];
        e.f.adaptacion = { ...(e.f.adaptacion ?? {}), revisionIndividual: "aprobada", compatibilidadDnd: "verificada" };
        delete CACHE.dotesPF2eConRevision;
        delete CACHE.dotesUnificadas;
        ui.notifications.info("Revisión registrada para «" + e.name + "». La dote ya puede aparecer en las elecciones de los jugadores si cumple nivel y prerrequisitos.");
        this.render();
      } catch (error) {
        console.error(MOD + " | no se pudo registrar la revisión PF2e", error);
        ui.notifications.error("No se pudo guardar la revisión: " + (error.message ?? error));
      }
    }
    async tomar(e) {
      const it = await tomarDote(this.actor, this.hueco, e, { tipo: this.datos.tipo });
      if (it && this.hueco) this.close(); else if (it) this.render();
    }
  };
  return Selector;
}

/** Abre la lista de dotes (o de herencias) para un hueco; sin hueco, para sumar libremente (PNJ o el DM). */
export async function abrirSelector(actor, hueco = null) {
  if (!actor?.isOwner) return null;
  const tipo = hueco?.cat === "herencia" ? "razas" : "dotes";
  let indice;
  try { indice = hueco && hueco.cat !== "herencia" ? await indiceMegaDones() : await indicePF2e(tipo); }
  catch (error) {
    console.error(`${MOD} | cargar feats originales`, error);
    ui.notifications.error(SIN_DATOS);
    return null;
  }
  if (!indice) { ui.notifications.warn(SIN_DATOS); return null; }
  const datos = { tipo, indice, conocidas: hueco && hueco.cat !== "herencia" ? new Map() : await conocidasPF2e() };
  const C = claseSelector();
  const ya = foundry.applications.instances?.get?.(`ecos-dotes-${actor.id}-${hueco?.clave ?? "libre"}`);
  if (ya) { ya.datos = datos; return ya.render({ force: true }); }
  return new C(actor, hueco, datos).render({ force: true });
}

/** Copia la dote del compendio a la hoja, marcada con su hueco, y lo avisa en el chat con «Deshacer». */
export async function tomarDote(actor, hueco, entrada, { tipo = "dotes" } = {}) {
  if (!actor?.isOwner) return null;
  if (hueco && itemsPorHueco(actor).has(hueco.clave)) { ui.notifications.warn("Ese hueco ya tiene una dote: quítala primero."); return null; }
  const origen = entrada?.origen ?? (tipo === "dotes" ? "ecos" : "pf2e");
  const doc = origen === "ecos"
    ? entrada?.item
    : await game.packs.get(origen === "compendium" ? entrada.packCollection : `world.${PACKS[tipo].name}`)?.getDocument(entrada._id);
  if (!doc) { ui.notifications.warn(origen === "ecos" ? "No encontré ese mega-don en el catálogo integrado." : "No encontré la dote en su compendio de origen."); return null; }
  // La asignación se vuelve a validar al guardar: no dependemos solo del filtro visual del selector.
  if (hueco && !game.user.isGM) {
    const conocidas = entrada?.f?.megaDon ? new Map() : await conocidasPF2e();
    const ctx = contextoDe(actor, { conocidas, raras: leer("dotesRaras", false) });
    const meta = entrada?.f ?? (doc.flags?.[MOD]?.pf2e ?? {});
    const ev = hueco.cat === "herencia" ? evaluarHerencia(meta, ctx) : evaluarDote(meta, hueco, ctx);
    if (!puedeTomarDoteComoJugador(ev)) {
      const detalle = [...(ev.motivos ?? []), ...(ev.dudas ?? [])].join(" · ")
        || "La opción no corresponde a la especie o al hueco seleccionado.";
      ui.notifications.warn(ev.dudas?.length
        ? `Requiere confirmación del DM: ${detalle}`
        : `No puedes tomar esta opción: ${detalle}`);
      return null;
    }
  }
  const data = origen === "ecos" ? foundry.utils.deepClone(doc) : game.items.fromCompendium(doc, { clearFolder: true });
  foundry.utils.setProperty(data, `flags.${MOD}.huecoDote`, hueco?.clave ?? null);
  if (origen === "ecos") {
    foundry.utils.setProperty(data, `flags.${MOD}.doteOriginal.elegidaPor`, game.user.id);
    foundry.utils.setProperty(data, `flags.${MOD}.doteOriginal.fechaEleccion`, Date.now());
  } else if (origen === "compendium") {
    foundry.utils.setProperty(data, `flags.${MOD}.doteDnd5e`, { id: entrada.f.id, pack: entrada.packCollection, fuente: entrada.f.fuente, reglas: entrada.f.fuenteDnd?.reglas, por: game.user.id, fecha: Date.now() });
  } else {
    foundry.utils.setProperty(data, `flags.${MOD}.dotePF2e`, { por: game.user.id, fecha: Date.now() });
  }
  const [it] = await actor.createEmbeddedDocuments("Item", [data]);
  if (!it) return null;
  const donde = hueco ? (hueco.cat === "herencia" ? "linaje" : `hueco de nivel ${hueco.nivel} · mega-don`) : "asignada a mano";
  const nombreEleccion = entrada?.f?.megaDon ? "un mega-don" : hueco?.cat === "herencia" ? "un linaje" : "una dote";
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), whisper: [...new Set([...game.users.filter(u => u.isGM).map(u => u.id), game.user.id])],
    content: `<section class="ecos-dote-chat"><h3><i class="fa-solid fa-medal"></i> ${esc(actor.name)} elige ${nombreEleccion}</h3>
      <p><b>${esc(it.name)}</b> · ${esc(donde)}${entrada?.f?.megaDon ? ` · ${esc(NOMBRE_CAT[entrada.f.categoria])}` : ""}</p><button type="button" data-ecos-dote-deshacer="${esc(it.uuid)}"><i class="fa-solid fa-rotate-left"></i> Deshacer</button></section>` });
  ui.notifications.info(`${actor.name}: ${it.name}.`);
  return it;
}
export async function quitarDote(actor, item) {
  if (!actor?.isOwner || !item) return false;
  const DV = foundry.applications.api.DialogV2;
  const ok = await DV.confirm({ window: { title: "Quitar dote" }, content: `<p>¿Quitar <b>${esc(item.name)}</b> de la hoja? El hueco queda libre para elegir otra.</p>`, rejectClose: false });
  if (!ok) return false;
  await item.delete();
  if (!game.user.isGM) ChatMessage.create({ whisper: game.users.filter(u => u.isGM).map(u => u.id), content: `<p>${esc(actor.name)} quitó la dote <b>${esc(item.name)}</b>.</p>` });
  return true;
}
export async function abrirPestana(actor) {
  const s = actor?.sheet; if (!s) return;
  await s.render({ force: true });
  try { s.changeTab(PESTANA, "primary"); } catch { /* otra hoja */ }
}

/* -------- La pestaña -------- */
function htmlPestana(actor) {
  const nivel = Number(actor.system?.details?.level) || 1, gm = game.user.isGM, duenio = actor.isOwner;
  const huecos = huecosDe({ nivel, herencia: tieneHuecoHerencia(actor) }), llenos = itemsPorHueco(actor);
  const pend = huecos.filter(h => h.abierto && !llenos.has(h.clave)).length;
  const carta = h => {
    const it = llenos.get(h.clave), vacio = !it && h.abierto && duenio;
    const estado = it ? "lleno" : h.abierto ? "vacio pendiente" : "cerrado";
    return `<div class="ecos-hueco ${estado} cat-${h.cat}" data-clave="${h.clave}" ${vacio ? 'data-ecos-dotes="elegir" role="button" tabindex="0"' : ""}
      data-tooltip="${esc(it ? "Tu dote de este hueco" : h.abierto ? "Toca para elegir" : `Se abre al nivel ${h.nivel}`)}">
      <span class="ecos-hueco-nv">${h.nivel}</span>
      <span class="ecos-hueco-txt"><small>${NOMBRE_CAT[h.cat]}</small><b>${it ? esc(it.name) : h.abierto ? (duenio ? "Elegir…" : "Vacío") : `Nivel ${h.nivel}`}</b></span>
      ${it ? `<img src="${esc(it.img)}" alt=""><a data-ecos-dotes="ver" data-id="${it.id}" data-tooltip="Leer la dote"><i class="fa-solid fa-eye"></i></a>${duenio ? `<a data-ecos-dotes="quitar" data-id="${it.id}" data-tooltip="Quitar (deja el hueco libre)"><i class="fa-solid fa-xmark"></i></a>` : ""}` : ""}</div>`;
  };
  const sueltas = lista(actor.items).filter(i => (i.flags?.[MOD]?.dotePF2e || i.flags?.[MOD]?.doteOriginal || i.flags?.[MOD]?.doteDnd5e) && i.flags?.[MOD]?.huecoDote == null);
  const fl = actor.flags?.[MOD] ?? {};
  return `<header class="ecos-dotes-cab"><h3><i class="fa-solid fa-medal"></i> Mega-dones</h3>
    <p>Cada hueco concede una sola mejora: <b>un Oficio</b>, una capacidad <b>Fuera de combate</b> o una especialidad <b>Dentro de combate</b>. Los caminos encadenados exigen el mega-don anterior; las opciones solitarias pueden elegirse directamente. Los oficios tradicionales, derivados e inventados son válidos si tienen práctica, materiales, coste y límites acordados con el DM.</p>
    ${pend ? `<p class="ecos-dotes-pend"><i class="fa-solid fa-circle-exclamation"></i> ${pend} hueco${pend === 1 ? "" : "s"} por llenar.</p>` : ""}</header>
    <div class="ecos-dotes-huecos">${huecos.map(carta).join("")}</div>
    ${sueltas.length ? `<div class="ecos-dotes-sueltas"><h4>Dotes heredadas sin hueco (asignadas por el DM)</h4><ul>${sueltas.map(i => `<li><img src="${esc(i.img)}" alt=""> ${esc(i.name)} <a data-ecos-dotes="ver" data-id="${i.id}"><i class="fa-solid fa-eye"></i></a>${duenio ? ` <a data-ecos-dotes="quitar" data-id="${i.id}"><i class="fa-solid fa-xmark"></i></a>` : ""}</li>`).join("")}</ul></div>` : ""}
    ${gm ? `<div class="ecos-dotes-dm"><b><i class="fa-solid fa-crown"></i> DM</b>
      <button type="button" data-ecos-dotes="libre"><i class="fa-solid fa-hand-holding-medical"></i> Asignar una dote a mano</button>
      <button type="button" data-ecos-dotes="clase">Clase para las dotes: ${esc(fl.dotesClase ? CLASE_ES[fl.dotesClase] ?? fl.dotesClase : "la de su hoja")}</button>
      <button type="button" data-ecos-dotes="ascendencia">Compatibilidad de especie/linaje: ${esc(fl.dotesAscendencia ? NOMBRE_ASC[fl.dotesAscendencia] ?? fl.dotesAscendencia : "la de su especie")}</button>
      <button type="button" data-ecos-dotes="herencia">Hueco de linaje: ${tieneHuecoHerencia(actor) ? "sí" : "no"}</button></div>` : ""}`;
}
async function clicPestana(ev, app) {
  const b = ev.target.closest("[data-ecos-dotes]"); if (!b) return;
  ev.preventDefault(); ev.stopPropagation();
  const actor = app.document, accion = b.dataset.ecosDotes;
  if (accion === "elegir") { const h = huecosDe({ nivel: Number(actor.system?.details?.level) || 1, herencia: tieneHuecoHerencia(actor) }).find(x => x.clave === b.dataset.clave); return abrirSelector(actor, h); }
  if (accion === "ver") return actor.items.get(b.dataset.id)?.sheet?.render({ force: true });
  if (accion === "quitar") return quitarDote(actor, actor.items.get(b.dataset.id));
  if (!game.user.isGM) return;
  if (accion === "libre") return abrirSelector(actor, null);
  if (accion === "herencia") return actor.setFlag(MOD, "dotesHuecoHerencia", !actor.getFlag(MOD, "dotesHuecoHerencia"));
  if (accion === "clase") {
    const op = `<option value="">La de su hoja</option>${Object.entries(CLASE_ES).map(([k, n]) => `<option value="${k}" ${actor.getFlag(MOD, "dotesClase") === k ? "selected" : ""}>${n}</option>`).join("")}`;
    const r = await foundry.applications.api.DialogV2.prompt({ window: { title: `Clase para las dotes · ${actor.name}` }, rejectClose: false,
      content: `<p>Para clases especiales de la campaña: elige de qué clase salen sus dotes de clase.</p><select name="v">${op}</select>`, ok: { label: "Guardar", callback: (_e, bt) => bt.form.elements.v.value } });
    if (r == null) return;
    return r ? actor.setFlag(MOD, "dotesClase", r) : actor.unsetFlag(MOD, "dotesClase");
  }
  if (accion === "ascendencia") {
    const nombres = { ...NOMBRE_ASC };
    for (const e of (await indicePF2e("razas")) ?? []) {
      if (e.f.tipo === "raza" && e.f.slug) nombres[e.f.slug] ??= e.name;
      if (e.f.tipo === "herencia" && e.f.versatil && e.f.nombre) nombres[slug(e.f.nombre)] ??= `${e.name} (linaje versátil)`;
    }
    const op = `<option value="">La de su especie</option>${Object.entries(nombres).sort((a, b) => a[1].localeCompare(b[1], "es")).map(([k, n]) => `<option value="${esc(k)}" ${actor.getFlag(MOD, "dotesAscendencia") === k ? "selected" : ""}>${esc(n)}</option>`).join("")}`;
    const r = await foundry.applications.api.DialogV2.prompt({ window: { title: `Compatibilidad de especie/linaje · ${actor.name}` }, rejectClose: false,
      content: `<p>Para especies propias del mundo o equivalencias especiales: elige un linaje especial compatible. Se suma a los que ya concede la especie.</p><select name="v">${op}</select>`, ok: { label: "Guardar", callback: (_e, bt) => bt.form.elements.v.value } });
    if (r == null) return;
    return r ? actor.setFlag(MOD, "dotesAscendencia", r) : actor.unsetFlag(MOD, "dotesAscendencia");
  }
}
function decorar(app) {
  try {
    const actor = app?.document, el = app?.element;
    if (!(actor instanceof Actor) || !el?.querySelector || !activo()) return;
    if (actor.type === "character") {
      const nivel = Number(actor.system?.details?.level) || 1, llenos = itemsPorHueco(actor);
      const pend = huecosDe({ nivel, herencia: tieneHuecoHerencia(actor) }).filter(h => h.abierto && !llenos.has(h.clave)).length;
      const nav = el.querySelector(`[data-action="tab"][data-tab="${PESTANA}"], nav [data-tab="${PESTANA}"]`);
      if (nav) { if (pend && actor.isOwner) nav.dataset.ecosPendientes = String(pend); else delete nav.dataset.ecosPendientes; }
      const cuerpo = el.querySelector(`.tab[data-tab="${PESTANA}"] .ecos-dotes-cuerpo`);
      if (cuerpo) {
        cuerpo.innerHTML = htmlPestana(actor);
        if (!cuerpo.dataset.ecosEnlazado) {
          cuerpo.dataset.ecosEnlazado = "1";
          cuerpo.addEventListener("click", ev => clicPestana(ev, app).catch(err => console.error(`${MOD} | dotes`, err)));
          cuerpo.addEventListener("keydown", ev => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches?.('[data-ecos-dotes="elegir"]')) clicPestana(ev, app); });
        }
      }
    }
    if (!actor.isOwner || !["character", "npc"].includes(actor.type)) return;
    const rasgos = el.querySelector('.tab[data-tab="features"]');
    if (!rasgos || rasgos.querySelector(".ecos-dotes-fila")) return;
    const fila = document.createElement("div");
    fila.className = "ecos-dotes-fila";
    const b = document.createElement("button");
    b.type = "button"; b.className = "ecos-dotes-boton";
    if (actor.type === "npc") {
      b.innerHTML = '<i class="fa-solid fa-medal" inert></i> Sumar feats D&D';
      b.dataset.tooltip = "Buscar feats originales de D&D 5e y sumarlos a este PNJ.";
      b.addEventListener("click", ev => { ev.preventDefault(); abrirSelector(actor, null).catch(err => console.error(`${MOD} | dotes`, err)); });
    } else {
      b.innerHTML = '<i class="fa-solid fa-medal" inert></i> Mega-dones';
      b.dataset.tooltip = "Ir a la pestaña Mega-dones: tus elecciones por nivel.";
      b.addEventListener("click", ev => { ev.preventDefault(); try { app.changeTab(PESTANA, "primary"); } catch { abrirSelector(actor, null); } });
    }
    fila.append(b);
    rasgos.prepend(fila);
  } catch (err) { console.warn(`${MOD} | pestaña de dotes`, err); }
}

/* -------- Aviso al subir de nivel -------- */
async function avisarNivel(actor, antes, ahora) {
  if (!activo() || leer("dotesAvisoNivel", true) === false || actor?.type !== "character") return;
  const nuevos = huecosNuevos(antes, ahora);
  if (!nuevos.length) return;
  const duenos = game.users.filter(u => u.isGM || actor.testUserPermission?.(u, "OWNER")).map(u => u.id);
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), whisper: duenos,
    content: `<section class="ecos-dote-chat"><h3><i class="fa-solid fa-medal"></i> ${esc(actor.name)} · nivel ${ahora}</h3>
      <p>Nuevo hueco de mega-don: ${nuevos.map(h => `<b>${NOMBRE_CAT[h.cat]}</b> (nivel ${h.nivel})`).join(", ")}. Elige un único Oficio, don Fuera de combate o especialidad Dentro de combate.</p>
      <button type="button" data-ecos-dotes-abrir="${esc(actor.uuid)}"><i class="fa-solid fa-medal"></i> Elegir en la pestaña Mega-dones</button></section>` });
}

/** Guía para los jugadores (página de las reglas de la casa). Pura. */
export function guiaDotesHTML() {
  const fila = h => `<tr><td>${h.nivel}</td><td>Un mega-don: elige una de las tres clasificaciones</td></tr>`;
  return `<section class="mcp-journal"><h1>Mega-dones: forja tu identidad</h1>
<p><em>Un mega-don debe distinguir a tu personaje. Cada elección representa una especialidad importante, no un pequeño bono intercambiable.</em></p>
<h2>Las tres clasificaciones</h2>
<ul>
<li><b>Oficios:</b> tu profesión, herramientas, producción, especialidad y legado. Incluye oficios tradicionales, derivados e inventados.</li>
<li><b>Fuera de combate:</b> exploración, investigación, conocimiento, viaje, supervivencia, diplomacia, comunicación e intriga.</li>
<li><b>Dentro de combate:</b> técnicas marciales, defensa, apoyo, control, movilidad y especialidades inspiradas en las trece clases de D&amp;D.</li>
</ul>
<p>En cada hueco eliges <b>solo una</b> clasificación y un único mega-don. No puedes dividir una elección entre dos caminos. Los mega-dones solitarios no exigen invertir en una cadena; los encadenados requieren poseer el eslabón anterior.</p>
<h2>Niveles de elección</h2>
<table><thead><tr><th>Nivel</th><th>Elección</th></tr></thead><tbody>${HUECOS_DOTE.map(fila).join("")}</tbody></table>
<p>El nivel del mega-don es su nivel mínimo. Un hueco de nivel superior puede elegir un mega-don de nivel inferior si cumple sus requisitos. El hueco independiente de Linaje de nivel 1 se mantiene separado. Dotes históricas anteriores conservan sus registros y siguen disponibles para el DM.</p>
<p>Se respetan los requisitos de clase, especie, anatomía, característica, competencia y Pericia, además de los prerrequisitos de cada camino. Cuando una condición no pueda comprobarse en la ficha aparecerá como <b>Lo confirma el DM</b>; no significa que el requisito desaparezca. El jugador puede usar <b>Quitar</b> o <b>Deshacer</b> para liberar una elección y corregirla con el DM.</p>
<h2>Tu oficio puede ser único</h2>
<p>Herrería, cocina, medicina, navegación, carpintería y joyería son válidos. También lo son las profesiones derivadas o inventadas: ingeniería de asedio, botánica arcana, restauración de reliquias, mecánica de guerra, construcción de autómatas o arquitectura de umbrales.</p>
<p><b>Un oficio inventado no es menos útil por no aparecer en una lista oficial.</b> Acuerda con el DM su trabajo concreto, herramientas, materiales, tiempo, coste, riesgos y límites. Un oficio puede crear utilidad y oportunidades, pero no recursos infinitos ni objetos mágicos gratuitos.</p>
<h2>Combate y clases</h2>
<p>Algunas opciones de combate requieren niveles en una clase concreta, no solo nivel total. Las trece clases tienen una especialidad propia; las opciones universales no exigen pertenecer a una clase. Se aplican los usos, acciones, reacciones y descansos que indique cada ficha.</p>
<h2>Fusión de fuentes y compatibilidad</h2>
<p>El catálogo reúne ideas de las dotes originales de Ecos, conceptos de D&amp;D y miles de opciones auditadas de Pathfinder 2e. No traslada literalmente sus reglas: las adapta al lenguaje, economía de acciones y límites de D&amp;D 5e.</p>
<p>Las elecciones antiguas de fichas guardadas no se borran. Las dotes históricas siguen disponibles para el DM y para compatibilidad; los nuevos huecos ofrecen mega-dones. Las capacidades anteriores que tienen un alias compatible conservan su integración. Otras reglas se resuelven leyendo la ficha del mega-don.</p>
<p><em>La progresión de mega-dones es una regla opcional propia de Ecos de la Frontera, no una progresión básica de D&amp;D.</em></p></section>`;
}
if (globalThis.Hooks) {
  Hooks.once("init", () => {
    const rehacer = () => { for (const a of foundry.applications.instances?.values?.() ?? []) if (a.document instanceof Actor && a.rendered) a.render(); };
    game.settings.register(MOD, "dotesPorNivel", { name: "Mega-dones por nivel (regla opcional de Ecos)", hint: "Pestaña «Mega-dones» en las hojas de PJ. Cada hueco permite elegir un único Oficio, don Fuera de combate o especialidad Dentro de combate. Apágalo para quitar la pestaña (las elecciones ya guardadas permanecen en la hoja).",
      scope: "world", config: true, type: Boolean, default: true, onChange: rehacer });
    game.settings.register(MOD, "dotesRaras", { name: "Dotes poco comunes y raras sin pedirlas", hint: "Si está apagado, los jugadores ven las dotes poco comunes y raras pero no las pueden tomar solos: el DM las asigna.",
      scope: "world", config: true, type: Boolean, default: false });
    game.settings.register(MOD, "dotesAvisoNivel", { name: "Aviso de huecos de dote al subir de nivel", hint: "Al subir de nivel, un mensaje al jugador con un botón a la pestaña Mega-dones.", scope: "world", config: true, type: Boolean, default: true });
  });
  Hooks.once("setup", () => {
    const C = globalThis.dnd5e?.applications?.actor?.CharacterActorSheet;
    if (!C?.TABS || !C.PARTS || C.TABS.some(t => t.tab === PESTANA)) return;
    const i = C.TABS.findIndex(t => t.tab === "features");
    C.TABS.splice(i >= 0 ? i + 1 : C.TABS.length, 0, { tab: PESTANA, label: "Mega-dones", icon: "fa-solid fa-medal", condition: () => activo() });
    C.PARTS[PESTANA] = { container: { classes: ["tab-body"], id: "tabs" }, template: `modules/${MOD}/templates/dotes-pestana.hbs`, scrollable: [""] };
  });
  Hooks.on("renderActorSheetV2", decorar);
  Hooks.on("preUpdateItem", (item, cambios, opciones) => {
    if (item.type === "class" && item.parent?.type === "character" && foundry.utils.hasProperty(cambios, "system.levels"))
      opciones.ecosNivelAntes = { total: Number(item.parent.system?.details?.level) || 0, clase: Number(item.system?.levels) || 0 };
  });
  Hooks.on("updateItem", (item, cambios, opciones, userId) => {
    const a = opciones.ecosNivelAntes; if (!a || userId !== game.user.id) return;
    const ahora = a.total + (Number(foundry.utils.getProperty(cambios, "system.levels")) - a.clase);
    if (ahora > a.total) avisarNivel(item.parent, a.total, ahora).catch(err => console.error(`${MOD} | aviso de dotes`, err));
  });
  Hooks.on("createItem", (item, _o, userId) => {
    if (userId !== game.user.id || item.type !== "class" || item.parent?.type !== "character") return;
    const ahora = Number(item.parent.system?.details?.level) || 0;
    avisarNivel(item.parent, ahora - (Number(item.system?.levels) || 0), ahora).catch(err => console.error(`${MOD} | aviso de dotes`, err));
  });
  Hooks.on("renderChatMessageHTML", (_msg, html) => {
    for (const b of html.querySelectorAll?.("[data-ecos-dotes-abrir]") ?? []) b.addEventListener("click", async ev => {
      ev.preventDefault(); const a = await fromUuid(b.dataset.ecosDotesAbrir); if (a?.isOwner) abrirPestana(a);
    });
    for (const b of html.querySelectorAll?.("[data-ecos-dote-deshacer]") ?? []) b.addEventListener("click", async ev => {
      ev.preventDefault();
      const it = await fromUuid(b.dataset.ecosDoteDeshacer);
      if (!it) return ui.notifications.info("Esa dote ya no está en la hoja.");
      if (!it.isOwner) return ui.notifications.warn("Solo el dueño de la hoja o el DM.");
      await it.delete(); ui.notifications.info(`Quitada: ${it.name}.`);
    });
  });
  Hooks.once("ready", () => {
    const api = game.modules.get(MOD)?.api; if (api) api.dotesNivel = { selector: abrirSelector, pestana: abrirPestana, tomar: tomarDote, guia: guiaDotesHTML };
    if (game.user.isGM && (!game.users.activeGM || game.users.activeGM.isSelf) && activo())
      import("./acciones-comunes.js").then(m => m.paginaReglas("guiaDotes", "17 · Mega-dones: cómo elegirlos", guiaDotesHTML())).catch(err => console.error(`${MOD} | guía de dotes`, err));
  });
}
