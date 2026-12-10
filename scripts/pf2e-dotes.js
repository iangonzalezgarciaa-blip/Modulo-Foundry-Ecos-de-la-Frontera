/**
 * 3.52 · Dotes, razas y objetos de PF2e nivelados a D&D (pedido del autor, 12-nov-2026).
 * `tools/pf2e/convertir_dotes.py` deja en el PC del autor, en `Data/ecos-pf2e/`, tres archivos ya en formato dnd5e:
 *   dotes-dnd5e.json   dotes menores (generales, de habilidad, de ascendencia y de clase), con nivel y requisitos en flags
 *   razas-dnd5e.json   especies nuevas (las de D&D se omiten) y sus herencias
 *   objetos-dnd5e.json objetos nuevos: venenos por etapas, alquímicos, pociones, armas, armaduras, equipo y tesoros
 * El DM los lleva a tres compendios del mundo (solo, al cargar, si cambiaron; o con el botón de la Mesa).
 * El texto es de Paizo (ORC u OGL, citado en cada objeto): no está en este repositorio.
 */
const MOD = "ecos-frontera";
export const PACKS = {
  dotes: { name: "ecos-dotes-pf2e", label: "Dotes de PF2e (Ecos)", ruta: "ecos-pf2e/dotes-dnd5e.json", clave: "dotes" },
  razas: { name: "ecos-razas-pf2e", label: "Especies y herencias de PF2e (Ecos)", ruta: "ecos-pf2e/razas-dnd5e.json", clave: "razas" },
  objetos: { name: "ecos-objetos-pf2e", label: "Objetos de PF2e (Ecos)", ruta: "ecos-pf2e/objetos-dnd5e.json", clave: "objetos" }
};
// Incrementar VERSION_IMPORTADOR_PF2E para forzar la reimportación en la siguiente actualización del módulo.
export const VERSION_DATOS_PF2E = 3;
export const VERSION_IMPORTADOR_PF2E = 4;
const VERSION_IMPORTADOR = VERSION_IMPORTADOR_PF2E;
const VERSION_DATOS = VERSION_DATOS_PF2E;
const CATEGORIA = { general: "Generales", skill: "De habilidad", ancestry: "De ascendencia", class: "De clase" };
const CLASE_ES = { barbarian: "Bárbaro", bard: "Bardo", paladin: "Paladín", cleric: "Clérigo", druid: "Druida", fighter: "Guerrero", monk: "Monje",
  ranger: "Explorador", rogue: "Pícaro", sorcerer: "Hechicero", wizard: "Mago", warlock: "Brujo" };
const lista = x => Array.from(x?.contents ?? x ?? []);

/**
 * Motor de adaptación D&D ejecutado al importar.
 * Separa el formato de exportación local de la versión del motor: una actualización
 * del módulo puede recalcular las dotes exportadas sin editar ni regenerar los JSON.
 */
const HABILIDADES_PF2E_DND = {
  acrobatics: "acr", arcana: "arc", athletics: "ath", deception: "dec",
  diplomacy: "per", intimidation: "itm", medicine: "med", nature: "nat",
  performance: "prf", religion: "rel", stealth: "ste", survival: "sur",
  perception: "prc",
  // Equivalencias aproximadas; el motor deja advertencia en cada dote afectada.
  society: "his", occultism: "arc", thievery: "slt"
};
const SALVACIONES_PF2E_DND = { fortitude: "con", reflex: "dex", will: "wis" };
const INMUNIDADES_CONDICION_DND = {
  paralyzed: "paralyzed", blinded: "blinded", deafened: "deafened",
  frightened: "frightened", stunned: "stunned", restrained: "restrained",
  grabbed: "grappled", grappled: "grappled", prone: "prone",
  unconscious: "unconscious", petrified: "petrified"
};
const TAMANOS_PF2E_DND = {
  tiny: "tiny", small: "sm", sm: "sm", medium: "med", med: "med",
  large: "lg", lg: "lg", huge: "huge", gargantuan: "grg", grg: "grg"
};

