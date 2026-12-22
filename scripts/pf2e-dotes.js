import {
  ID_EMPATIAVEGETAL_PF2E, ID_MEDICINA_BATALLA_PF2E,
  ID_MEDICINA_NATURAL_PF2E, ID_RECUPERACION_ROBUSTA_PF2E,
  ID_LUCHADOR_TITANICO_PF2E, ID_ESQUIVA_AGIL_PF2E,
  puedeUsarEmpatiaVegetal, tieneDotePF2e, tieneDoteOriginal, ID_APTITUD_POLIVALENTE
} from "./dotes-habilidad.js";

/**
 * 3.52 · Dotes, razas y objetos de PF2e nivelados a D&D (pedido del autor, 12-nov-2026).
 * `tools/pf2e/convertir_dotes.py` deja en el PC del autor, en `Data/ecos-pf2e/`, tres archivos ya en formato dnd5e:
 *   dotes-dnd5e.json   dotes menores (generales, de habilidad, de especie/linaje y de clase), con nivel y requisitos en flags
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
export const VERSION_IMPORTADOR_PF2E = 25;
const VERSION_IMPORTADOR = VERSION_IMPORTADOR_PF2E;
const VERSION_DATOS = VERSION_DATOS_PF2E;
const CATEGORIA = { general: "Generales", skill: "De habilidad", ancestry: "De especie/linaje", class: "De clase" };
const CLASE_ES = { barbarian: "Bárbaro", bard: "Bardo", paladin: "Paladín", cleric: "Clérigo", druid: "Druida", fighter: "Guerrero", monk: "Monje",
  ranger: "Explorador", rogue: "Pícaro", sorcerer: "Hechicero", wizard: "Mago", warlock: "Brujo" };
const lista = x => Array.from(x?.contents ?? x ?? []);
export const ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E = "9jGaBxLUtevZYcZO";

/**
 * Motor de adaptación D&D ejecutado al importar.
 * Separa el formato de exportación local de la versión del motor: una actualización
 * del módulo puede recalcular las dotes exportadas sin editar ni regenerar los JSON.
 */
