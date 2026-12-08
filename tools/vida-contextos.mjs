/** Extrae los dos contextos aprobados de las 82 técnicas de vida, sin tocar cifras ni reglas. */
export function extraerContextosVida(markdown) {
  const resultado = new Map();
  let dentro = false;
  for (const linea of String(markdown ?? "").split(/\r?\n/)) {
    if (linea.startsWith("## Revisión individual de las 82 técnicas de vida")) { dentro = true; continue; }
    if (dentro && linea.startsWith("## ")) break;
    if (!dentro || !linea.startsWith("|")) continue;
    const celdas = linea.slice(1, -1).split("|").map(x => x.trim());
    if (celdas.length !== 3 || celdas[0] === "Técnica" || celdas[0].startsWith("**Total**")) continue;
    if (celdas.every(x => /^:?-{3,}:?$/.test(x))) continue;
    const [nombre, tactico, cotidiano] = celdas;
    if (nombre && tactico && cotidiano) resultado.set(nombre, { tactico, cotidiano });
  }
  return resultado;
}