function numeroPF2e(valor) {
  if (typeof valor === "number" && Number.isFinite(valor)) return valor;
  if (typeof valor === "string" && /^-?\d+(?:\.\d+)?$/.test(valor.trim())) return Number(valor);
  return null;
}
function tienePredicadoPF2e(regla) {
  return Array.isArray(regla?.predicate) ? regla.predicate.length > 0 : Boolean(regla?.predicate);
}
function selectoresPF2e(regla) {
  const raw = regla?.selector ?? regla?.selectors ?? [];
  return Array.isArray(raw) ? raw : [raw];
}
function versionSistemaDnd5e(version) {
  const m = String(version ?? "6.0.6").match(/^(\d+)\.(\d+)/);
  return { mayor: m ? Number(m[1]) : 6, menor: m ? Number(m[2]) : 0 };
}
function claveFlatModifierPF2e(selector, versionDnd5e) {
  const { mayor, menor } = versionSistemaDnd5e(versionDnd5e);
  const dnd6 = mayor >= 6;
  const rollFields = mayor > 6 || (mayor === 6 && menor >= 1);
  if (HABILIDADES_PF2E_DND[selector]) {
    const abbr = HABILIDADES_PF2E_DND[selector];
    return rollFields
      ? "system.skills." + abbr + ".roll.bonus"
      : "system.skills." + abbr + ".bonuses.check";
  }
  if (selector === "skill-check") return rollFields
    ? "system.rolls.ability.skill.bonus" : "system.bonuses.abilities.skill";
  if (selector === "check") return rollFields
    ? "system.rolls.ability.check.bonus" : "system.bonuses.abilities.check";
  if (selector === "saving-throw") return rollFields
    ? "system.rolls.ability.save.bonus" : "system.bonuses.abilities.save";
  if (SALVACIONES_PF2E_DND[selector]) {
    const abbr = SALVACIONES_PF2E_DND[selector];
    return rollFields
      ? "system.abilities." + abbr + ".save.roll.bonus"
      : "system.abilities." + abbr + ".bonuses.save";
  }
  if (selector === "ac") return "system.attributes.ac.bonus";
  if (selector === "initiative") return rollFields
    ? "system.attributes.init.roll.bonus" : "system.attributes.init.bonus";
  const movimiento = {
    "land-speed": "walk", "fly-speed": "fly", "swim-speed": "swim",
    "climb-speed": "climb", "burrow-speed": "burrow"
  }[selector];
  if (movimiento) return dnd6
    ? "system.attributes.movement.speeds." + movimiento
    : "system.attributes.movement." + movimiento;
  return null;
}
/** Traduce únicamente reglas pasivas cuyo significado se puede conservar en D&D. */
export function cambiosReglasPF2e(reglas, accionFuente = "passive", versionDnd5e = globalThis.game?.system?.version ?? "6.0.6") {
  const cambios = new Map();
  const automaticos = [];
  const pendientes = [];
  const sumar = (key, mode, value) => {
    const id = key + "|" + mode;
    const previo = cambios.get(id);
    if (!previo) {
      cambios.set(id, { key, mode, value, priority: 20 });
      return;
    }
    if (mode === 2 && typeof value === "number" && typeof previo.value === "number") previo.value += value;
    else if (mode === 4 && typeof value === "number" && typeof previo.value === "number") previo.value = Math.max(previo.value, value);
    else if (mode === 5) previo.value = value;
  };
  const pendiente = mensaje => pendientes.push(mensaje);

  if (!Array.isArray(reglas) || reglas.length === 0) {
    return { cambios: [], automaticos, pendientes: ["La fuente no contiene Rule Elements que se puedan automatizar con seguridad."] };
  }

  for (const regla of reglas) {
    if (!regla || typeof regla !== "object" || Array.isArray(regla)) {
      pendiente("Rule Element PF2e no reconocido.");
      continue;
    }
    const key = String(regla.key ?? "sin clave");

    if (accionFuente !== "passive") {
      pendiente("Regla PF2e " + key + " vinculada a una activación: no se aplica como efecto permanente.");
      continue;
    }
    if (tienePredicadoPF2e(regla)) {
      pendiente("Regla PF2e " + key + " condicionada por predicados PF2e: requiere una adaptación contextual.");
      continue;
    }

    if (key === "FlatModifier") {
      if (regla.type && regla.type !== "untyped") {
        pendiente("Bonificador PF2e tipado (" + regla.type + "): su acumulación no equivale a un bonificador plano de D&D.");
        continue;
      }
      if (regla.critical || regla.damageType || regla.damageCategory) {
        pendiente("FlatModifier ligado a daño crítico o daño especial: requiere una actividad D&D específica.");
        continue;
      }
      const ss = selectoresPF2e(regla).map(x => String(x ?? ""));
      const selectorHPNivel = ss.length === 1 && ss[0] === "hp" && String(regla.value).replace(/\s+/g, "") === "@actor.level";
      if (selectorHPNivel) {
        sumar("system.attributes.hp.bonuses.level", 2, 1);
        automaticos.push("+1 PG máximo por nivel de personaje");
        continue;
      }
      const valor = numeroPF2e(regla.value);
      if (valor === null) {
        pendiente("FlatModifier PF2e dinámico o no numérico: requiere una fórmula D&D revisada.");
        continue;
      }
      const claves = [...new Set(ss.map(s => claveFlatModifierPF2e(s, versionDnd5e)))];
      if (!ss.length || claves.some(x => !x)) {
        pendiente("Selector FlatModifier PF2e sin equivalencia inequívoca en D&D: " + ss.join(", "));
        continue;
      }
      for (let i = 0; i < claves.length; i++) {
        sumar(claves[i], 2, valor);
        automaticos.push((valor >= 0 ? "+" : "") + valor + " en " + ss[i]);
      }
      if (ss.includes("diplomacy")) {
        pendiente("Diplomacia PF2e se aproximó a Persuasión D&D; confirmar que el contexto social sea equivalente.");
      }
      if (ss.includes("society")) {
        pendiente("Sociedad PF2e se aproximó a Historia D&D; no cubre todas las pruebas de Sociedad.");
      }
      if (ss.includes("occultism")) {
        pendiente("Ocultismo PF2e se aproximó a Arcanos D&D; el alcance de ambas habilidades no es idéntico.");
      }
      if (ss.includes("thievery")) {
        pendiente("Latrocinio PF2e se aproximó a Juego de manos D&D; cerraduras y desactivación de dispositivos requieren resolución adicional.");
      }
      continue;
    }

    if (key === "ActiveEffectLike") {
      const m = String(regla.path ?? "").match(/^system\.skills\.([a-z-]+)\.rank$/);
      const rango = numeroPF2e(regla.value);
      const habilidad = m ? HABILIDADES_PF2E_DND[m[1]] : null;
      if (regla.mode !== "upgrade" || !habilidad || rango === null || rango < 1 || rango > 4) {
        pendiente("ActiveEffectLike PF2e no corresponde a una mejora simple de competencia en una habilidad D&D.");
        continue;
      }
      // PF2e: entrenado=1, experto=2, maestro=3, legendario=4.
      // D&D: competente=1, pericia=2. Los rangos superiores se reducen a pericia.
      const competencia = rango === 1 ? 1 : 2;
      sumar("system.skills." + habilidad + ".value", 4, competencia);
      automaticos.push((competencia === 1 ? "Competencia en " : "Pericia en ") + m[1]);
      if (m[1] === "diplomacy") {
        pendiente("Diplomacia PF2e se aproximó a Persuasión D&D; confirmar que el requisito sea equivalente.");
      }
      if (m[1] === "society") {
        pendiente("Sociedad PF2e se aproximó a Historia D&D; no cubre todas las pruebas de Sociedad.");
      }
      if (m[1] === "occultism") {
        pendiente("Ocultismo PF2e se aproximó a Arcanos D&D; el alcance de ambas habilidades no es idéntico.");
      }
      if (m[1] === "thievery") {
        pendiente("Latrocinio PF2e se aproximó a Juego de manos D&D; cerraduras y desactivación de dispositivos requieren resolución adicional.");
      }
      continue;
    }

    if (key === "BaseSpeed") {
      const { mayor } = versionSistemaDnd5e(versionDnd5e);
      const selector = String(regla.selector ?? "");
      const tipo = ({ land: "walk", walk: "walk", fly: "fly", swim: "swim", climb: "climb", burrow: "burrow" })[selector];
      const ruta = mayor >= 6 ? "system.attributes.movement.speeds." : "system.attributes.movement.";
      const valor = numeroPF2e(regla.value);
      const dinamicoEsVelocidadPie = String(regla.value ?? "").replace(/\s+/g, "") === "@actor.system.movement.speeds.land.value";
      if (!tipo || (valor === null && !dinamicoEsVelocidadPie) || (valor !== null && valor < 0)) {
        pendiente("BaseSpeed PF2e con tipo o valor dinámico no reconocido: definir la velocidad D&D manualmente.");
        continue;
      }
      const valorDnd = dinamicoEsVelocidadPie
        ? (mayor >= 6 ? "@attributes.movement.speed" : "@attributes.movement.walk")
        : valor;
      sumar(ruta + tipo, 4, valorDnd);
      automaticos.push(dinamicoEsVelocidadPie
        ? "Velocidad " + tipo + " igual a la velocidad a pie"
        : "Velocidad " + ({ walk: "a pie", fly: "de vuelo", swim: "de nado", climb: "de trepar", burrow: "de excavación" })[tipo] + " " + valor + " pies");
      continue;
    }

    if (key === "Sense") {
      if (regla.selector !== "darkvision") {
        pendiente("Sentido PF2e (" + String(regla.selector ?? "sin selector") + "): no tiene equivalencia exacta automatizable en D&D.");
        continue;
      }
      const rango = numeroPF2e(regla.range);
      if (rango === null || rango <= 0) {
        pendiente("Visión en la oscuridad PF2e sin alcance explícito: D&D exige definir un alcance concreto.");
        continue;
      }
      const { mayor } = versionSistemaDnd5e(versionDnd5e);
      const ruta = mayor >= 6
        ? "system.attributes.senses.ranges.darkvision"
        : "system.attributes.senses.darkvision";
      sumar(ruta, 4, rango);
      automaticos.push("Visión en la oscuridad " + rango + " pies");
      pendiente("La ficha registra la visión en la oscuridad, pero la configuración de visión del token debe comprobarse en Foundry.");
      continue;
    }

    if (key === "CreatureSize") {
      const tamano = TAMANOS_PF2E_DND[String(regla.value ?? "").toLowerCase()];
      if (!tamano) {
        pendiente("CreatureSize PF2e sin tamaño equivalente reconocido en D&D.");
        continue;
      }
      sumar("system.traits.size", 5, tamano);
      automaticos.push("Tamaño " + ({ tiny: "Diminuto", sm: "Pequeño", med: "Mediano", lg: "Grande", huge: "Enorme", grg: "Gargantuesco" })[tamano]);
      if (regla.reach?.override !== undefined) {
        pendiente("La dote PF2e también modifica el alcance de las criaturas; el alcance D&D requiere una regla específica.");
      }
      if (regla.resizeEquipment) {
        pendiente("La dote PF2e redimensiona equipo; D&D no tiene una conversión automática equivalente.");
      }
      continue;
    }

    if (key === "Immunity") {
      const tipos = Array.isArray(regla.type) ? regla.type : [regla.type];
      const reconocidos = tipos.map(x => INMUNIDADES_CONDICION_DND[String(x ?? "").toLowerCase()]);
      if (!tipos.length || reconocidos.some(x => !x)) {
        pendiente("Inmunidad PF2e incluye estados sin equivalencia exacta en D&D: " + tipos.join(", "));
      }
      for (const estado of [...new Set(reconocidos.filter(Boolean))]) {
        sumar("system.traits.ci.value", 2, estado);
        automaticos.push("Inmunidad a " + estado);
      }
      continue;
    }

    pendiente("Regla PF2e " + key + ": requiere una adaptación D&D específica.");
  }

  return {
    cambios: [...cambios.values()].filter(c => c.value !== 0),
    automaticos: [...new Set(automaticos)],
    pendientes: [...new Set(pendientes)]
  };
}

