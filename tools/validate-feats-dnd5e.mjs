import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validarPrerrequisitosFeats } from "./validate-feat-prerequisites.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const source = path.join(root, "data/dotes-dnd5e-originales.json");
const catalog = JSON.parse(fs.readFileSync(source, "utf8"));
const errors = [];
const allowedCategories = new Set(["class", "ancestry", "skill", "general"]);
const allowedActions = new Set(["passive", "action", "bonusAction", "reaction"]);
const allowedTools = new Set(["thief", "alchemist", "brewer", "calligrapher", "carpenter", "cartographer", "cobbler", "cook", "glassblower", "jeweler", "leatherworker", "mason", "painter", "potter", "smith", "tinker", "weaver", "woodcarver"]);
const allowedAnatomy = new Set(["alas", "brazos-multiples"]);
const ids = new Set();
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const forbidden = [
  /pathfinder/i, /pf2e/i, /grado(?:s)? de éxito/i, /éxito crítico/i, /fallo crítico/i,
  /ataques múltiples/i, /multiple attack penalty/i, /acción(?:es)? de tres tiempos/i,
  /bonificador tipado/i, /CD de clase/i, /puntos? de foco/i, /alzar un escudo/i,
  /mecánica de cuatro grados/i
];

if (catalog.schemaVersion !== 1 || catalog.sistema !== "dnd5e" || !Array.isArray(catalog.dotes)) {
  errors.push("Cabecera o esquema del catálogo inválidos.");
}
for (const feat of catalog.dotes ?? []) {
  const label = feat?.id ?? feat?.nombre ?? "(sin ID)";
  if (!slug.test(feat?.id ?? "")) errors.push(label + ": ID estable no válido.");
  if (ids.has(feat.id)) errors.push(label + ": ID duplicado.");
  ids.add(feat.id);
  if (!feat.nombre || !allowedCategories.has(feat.categoria)) errors.push(label + ": nombre o categoría inválidos.");
  if (!Number.isInteger(feat.nivel) || feat.nivel < 1 || feat.nivel > 20) errors.push(label + ": nivel fuera del rango D&D.");
  if (!feat.req || !Array.isArray(feat.req.pericias) || !feat.accion || !allowedActions.has(feat.accion.tipo)) {
    errors.push(label + ": faltan requisitos estructurados o un tipo de acción D&D permitido.");
  }
  if (!feat.descripcion || !feat.item || feat.item.type !== "feat" || feat.item.name !== feat.nombre) {
    errors.push(label + ": documento D&D incompleto.");
  }
  if (feat.item?.system?.description?.value !== feat.descripcion) {
    errors.push(label + ": la descripción del objeto Foundry no coincide con el catálogo.");
  }
  if (feat.item?.system?.requirements !== feat.requisitosTexto) {
    errors.push(label + ": los requisitos del objeto Foundry no coinciden con el catálogo.");
  }
  if (feat.item?._id?.length !== 16 || feat.item?.flags?.["ecos-frontera"]?.doteOriginal?.id !== feat.id) {
    errors.push(label + ": ID Foundry o bandera de autoría originales inválidos.");
  }
  if (feat.item?.flags?.["ecos-frontera"]?.pf2e || feat.pf2eId || feat.documentoFuenteCompleto || feat.reglasFuente) {
    errors.push(label + ": el documento jugable contiene metadatos o reglas fuente PF2e.");
  }
  const text = [feat.nombre, feat.requisitosTexto, feat.descripcion, feat.item?.system?.description?.value].join("\n");
  for (const pattern of forbidden) if (pattern.test(text)) errors.push(label + ": contiene un concepto o término PF2e sin convertir (" + pattern + ").");
  for (const skill of feat.req?.pericias ?? []) {
    if (!["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"].includes(skill.skill)) {
      errors.push(label + ": habilidad D&D desconocida: " + skill.skill);
    }
    if (![1,2].includes(skill.rango)) errors.push(label + ": el requisito de habilidad debe usar competencia o pericia D&D.");
  }
  for (const tool of feat.req?.herramientas ?? []) {
    if (!allowedTools.has(tool?.tool)) errors.push(label + ": herramienta D&D desconocida: " + String(tool?.tool ?? ""));
    if (![1,2].includes(tool?.rango)) errors.push(label + ": el requisito de herramienta debe usar competencia o pericia D&D.");
  }
  for (const group of feat.req?.herramientasAlternativas ?? []) {
    if (!Array.isArray(group) || group.length === 0) {
      errors.push(label + ": las alternativas de herramientas deben ser una lista no vacía.");
      continue;
    }
    for (const tool of group) {
      if (!allowedTools.has(tool?.tool)) errors.push(label + ": herramienta D&D desconocida en alternativas: " + String(tool?.tool ?? ""));
      if (![1,2].includes(tool?.rango)) errors.push(label + ": el requisito alternativo de herramienta debe usar competencia o pericia D&D.");
    }
  }
  for (const objeto of feat.req?.objetos ?? []) {
    if (!slug.test(objeto?.id ?? "") || !Number.isInteger(objeto?.cargas ?? 1) || (objeto?.cargas ?? 1) < 1 || !objeto?.etiqueta) {
      errors.push(label + ": requisito de objeto/cargas inválido.");
    }
  }
  for (const rasgo of feat.req?.anatomia ?? []) {
    if (!allowedAnatomy.has(rasgo)) errors.push(label + ": requisito anatómico desconocido: " + rasgo);
  }
  for (const prerequisite of feat.prerrequisitosDotes ?? []) {
    if (!slug.test(prerequisite)) errors.push(label + ": prerrequisito de feat inválido: " + prerequisite);
  }
}
const featsPorId = new Map((catalog.dotes ?? []).map(feat => [feat.id, feat]));
for (const feat of catalog.dotes ?? []) {
  for (const prerequisite of feat.prerrequisitosDotes ?? []) {
    const base = featsPorId.get(prerequisite);
    if (!base) {
      errors.push((feat.id ?? "(sin ID)") + ": el prerrequisito no existe en el catálogo: " + prerequisite);
    } else if (base.id === feat.id) {
      errors.push((feat.id ?? "(sin ID)") + ": una dote no puede exigirse a sí misma.");
    } else if (Number(base.nivel) >= Number(feat.nivel)) {
      errors.push((feat.id ?? "(sin ID)") + ": el prerrequisito «" + prerequisite + "» debe tener un nivel inferior.");
    }
  }
}

// El catálogo no puede publicar cadenas circulares de dependencia entre feats.
const estado = new Map();
const ciclos = new Set();
function revisarCiclo(id, ruta = []) {
  if (estado.get(id) === 2) return;
  if (estado.get(id) === 1) {
    const comienzo = ruta.indexOf(id);
    const ciclo = [...ruta.slice(comienzo < 0 ? 0 : comienzo), id].join(" -> ");
    if (!ciclos.has(ciclo)) {
      ciclos.add(ciclo);
      errors.push("Cadena circular de prerrequisitos: " + ciclo);
    }
    return;
  }
  const feat = featsPorId.get(id);
  if (!feat) return;
  estado.set(id, 1);
  for (const prerequisite of feat.prerrequisitosDotes ?? []) {
    if (featsPorId.has(prerequisite)) revisarCiclo(prerequisite, [...ruta, id]);
  }
  estado.set(id, 2);
}
for (const feat of catalog.dotes ?? []) revisarCiclo(feat.id);
for (const error of validarPrerrequisitosFeats(catalog.dotes ?? [])) {
  if (!errors.includes(error)) errors.push(error);
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Catálogo de feats originales válido: " + catalog.dotes.length + " feats de D&D 5e.");
}
