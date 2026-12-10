/**
 * Adaptador de Rule Elements PF2e a Active Effects nativos de dnd5e.
 *
 * Importante:
 * - Solo automatiza efectos pasivos cuya equivalencia con dnd5e sea directa.
 * - No interpreta predicados PF2e, economía de acciones, estados graduados ni resistencias planas.
 * - Se ejecuta durante la importación: una actualización del módulo puede mejorar estas reglas
 *   sin regenerar los JSON locales, que conservan las reglas fuente de PF2e.
 */
export const VERSION_ADAPTADOR_PF2E = 1;
const ID_ADAPTADOR = "ecos-pf2e-runtime";

const HABILIDADES = Object.freeze({
  acrobatics: "acr",
  arcana: "arc",
  athletics: "ath",
  deception: "dec",
  diplomacy: "per",
  intimidation: "itm",
  medicine: "med",
  nature: "nat",
  performance: "prf",
  religion: "rel",
  stealth: "ste",
  survival: "sur",
  perception: "prc"
});
const SALVACIONES = Object.freeze({ fortitude: "con", reflex: "dex", will: "wis" });
const MOVIMIENTOS = Object.freeze({ climb: "climb", swim: "swim", fly: "fly", burrow: "burrow" });
const MOD_ADD = 2;
const MOD_UPGRADE = 4;

const lista = valor => Array.isArray(valor) ? valor : (valor == null ? [] : [valor]);
const numero = valor => typeof valor === "number" && Number.isFinite(valor) && !Number.isNaN(valor);
const condicionada = regla => lista(regla?.predicate).length > 0;
const normalizar = valor => String(valor ?? "").trim().toLowerCase().replaceAll("_", "-");

/** ID estable de 16 caracteres para que importar dos veces no duplique el Active Effect. */
function idEstable(texto) {
  let a = 0x811c9dc5;
  let b = 0x9e3779b9;
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}

/** Ruta nativa de dnd5e para un selector PF2e inequívoco. */
export function selectorPF2eADnd5e(selector, versionSistema = "6.0.6") {
  const s = normalizar(selector);
  const major = Number.parseInt(String(versionSistema).split(".")[0], 10) || 0;
  const version6 = major >= 6;
  const skill = s.endsWith("-check") ? s.slice(0, -6) : s;
  if (HABILIDADES[skill]) {
    const base = `system.skills.${HABILIDADES[skill]}`;
    return version6 ? `${base}.roll.bonus` : `${base}.bonuses.check`;
  }
  if (s === "skill-check") return "system.rolls.ability.skill.bonus";
  if (s === "saving-throw") return "system.rolls.ability.save.bonus";
  if (SALVACIONES[s]) return `system.abilities.${SALVACIONES[s]}.save.roll.bonus`;
  if (s === "ac" || s === "armor-class") return "system.attributes.ac.bonus";
  if (s === "initiative") {
    return version6 ? "system.attributes.init.roll.bonus" : "system.attributes.init.bonus";
  }
  if (s === "hp") return "system.attributes.hp.bonuses.overall";
  return null;
}

function pendientesDeRegla(regla, pasiva, versionSistema) {
  const key = String(regla?.key ?? "desconocida");
  if (!pasiva) return [`Regla PF2e ${key}: pertenece a una dote activa; no se aplica como efecto permanente.`];
  if (condicionada(regla)) return [`Regla PF2e ${key}: contiene predicados/condiciones PF2e y requiere una adaptación contextual.`];

  if (key === "FlatModifier") {
    if (["critical", "damageType", "damageCategory"].some(k => Object.hasOwn(regla, k))) {
      return ["FlatModifier PF2e de daño o crítico: requiere una actividad de ataque y no se convierte en un bono permanente."];
    }
    if (regla.type && String(regla.type).toLowerCase() !== "untyped") {
      return [`Bonificador PF2e tipado (${regla.type}): no se conserva su regla de acumulación al convertirlo a D&D.`];
    }
    return ["FlatModifier PF2e: valor, selector o fórmula sin equivalencia segura en dnd5e."];
  }
  if (key === "BaseSpeed") {
    return ["BaseSpeed PF2e: solo se convierten automáticamente las velocidades adicionales de trepar, nadar, volar o excavar; la velocidad terrestre requiere revisión."];
  }
  if (key === "Sense") {
    return ["Sense PF2e: solo se convierte visión en la oscuridad no condicionada; otros sentidos o elecciones requieren adaptación."];
  }
  if (key === "Resistance" || key === "Weakness") {
    return [`${key} PF2e: reducción/aumento plano de daño no equivale a Resistencia/Vulnerabilidad de D&D.`];
  }
  return [`Regla PF2e ${key}: requiere una adaptación explícita; no se ejecuta como regla nativa de D&D.`];
}

