import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const source = path.join(root, "data/dotes-dnd5e-originales.json");
const catalog = JSON.parse(fs.readFileSync(source, "utf8"));
const errors = [];
const allowedCategories = new Set(["class", "ancestry", "skill", "general"]);
const allowedActions = new Set(["passive", "action", "bonusAction", "reaction"]);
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
  for (const prerequisite of feat.prerrequisitosDotes ?? []) {
    if (!slug.test(prerequisite)) errors.push(label + ": prerrequisito de feat inválido: " + prerequisite);
  }
}
const featsPorId = new Map((catalog.dotes ?? []).map(feat => [feat.id, feat]));
for (const feat of catalog.dotes ?? []) {
  if (feat.prerrequisitosDotes != null && !Array.isArray(feat.prerrequisitosDotes)) {
    errors.push((feat.id ?? feat.nombre) + ": prerrequisitosDotes debe ser una lista.");
  }
  for (const id of Array.isArray(feat.prerrequisitosDotes) ? feat.prerrequisitosDotes : []) {
    const base = featsPorId.get(id);
    if (!base) errors.push((feat.id ?? feat.nombre) + ": prerrequisito inexistente: " + id);
    else if (base.id === feat.id) errors.push((feat.id ?? feat.nombre) + ": una dote no puede exigirse a sí misma.");
    else if (Number(base.nivel) >= Number(feat.nivel)) {
      errors.push((feat.id ?? feat.nombre) + ": el prerrequisito «" + id + "» debe tener un nivel inferior.");
    }
  }
}

// Rechaza dependencias cíclicas antes de publicar el catálogo.
const estadoPrerequisito = new Map();
const ciclosReportados = new Set();
function revisarCicloPrerequisito(id, ruta = []) {
  if (estadoPrerequisito.get(id) === 2) return;
  if (estadoPrerequisito.get(id) === 1) {
    const inicio = ruta.indexOf(id);
    const ciclo = [...ruta.slice(inicio < 0 ? 0 : inicio), id].join(" -> ");
    if (!ciclosReportados.has(ciclo)) {
      ciclosReportados.add(ciclo);
      errors.push("Cadena circular de prerrequisitos: " + ciclo);
    }
    return;
  }
  const feat = featsPorId.get(id);
  if (!feat) return;
  estadoPrerequisito.set(id, 1);
  for (const requisito of Array.isArray(feat.prerrequisitosDotes) ? feat.prerrequisitosDotes : []) {
    if (featsPorId.has(requisito)) revisarCicloPrerequisito(requisito, [...ruta, id]);
  }
  estadoPrerequisito.set(id, 2);
}
for (const feat of catalog.dotes ?? []) revisarCicloPrerequisito(feat.id);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Catálogo de feats originales válido: " + catalog.dotes.length + " feats de D&D 5e.");
}