const HABILIDADES_PF2E_DND = {
  acrobatics: "acr", arcana: "arc", athletics: "ath", deception: "dec",
  intimidation: "itm", medicine: "med", nature: "nat",
  performance: "prf", religion: "rel", stealth: "ste", survival: "sur",
  perception: "prc"
};
const HABILIDADES_PF2E_AMBIGUAS = {
  diplomacy: "Diplomacia", society: "Sociedad",
  occultism: "Ocultismo", thievery: "Latrocinio"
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
const TIPOS_DANO_DND5E = Object.freeze([
  "acid", "bludgeoning", "cold", "fire", "force", "lightning", "necrotic",
  "piercing", "poison", "psychic", "radiant", "slashing", "thunder"
]);
const TIPOS_FISICOS_DND5E = Object.freeze(["bludgeoning", "piercing", "slashing"]);
const MAPA_DANOS_PF2E_DND5E = Object.freeze({
  acid: "acid", bludgeoning: "bludgeoning", cold: "cold", electricity: "lightning",
  fire: "fire", force: "force", mental: "psychic", piercing: "piercing",
  poison: "poison", slashing: "slashing", sonic: "thunder",
  spirit: "force", vitality: "radiant", void: "necrotic"
});
const NOMBRES_RESISTENCIA_DND5E = Object.freeze({
  acid: "ácido", bludgeoning: "contundente", cold: "frío", fire: "fuego",
  force: "fuerza", lightning: "relámpago", necrotic: "necrótico",
  piercing: "perforante", poison: "veneno", psychic: "psíquico",
  radiant: "radiante", slashing: "cortante", thunder: "trueno",
  physical: "daño físico", "all-damage": "todo el daño"
});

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

/**
 * Adapta modificadores PF2e estáticos de tipo circunstancia, estado u objeto
 * cuando afectan a todas las pruebas de habilidad o a una habilidad con mapeo directo.
 * Competencia, potencia, habilidad, predicados y otros selectores requieren otra regla.
 */
const TIPOS_BONO_TIPADO_HABILIDAD_PF2E = new Set(["circumstance", "status", "item"]);
const NOMBRES_TIPO_BONO_PF2E = Object.freeze({
  circumstance: "circunstancia",
  status: "estado",
  item: "objeto"
});
function prepararModificadorTipadoHabilidadPF2e(regla) {
  if (regla?.critical || regla?.damageType || regla?.damageCategory) {
    return {
      modificadores: [],
      pendientes: ["FlatModifier PF2e tipado ligado a crítico o daño especial: requiere una adaptación de ataque/daño."]
    };
  }
  const tipo = String(regla?.type ?? "").toLowerCase();
  if (!TIPOS_BONO_TIPADO_HABILIDAD_PF2E.has(tipo)) {
    return {
      modificadores: [],
      pendientes: ["FlatModifier PF2e de tipo " + (tipo || "(vacío)") + ": solo se automatizan circunstancia, estado u objeto en pruebas de habilidad directas."]
    };
  }
  const valor = numeroPF2e(regla?.value);
  if (valor === null || valor === 0) {
    return {
      modificadores: [],
      pendientes: ["FlatModifier PF2e tipado (" + tipo + ") con valor dinámico, no numérico o cero: requiere adaptación específica."]
    };
  }

  const habilidades = new Set();
  const pendientes = [];
  for (const selector of selectoresPF2e(regla).map(x => String(x ?? "").toLowerCase()).filter(Boolean)) {
    if (selector === "skill-check") habilidades.add("*");
    else if (HABILIDADES_PF2E_DND[selector]) habilidades.add(HABILIDADES_PF2E_DND[selector]);
    else {
      const nombre = HABILIDADES_PF2E_AMBIGUAS[selector] ?? selector;
      pendientes.push("FlatModifier PF2e tipado (" + tipo + ") para " + nombre + ": no tiene equivalencia directa de habilidad D&D.");
    }
  }
  if (!habilidades.size) {
    if (!pendientes.length) pendientes.push("FlatModifier PF2e tipado (" + tipo + ") sin selector de habilidad compatible.");
    return { modificadores: [], pendientes };
  }
  return {
    modificadores: [{ type: tipo, value: valor, skills: [...habilidades] }],
    pendientes
  };
}

/** Lee los modificadores tipados de las dotes que el actor conserva en la ficha. */
export function modificadoresTipadosHabilidadPF2eDeItems(items, skillId) {
  if (!skillId) return [];
  const resultado = [];
  for (const item of lista(items)) {
    if (item?.type !== "feat") continue;
    const adaptacion = item.flags?.[MOD]?.pf2e?.adaptacion;
    const reglas = Array.isArray(adaptacion?.modificadoresTipadosHabilidadPF2e)
      ? adaptacion.modificadoresTipadosHabilidadPF2e : [];
    for (const modificador of reglas) {
      const habilidades = Array.isArray(modificador?.skills) ? modificador.skills : [];
      if (habilidades.includes("*") || habilidades.includes(skillId)) resultado.push(modificador);
    }
  }
  return resultado;
}

/**
 * PF2e: dentro del mismo tipo no se suman bonos; tampoco se suman penalizaciones.
 * Se conserva el bono positivo más alto y la penalización más baja (más negativa).
 * Los tipos distintos sí se acumulan.
 */
export function calcularBonoTipadoHabilidadPF2e(modificadores) {
  const grupos = new Map();
  for (const modificador of (Array.isArray(modificadores) ? modificadores : [])) {
    const type = String(modificador?.type ?? "").toLowerCase();
    const value = Number(modificador?.value);
    if (!TIPOS_BONO_TIPADO_HABILIDAD_PF2E.has(type) || !Number.isFinite(value) || value === 0) continue;
    const grupo = grupos.get(type) ?? { bono: null, penalizacion: null };
    if (value > 0) grupo.bono = grupo.bono === null ? value : Math.max(grupo.bono, value);
    else grupo.penalizacion = grupo.penalizacion === null ? value : Math.min(grupo.penalizacion, value);
    grupos.set(type, grupo);
  }
  let total = 0;
  for (const grupo of grupos.values()) total += (grupo.bono ?? 0) + (grupo.penalizacion ?? 0);
  return total;
}

/** Lee Notes estáticas aplicables a una skill desde las dotes que el actor conserva. */
export function notasHabilidadPF2eDeItems(items, skillId) {
  if (!skillId) return [];
  const resultado = [];
  for (const item of lista(items)) {
    if (item?.type !== "feat") continue;
    const notas = item.flags?.[MOD]?.pf2e?.adaptacion?.notasHabilidadPF2e;
    for (const nota of (Array.isArray(notas) ? notas : [])) {
      const habilidades = Array.isArray(nota?.skills) ? nota.skills : [];
      if (habilidades.includes("*") || habilidades.includes(skillId)) resultado.push(nota);
    }
  }
  return resultado;
}

/** Añade Notes estáticas al flavor del chequeo una sola vez por tirada. */
export function aplicarNotasHabilidadPF2eAConfig(config, message, notas) {
  if (!config || config.ecosNotasHabilidadPF2eAplicadas !== undefined ||
      !message || typeof message !== "object" || !Array.isArray(notas) || !notas.length) return false;
  const escapar = globalThis.foundry?.utils?.escapeHTML
    ?? (valor => String(valor).replace(/[&<>"']/g, caracter => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[caracter]));
  message.data ??= {};
  const html = notas.map(nota => {
    const titulo = nota?.title ? "<b>" + escapar(nota.title) + ":</b> " : "";
    return "<p>" + titulo + escapar(nota?.text ?? "") + "</p>";
  }).join("");
  if (!html) return false;
  message.data.flavor = [message.data.flavor, html].filter(Boolean).join(" ");
  config.ecosNotasHabilidadPF2eAplicadas = notas.length;
  return true;
}

/** Lee dados adicionales de ataque desde las dotes que el actor conserva. */
export function dadosDanoAtaquePF2eDeItems(items) {
  const resultado = [];
  for (const item of lista(items)) {
    if (item?.type !== "feat") continue;
    const dados = item.flags?.[MOD]?.pf2e?.adaptacion?.dadosDanoAtaquePF2e;
    for (const dado of (Array.isArray(dados) ? dados : [])) {
      resultado.push({ ...dado, source: item.name ?? "Dote PF2e" });
    }
  }
  return resultado;
}

/**
 * Añade DamageDice estáticos al proceso de daño de una actividad de ataque dnd5e.
 * El dado extra hereda el tipo físico base cuando PF2e no especifica uno.
 */
function selectorDamageDiceAplica(dado, actividad) {
  const selectores = Array.isArray(dado.selectors) ? dado.selectors : ["strike-damage"];
  if (selectores.includes("strike-damage")) return true;
  const tipoAtaque = actividad?.attack?.type?.value ?? actividad?.attack?.type;
  return (selectores.includes("melee-strike-damage") && tipoAtaque === "melee")
    || (selectores.includes("ranged-strike-damage") && tipoAtaque === "ranged");
}

/** Infiere el tamaño del dado base cuando PF2e omite dieSize. */
function carasDadoBasePF2e(partes) {
  const formulas = Array.isArray(partes) ? partes : [partes];
  for (const formula of formulas) {
    const coincidencia = String(formula ?? "").match(/(?:^|[^\w])(?:\d+)?d(4|6|8|10|12)(?!\d)/i);
    if (coincidencia) return "d" + coincidencia[1];
  }
  return null;
}

export function aplicarDadosDanoAtaquePF2eAConfig(config) {
  if (!config || config.ecosDadosDanoPF2eAplicados !== undefined) return 0;
  const actividad = config.subject;
  const actor = actividad?.actor;
  if (actividad?.type !== "attack" || !actor || !Array.isArray(config.rolls) || !config.rolls.length) return 0;

  const dados = dadosDanoAtaquePF2eDeItems(actor.items).filter(dado => selectorDamageDiceAplica(dado, actividad));
  if (!dados.length) {
    config.ecosDadosDanoPF2eAplicados = 0;
    return 0;
  }

  const tiposFisicos = new Set(["bludgeoning", "piercing", "slashing"]);
  const baseFisica = config.rolls.find(roll => {
    const tipos = Array.isArray(roll?.options?.types) ? roll.options.types : [];
    return tipos.some(tipo => tiposFisicos.has(tipo)) || tiposFisicos.has(roll?.options?.type);
  });
  const base = baseFisica ?? config.rolls.find(roll => roll?.data && roll?.options?.type);
  if (!base?.data) {
    config.ecosDadosDanoPF2eAplicados = 0;
    return 0;
  }

  const esCritico = config.isCritical === true
    || config.rolls.some(roll => roll?.options?.isCritical === true);
  const clonar = globalThis.foundry?.utils?.deepClone
    ?? (valor => JSON.parse(JSON.stringify(valor)));
  let aplicados = 0;
  for (const dado of dados) {
    if (dado.critical === true && !esCritico) continue;
    const tipo = dado.damageType ?? base.options?.type
      ?? (Array.isArray(base.options?.types) ? base.options.types[0] : null);
    const caras = dado.dieSize ?? carasDadoBasePF2e(base.parts);
    if (!tipo || !caras) continue;

    const data = clonar(base.data);
    data.roll ??= {};
    data.roll.damage ??= {};
    data.roll.damage.type = tipo;
    const propiedades = Array.isArray(base.options?.properties) ? [...base.options.properties] : [];
    const options = { type: tipo, types: [tipo], properties: propiedades };
    // PF2e critical=true solo entra en críticos y no se duplica; critical=false entra siempre y no se duplica.
    if (dado.critical === true || dado.critical === false) options.isCritical = false;
    config.rolls.push({
      data,
      parts: [dado.diceNumber + caras],
      options
    });
    aplicados++;
  }
  config.ecosDadosDanoPF2eAplicados = aplicados;
  return aplicados;
}

export function bonoTipadoHabilidadPF2e(actor, skillId) {
  if (!actor || !skillId) return 0;
  return calcularBonoTipadoHabilidadPF2e(
    modificadoresTipadosHabilidadPF2eDeItems(actor.items, skillId)
  );
}

/** Añade el total una sola vez aunque dnd5e dispare ambos hooks de skill. */
export function aplicarBonoTipadoHabilidadAConfig(config, adicional) {
  if (!config || config.ecosBonosTipadosHabilidadAplicados !== undefined) return false;
  const extra = Number(adicional);
  if (!Number.isFinite(extra) || extra === 0) return false;
  config.bonus = sumarBonoExtraHabilidad(config.bonus, extra);
  config.ecosBonosTipadosHabilidadAplicados = extra;
  return true;
}

/**
 * Adapta inmunidades PF2e solo cuando el tipo tiene equivalencia directa:
 * estados D&D o tipos de daño. Excepciones y definiciones personalizadas quedan manuales.
 */
function prepararInmunidadPF2e(regla) {
  if (regla?.definition || regla?.exceptions?.length || regla?.override) {
    return {
      condiciones: [],
      inmunidades: [],
      pendientes: ["Immunity PF2e con excepción, definición u override: requiere adaptación contextual."]
    };
  }
  const tipos = Array.isArray(regla?.type) ? regla.type : [regla?.type];
  const condiciones = [];
  const inmunidades = [];
  const desconocidos = [];
  for (const original of tipos) {
    const tipo = String(original ?? "").toLowerCase();
    if (INMUNIDADES_CONDICION_DND[tipo]) {
      condiciones.push(INMUNIDADES_CONDICION_DND[tipo]);
      continue;
    }
    let damageTypes = [];
    if (tipo === "physical") damageTypes = [...TIPOS_FISICOS_DND5E];
    else if (tipo === "all-damage") damageTypes = [...TIPOS_DANO_DND5E];
    else if (MAPA_DANOS_PF2E_DND5E[tipo]) damageTypes = [MAPA_DANOS_PF2E_DND5E[tipo]];
    if (damageTypes.length) inmunidades.push({ type: tipo, damageTypes });
    else desconocidos.push(tipo || "(vacío)");
  }
  return {
    condiciones: [...new Set(condiciones)],
    inmunidades: [...new Map(inmunidades.map(i => [i.type, i])).values()],
    pendientes: desconocidos.length
      ? ["Inmunidad PF2e incluye tipos sin equivalencia directa en D&D: " + [...new Set(desconocidos)].join(", ") + "."]
      : []
  };
}

/** Tipos de daño con inmunidad PF2e concedida por las dotes actuales del actor. */
export function inmunidadesPlanasPF2eDeItems(items) {
  const tipos = new Set();
  for (const item of lista(items)) {
    if (item?.type !== "feat") continue;
    const meta = item.flags?.[MOD]?.pf2e?.adaptacion;
    for (const inmunidad of (Array.isArray(meta?.inmunidadesPF2e) ? meta.inmunidadesPF2e : [])) {
      for (const damageType of (Array.isArray(inmunidad?.damageTypes) ? inmunidad.damageTypes : [])) {
        if (TIPOS_DANO_DND5E.includes(damageType)) tipos.add(damageType);
      }
    }
  }
  return [...tipos];
}

/** Las inmunidades se resuelven por instancia tipada antes de debilidades y resistencias. */
export function aplicarInmunidadesPlanasPF2e(actor, damages, options = {}) {
  if (!actor || !Array.isArray(damages) || options?.ignore) return 0;
  const inmunidades = new Set(inmunidadesPlanasPF2eDeItems(actor.items));
  if (!inmunidades.size) return 0;
  let anulado = 0;
  for (const damage of damages) {
    const tipo = String(damage?.type ?? "");
    const valor = Number(damage?.value);
    if (!inmunidades.has(tipo) || !Number.isFinite(valor) || valor <= 0) continue;
    damage.value = 0;
    anulado += valor;
  }
  return anulado;
}

/**
 * Convierte debilidades planas pasivas estáticas con tipos de daño inequívocos.
 * Las excepciones, applyOnce y las condiciones necesitan un tratamiento por instancia.
 */
function prepararDebilidadPF2e(regla) {
  if ((regla?.mode ?? "add") !== "add") {
    return { ok: false, mensaje: "Weakness PF2e con modo de retirada: requiere resolver qué debilidad previa elimina." };
  }
  if (regla?.applyOnce === true) {
    return { ok: false, mensaje: "Weakness PF2e con applyOnce: su aplicación entre varias instancias requiere una resolución específica." };
  }
  if (regla?.definition || regla?.override || regla?.exceptions?.length) {
    return { ok: false, mensaje: "Weakness PF2e con definición, excepción u override: requiere adaptación contextual." };
  }
  const valorFuente = numeroPF2e(regla?.value);
  const valor = valorFuente === null ? null : Math.floor(valorFuente);
  if (valor === null || valor <= 0) {
    return { ok: false, mensaje: "Weakness PF2e dinámica, no numérica o no positiva: requiere adaptación D&D expresa." };
  }
  const tipos = Array.isArray(regla?.type) ? regla.type : [regla?.type];
  if (!tipos.length || tipos.some(t => typeof t !== "string" || !t)) {
    return { ok: false, mensaje: "Weakness PF2e sin tipos de daño válidos." };
  }
  const debilidades = [];
  const desconocidos = [];
  for (const tipo of [...new Set(tipos)]) {
    let damageTypes;
    if (tipo === "physical") damageTypes = [...TIPOS_FISICOS_DND5E];
    else if (tipo === "all-damage") damageTypes = [...TIPOS_DANO_DND5E];
    else if (MAPA_DANOS_PF2E_DND5E[tipo]) damageTypes = [MAPA_DANOS_PF2E_DND5E[tipo]];
    else {
      desconocidos.push(tipo);
      continue;
    }
    debilidades.push({ type: tipo, value: valor, damageTypes });
  }
  return {
    ok: debilidades.length > 0,
    debilidades,
    mensaje: desconocidos.length
      ? "Tipos de Weakness PF2e sin equivalencia D&D omitidos: " + desconocidos.join(", ") + "."
      : null
  };
}

/** Devuelve la debilidad plana más alta aplicable por tipo de daño del actor. */
export function debilidadesPlanasPF2eDeItems(items) {
  const mejores = new Map();
  for (const item of lista(items)) {
    if (item?.type !== "feat") continue;
    const meta = item.flags?.[MOD]?.pf2e?.adaptacion;
    for (const debilidad of (Array.isArray(meta?.debilidadesPF2e) ? meta.debilidadesPF2e : [])) {
      const valor = Number(debilidad?.value);
      if (!Number.isFinite(valor) || valor <= 0 || !Array.isArray(debilidad.damageTypes)) continue;
      for (const damageType of debilidad.damageTypes) {
        const previo = mejores.get(damageType);
        if (!previo || valor > previo.value) {
          mejores.set(damageType, { type: debilidad.type, value: valor });
        }
      }
    }
  }
  return [...mejores.entries()].map(([damageType, debilidad]) => ({ damageType, ...debilidad }));
}

/**
 * Cada DamageDescription de dnd5e se trata como una instancia tipada de PF2e:
 * se aplica la debilidad más alta de ese tipo a esa entrada, nunca todas las fuentes.
 */
export function aplicarDebilidadesPlanasPF2e(actor, damages, options = {}) {
  if (!actor || !Array.isArray(damages) || options?.ignore) return 0;
  const mejores = new Map(debilidadesPlanasPF2eDeItems(actor.items).map(d => [d.damageType, d]));
  if (!mejores.size) return 0;

  let agregado = 0;
  for (const damage of damages) {
    const actual = Number(damage?.value);
    const tipo = String(damage?.type ?? "");
    const debilidad = mejores.get(tipo);
    if (!debilidad || !TIPOS_DANO_DND5E.includes(tipo) || !Number.isFinite(actual) || actual <= 0) continue;
    damage.value = actual + debilidad.value;
    agregado += debilidad.value;
  }
  return agregado;
}

/**
 * Convierte solo resistencias pasivas estáticas con tipos de daño inequívocos.
 * Las excepciones, condiciones, materiales y reglas de retirada necesitan otro motor.
 */
function prepararResistenciaPF2e(regla) {
  if ((regla?.mode ?? "add") !== "add") {
    return { ok: false, mensaje: "Resistance PF2e con modo de retirada: requiere resolver qué resistencia previa elimina." };
  }
  if (regla?.definition || regla?.override || regla?.exceptions?.length || regla?.doubleVs?.length) {
    return { ok: false, mensaje: "Resistance PF2e con definición, excepción, doble daño u override: requiere adaptación contextual." };
  }
  const valorFuente = numeroPF2e(regla?.value);
  const valor = valorFuente === null ? null : Math.floor(valorFuente);
  if (valor === null || valor <= 0) {
    return { ok: false, mensaje: "Resistance PF2e dinámica, no numérica o no positiva: requiere adaptación D&D expresa." };
  }
  const tipos = Array.isArray(regla?.type) ? regla.type : [regla?.type];
  if (!tipos.length || tipos.some(t => typeof t !== "string" || !t)) {
    return { ok: false, mensaje: "Resistance PF2e sin tipos de daño válidos." };
  }
  const resistencias = [];
  const desconocidos = [];
  for (const tipo of [...new Set(tipos)]) {
    let damageTypes;
    if (tipo === "physical") damageTypes = [...TIPOS_FISICOS_DND5E];
    else if (tipo === "all-damage") damageTypes = [...TIPOS_DANO_DND5E];
    else if (MAPA_DANOS_PF2E_DND5E[tipo]) damageTypes = [MAPA_DANOS_PF2E_DND5E[tipo]];
    else {
      desconocidos.push(tipo);
      continue;
    }
    resistencias.push({ type: tipo, value: valor, damageTypes });
  }
  return {
    ok: resistencias.length > 0,
    resistencias,
    mensaje: desconocidos.length
      ? "Tipos de Resistance PF2e sin equivalencia D&D omitidos: " + desconocidos.join(", ") + "."
      : null
  };
}

/** Devuelve la resistencia plana más alta aplicable por tipo de daño del actor. */
export function resistenciasPlanasPF2eDeItems(items) {
  const mejores = new Map();
  for (const item of lista(items)) {
    if (item?.type !== "feat") continue;
    const meta = item.flags?.[MOD]?.pf2e?.adaptacion;
    for (const resistencia of (Array.isArray(meta?.resistenciasPF2e) ? meta.resistenciasPF2e : [])) {
      const valor = Number(resistencia?.value);
      if (!Number.isFinite(valor) || valor <= 0 || !Array.isArray(resistencia.damageTypes)) continue;
      for (const damageType of resistencia.damageTypes) {
        const previo = mejores.get(damageType);
        if (!previo || valor > previo.value) {
          mejores.set(damageType, { type: resistencia.type, value: valor });
        }
      }
    }
  }
  return [...mejores.entries()].map(([damageType, resistencia]) => ({ damageType, ...resistencia }));
}

/**
 * Cada DamageDescription representa una instancia tipada: se aplica la resistencia
 * plana más alta de ese tipo a esa entrada, respetando el orden de PF2e por instancia.
 */
export function aplicarResistenciasPlanasPF2e(actor, damages, options = {}) {
  if (!actor || !Array.isArray(damages) || options?.ignore) return 0;
  const mejores = new Map(resistenciasPlanasPF2eDeItems(actor.items).map(r => [r.damageType, r]));
  if (!mejores.size) return 0;

  let reducido = 0;
  for (const damage of damages) {
    const tipo = String(damage?.type ?? "");
    const resistencia = mejores.get(tipo);
    const actual = Number(damage?.value);
    if (!resistencia || !TIPOS_DANO_DND5E.includes(tipo) || !Number.isFinite(actual) || actual <= 0) continue;
    const cantidad = Math.min(actual, resistencia.value);
    damage.value = actual - cantidad;
    reducido += cantidad;
  }
  return reducido;
}

/** Regla fuente específica de Improvisación no entrenada (Player Core remaster). */
function esFlatImprovisacionNoEntrenada(regla) {
  const formula = String(regla?.value ?? "").replace(/\s+/g, "").toLowerCase();
  return regla?.key === "FlatModifier"
    && regla?.type === "proficiency"
    && selectoresPF2e(regla).some(selector => selector === "skill-check")
    && formula === "@actor.level+clamp(-2,floor((@actor.level-7)/2),0)";
}

/** Una dote de especie/linaje que concede la dote general. */
function esGrantImprovisacionNoEntrenada(regla) {
  return regla?.key === "GrantItem"
    && String(regla?.uuid ?? "").endsWith(".Item." + ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E);
}
function versionSistemaDnd5e(version) {
  const m = String(version ?? "6.0.6").match(/^(\d+)\.(\d+)/);
  return { mayor: m ? Number(m[1]) : 6, menor: m ? Number(m[2]) : 0 };
}
function claveFlatModifierPF2e(selector, versionDnd5e) {
  const { mayor, menor } = versionSistemaDnd5e(versionDnd5e);
  const dnd6 = mayor >= 6;
  const rollFields = mayor >= 6;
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
const DANOS_STRIKE_PF2E_DND = Object.freeze({
  acid: "acid", bludgeoning: "bludgeoning", piercing: "piercing", slashing: "slashing",
  cold: "cold", fire: "fire", electricity: "lightning", sonic: "thunder",
  vitality: "radiant", positive: "radiant", void: "necrotic", negative: "necrotic",
  spirit: "force", force: "force", mental: "psychic", poison: "poison"
});
const NOMBRES_STRIKE_PF2E = Object.freeze({
  tail: "Cola", jaws: "Mordisco", bite: "Mordisco", claw: "Garras",
  fangs: "Colmillos", horn: "Cuerno", nectar: "Néctar", thorns: "Espinas"
});
function convertirStrikePF2e(regla) {
  if (regla.fist === true) {
    return { ok: false, mensaje: "Strike PF2e de puño: se conserva el Golpe desarmado nativo de D&D; no se crea un segundo ataque." };
  }
  if (regla.category !== "unarmed") {
    return { ok: false, mensaje: "Strike PF2e: solo se automatizan ataques desarmados simples; las categorías de arma requieren una conversión de arma D&D." };
  }
  if (regla.range || regla.options || regla.alternate || regla.variants) {
    return { ok: false, mensaje: "Strike PF2e con alcance, opción o variante: requiere una actividad de ataque D&D configurada específicamente." };
  }
  const rasgos = Array.isArray(regla.traits) ? regla.traits.map(x => String(x).toLowerCase()) : [];
  const extras = rasgos.filter(x => x !== "unarmed");
  if (extras.length) {
    return { ok: false, mensaje: "Strike PF2e contiene rasgos especiales (" + extras.join(", ") + ") sin equivalencia automática fiel en D&D." };
  }
  const base = regla.damage?.base;
  const dados = numeroPF2e(base?.dice);
  const denominacion = Number.parseInt(String(base?.die ?? "").replace(/^d/i, ""), 10);
  const tipo = DANOS_STRIKE_PF2E_DND[String(base?.damageType ?? "").toLowerCase()];
  if (!Number.isInteger(dados) || dados < 1 || dados > 20 ||
      ![4, 6, 8, 10, 12].includes(denominacion) || !tipo) {
    return { ok: false, mensaje: "Strike PF2e: fórmula o tipo de daño sin una equivalencia estática segura en D&D." };
  }
  const slug = String(regla.slug ?? regla.baseType ?? "").toLowerCase();
  return {
    ok: true, slug,
    nombre: NOMBRES_STRIKE_PF2E[slug] ?? "Ataque natural",
    dados, denominacion, tipo,
    automatico: "Ataque desarmado: " + (NOMBRES_STRIKE_PF2E[slug] ?? "ataque natural") +
      " · " + dados + "d" + denominacion + " " + tipo + " + modificador de Fuerza"
  };
}

/** Adapta Notes pasivas e incondicionales que solo informan sobre una prueba de habilidad. */
function prepararNotaHabilidadPF2e(regla) {
  const pendientes = [];
  if (regla?.visibility !== undefined && regla.visibility !== null) {
    pendientes.push("Note PF2e con visibilidad restringida: requiere una tarjeta D&D con permisos equivalentes.");
    return { notas: [], pendientes };
  }
  const outcomes = Array.isArray(regla?.outcome) ? regla.outcome : (regla?.outcome ? [regla.outcome] : []);
  if (outcomes.length) {
    pendientes.push("Note PF2e limitada por grado de éxito: D&D no tiene la misma escala de resultados.");
    return { notas: [], pendientes };
  }
  if (regla?.battleForm === true) {
    pendientes.push("Note PF2e exclusiva de forma de batalla: requiere una condición específica de D&D.");
    return { notas: [], pendientes };
  }
  const texto = typeof regla?.text === "string" ? regla.text.trim() : "";
  const titulo = typeof regla?.title === "string" ? regla.title.trim() : "";
  const textoSeguro = valor => Boolean(valor) && !/[<>{}@]/.test(valor) && !/^PF2E\./.test(valor);
  if (!textoSeguro(texto) || (titulo && !textoSeguro(titulo))) {
    pendientes.push("Note PF2e dinámica, HTML o localizada sin texto estático: requiere adaptar su contenido antes de mostrarla.");
    return { notas: [], pendientes };
  }
  const habilidades = new Set();
  for (const selector of selectoresPF2e(regla).map(x => String(x ?? "").toLowerCase())) {
    if (selector === "skill-check") habilidades.add("*");
    else if (HABILIDADES_PF2E_DND[selector]) habilidades.add(HABILIDADES_PF2E_DND[selector]);
    else {
      const nombre = HABILIDADES_PF2E_AMBIGUAS[selector] ?? selector;
      pendientes.push("Note PF2e para " + nombre + ": no existe una habilidad D&D equivalente directa.");
    }
  }
  if (!habilidades.size) {
    if (!pendientes.length) pendientes.push("Note PF2e sin selector de habilidad compatible.");
    return { notas: [], pendientes };
  }
  return { notas: [{ title: titulo || null, text: texto, skills: [...habilidades] }], pendientes };
}

/** Adapta DamageDice fijos, incondicionales y compatibles con ataques D&D. */
function prepararDadosDanoAtaquePF2e(regla) {
  const pendientes = [];
  const selectores = selectoresPF2e(regla).map(x => String(x ?? "").toLowerCase());
  const selectoresCompatibles = new Set(["strike-damage", "melee-strike-damage", "ranged-strike-damage"]);
  if (!selectores.length || selectores.some(selector => !selectoresCompatibles.has(selector))) {
    pendientes.push("DamageDice PF2e con selector distinto de strike-damage/melee-strike-damage/ranged-strike-damage: requiere adaptar la actividad concreta.");
    return { dados: [], pendientes };
  }
  if (regla?.battleForm === true) {
    pendientes.push("DamageDice PF2e exclusivo de forma de batalla: requiere una transformación D&D específica.");
    return { dados: [], pendientes };
  }
  if (regla?.override) {
    pendientes.push("DamageDice PF2e con override del dado base: no se altera el daño original del arma automáticamente.");
    return { dados: [], pendientes };
  }
  if (Array.isArray(regla?.tags) && regla.tags.length) {
    pendientes.push("DamageDice PF2e con tags: sus interacciones con otras reglas de daño requieren una adaptación contextual.");
    return { dados: [], pendientes };
  }
  const critico = regla?.critical ?? null;
  if (critico !== null && typeof critico !== "boolean") {
    pendientes.push("DamageDice PF2e con valor critical no booleano: requiere una adaptación contextual.");
    return { dados: [], pendientes };
  }

  const numero = numeroPF2e(regla?.diceNumber);
  const carasFuente = regla?.dieSize === undefined || regla.dieSize === null || regla.dieSize === ""
    ? null : String(regla.dieSize).toLowerCase();
  if (!Number.isInteger(numero) || numero < 1 || numero > 10 ||
      (carasFuente !== null && !["d4", "d6", "d8", "d10", "d12"].includes(carasFuente))) {
    pendientes.push("DamageDice PF2e con cantidad o tamaño de dado dinámico/no admitido: requiere una fórmula D&D específica.");
    return { dados: [], pendientes };
  }

  const tipoFuente = regla?.damageType === undefined || regla.damageType === null || regla.damageType === ""
    ? null : String(regla.damageType).toLowerCase();
  const tipoDnd = tipoFuente === null ? null : DANOS_STRIKE_PF2E_DND[tipoFuente];
  if (tipoFuente !== null && !tipoDnd) {
    pendientes.push("DamageDice PF2e con tipo de daño sin equivalencia directa en D&D: " + tipoFuente + ".");
    return { dados: [], pendientes };
  }

  const categoria = regla?.category ?? null;
  if (categoria === "persistent" || categoria === "splash") {
    pendientes.push("DamageDice PF2e de categoría " + categoria + ": D&D requiere automatizar la aplicación persistente/área por separado.");
    return { dados: [], pendientes };
  }
  if (categoria !== null && categoria !== "precision") {
    pendientes.push("DamageDice PF2e con categoría no reconocida: requiere adaptar la categoría de daño.");
    return { dados: [], pendientes };
  }

  if (categoria === "precision") {
    pendientes.push("Daño de precisión PF2e: los dados se añaden al daño del ataque, pero D&D no conserva una categoría independiente de precisión ni sus inmunidades.");
  }

  return {
    dados: [{
      diceNumber: numero,
      dieSize: carasFuente,
      damageType: tipoDnd,
      category: categoria,
      critical: critico,
      selectors: selectores
    }],
    pendientes
  };
}

/** Traduce únicamente reglas pasivas cuyo significado se puede conservar en D&D. */
export function cambiosReglasPF2e(reglas, accionFuente = "passive", versionDnd5e = globalThis.game?.system?.version ?? "6.0.6") {
  const cambios = new Map();
  const automaticos = [];
  const pendientes = [];
  const strikes = [];
  let curacionRapida = 0;
  let improvisacionNoEntrenada = false;
  const resistenciasPF2e = [];
  const debilidadesPF2e = [];
  const inmunidadesPF2e = [];
  const modificadoresTipadosHabilidadPF2e = [];
  const notasHabilidadPF2e = [];
  const dadosDanoAtaquePF2e = [];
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
    return { cambios: [], automaticos, pendientes: ["La fuente no contiene Rule Elements que se puedan automatizar con seguridad."], strikes, curacionRapida, improvisacionNoEntrenada, resistenciasPF2e, debilidadesPF2e, inmunidadesPF2e, modificadoresTipadosHabilidadPF2e, notasHabilidadPF2e, dadosDanoAtaquePF2e };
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
      if (key === "Strike") {
        pendiente("Strike PF2e condicionado por predicados: el ataque solo existe bajo una condición PF2e que debe rediseñarse expresamente para D&D.");
      } else {
        pendiente("Regla PF2e " + key + " condicionada por predicados PF2e: requiere una adaptación contextual.");
      }
      continue;
    }

    if (key === "Note") {
      const resultadoNota = prepararNotaHabilidadPF2e(regla);
      for (const mensaje of resultadoNota.pendientes) pendiente(mensaje);
      if (resultadoNota.notas.length) {
        notasHabilidadPF2e.push(...resultadoNota.notas);
        automaticos.push(...resultadoNota.notas.map(n =>
          "Nota complementaria en pruebas de habilidad" + (n.title ? ": " + n.title : "")
        ));
      }
      continue;
    }

    if (key === "DamageDice") {
      const resultadoDados = prepararDadosDanoAtaquePF2e(regla);
      for (const mensaje of resultadoDados.pendientes) pendiente(mensaje);
      if (resultadoDados.dados.length) {
        dadosDanoAtaquePF2e.push(...resultadoDados.dados);
        automaticos.push(...resultadoDados.dados.map(d =>
          d.diceNumber + d.dieSize + " adicional" + (d.damageType ? " de " + d.damageType : " del tipo de daño del ataque")
        ));
      }
      continue;
    }

    if (key === "FastHealing") {
      const valor = numeroPF2e(regla.value);
      if (valor === null || !Number.isInteger(valor) || valor <= 0) {
        pendiente("FastHealing PF2e con valor no entero, dinámico o no positivo: requiere una adaptación D&D expresa.");
        continue;
      }
      curacionRapida += valor;
      automaticos.push("Curación rápida " + valor + " PG al comienzo de cada turno (solo si tienes al menos 1 PG)");
      continue;
    }

    if (esFlatImprovisacionNoEntrenada(regla)) {
      improvisacionNoEntrenada = true;
      automaticos.push("Aptitud polivalente: mitad del bonificador de competencia en pruebas de habilidades sin competencia, sin acumularse con otra fuente de competencia");
      continue;
    }

    if (esGrantImprovisacionNoEntrenada(regla)) {
      improvisacionNoEntrenada = true;
      automaticos.push("Concede Aptitud polivalente: mitad del bonificador de competencia en pruebas de habilidades sin competencia");
      continue;
    }

    if (key === "Strike") {
      const resultadoStrike = convertirStrikePF2e(regla);
      if (resultadoStrike.ok) {
        strikes.push(resultadoStrike);
        automaticos.push(resultadoStrike.automatico);
      } else {
        pendiente(resultadoStrike.mensaje);
      }
      continue;
    }

    if (key === "Resistance") {
      const resultado = prepararResistenciaPF2e(regla);
      if (resultado.mensaje) pendiente(resultado.mensaje);
      if (resultado.resistencias?.length) {
        resistenciasPF2e.push(...resultado.resistencias);
        automaticos.push(...resultado.resistencias.map(r =>
          "Resistencia plana " + r.value + " contra " + (NOMBRES_RESISTENCIA_DND5E[r.type] ?? r.type)
        ));
      }
      if (!resultado.ok) pendiente(resultado.mensaje ?? "Resistance PF2e sin una equivalencia segura en D&D.");
      continue;
    }

    if (key === "Weakness") {
      const resultado = prepararDebilidadPF2e(regla);
      if (resultado.mensaje) pendiente(resultado.mensaje);
      if (resultado.debilidades?.length) {
        debilidadesPF2e.push(...resultado.debilidades);
        automaticos.push(...resultado.debilidades.map(d =>
          "Debilidad plana +" + d.value + " contra " + (NOMBRES_RESISTENCIA_DND5E[d.type] ?? d.type)
        ));
      }
      if (!resultado.ok) pendiente(resultado.mensaje ?? "Weakness PF2e sin una equivalencia segura en D&D.");
      continue;
    }

    if (key === "FlatModifier") {
      if (regla.type && regla.type !== "untyped") {
        const resultadoTipado = prepararModificadorTipadoHabilidadPF2e(regla);
        for (const mensaje of resultadoTipado.pendientes) pendiente(mensaje);
        if (resultadoTipado.modificadores.length) {
          modificadoresTipadosHabilidadPF2e.push(...resultadoTipado.modificadores);
          automaticos.push(...resultadoTipado.modificadores.map(m =>
            "Bonificador " + NOMBRES_TIPO_BONO_PF2E[m.type] + " " +
            (m.value > 0 ? "+" : "") + m.value + " a habilidades D&D equivalentes"
          ));
        }
        continue;
      }
      if (regla.critical || regla.damageType || regla.damageCategory) {
        pendiente("FlatModifier ligado a daño crítico o daño especial: requiere una actividad D&D específica.");
        continue;
      }
      const ss = selectoresPF2e(regla).map(x => String(x ?? ""));
      const ambiguos = ss.filter(s => HABILIDADES_PF2E_AMBIGUAS[s]);
      if (ambiguos.length) {
        pendiente("Habilidad PF2e sin equivalencia directa para automatización D&D: " +
          ambiguos.map(s => HABILIDADES_PF2E_AMBIGUAS[s]).join(", ") +
          ". Requiere adaptación individual; no se aplica ningún bonificador automático.");
        continue;
      }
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
      const destinos = ss.map(selector => ({ selector, key: claveFlatModifierPF2e(selector, versionDnd5e) }));
      const validos = destinos.filter(x => x.key);
      const desconocidos = destinos.filter(x => !x.key).map(x => x.selector);
      if (!validos.length) {
        pendiente("Selector FlatModifier PF2e sin equivalencia inequívoca en D&D: " + ss.join(", "));
        continue;
      }
      for (const destino of validos) {
        sumar(destino.key, 2, valor);
        automaticos.push((valor >= 0 ? "+" : "") + valor + " en " + destino.selector);
      }
      if (desconocidos.length) {
        pendiente("Se omitieron selectores FlatModifier PF2e sin equivalencia D&D: " + desconocidos.join(", "));
      }
      continue;
    }

    if (key === "ActiveEffectLike") {
      const m = String(regla.path ?? "").match(/^system\.skills\.([a-z-]+)\.rank$/);
      const rango = numeroPF2e(regla.value);
      const nombreAmbiguo = m ? HABILIDADES_PF2E_AMBIGUAS[m[1]] : null;
      const habilidad = m ? HABILIDADES_PF2E_DND[m[1]] : null;
      if (nombreAmbiguo) {
        pendiente("Habilidad PF2e sin equivalencia directa para automatización D&D: " + nombreAmbiguo +
          ". Requiere adaptación individual; no se concede competencia ni pericia automática.");
        continue;
      }
      if (regla.mode !== "upgrade" || !habilidad || rango === null || rango < 1 || rango > 4) {
        pendiente("ActiveEffectLike PF2e no corresponde a una mejora simple de competencia en una habilidad D&D.");
        continue;
      }
      // PF2e: entrenado=1, experto=2, maestro=3, legendario=4.
      // D&D: competente=1, pericia=2. Los rangos superiores se reducen a pericia.
      const competencia = rango === 1 ? 1 : 2;
      sumar("system.skills." + habilidad + ".value", 4, competencia);
      automaticos.push((competencia === 1 ? "Competencia en " : "Pericia en ") + m[1]);
      continue;
    }

    if (key === "BaseSpeed") {
      const { mayor } = versionSistemaDnd5e(versionDnd5e);
      const selector = String(regla.selector ?? "");
      const tipo = ({
        land: "walk", walk: "walk", "land-speed": "walk",
        fly: "fly", "fly-speed": "fly",
        swim: "swim", "swim-speed": "swim",
        climb: "climb", "climb-speed": "climb",
        burrow: "burrow", "burrow-speed": "burrow"
      })[selector];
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
      const rangoExplicito = rango !== null && rango > 0;
      const pies = rangoExplicito ? rango : 60;
      const { mayor } = versionSistemaDnd5e(versionDnd5e);
      const ruta = mayor >= 6
        ? "system.attributes.senses.ranges.darkvision"
        : "system.attributes.senses.darkvision";
      sumar(ruta, 4, pies);
      automaticos.push("Visión en la oscuridad " + pies + " pies" + (rangoExplicito ? "" : " (adaptación estándar D&D)"));
      if (!rangoExplicito) {
        pendiente("PF2e no indica un alcance numérico para esta visión en la oscuridad; Ecos adopta 60 pies como estándar D&D 5e. El DM puede ajustar el alcance según la especie y la campaña.");
      }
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
      const resultado = prepararInmunidadPF2e(regla);
      for (const mensaje of resultado.pendientes) pendiente(mensaje);
      for (const estado of resultado.condiciones) {
        sumar("system.traits.ci.value", 2, estado);
        automaticos.push("Inmunidad a " + estado);
      }
      if (resultado.inmunidades.length) {
        inmunidadesPF2e.push(...resultado.inmunidades);
        automaticos.push(...resultado.inmunidades.map(i =>
          "Inmunidad a daño: " + (NOMBRES_RESISTENCIA_DND5E[i.type] ?? i.type)
        ));
      }
      if (!resultado.condiciones.length && !resultado.inmunidades.length && !resultado.pendientes.length) {
        pendiente("Immunity PF2e sin tipos que puedan traducirse automáticamente.");
      }
      continue;
    }

    pendiente("Regla PF2e " + key + ": requiere una adaptación D&D específica.");
  }

  return {
    cambios: [...cambios.values()].filter(c => c.value !== 0),
    automaticos: [...new Set(automaticos)],
    pendientes: [...new Set(pendientes)],
    strikes,
    curacionRapida,
    improvisacionNoEntrenada,
    resistenciasPF2e: [...new Map(resistenciasPF2e.map(r => [r.type, r])).values()],
    debilidadesPF2e: [...new Map(debilidadesPF2e.map(d => [d.type, d])).values()],
    inmunidadesPF2e: [...new Map(inmunidadesPF2e.map(i => [i.type, i])).values()],
    modificadoresTipadosHabilidadPF2e,
    notasHabilidadPF2e,
    dadosDanoAtaquePF2e
  };
}

function actividadStrikeDnd5e(strike, documento, indice) {
  const fuente = documento.flags?.["ecos-frontera"]?.pf2e?.id ?? documento._id ?? documento.name;
  const idBase = String(fuente).replace(/[^a-z0-9]/gi, "").toLowerCase().slice(-10);
  const id = ("stk" + idBase + Number(indice + 1).toString(16).padStart(3, "0")).slice(0, 16).padEnd(16, "0");
  return {
    _id: id,
    type: "attack",
    sort: 0,
    name: "Ataque natural · " + strike.nombre,
    activation: { type: "action", value: 1, override: false, condition: "" },
    consumption: { targets: [], scaling: { allowed: false, max: "" }, spellSlot: false },
    description: {
      chatFlavor: "Ataque desarmado adaptado de un Strike pasivo de PF2e. Usa el modificador de Fuerza para el daño; aplica las reglas de ataque desarmado de D&D."
    },
    duration: { units: "inst", override: false },
    effects: [],
    range: { override: false },
    target: {
      prompt: false,
      template: { contiguous: false, units: "ft" },
      affects: { choice: false },
      override: false
    },
    uses: { spent: 0, recovery: [], max: "" },
    attack: {
      critical: { threshold: null },
      flat: false,
      type: { value: "melee", classification: "unarmed" },
      ability: "str",
      bonus: ""
    },
    damage: {
      critical: { bonus: "" },
      includeBase: false,
      parts: [{
        number: strike.dados,
        denomination: strike.denominacion,
        bonus: "@mod",
        types: [strike.tipo],
        custom: { enabled: false, formula: "" },
        scaling: { mode: "", number: null, formula: "" }
      }]
    }
  };
}

/**
 * Recalcula la adaptación justo antes de importar.
 * Los documentos locales conservan las reglas originales de PF2e como metadatos,
 * por lo que las mejoras publicadas del motor sirven sin editar los JSON locales.
 */
function textoPlanoPF2e(html) {
  return String(html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/gi, "&").replace(/&nbsp;/gi, " ").replace(/&quot;/gi, '"')
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Recetas conservadoras para beneficios pasivos de dotes que no tienen Rule Elements.
 * No se deduce la mecánica de una similitud vaga: cada patrón debe expresar el beneficio.
 */
function recetaTextoSinReglasPF2e(documento, adaptacion, versionDnd5e) {
  if (adaptacion?.accionFuente !== "passive") return null;
  if (Array.isArray(adaptacion?.reglasFuente) && adaptacion.reglasFuente.length) return null;

  const texto = textoPlanoPF2e(documento.system?.description?.value);
  const requisitos = textoPlanoPF2e(documento.system?.requirements);
  const idFuente = documento.flags?.["ecos-frontera"]?.pf2e?.id;
  if (idFuente === "XYtnVNKt6uPcRrdH"
      && /obtienes una velocidad de ascenso de 10 pies/.test(texto)) {
    const { mayor } = versionSistemaDnd5e(versionDnd5e);
    const ruta = mayor >= 6
      ? "system.attributes.movement.speeds.climb"
      : "system.attributes.movement.climb";
    return {
      cambios: [{ key: ruta, mode: 4, value: 10, priority: 20 }],
      automaticos: ["Velocidad de trepar 10 pies (Trepador de árboles goblin)"],
      pendientes: [
        "La mejora adicional de Trepador de árboles cuando también posees Trepador de cueva —velocidad terrestre al trepar árboles— depende de otra dote y de la situación concreta; no se aplica automáticamente."
      ]
    };
  }
  if (!/\bobtienes vision en(?: la)? oscuridad\b/.test(texto)) return null;

  // No convertir visión mayor, temporal o condicionada como si fuera una aptitud permanente.
  const condicionada = [
    /\bvision en la oscuridad mayor\b/,
    /\bmayor vision en la oscuridad\b/,
    /\bdurante (?:1|un) minuto\b/,
    /\bhasta (?:el|tu) (?:proximo|siguiente|proximo turno|comienzo|final)\b/,
    /\bsi (?:ya|aun|todavia)\b/,
    /\bsi tu ascendencia\b/,
    /\bsi no tienes\b/,
    /\bpuedes obtener vision en la oscuridad\b/
  ].some(p => p.test(texto));
  if (condicionada || /\bvision en la oscuridad\b/.test(requisitos)) return null;

  const { mayor } = versionSistemaDnd5e(versionDnd5e);
  const key = mayor >= 6
    ? "system.attributes.senses.ranges.darkvision"
    : "system.attributes.senses.darkvision";
  return {
    cambios: [{ key, mode: 4, value: 60, priority: 20 }],
    automaticos: ["Visión en la oscuridad permanente · adaptación estándar de 60 pies"],
    pendientes: [
      "PF2e concede visión en la oscuridad sin indicar alcance numérico; Ecos adopta 60 pies como estándar D&D 5e. El DM puede ajustar el alcance según la especie y la campaña.",
      "Comprobar la visión del token en Foundry tras importar la dote."
    ]
  };
}

function resumenDoteEcos(meta) {
  const id = meta?.id;
  const bloques = {
    "WC4xLBGmBsdOdHWu": `<section class="ecos-dote-adaptada"><h3>Medicina natural · regla de Ecos</h3><p><b>Requisito:</b> Naturaleza entrenada.</p><p>En el botón <b>Curar</b> y en el tratamiento del Santuario puedes escoger Naturaleza en lugar de Medicina. El resultado usa el mismo motor de heridas de la campaña: no altera los días de Herida No Tratada, Malherido, Secuelas ni sus consecuencias. El +2 por remedios silvestres solo se aplica cuando el DM marca la casilla correspondiente.</p><p>Esta sustitución solo vale para el tratamiento de heridas de campaña; no sustituye Medicina para estabilizar, diagnosticar, tratar venenos ni cumplir requisitos de otras dotes. En esta adaptación de Ecos, Naturaleza entrenada mediante esta dote no exige kit; Medicina sin competencia sí.</p></section>`,
    "wYerMk6F1RZb0Fwt": `<section class="ecos-dote-adaptada"><h3>Primeros auxilios tácticos · regla D&D 5e de Ecos</h3><p><b>Requisito:</b> Medicina entrenada y un kit de sanador con al menos una carga.</p><p>Durante tu turno puedes gastar una Acción para atender a un aliado no hostil a 5 pies o menos. Haz una prueba de Sabiduría (Medicina) CD 12. Con éxito, recupera 1d6 + tu bonificador de competencia PG; con un fallo no recupera PG. No hay éxito crítico por sacar 20 natural ni por superar la CD en 5.</p><p>La Acción y una carga del kit se consumen incluso si fallas. El paciente no puede beneficiarse otra vez hasta completar un Descanso Largo; el bloqueo se guarda en su ficha y se limpia al finalizar ese descanso. Esta regla D&D reemplaza el efecto de combate PF2e del texto fuente (incluidos sus dados y su ventana de 24 horas). No trata Herida No Tratada, Malherido ni Secuelas.</p></section>`,
    "3ZerjLH8ls3JT6cD": `<section class="ecos-dote-adaptada"><h3>Resistencia antitóxica · equivalencia de migración</h3><p><b>Requisitos nuevos:</b> Protocolo antitóxico y Pericia en Medicina.</p><p>Después de tratar un veneno con éxito, la siguiente salvación de Constitución recibe el bono correspondiente. Resistencia antitóxica añade +2; no convierte tiradas en éxitos especiales ni penaliza resultados naturales bajos.</p><p>Los documentos antiguos que guardan esta dote se reconocen temporalmente para migración. El DM debe conceder también Protocolo antitóxico al actualizar el personaje. No afecta a enfermedades ni a la curación de heridas.</p></section>`,
    "KxaYlC50zzHysJj8": `<section class="ecos-dote-adaptada"><h3>Presa de coloso · equivalencia de migración</h3><p><b>Requisitos nuevos:</b> Fuerza 13 y competencia en Atletismo.</p><p>La adaptación D&amp;D conserva solo las maniobras <b>apresar y empujar</b>. Presa de coloso permite objetivos hasta dos categorías mayores; Dominio de colosos exige el feat base y Pericia en Atletismo para ampliar a tres.</p><p>Desarmar y Zancadilla conservan sus límites propios. Los Items PF2e antiguos se reconocen temporalmente; no se les conceden maniobras adicionales.</p></section>`,
    "dNH8OHEvx3vI9NBQ": `<section class="ecos-dote-adaptada"><h3>Esquiva ágil · regla de Ecos</h3><p>Cuando un ataque de una sola víctima te tiene por objetivo y puedes ver al atacante, el módulo te pregunta si quieres gastar tu Reacción para obtener +2 CA contra ese ataque solamente. Si rechazas, el ataque continúa sin modificar y conservas tu Reacción. No aumenta tu CA permanente.</p><p>La adaptación exige que puedas reaccionar, no estés encumbrado y tengas al menos 1 PG. En esta versión solo intercepta ataques de un objetivo con CA disponible.</p></section>`,
    "9jGaBxLUtevZYcZO": `<section class="ecos-dote-adaptada"><h3>Aptitud polivalente · equivalencia D&D 5e de Ecos</h3><p>Esta ficha antigua se reconoce como <b>Aptitud polivalente</b>. Cuando haces una prueba de característica basada en una habilidad en la que no tienes competencia, añades la mitad de tu bonificador de competencia, redondeada hacia abajo.</p><p>La equivalencia D&D sustituye la progresión por nivel del texto heredado. No se acumula con otro rasgo que ya añada parte o todo tu bonificador de competencia a esa misma prueba. No se aplica a salvaciones, ataques, herramientas ni habilidades en las que ya eres competente.</p></section>`
  };
  return bloques[id] ?? "";
}

/** Añade una explicación original de la adaptación sin borrar la descripción importada ni duplicarla al reimportar. */
function insertarResumenDoteEcos(descripcion, meta) {
  const bloque = resumenDoteEcos(meta);
  if (!bloque || typeof descripcion !== "string") return descripcion;
  const inicio = "<!-- ecos:dote:" + meta.id + ":inicio -->";
  const fin = "<!-- ecos:dote:" + meta.id + ":fin -->";
  let base = descripcion;
  const desde = base.indexOf(inicio), hasta = base.indexOf(fin);
  if (desde >= 0 && hasta >= desde) base = base.slice(0, desde) + base.slice(hasta + fin.length);
  return inicio + bloque + fin + base;
}

export function adaptarDotePF2e(documento, versionDnd5e = globalThis.game?.system?.version ?? "6.0.6") {
  if (!documento || documento.type !== "feat") return documento;
  const clonar = globalThis.foundry?.utils?.deepClone ?? (x => JSON.parse(JSON.stringify(x)));
  const clon = clonar(documento);
  const meta = clon.flags?.["ecos-frontera"]?.pf2e;
  if (!meta?.adaptacion) return clon;

  const adaptacion = meta.adaptacion;
  const reglas = Array.isArray(adaptacion.reglasFuente) ? adaptacion.reglasFuente : [];
  const motorBase = cambiosReglasPF2e(reglas, adaptacion.accionFuente ?? "passive", versionDnd5e);
  const recetaTexto = recetaTextoSinReglasPF2e(clon, adaptacion, versionDnd5e);
  const motor = recetaTexto
    ? {
        cambios: [...motorBase.cambios, ...recetaTexto.cambios],
        automaticos: [...motorBase.automaticos, ...recetaTexto.automaticos],
        strikes: motorBase.strikes,
        curacionRapida: motorBase.curacionRapida,
        improvisacionNoEntrenada: motorBase.improvisacionNoEntrenada,
        resistenciasPF2e: motorBase.resistenciasPF2e,
        debilidadesPF2e: motorBase.debilidadesPF2e,
        inmunidadesPF2e: motorBase.inmunidadesPF2e,
        modificadoresTipadosHabilidadPF2e: motorBase.modificadoresTipadosHabilidadPF2e,
        notasHabilidadPF2e: motorBase.notasHabilidadPF2e,
        dadosDanoAtaquePF2e: motorBase.dadosDanoAtaquePF2e,
        pendientes: [
          ...motorBase.pendientes.filter(p => !p.startsWith("La fuente no contiene Rule Elements")),
          ...recetaTexto.pendientes
        ]
      }
    : motorBase;

  // Recetas con interacción de mesa: no son bonos permanentes, pero el módulo ejecuta su beneficio.
  if (meta.id === ID_MEDICINA_BATALLA_PF2E) {
    motor.medicinaBatalla = true;
    motor.pendientes = (motor.pendientes ?? []).filter(p => !p.startsWith("La fuente no contiene Rule Elements"));
    const textoAutomatico = "Primeros auxilios tácticos: acción D&D 5e, CD 12, cura 1d6 + competencia y bloqueo por paciente hasta Descanso Largo";
    if (!motor.automaticos.includes(textoAutomatico)) motor.automaticos.push(textoAutomatico);
  }
  if (meta.id === ID_EMPATIAVEGETAL_PF2E) {
    motor.empatiaVegetal = true;
    motor.pendientes = (motor.pendientes ?? []).filter(p => !p.startsWith("La fuente no contiene Rule Elements"));
    const textoAutomatico = "Empatía vegetal: comunicación simple con plantas y hongos; nota contextual en pruebas de Persuasión dirigidas a ellos";
    if (!motor.automaticos.includes(textoAutomatico)) motor.automaticos.push(textoAutomatico);
  }

  // Recetas de dotes de habilidad que se ejecutan desde los flujos propios de Ecos.
  if (meta.id === ID_MEDICINA_NATURAL_PF2E) {
    motor.medicinaNatural = true;
    motor.pendientes = (motor.pendientes ?? []).filter(p => !p.startsWith("La fuente no contiene Rule Elements"));
    const textoAutomatico = "Medicina natural: habilita Naturaleza entrenada como alternativa a Medicina solo en el botón Curar y el tratamiento de heridas de campaña";
    if (!motor.automaticos.includes(textoAutomatico)) motor.automaticos.push(textoAutomatico);
  }
  if (meta.id === ID_RECUPERACION_ROBUSTA_PF2E) {
    motor.recuperacionRobusta = true;
    motor.pendientes = (motor.pendientes ?? []).filter(p => !p.startsWith("La fuente no contiene Rule Elements"));
    const textoAutomatico = "Resistencia antitóxica: requiere Protocolo antitóxico y Pericia en Medicina; añade +2 a la siguiente salvación de Constitución contra el veneno tratado";
    if (!motor.automaticos.includes(textoAutomatico)) motor.automaticos.push(textoAutomatico);
    motor.pendientes.push("Al migrar un personaje debe conservarse Protocolo antitóxico como prerrequisito; el tratamiento de enfermedades no está automatizado.");
  }
  if (meta.id === ID_LUCHADOR_TITANICO_PF2E) {
    motor.luchadorTitanico = true;
    motor.pendientes = (motor.pendientes ?? []).filter(p => !p.startsWith("La fuente no contiene Rule Elements"));
    const textoAutomatico = "Presa de coloso: con Atletismo entrenado amplía solo apresar y empujar a dos categorías de tamaño mayores; Dominio de colosos exige el feat base y Pericia para tres";
    if (!motor.automaticos.includes(textoAutomatico)) motor.automaticos.push(textoAutomatico);
    motor.pendientes.push("Migrar el Item a Presa de coloso. Si tiene Pericia en Atletismo, el DM puede conceder Dominio de colosos. No migrar Desarmar ni Zancadilla.");
  }
  if (meta.id === ID_ESQUIVA_AGIL_PF2E) {
    motor.esquivaAgil = true;
    motor.pendientes = (motor.pendientes ?? []).filter(p => !p.startsWith("La fuente no contiene Rule Elements"));
    const textoAutomatico = "Esquiva ágil: pregunta al defensor y permite gastar Reacción para +2 CA contra ese ataque";
    if (!motor.automaticos.includes(textoAutomatico)) motor.automaticos.push(textoAutomatico);
  }

  // Reconoce también exportaciones anteriores por el identificador PF2e de la dote.
  if (meta.id === ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E) {
    motor.improvisacionNoEntrenada = true;
    const textoAutomatico = "Aptitud polivalente: mitad del bonificador de competencia en habilidades sin competencia, sin acumular con competencia parcial o completa";
    if (!motor.automaticos.includes(textoAutomatico)) motor.automaticos.push(textoAutomatico);
  }

  // Reemplaza solo las actividades generadas por el motor anterior; no duplica ataques al reimportar.
  const actividades = { ...(clon.system?.activities ?? {}) };
  for (const id of adaptacion.runtimeActivityIds ?? []) delete actividades[id];
  const runtimeActivityIds = [];
  for (const [i, strike] of (motor.strikes ?? []).entries()) {
    const actividad = actividadStrikeDnd5e(strike, clon, i);
    actividades[actividad._id] = actividad;
    runtimeActivityIds.push(actividad._id);
  }
  clon.system.activities = actividades;
  adaptacion.runtimeActivityIds = runtimeActivityIds;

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
    !/^Regla PF2e (ActiveEffectLike|BaseSpeed|Sense|CreatureSize|Immunity|FlatModifier|Strike|FastHealing|Resistance|Weakness|Note): sin conversión automática\.?$/.test(p)
    && !/^Bonificador PF2e tipado/.test(p)
    && !/^Modificador PF2e/.test(p)
    && !/^La fuente no contiene Rule Elements/.test(p)
    && !(motor.improvisacionNoEntrenada && /^Regla PF2e GrantItem: sin conversión automática\.?$/.test(p))
  );
  adaptacion.automaticos = motor.automaticos;
  adaptacion.curacionRapida = Number(motor.curacionRapida) || 0;
  adaptacion.improvisacionNoEntrenada = motor.improvisacionNoEntrenada === true;
  adaptacion.medicinaBatalla = motor.medicinaBatalla === true;
  adaptacion.empatiaVegetal = motor.empatiaVegetal === true;
  adaptacion.medicinaNatural = motor.medicinaNatural === true;
  adaptacion.recuperacionRobusta = motor.recuperacionRobusta === true;
  adaptacion.luchadorTitanico = motor.luchadorTitanico === true;
  adaptacion.esquivaAgil = motor.esquivaAgil === true;
  adaptacion.resistenciasPF2e = motor.resistenciasPF2e ?? [];
  adaptacion.debilidadesPF2e = motor.debilidadesPF2e ?? [];
  adaptacion.inmunidadesPF2e = motor.inmunidadesPF2e ?? [];
  adaptacion.modificadoresTipadosHabilidadPF2e = motor.modificadoresTipadosHabilidadPF2e ?? [];
  adaptacion.notasHabilidadPF2e = motor.notasHabilidadPF2e ?? [];
  adaptacion.dadosDanoAtaquePF2e = motor.dadosDanoAtaquePF2e ?? [];
  adaptacion.pendientes = [...new Set([...antiguasPendientes, ...motor.pendientes])];
  adaptacion.versionMotor = VERSION_IMPORTADOR_PF2E;
  const tieneEfectosAutomaticos = motor.cambios.length > 0
    || (motor.strikes?.length ?? 0) > 0
    || adaptacion.curacionRapida > 0
    || adaptacion.improvisacionNoEntrenada
    || adaptacion.medicinaBatalla
    || adaptacion.empatiaVegetal
    || adaptacion.medicinaNatural
    || adaptacion.recuperacionRobusta
    || adaptacion.luchadorTitanico
    || adaptacion.esquivaAgil
    || adaptacion.resistenciasPF2e.length > 0
    || adaptacion.debilidadesPF2e.length > 0
    || adaptacion.inmunidadesPF2e.length > 0
    || adaptacion.modificadoresTipadosHabilidadPF2e.length > 0
    || adaptacion.notasHabilidadPF2e.length > 0
    || adaptacion.dadosDanoAtaquePF2e.length > 0;
  adaptacion.estado = tieneEfectosAutomaticos
    ? (adaptacion.pendientes.length ? "parcial" : "automatica")
    : "manual";

  let descripcion = insertarResumenDoteEcos(clon.system?.description?.value, meta);
  if (typeof descripcion === "string" && adaptacion.improvisacionNoEntrenada) {
    // No se conserva el escalado por nivel del origen: la equivalencia jugable es Aptitud polivalente.
    descripcion = descripcion.replace(
      /Tu bonificador por competencia para las pruebas de habilidades no entrenadas es igual a la mitad de tu nivel\s*-\s*2\./i,
      "Esta ficha antigua usa la equivalencia D&D Aptitud polivalente: mitad del bonificador de competencia en pruebas de habilidades sin competencia."
    );
  }
  if (typeof descripcion === "string") {
    const estado = tieneEfectosAutomaticos
      ? (adaptacion.pendientes.length
        ? "Foundry aplica automáticamente solo: " + motor.automaticos.join("; ") + ". El DM todavía debe resolver: " + adaptacion.pendientes.join("; ") + ". "
        : "Foundry aplica automáticamente: " + motor.automaticos.join("; ") + ". ")
      : "Foundry no aplica automáticamente el beneficio mecánico de esta dote. El DM debe resolverla según la descripción adaptada. ";
    clon.system.description.value = descripcion.replace(
      /Foundry (?:aplica automáticamente(?::| solo:)[\s\S]*?\. ?|no aplica automáticamente el beneficio mecánico de esta dote\.[\s\S]*?)(?=La automatización indicada)/,
      estado
    );
  }
  return clon;
}


/**
 * Adapta una colección completa usando explícitamente la versión instalada de dnd5e.
 * Evita que Array.map entregue el índice como segundo argumento al adaptador.
 */
export function adaptarDotesPF2e(documentos, versionDnd5e = globalThis.game?.system?.version ?? "6.0.6") {
  return lista(documentos).map(documento => adaptarDotePF2e(documento, versionDnd5e));
}

/** Conteo reproducible de lo que realmente se va a importar a los compendios. */
export function resumenAdaptacionDotesPF2e(documentos) {
  const resumen = {
    total: 0,
    automatica: 0,
    parcial: 0,
    manual: 0,
    sinMarca: 0,
    efectosTransferibles: 0,
    ataquesNaturales: 0,
    dotesConCuracionRapida: 0,
    dotesConResistenciaPlana: 0,
    dotesConDebilidadPlana: 0,
    dotesConInmunidadDano: 0,
    dotesConBonosTipadosHabilidad: 0,
    dotesConNotasHabilidad: 0,
    dotesConDadosDanoAtaque: 0
  };
  for (const documento of lista(documentos)) {
    if (documento?.type !== "feat") continue;
    resumen.total++;
    const adaptacion = documento.flags?.[MOD]?.pf2e?.adaptacion;
    const estado = adaptacion?.estado;
    if (estado === "automatica") resumen.automatica++;
    else if (estado === "parcial") resumen.parcial++;
    else if (estado === "manual") resumen.manual++;
    else resumen.sinMarca++;
    resumen.efectosTransferibles += (documento.effects ?? []).filter(e => e.transfer && !e.disabled).length;
    resumen.ataquesNaturales += lista(adaptacion?.runtimeActivityIds).length;
    if (Number(adaptacion?.curacionRapida) > 0) resumen.dotesConCuracionRapida++;
    if (Array.isArray(adaptacion?.resistenciasPF2e) && adaptacion.resistenciasPF2e.length) resumen.dotesConResistenciaPlana++;
    if (Array.isArray(adaptacion?.debilidadesPF2e) && adaptacion.debilidadesPF2e.length) resumen.dotesConDebilidadPlana++;
    if (Array.isArray(adaptacion?.inmunidadesPF2e) && adaptacion.inmunidadesPF2e.length) resumen.dotesConInmunidadDano++;
    if (Array.isArray(adaptacion?.modificadoresTipadosHabilidadPF2e) && adaptacion.modificadoresTipadosHabilidadPF2e.length) resumen.dotesConBonosTipadosHabilidad++;
    if (Array.isArray(adaptacion?.notasHabilidadPF2e) && adaptacion.notasHabilidadPF2e.length) resumen.dotesConNotasHabilidad++;
    if (Array.isArray(adaptacion?.dadosDanoAtaquePF2e) && adaptacion.dadosDanoAtaquePF2e.length) resumen.dotesConDadosDanoAtaque++;
  }
  return resumen;
}

const soyDM = () => game.users.activeGM ? game.users.activeGM.isSelf : game.user.isGM;

/** Detecta la dote directa y las dotes de especie/linaje que la conceden. */
export function tieneDoteImprovisacionNoEntrenada(items) {
  const documentos = lista(items);
  if (tieneDoteOriginal({ items: documentos }, ID_APTITUD_POLIVALENTE)) return true;
  if (tieneDotePF2e({ items: documentos }, ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E)) return true;
  return documentos.some(item => {
    if (item?.type !== "feat") return false;
    const meta = item.flags?.[MOD]?.pf2e;
    const adaptacion = meta?.adaptacion ?? {};
    if (adaptacion.improvisacionNoEntrenada === true
        || meta?.id === ID_DOTE_IMPROVISACION_NO_ENTRENADA_PF2E) return true;
    const reglas = Array.isArray(adaptacion.reglasFuente) ? adaptacion.reglasFuente : [];
    return reglas.some(regla =>
      esGrantImprovisacionNoEntrenada(regla) || esFlatImprovisacionNoEntrenada(regla)
    );
  });
}

/** D&D 5e: Aptitud polivalente añade medio bonificador de competencia a skills no competentes. */
export function bonoSkillImprovisacionNoEntrenada(actor, skillId) {
  if (!actor || !skillId || !tieneDoteImprovisacionNoEntrenada(actor.items)) return 0;
  const skill = actor.system?.skills?.[skillId];
  if (!skill) return 0;

  const habilidad = skill.ability ?? globalThis.CONFIG?.DND5E?.skills?.[skillId]?.ability;
  const calcularCompetencia = globalThis.dnd5e?.dataModels?.actor?.CommonTemplate?.calculateSkillToolProficiency;
  let multiplicador = null;
  if (typeof calcularCompetencia === "function") {
    try {
      const proficiencia = calcularCompetencia(actor, habilidad, { skill: skillId });
      const valor = Number(proficiencia?.multiplier);
      if (Number.isFinite(valor)) multiplicador = valor;
    } catch (error) {
      console.warn("ecos-frontera | no se pudo consultar la competencia de " + skillId, error);
    }
  }

  // Respaldo para versiones de dnd5e que no expongan el cálculo público.
  if (multiplicador === null) {
    const rangoFuente = skill.effectValue ?? skill.value ?? skill.proficient;
    if (rangoFuente === undefined || rangoFuente === null) return 0;
    multiplicador = Number(rangoFuente);
    if (!Number.isFinite(multiplicador)) return 0;
  }

  // No se acumula con Jack of All Trades ni con otra fuente de competencia parcial o total.
  if (multiplicador > 0) return 0;
  const pb = Number(actor.system?.attributes?.prof);
  if (!Number.isFinite(pb) || pb < 2) return 0;
  return Math.floor(pb / 2);
}

/** Suma el bono sin borrar el bono adicional que ya llevara la tirada. */
export function sumarBonoExtraHabilidad(actual, adicional) {
  const extra = Number(adicional);
  if (!Number.isFinite(extra) || extra === 0) return actual;
  if (actual === undefined || actual === null || actual === "") return extra;
  const anterior = Number(actual);
  if (Number.isFinite(anterior)) return anterior + extra;
  return "(" + String(actual) + ") + (" + extra + ")";
}

/** Impide sumar dos veces el mismo bono cuando dnd5e llama a los hooks V1 y V2. */
export function aplicarBonoImprovisacionAConfig(config, adicional) {
  if (!config || config.ecosImprovisacionNoEntrenadaAplicada) return false;
  const extra = Number(adicional);
  if (!Number.isFinite(extra) || extra <= 0) return false;
  config.bonus = sumarBonoExtraHabilidad(config.bonus, extra);
  config.ecosImprovisacionNoEntrenadaAplicada = extra;
  return true;
}

const ULTIMAS_CURACIONES_RAPIDAS = new Map();

async function procesarCuracionRapidaPF2e(combate) {
  if (game?.system?.id !== "dnd5e" || !soyDM()) return;
  const combatiente = combate?.combatant;
  const actor = combatiente?.actor;
  const clave = claveTurnoCuracionRapidaPF2e(combate);
  if (!actor || !clave) return;

  const actorId = actor.uuid ?? actor.id;
  if (!actorId || ULTIMAS_CURACIONES_RAPIDAS.get(actorId) === clave) return;

  const actual = Number(actor.system?.attributes?.hp?.value);
  const maximo = Number(actor.system?.attributes?.hp?.max);
  const curacion = totalCuracionRapidaPF2e(actor.items);
  const cantidad = calcularCuracionRapidaPF2e({ actual, maximo, curacion });
  if (cantidad <= 0) return;

  // Reservar síncronamente antes de actualizar la ficha: evita dos curaciones por evento duplicado.
  ULTIMAS_CURACIONES_RAPIDAS.set(actorId, clave);
  try {
    await actor.update({ "system.attributes.hp.value": actual + cantidad });
  } catch (error) {
    if (ULTIMAS_CURACIONES_RAPIDAS.get(actorId) === clave) ULTIMAS_CURACIONES_RAPIDAS.delete(actorId);
    throw error;
  }

  const escapar = globalThis.foundry?.utils?.escapeHTML
    ?? (valor => String(valor).replace(/[&<>"']/g, caracter => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[caracter]));
  try {
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      flags: { [MOD]: { pf2eCuracionRapida: { turno: clave, cantidad } } },
      content: `<p><b>Curación rápida</b>: ${escapar(actor.name)} recupera ${cantidad} PG al comienzo de su turno.</p>`
    });
  } catch (error) {
    console.error(`${MOD} | no se pudo publicar el aviso de curación rápida`, error);
  }
}

/** Suma la curación rápida concedida por las dotes PF2e adaptadas que lleva el actor. */
export function totalCuracionRapidaPF2e(items) {
  let total = 0;
  const vistos = new Set();
  for (const item of lista(items)) {
    if (item?.type !== "feat") continue;
    const cantidad = Number(item.flags?.[MOD]?.pf2e?.adaptacion?.curacionRapida);
    if (!Number.isInteger(cantidad) || cantidad <= 0) continue;
    const id = item.uuid ?? item.id ?? item._id;
    if (id && vistos.has(id)) continue;
    if (id) vistos.add(id);
    total += cantidad;
  }
  return total;
}

/** Calcula la curación al inicio del turno: no levanta a una criatura desde 0 PG. */
export function calcularCuracionRapidaPF2e({ actual, maximo, curacion } = {}) {
  const pg = Number(actual), max = Number(maximo), cura = Number(curacion);
  if (!Number.isFinite(pg) || !Number.isFinite(max) || !Number.isFinite(cura)) return 0;
  if (pg <= 0 || max <= pg || cura <= 0) return 0;
  return Math.max(0, Math.min(Math.floor(cura), Math.floor(max - pg)));
}

/** Clave estable del turno activo para evitar que un mismo evento cure dos veces. */
export function claveTurnoCuracionRapidaPF2e(combate) {
  const combatiente = combate?.combatant;
  if (!combate?.started || !combatiente?.id || !combatiente.actor) return null;
  const ronda = Number(combate.round), turno = Number(combate.turn);
  if (!Number.isInteger(ronda) || ronda < 1 || !Number.isInteger(turno) || turno < 0) return null;
  return `${combate.id ?? "combate"}:${ronda}:${turno}:${combatiente.id}`;
}

/** La carpeta de cada documento dentro de su compendio. Puro. */
export function carpetaDe(tipo, doc) {
  const f = doc?.flags?.[MOD]?.pf2e ?? {};
  if (tipo === "dotes") {
    const c = CATEGORIA[f.categoria] ?? "Otras";
    if (f.categoria === "class") return [c, CLASE_ES[f.clase?.[0]] ?? "Varias"];
    if (f.categoria === "ancestry") return [c, (f.ascendencia?.[0] ?? "varias").replace(/^./, x => x.toUpperCase())];
    return [c, `Nivel ${f.nivel ?? 1}`];
  }
  if (tipo === "razas") return [f.tipo === "herencia" ? (f.versatil ? "Linajes versátiles" : "Linajes") : "Especies"];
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
  if (tipo === "dotes") return { ok: true, omitido: true, total: 0,
    motivo: "Importación local retirada: los feats D&D se cargan desde data/dotes-dnd5e-originales.json dentro del módulo." };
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
  const docs = tipo === "dotes" ? adaptarDotesPF2e(docsOrigen, game.system.version) : docsOrigen;
  const resumenAdaptacion = tipo === "dotes" ? resumenAdaptacionDotesPF2e(docs) : null;
  const nuestros = new Set(docs.map(d => d._id));
  const borrar = lista(await pack.getIndex()).map(e => e._id).filter(id => nuestros.has(id));
  for (let i = 0; i < borrar.length; i += 250) await Item.implementation.deleteDocuments(borrar.slice(i, i + 250), { pack: pack.collection });
  const cache = new Map(), listos = [];
  for (const d of docs) listos.push({ ...d, folder: await carpeta(pack, carpetaDe(tipo, d), cache) });
  for (let i = 0; i < listos.length; i += 100) await Item.implementation.createDocuments(listos.slice(i, i + 100), { pack: pack.collection, keepId: true });
  const todo = foundry.utils.deepClone(game.settings.get(MOD, "pf2eImportado") ?? {});
  todo[tipo] = {
    huella: datos.huella,
    version: VERSION_IMPORTADOR,
    total: datos.total,
    fecha: new Date().toISOString(),
    ...(resumenAdaptacion ? { resumenAdaptacion } : {})
  };
  await game.settings.set(MOD, "pf2eImportado", todo);
  if (resumenAdaptacion) {
    console.table(resumenAdaptacion);
    console.info(`${MOD} | PF2e: dotes ${resumenAdaptacion.total} · automáticas ${resumenAdaptacion.automatica} · parciales ${resumenAdaptacion.parcial} · manuales ${resumenAdaptacion.manual} · ataques naturales ${resumenAdaptacion.ataquesNaturales} · dotes con curación rápida ${resumenAdaptacion.dotesConCuracionRapida}`);
    if (avisar) ui.notifications.info(
      `PF2e: ${resumenAdaptacion.automatica} dotes automáticas, ${resumenAdaptacion.parcial} parciales y ${resumenAdaptacion.manual} manuales; ${resumenAdaptacion.ataquesNaturales} ataques naturales y ${resumenAdaptacion.dotesConCuracionRapida} dotes con curación rápida.`
    );
  }
  if (avisar) ui.notifications.info(`Ecos: ${datos.total} en «${P.label}».`);
  return { ok: true, total: datos.total, ...(resumenAdaptacion ? { resumenAdaptacion } : {}) };
}
export async function importarTodoPF2e(opciones = {}) {
  const r = {};
  for (const t of Object.keys(PACKS)) r[t] = await importarPF2e(t, opciones).catch(err => ({ ok: false, motivo: err.message }));
  return r;
}

/** Callback de los hooks V1/V2 de D&D 5e. Modifica la tirada actual, no la ficha. */
export function aplicarImprovisacionEnTirada(config, _dialog, message) {
  const actor = config?.subject?.actor ?? config?.subject;
  const skillId = String(config?.skill ?? "");
  const adicional = bonoSkillImprovisacionNoEntrenada(actor, skillId);
  if (!aplicarBonoImprovisacionAConfig(config, adicional)) return false;

  const nombreSkill = globalThis.CONFIG?.DND5E?.skills?.[skillId]?.label ?? skillId;
  const escapar = globalThis.foundry?.utils?.escapeHTML
    ?? (valor => String(valor).replace(/[&<>"']/g, caracter => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[caracter]));
  if (message && typeof message === "object") {
    message.data ??= {};
    const nota = "<p><b>Aptitud polivalente:</b> +" + adicional + " a " + escapar(nombreSkill) + " (sin competencia).</p>";
    message.data.flavor = [message.data.flavor, nota].filter(Boolean).join(" ");
  }
  return true;
}

if (globalThis.Hooks) {
  const aplicarEmpatiaVegetalEnTirada = (config, _dialog, message) => {
    const actor = config?.subject?.actor ?? config?.subject;
    if (String(config?.skill ?? "") !== "per") return;
    const objetivos = Array.from(globalThis.game?.user?.targets ?? [])
      .map(token => token?.actor ?? token)
      .filter(objetivo => puedeUsarEmpatiaVegetal(actor, objetivo));
    if (!objetivos.length || !message || typeof message !== "object") return;
    message.data ??= {};
    const nombres = [...new Set(objetivos.map(objetivo => objetivo.name).filter(Boolean))];
    const nota = "<p><b>Empatía vegetal:</b> puedes comunicarte de forma simple con " +
      (nombres.length ? nombres.map(nombre => globalThis.foundry?.utils?.escapeHTML?.(nombre) ?? String(nombre)).join(", ") : "este ser vegetal") +
      ". La prueba de Persuasión expresa tu petición, pero no garantiza cooperación ni concede un bono.</p>";
    if (!String(message.data.flavor ?? "").includes("Empatía vegetal:")) {
      message.data.flavor = [message.data.flavor, nota].filter(Boolean).join(" ");
    }
  };

  const aplicarNotasHabilidadEnTirada = (config, _dialog, message) => {
    const actor = config?.subject?.actor ?? config?.subject;
    const skillId = String(config?.skill ?? "");
    const notas = notasHabilidadPF2eDeItems(actor?.items, skillId);
    aplicarNotasHabilidadPF2eAConfig(config, message, notas);
  };

  const aplicarBonosTipadosEnTirada = (config, _dialog, message) => {
    const actor = config?.subject?.actor ?? config?.subject;
    const skillId = String(config?.skill ?? "");
    const adicional = bonoTipadoHabilidadPF2e(actor, skillId);
    if (!aplicarBonoTipadoHabilidadAConfig(config, adicional)) return;

    const nombreSkill = globalThis.CONFIG?.DND5E?.skills?.[skillId]?.label ?? skillId;
    const nota = "<p><b>Bonificadores por tipo:</b> " +
      (adicional > 0 ? "+" : "") + adicional + " a " + nombreSkill +
      " (acumulación por tipo).</p>";
    if (message && typeof message === "object") {
      message.data ??= {};
      message.data.flavor = [message.data.flavor, nota].filter(Boolean).join(" ");
    }
  };

  // V1 cubre dnd5e 5.2; V2 cubre 6.x. Ambos hooks son idempotentes por tirada.
  Hooks.on("dnd5e.preRollSkill", aplicarImprovisacionEnTirada);
  Hooks.on("dnd5e.preRollSkillV2", aplicarImprovisacionEnTirada);
  Hooks.on("dnd5e.preRollSkill", aplicarBonosTipadosEnTirada);
  Hooks.on("dnd5e.preRollSkillV2", aplicarBonosTipadosEnTirada);
  Hooks.on("dnd5e.preRollSkill", aplicarNotasHabilidadEnTirada);
  Hooks.on("dnd5e.preRollSkillV2", aplicarNotasHabilidadEnTirada);
  Hooks.on("dnd5e.preRollSkill", aplicarEmpatiaVegetalEnTirada);
  Hooks.on("dnd5e.preRollSkillV2", aplicarEmpatiaVegetalEnTirada);

  const aplicarDadosDanoPF2eEnTirada = config => {
    try {
      aplicarDadosDanoAtaquePF2eAConfig(config);
    } catch (error) {
      console.error(MOD + " | DamageDice PF2e", error);
    }
  };
  Hooks.on("dnd5e.preRollDamage", aplicarDadosDanoPF2eEnTirada);
  Hooks.on("dnd5e.preRollDamageV2", aplicarDadosDanoPF2eEnTirada);


  // PF2e resuelve inmunidad → debilidad → resistencia en cada instancia tipada.
  Hooks.on("dnd5e.preCalculateDamage", (actor, damages, options) => {
    try {
      aplicarInmunidadesPlanasPF2e(actor, damages, options);
      aplicarDebilidadesPlanasPF2e(actor, damages, options);
      aplicarResistenciasPlanasPF2e(actor, damages, options);
    } catch (error) {
      console.error(MOD + " | resistencia plana PF2e", error);
    }
  });

  Hooks.on("combatTurnChange", combate => {
    procesarCuracionRapidaPF2e(combate).catch(error => console.error(`${MOD} | curación rápida PF2e`, error));
  });
  Hooks.once("init", () => game.settings.register(MOD, "pf2eImportado", { scope: "world", config: false, type: Object, default: {} }));
  Hooks.once("ready", () => {
    const api = game.modules.get(MOD)?.api; if (api) api.pf2eDotes = { importar: importarPF2e, importarTodo: importarTodoPF2e, packs: PACKS };
    if (soyDM() && game.system.id === "dnd5e") setTimeout(() => importarTodoPF2e({ avisar: true }).then(r => {
      for (const [t, x] of Object.entries(r)) if (x?.ok === false && !/No está/.test(x.motivo)) console.warn(`${MOD} | PF2e ${t}:`, x.motivo);
    }).catch(err => console.error(`${MOD} | dotes de PF2e`, err)), 20000);
  });
}
