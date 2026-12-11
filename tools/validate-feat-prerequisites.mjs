const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Comprueba que las cadenas de prerrequisitos de feats sean resolubles.
 * El catálogo debe ser un DAG: sin referencias inexistentes, auto-requisitos,
 * dependencias a niveles iguales/superiores ni ciclos.
 */
export function validarPrerrequisitosFeats(feats = []) {
  const errors = [];
  if (!Array.isArray(feats)) return ["El catálogo de feats debe ser una lista."];

  const byId = new Map();
  for (const feat of feats) {
    const id = String(feat?.id ?? "");
    if (SLUG.test(id) && !byId.has(id)) byId.set(id, feat);
  }

  for (const feat of feats) {
    const id = String(feat?.id ?? "(sin ID)");
    const requirements = feat?.prerrequisitosDotes;
    if (requirements == null) continue;
    if (!Array.isArray(requirements)) {
      errors.push(id + ": prerrequisitosDotes debe ser una lista.");
      continue;
    }
    const seen = new Set();
    for (const prerequisite of requirements) {
      if (typeof prerequisite !== "string" || !SLUG.test(prerequisite)) {
        errors.push(id + ": prerrequisito de feat inválido: " + String(prerequisite));
        continue;
      }
      if (seen.has(prerequisite)) {
        errors.push(id + ": prerrequisito duplicado: " + prerequisite);
        continue;
      }
      seen.add(prerequisite);
      const base = byId.get(prerequisite);
      if (!base) {
        errors.push(id + ": prerrequisito inexistente: " + prerequisite);
      } else if (base.id === feat.id) {
        errors.push(id + ": una dote no puede exigirse a sí misma.");
      } else if (!Number.isFinite(Number(base.nivel)) || !Number.isFinite(Number(feat.nivel))
        || Number(base.nivel) >= Number(feat.nivel)) {
        errors.push(id + ": el prerrequisito «" + prerequisite + "» debe tener un nivel inferior.");
      }
    }
  }

  const state = new Map();
  const reportedCycles = new Set();
  function visit(id, path = []) {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) {
      const start = path.indexOf(id);
      const cycle = [...path.slice(start < 0 ? 0 : start), id].join(" -> ");
      if (!reportedCycles.has(cycle)) {
        reportedCycles.add(cycle);
        errors.push("Cadena circular de prerrequisitos: " + cycle);
      }
      return;
    }
    const feat = byId.get(id);
    if (!feat) return;
    state.set(id, 1);
    const requirements = Array.isArray(feat.prerrequisitosDotes) ? feat.prerrequisitosDotes : [];
    for (const prerequisite of requirements) {
      if (byId.has(prerequisite)) visit(prerequisite, [...path, id]);
    }
    state.set(id, 2);
  }
  for (const feat of feats) if (byId.has(feat?.id)) visit(feat.id);

  return errors;
}