function convertirFlatModifier(regla, pasiva, versionSistema) {
  if (!pasiva || condicionada(regla)) return { cambios: [], pendientes: pendientesDeRegla(regla, pasiva, versionSistema) };
  if (["critical", "damageType", "damageCategory"].some(k => Object.hasOwn(regla, k))) {
    return { cambios: [], pendientes: pendientesDeRegla(regla, pasiva, versionSistema) };
  }
  if (regla.type && String(regla.type).toLowerCase() !== "untyped") {
    return { cambios: [], pendientes: pendientesDeRegla(regla, pasiva, versionSistema) };
  }

  const selectores = lista(regla.selector);
  if (!selectores.length) return { cambios: [], pendientes: pendientesDeRegla(regla, pasiva, versionSistema) };

  // PF2e expresa algunos bonos permanentes de PG como @actor.level.
  if (selectores.length === 1 && normalizar(selectores[0]) === "hp" && regla.value === "@actor.level") {
    return {
      cambios: [{ key: "system.attributes.hp.bonuses.level", mode: MOD_ADD, value: "1", priority: 20 }],
      pendientes: []
    };
  }

  if (!numero(regla.value) || regla.value === 0) {
    return { cambios: [], pendientes: pendientesDeRegla(regla, pasiva, versionSistema) };
  }

  const cambios = [];
  const noMapeados = [];
  for (const selector of selectores) {
    const key = selectorPF2eADnd5e(selector, versionSistema);
    if (!key) noMapeados.push(String(selector));
    else cambios.push({ key, mode: MOD_ADD, value: String(regla.value), priority: 20 });
  }
  if (noMapeados.length) {
    return {
      cambios,
      pendientes: [`Selectores PF2e sin equivalencia directa: ${noMapeados.join(", ")}.`]
    };
  }
  return { cambios, pendientes: [] };
}

function convertirBaseSpeed(regla, pasiva) {
  if (!pasiva || condicionada(regla)) return { cambios: [], pendientes: pendientesDeRegla(regla, pasiva) };
  if (!numero(regla.value) || regla.value <= 0) {
    return { cambios: [], pendientes: pendientesDeRegla(regla, pasiva) };
  }
  const selectores = lista(regla.selector).map(normalizar);
  if (!selectores.length) return { cambios: [], pendientes: pendientesDeRegla(regla, pasiva) };
  const cambios = [];
  const noMapeados = [];
  for (const selector of selectores) {
    const tipo = MOVIMIENTOS[selector];
    if (!tipo) {
      noMapeados.push(selector);
      continue;
    }
    cambios.push({
      key: `system.attributes.movement.speeds.${tipo}`,
      mode: MOD_UPGRADE,
      value: String(regla.value),
      priority: 20
    });
  }
  return {
    cambios,
    pendientes: noMapeados.length
      ? [`BaseSpeed PF2e no convertido para: ${noMapeados.join(", ")}. La velocidad terrestre no se modifica automáticamente.`]
      : []
  };
}

function convertirSense(regla, pasiva) {
  if (!pasiva || condicionada(regla)) return { cambios: [], pendientes: pendientesDeRegla(regla, pasiva) };
  if (normalizar(regla.selector) !== "darkvision" || !numero(regla.range) || regla.range <= 0 || regla.acuity && regla.acuity !== "precise") {
    return { cambios: [], pendientes: pendientesDeRegla(regla, pasiva) };
  }
  return {
    cambios: [{
      key: "system.attributes.senses.ranges.darkvision",
      mode: MOD_UPGRADE,
      value: String(regla.range),
      priority: 20
    }],
    pendientes: []
  };
}

