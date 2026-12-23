/** Deshacer de las compras que dejan algo más que Trazos: ramas y naturalezas. Funciones puras. */

export function revertirRama(e, compra) {
  const rama = compra?.datos?.rama;
  const clave = `rama:${rama}`;
  if (e?.entrenosDote?.[clave]) return { cambios: {}, borrar: [`entrenosDote.${clave}`] };
  if (Number(e?.rangos?.[rama]) > 0) return { error: "Primero deshaz el rango de esa rama." };
  return {
    cambios: { abiertas: (e?.abiertas ?? []).filter(x => x !== rama), ordenRamas: (e?.ordenRamas ?? []).filter(x => x !== rama) },
    borrar: []
  };
}

/** Lo que hay que guardar en la compra de una naturaleza para poder deshacerla. */
export function fotoNaturaleza(e) {
  return { nats: [...(e?.nats ?? [])], natsExtra: [...(e?.natsExtra ?? [])], oc: e?.oc ?? null, descubierta: !!e?.descubierta };
}

export function revertirNaturaleza(e, compra) {
  const posteriores = (e?.compras ?? []).filter(x => x.tipo === "naturaleza");
  if (posteriores.length && posteriores.at(-1).id !== compra.id) return { error: "Primero deshaz la naturaleza más reciente." };
  const antes = compra?.datos?.antes;
  if (!antes) return { cambios: {}, borrar: [], aviso: "Compra antigua: se devuelven los Trazos; quita el elemento a mano en el panel del DM." };
  const cambios = { nats: antes.nats, natsExtra: antes.natsExtra, oc: antes.oc, descubierta: antes.descubierta, tirarNat: null, elegirNat: null };
  if (cambios.oc === null) delete cambios.oc;
  return { cambios, borrar: [] };
}
