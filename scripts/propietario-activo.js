/**
 * Auditoría 23-dic (prueba en el mundo, Foundry 14.371): `actor.activeOwner` no existe en Foundry. Varias partes del
 * módulo lo usaban para decidir quién elige una reacción o una defensa; al venir siempre vacío, el DM y el jugador
 * recibían la misma ventana. Aquí se define: el primer jugador conectado (no DM) con permiso de dueño, o null.
 */
export function propietarioActivoDe(actor, usuarios) {
  if (!actor) return null;
  for (const u of usuarios ?? []) {
    if (!u?.active || u.isGM) continue;
    if (actor.testUserPermission?.(u, "OWNER")) return u;
  }
  return null;
}

export function instalarPropietarioActivo(clase) {
  const proto = clase?.prototype;
  if (!proto || ("activeOwner" in proto)) return false;
  Object.defineProperty(proto, "activeOwner", {
    configurable: true,
    get() { return propietarioActivoDe(this, globalThis.game?.users ?? []); }
  });
  return true;
}

if (globalThis.Hooks) Hooks.once("init", () => { instalarPropietarioActivo(globalThis.Actor); });
