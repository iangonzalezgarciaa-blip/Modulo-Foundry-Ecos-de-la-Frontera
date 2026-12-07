/**
 * Precio obligatorio de las técnicas irrefutables.
 *
 * Se aplica al liberar la técnica, antes de resolver sus objetivos. No utiliza daño de dnd5e:
 * así no lo absorben PG temporales, resistencias, inmunidades ni dotes de reducción de daño.
 * Los sacrificios de ojos reutilizan el registro persistente que ya emplea el linaje de Miradas.
 */
const TIPOS = new Set(["pg", "agotamiento", "ojo"]);

/**
 * Selección deliberadamente corta de facultades hereditarias que justifican el precio.
 * Voluntad que no se reconoce (Aster) ya tiene salvación, repetición y un uso compartido
 * por Descanso Largo con las ilusiones oculares supremas. La regla solo le quita la
 * posibilidad de ser anulada por choque; no elimina la salvación ni el límite de uso.
 */
export const REGLAS_IRREFUTABLES = Object.freeze({
  "mirada-aster-voluntad": Object.freeze({
    irrefutable: true,
    sacrificarOjo: "aster",
    desgasteOjo: null,
    precioForzoso: Object.freeze({
      tipo: "ojo", ojo: "aster", cantidad: 1,
      descripcion: "Al liberar esta facultad sacrificas permanentemente uno de tus ojos de Aster. La pérdida se registra aunque el objetivo resista la salvación; no se restaura con curación, descanso ni reducción de costes. Solo una intervención de historia aprobada por el DM puede restaurarlo."
    })
  }),
  "mirada-aster-llama-negra": Object.freeze({
    irrefutable: true,
    familiaUso: "ilusion-ocular-suprema",
    precioForzoso: Object.freeze({
      tipo: "agotamiento", cantidad: 1,
      descripcion: "Al liberar la llama negra sufres inmediatamente 1 nivel de Agotamiento, incluso si el objetivo supera su salvación o es inmune al fuego. Este nivel no puede reducirse, transferirse, evitarse ni pagarse con otra reserva antes de resolverse."
    })
  })
});

const escapeHTML = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
export function metaConReglaIrrefutable(meta = {}) {
  const regla = REGLAS_IRREFUTABLES[meta.id];
  return regla ? { ...meta, ...regla, precioForzoso: { ...regla.precioForzoso } } : meta;
}
export function aplicarReglasIrrefutables(datos) {
  for (const t of datos?.tecnicas ?? []) {
    const regla = REGLAS_IRREFUTABLES[t.id];
    if (!regla || !t.item?.flags?.["ecos-frontera"]?.verbe) continue;
    Object.assign(t.item.flags["ecos-frontera"].verbe, metaConReglaIrrefutable({ id: t.id }));
    const p = regla.precioForzoso;
    const etiqueta = p.tipo === "ojo" ? "sacrificio permanente de un ojo de " + p.ojo
      : p.tipo === "agotamiento" ? p.cantidad + " nivel(es) de Agotamiento"
      : p.cantidad + " PG actuales";
    const texto = " [IRREFUTABLE] No puede anularse mediante choque. Conserva las salvaciones, inmunidades y defensas previas válidas. Precio obligatorio al liberar: " + etiqueta + ". " + p.descripcion;
    if (!String(t.texto ?? "").includes("[IRREFUTABLE]")) t.texto = String(t.texto ?? "") + texto;
    const html = t.item.system?.description?.value ?? "";
    if (!html.includes("IRREFUTABLE · PRECIO OBLIGATORIO")) {
      t.item.system.description.value = html + '<p><b>IRREFUTABLE · PRECIO OBLIGATORIO (' + escapeHTML(etiqueta) + '):</b> No puede anularse mediante choque, pero conserva las salvaciones, inmunidades y defensas previas válidas. ' + escapeHTML(p.descripcion) + '</p>';
    }
  }
  return datos;
}
const enteroPositivo = n => Number.isSafeInteger(Number(n)) && Number(n) > 0;