function convertirReglas(reglas, pasiva, versionSistema) {
  const cambios = new Map();
  const pendientes = [];
  const automaticos = [];
  const etiquetas = new Map();

  for (const regla of reglas) {
    let resultado;
    switch (regla?.key) {
      case "FlatModifier":
        resultado = convertirFlatModifier(regla, pasiva, versionSistema);
        break;
      case "BaseSpeed":
        resultado = convertirBaseSpeed(regla, pasiva);
        break;
      case "Sense":
        resultado = convertirSense(regla, pasiva);
        break;
      default:
        resultado = { cambios: [], pendientes: pendientesDeRegla(regla, pasiva, versionSistema) };
        break;
    }

    for (const p of resultado.pendientes) pendientes.push(p);
    for (const cambio of resultado.cambios) {
      const anterior = cambios.get(cambio.key);
      if (!anterior) cambios.set(cambio.key, { ...cambio });
      else if (anterior.mode === MOD_ADD && cambio.mode === MOD_ADD) {
        const suma = Number(anterior.value) + Number(cambio.value);
        anterior.value = String(suma);
      } else if (cambio.mode === MOD_UPGRADE && Number(cambio.value) > Number(anterior.value)) {
        anterior.value = cambio.value;
      }
      etiquetas.set(cambio.key, etiquetaCambio(cambio.key, cambio.value));
    }
  }

  for (const [key, cambio] of cambios) {
    automaticos.push(etiquetas.get(key) ?? `${cambio.value} en ${key}`);
  }
  return {
    cambios: [...cambios.values()].sort((a, b) => a.key.localeCompare(b.key)),
    automaticos: [...new Set(automaticos)].sort(),
    pendientes: [...new Set(pendientes)].sort()
  };
}

function etiquetaCambio(key, value) {
  const habilidades = Object.entries(HABILIDADES);
  const skill = habilidades.find(([, abbr]) => key === `system.skills.${abbr}.roll.bonus` || key === `system.skills.${abbr}.bonuses.check`);
  if (skill) {
    const nombres = {
      acrobatics: "Acrobacias", arcana: "Arcanos", athletics: "Atletismo", deception: "Engaño",
      diplomacy: "Persuasión", intimidation: "Intimidación", medicine: "Medicina", nature: "Naturaleza",
      performance: "Interpretación", religion: "Religión", stealth: "Sigilo", survival: "Supervivencia",
      perception: "Percepción"
    };
    return `${value >= 0 ? "+" : ""}${value} a ${nombres[skill[0]]}`;
  }
  if (key === "system.attributes.hp.bonuses.level") return "+1 PG máximo por nivel";
  if (key === "system.attributes.hp.bonuses.overall") return `${value} PG máximos`;
  if (key === "system.attributes.ac.bonus") return `${value >= 0 ? "+" : ""}${value} a la CA`;
  if (key === "system.attributes.init.roll.bonus" || key === "system.attributes.init.bonus") return `${value >= 0 ? "+" : ""}${value} a iniciativa`;
  if (key === "system.rolls.ability.save.bonus") return `${value >= 0 ? "+" : ""}${value} a todas las salvaciones`;
  if (key === "system.rolls.ability.skill.bonus") return `${value >= 0 ? "+" : ""}${value} a todas las pruebas de habilidad`;
  const movimiento = key.match(/^system\.attributes\.movement\.speeds\.(climb|swim|fly|burrow)$/);
  if (movimiento) {
    const nombre = { climb: "trepar", swim: "nadar", fly: "vuelo", burrow: "excavar" }[movimiento[1]];
    return `Velocidad de ${nombre}: ${value} pies`;
  }
  if (key === "system.attributes.senses.ranges.darkvision") return `Visión en la oscuridad: ${value} pies`;
  return `${value} en ${key}`;
}