/**
 * Recalcula la adaptación justo antes de importar.
 * Los documentos locales conservan las reglas originales de PF2e como metadatos,
 * por lo que las mejoras publicadas del motor sirven sin editar los JSON locales.
 */
export function adaptarDotePF2e(documento) {
  if (!documento || documento.type !== "feat") return documento;
  const clonar = globalThis.foundry?.utils?.deepClone ?? (x => JSON.parse(JSON.stringify(x)));
  const clon = clonar(documento);
  const meta = clon.flags?.["ecos-frontera"]?.pf2e;
  if (!meta?.adaptacion) return clon;

  const adaptacion = meta.adaptacion;
  const reglas = Array.isArray(adaptacion.reglasFuente) ? adaptacion.reglasFuente : [];
  const motor = cambiosReglasPF2e(reglas, adaptacion.accionFuente ?? "passive");

  // Sustituye únicamente los Active Effects que generó este adaptador.
  clon.effects = (clon.effects ?? []).filter(e =>
    !e.flags?.["ecos-frontera"]?.pf2e?.adaptacion && !e.flags?.["ecos-frontera"]?.pf2e?.adaptadorRuntime
  );
  if (motor.cambios.length) {
    const eid = ("pf2e" + String(clon._id ?? clon.name).replace(/[^a-z0-9]/gi, "").toLowerCase()).slice(0, 16).padEnd(16, "0");
    clon.effects.push({
      _id: eid,
      name: "Adaptación D&D · " + clon.name,
      img: clon.img ?? "icons/svg/aura.svg",
      disabled: false,
      transfer: true,
      changes: motor.cambios,
      duration: {},
      description: "<p>Efectos pasivos traducidos por el motor de compatibilidad PF2e→D&D de Ecos.</p>",
      flags: { "ecos-frontera": { pf2e: { adaptadorRuntime: VERSION_IMPORTADOR_PF2E, automaticos: motor.automaticos } } }
    });
  }

  const antiguasPendientes = (adaptacion.pendientes ?? []).filter(p =>
    !/^Regla PF2e (ActiveEffectLike|BaseSpeed|Sense|CreatureSize|Immunity|FlatModifier): sin conversión automática\.?$/.test(p)
    && !/^Bonificador PF2e tipado/.test(p)
    && !/^Modificador PF2e/.test(p)
    && !/^La fuente no contiene Rule Elements/.test(p)
  );
  adaptacion.automaticos = motor.automaticos;
  adaptacion.pendientes = [...new Set([...antiguasPendientes, ...motor.pendientes])];
  adaptacion.versionMotor = VERSION_IMPORTADOR_PF2E;
  adaptacion.estado = motor.cambios.length
    ? (adaptacion.pendientes.length ? "parcial" : "automatica")
    : "manual";

  const descripcion = clon.system?.description?.value;
  if (typeof descripcion === "string") {
    const estado = motor.cambios.length
      ? (adaptacion.pendientes.length
        ? "Foundry aplica automáticamente solo: " + motor.automaticos.join("; ") + ". El DM todavía debe resolver: " + adaptacion.pendientes.join("; ") + ". "
        : "Foundry aplica automáticamente: " + motor.automaticos.join("; ") + ". ")
      : "Foundry no aplica automáticamente el beneficio mecánico de esta dote. El DM debe resolverla según la descripción adaptada. ";
    clon.system.description.value = descripcion.replace(
      /Foundry (?:aplica automáticamente(?::| solo:)[\s\S]*?\. ?|no aplica automáticamente el beneficio mecánico de esta dote\.[\s\S]*?\. ?)(?=La automatización indicada)/,
      estado
    );
  }
  return clon;
}