export function validarPrecioForzoso(meta = {}) {
  if (meta.irrefutable !== true) {
    return meta.precioForzoso
      ? { ok: false, motivo: "Un precio forzoso requiere que la técnica esté declarada irrefutable." }
      : { ok: true, aplica: false };
  }
  const p = meta.precioForzoso;
  if (!p || p.obligatorio === false || !TIPOS.has(p.tipo) || !String(p.descripcion ?? "").trim()) {
    return { ok: false, motivo: "Una técnica irrefutable necesita un precio obligatorio, explícito y de tipo válido." };
  }
  if (p.tipo === "pg" && (!enteroPositivo(p.cantidad) || (p.letal !== undefined && typeof p.letal !== "boolean"))) {
    return { ok: false, motivo: "El precio de PG debe indicar una cantidad entera positiva y si puede ser letal." };
  }
  if (p.tipo === "agotamiento" && (!enteroPositivo(p.cantidad) || Number(p.cantidad) > 6 || (p.letal !== undefined && typeof p.letal !== "boolean"))) {
    return { ok: false, motivo: "El precio de Agotamiento debe indicar entre 1 y 6 niveles." };
  }
  if (p.tipo === "ojo" && (!["aster", "ikkra", "nocta", "orbe", "carmesi", "brasa", "madre", "ennia", "moneta", "ahnkree"].includes(p.ojo)
    || meta.sacrificarOjo !== p.ojo || Number(p.cantidad ?? 1) !== 1)) {
    return { ok: false, motivo: "El sacrificio ocular debe señalar el mismo ojo que la técnica consume y solo puede quitar un ojo por uso." };
  }
  return { ok: true, aplica: true, precio: p };
}

/** Calcula los cambios directos del precio; no modifica al Actor ni consume recursos. */
export function prepararPrecioForzoso(meta, actor, estadoVerbe = {}) {
  const validacion = validarPrecioForzoso(meta);
  if (!validacion.ok) return validacion;
  if (!validacion.aplica) return { ok: true, aplica: false, cambios: {}, registro: null };
  const p = validacion.precio;
  const cantidad = Number(p.cantidad ?? 1);
  if (p.tipo === "pg") {
    const antes = Number(actor?.system?.attributes?.hp?.value);
    if (!Number.isFinite(antes)) return { ok: false, motivo: "La ficha no tiene PG válidos para pagar el precio obligatorio." };
    const despues = Math.max(0, Math.trunc(antes - cantidad));
    if (!p.letal && despues < 1) return { ok: false, motivo: `Necesitas más de ${cantidad} PG actuales para liberar esta técnica irrefutable.` };
    return {
      ok: true,
      cambios: { "system.attributes.hp.value": despues },
      registro: { tipo: p.tipo, cantidad, antes, despues, descripcion: String(p.descripcion).trim(), letal: !!p.letal }
    };
  }
  if (p.tipo === "agotamiento") {
    const antes = Math.max(0, Math.trunc(Number(actor?.system?.attributes?.exhaustion) || 0));
    const despues = Math.min(6, antes + cantidad);
    if (!p.letal && despues >= 6) return { ok: false, motivo: "Este precio alcanzaría Agotamiento 6. La técnica exige declarar explícitamente si el sacrificio puede ser letal." };
    return {
      ok: true,
      cambios: { "system.attributes.exhaustion": despues },
      registro: { tipo: p.tipo, cantidad: despues - antes, antes, despues, descripcion: String(p.descripcion).trim(), letal: !!p.letal }
    };
  }
  const ojo = p.ojo;
  const antes = Math.max(0, Math.trunc(Number(estadoVerbe?.ojosSacrificados?.[ojo]) || 0));
  if (antes >= 2) return { ok: false, motivo: "Ese par de ojos ya fue sacrificado. Solo el DM puede restaurarlo mediante una intervención de historia." };
  return {
    ok: true,
    cambios: {},
    registro: { tipo: p.tipo, ojo, cantidad: 1, antes, despues: antes + 1, descripcion: String(p.descripcion).trim(), irreversible: true }
  };
}