const PENDIENTES_ANTIGUOS_DE_RULES = [
  /^La fuente no contiene Rule Elements que se puedan automatizar con seguridad\.$/,
  /^Regla PF2e [A-Za-z]+: sin conversión automática$/,
  /^Selector PF2e sin equivalencia inequívoca:/,
  /^Bonificador PF2e dinámico o no numérico$/,
  /^Bonificador PF2e tipado \(/,
  /^Modificador condicionado por predicados PF2e:/,
  /^Modificador ligado a una activación: necesita un efecto temporal específico$/
];

function actualizarTextoAdaptacion(item, estado, automaticos, pendientes) {
  const descripcion = item?.system?.description?.value;
  if (typeof descripcion !== "string" || !descripcion.includes("La automatización indicada no certifica")) return;
  const aviso = estado === "automatica"
    ? `Foundry aplica automáticamente: ${automaticos.join("; ")}.`
    : estado === "parcial"
      ? `Foundry aplica automáticamente solo: ${automaticos.join("; ")}. Requiere resolución del DM: ${pendientes.join("; ")}.`
      : "Foundry no aplica automáticamente el beneficio mecánico de esta dote. El DM debe resolverla con la adaptación D&amp;D descrita; no se ejecutan literalmente sus reglas PF2e.";
  let texto = descripcion.replace(
    /Foundry no aplica automáticamente el beneficio mecánico de esta dote\.[\s\S]*?(?=La automatización indicada no certifica)/,
    ""
  );
  texto = texto.replace(
    /Foundry aplica automáticamente(?: solo)?:[\s\S]*?(?=La automatización indicada no certifica)/,
    ""
  );
  texto = texto.replace(
    "La automatización indicada no certifica",
    `${aviso} La automatización indicada no certifica`
  );
  item.system.description.value = texto;
}

/**
 * Recalcula los efectos automáticos desde las reglas fuente almacenadas.
 * El JSON v3 se mantiene compatible; la versión de esta lógica se controla en el importador.
 */
export function adaptarDotePF2e(documento, { systemVersion = "6.0.6" } = {}) {
  const item = JSON.parse(JSON.stringify(documento ?? {}));
  const pf2e = item?.flags?.["ecos-frontera"]?.pf2e;
  const adaptacion = pf2e?.adaptacion;
  if (!adaptacion || pf2e.tipo !== "dote") return item;

  const reglas = Array.isArray(adaptacion.reglasFuente) ? adaptacion.reglasFuente : [];
  const pasiva = adaptacion.accionFuente === "passive";
  const resultado = convertirReglas(reglas, pasiva, systemVersion);

  // Elimina solo avisos que generó la primera pasada del conversor al no reconocer estos Rule Elements.
  // Los avisos de acciones, requisitos y mecánicas detectadas se conservan.
  let pendientes = lista(adaptacion.pendientes).filter(p => !PENDIENTES_ANTIGUOS_DE_RULES.some(rx => rx.test(String(p))));
  if (!reglas.length && !pendientes.some(p => String(p).includes("no contiene Rule Elements"))) {
    pendientes.push("La fuente no contiene Rule Elements que se puedan automatizar con seguridad.");
  }
  pendientes = [...new Set([...pendientes, ...resultado.pendientes])].sort();

  const estado = resultado.cambios.length
    ? (pendientes.length ? "parcial" : "automatica")
    : "manual";

  adaptacion.estado = estado;
  adaptacion.automaticos = resultado.automaticos;
  adaptacion.pendientes = pendientes;
  adaptacion.runtimeVersion = VERSION_ADAPTADOR_PF2E;
  adaptacion.compatibilidadDnd = "no-verificada";
  adaptacion.revisionIndividual = "pendiente";

  const efectosExistentes = lista(item.effects).filter(e => {
    const flags = e?.flags?.["ecos-frontera"]?.pf2e;
    return flags?.adaptador !== ID_ADAPTADOR && !String(e?.name ?? "").startsWith("Adaptación D&D ·");
  });
  if (resultado.cambios.length) {
    const effectId = idEstable(`${item._id ?? pf2e.id}|pf2e-adaptador|${VERSION_ADAPTADOR_PF2E}`);
    efectosExistentes.push({
      _id: effectId,
      name: `Adaptación D&D · ${item.name ?? pf2e.nombre ?? "Dote PF2e"}`,
      img: item.img ?? "icons/svg/aura.svg",
      disabled: false,
      transfer: true,
      changes: resultado.cambios,
      duration: {},
      description: "<p>Efectos pasivos traducidos por el adaptador PF2e de Ecos a propiedades Active Effect nativas de dnd5e.</p>",
      flags: {
        "ecos-frontera": {
          pf2e: {
            adaptador: ID_ADAPTADOR,
            versionAdaptador: VERSION_ADAPTADOR_PF2E,
            idFuente: pf2e.id ?? null
          }
        }
      }
    });
  }
  item.effects = efectosExistentes;
  actualizarTextoAdaptacion(item, estado, resultado.automaticos, pendientes);
  return item;
}