const soyDM = () => game.users.activeGM ? game.users.activeGM.isSelf : game.user.isGM;

/** La carpeta de cada documento dentro de su compendio. Puro. */
export function carpetaDe(tipo, doc) {
  const f = doc?.flags?.[MOD]?.pf2e ?? {};
  if (tipo === "dotes") {
    const c = CATEGORIA[f.categoria] ?? "Otras";
    if (f.categoria === "class") return [c, CLASE_ES[f.clase?.[0]] ?? "Varias"];
    if (f.categoria === "ancestry") return [c, (f.ascendencia?.[0] ?? "varias").replace(/^./, x => x.toUpperCase())];
    return [c, `Nivel ${f.nivel ?? 1}`];
  }
  if (tipo === "razas") return [f.tipo === "herencia" ? (f.versatil ? "Herencias versátiles" : "Herencias") : "Especies"];
  return [f.grupo ?? "Otros"];
}

async function carpeta(pack, ruta, cache) {
  let padre = null;
  for (const nombre of ruta) {
    const k = `${padre ?? ""}/${nombre}`;
    if (!cache.has(k)) {
      const ya = lista(pack.folders).find(f => f.name === nombre && (f.folder?.id ?? null) === padre);
      cache.set(k, ya?.id ?? (await Folder.implementation.create({ name: nombre, type: "Item", sorting: "a", folder: padre }, { pack: pack.collection })).id);
    }
    padre = cache.get(k);
  }
  return padre;
}
/** Lleva un archivo a su compendio (rehace lo del módulo; lo que el DM agregó a mano en ese compendio se queda). */
export async function importarPF2e(tipo, { forzar = false, avisar = true } = {}) {
  if (!soyDM()) return { ok: false, motivo: "Solo el DM." };
  const P = PACKS[tipo];
  let datos;
  try {
    const r = await fetch(foundry.utils.getRoute(P.ruta), { cache: "no-store" });
    if (!r.ok) return { ok: false, motivo: `No está ${P.ruta} en tu carpeta de datos.` };
    datos = await r.json();
    if (Number(datos.version) !== VERSION_DATOS) {
      return { ok: false, motivo: `${P.ruta} usa el formato ${datos.version ?? "desconocido"}; este módulo necesita el formato local ${VERSION_DATOS}. Vuelve a ejecutar el conversor local solo si cambió el formato de exportación.` };
    }
  } catch { return { ok: false, motivo: `No se pudo leer ${P.ruta}.` }; }
  const previo = (game.settings.get(MOD, "pf2eImportado") ?? {})[tipo] ?? {};
  if (!forzar && previo.huella === datos.huella && previo.version === VERSION_IMPORTADOR && game.packs.get(`world.${P.name}`)) return { ok: true, ya: true, total: previo.total };
  const CC = foundry.documents.collections.CompendiumCollection;
  if (avisar) ui.notifications.info(`Ecos: llevando ${datos.total} ${P.label.toLowerCase()} al compendio. Tarda unos minutos; no cierres Foundry.`);
  const pack = game.packs.get(`world.${P.name}`) ?? await CC.createCompendium({ type: "Item", label: P.label, name: P.name });
  if (pack.locked) await pack.configure({ locked: false });
  const docsOrigen = datos[P.clave] ?? [];
  const docs = tipo === "dotes" ? docsOrigen.map(adaptarDotePF2e) : docsOrigen;
  const nuestros = new Set(docs.map(d => d._id));
  const borrar = lista(await pack.getIndex()).map(e => e._id).filter(id => nuestros.has(id));
  for (let i = 0; i < borrar.length; i += 250) await Item.implementation.deleteDocuments(borrar.slice(i, i + 250), { pack: pack.collection });
  const cache = new Map(), listos = [];
  for (const d of docs) listos.push({ ...d, folder: await carpeta(pack, carpetaDe(tipo, d), cache) });
  for (let i = 0; i < listos.length; i += 100) await Item.implementation.createDocuments(listos.slice(i, i + 100), { pack: pack.collection, keepId: true });
  const todo = foundry.utils.deepClone(game.settings.get(MOD, "pf2eImportado") ?? {});
  todo[tipo] = { huella: datos.huella, version: VERSION_IMPORTADOR, total: datos.total, fecha: new Date().toISOString() };
  await game.settings.set(MOD, "pf2eImportado", todo);
  if (avisar) ui.notifications.info(`Ecos: ${datos.total} en «${P.label}».`);
  return { ok: true, total: datos.total };
}
export async function importarTodoPF2e(opciones = {}) {
  const r = {};
  for (const t of Object.keys(PACKS)) r[t] = await importarPF2e(t, opciones).catch(err => ({ ok: false, motivo: err.message }));
  return r;
}
if (globalThis.Hooks) {
  Hooks.once("init", () => game.settings.register(MOD, "pf2eImportado", { scope: "world", config: false, type: Object, default: {} }));
  Hooks.once("ready", () => {
    const api = game.modules.get(MOD)?.api; if (api) api.pf2eDotes = { importar: importarPF2e, importarTodo: importarTodoPF2e, packs: PACKS };
    if (soyDM() && game.system.id === "dnd5e") setTimeout(() => importarTodoPF2e({ avisar: true }).then(r => {
      for (const [t, x] of Object.entries(r)) if (x?.ok === false && !/No está/.test(x.motivo)) console.warn(`${MOD} | PF2e ${t}:`, x.motivo);
    }).catch(err => console.error(`${MOD} | dotes de PF2e`, err)), 20000);
  });
}
