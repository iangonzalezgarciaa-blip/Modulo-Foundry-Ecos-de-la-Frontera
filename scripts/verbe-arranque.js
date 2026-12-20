/**
 * Prepara una única lista de actores Verbe para el mantenimiento de inicio.
 * Distingue las fichas persistentes de los actores sintéticos de tokens no vinculados.
 */
const lista = valor => Array.from(valor?.contents ?? valor ?? []);

export function actoresVerbeAlInicio(actoresMundo, escenas) {
  const mundo = lista(actoresMundo).filter(actor => actor?.uuid);
  const uuidsMundo = new Set(mundo.map(actor => actor.uuid));
  const candidatos = [...mundo];

  for (const escena of lista(escenas)) {
    for (const token of lista(escena?.tokens)) {
      if (!token?.actorLink && token?.actor?.uuid) candidatos.push(token.actor);
    }
  }

  const vistos = new Set();
  const resultado = [];
  for (const actor of candidatos) {
    if (!actor?.uuid || vistos.has(actor.uuid)) continue;
    vistos.add(actor.uuid);
    resultado.push({ actor, esMundo: uuidsMundo.has(actor.uuid) });
  }
  return resultado;
}
