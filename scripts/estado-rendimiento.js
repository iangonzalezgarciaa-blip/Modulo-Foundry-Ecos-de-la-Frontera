/**
 * Filtros de invalidación para la página «Estado de los PJ».
 * Mantener aquí las dependencias visibles de htmlEstado() para no reconstruirla
 * ante cambios ajenos a PG, heridas, estados, dinero u oficios.
 */
const RUTAS_ACTOR_ESTADO = [
  "name",
  "system.attributes.hp",
  "system.attributes.exhaustion",
  "system.currency",
  "system.resources.heroPoints",
  "system.details.level",
  "system.abilities",
  "flags.ecos-frontera.pj",
  "flags.ecos-frontera.muerto",
  "flags.ecos-frontera.despertar",
  "flags.ecos-frontera.oficio",
  "flags.ecos-frontera.descansos"
];

const RUTAS_EFECTO_ESTADO = [
  "system.attributes.hp",
  "system.attributes.exhaustion",
  "system.abilities"
];

const ESTADOS_EFECTO_ESTADO = new Set([
  "dead", "stable", "prone", "acechado", "malherido", "heridant"
]);

function aplanarRutas(valor, prefijo = "", salida = []) {
  if (!valor || typeof valor !== "object" || Array.isArray(valor) || valor instanceof Date) {
    if (prefijo) salida.push(prefijo);
    return salida;
  }
  const entradas = Object.entries(valor);
  if (!entradas.length && prefijo) salida.push(prefijo);
  for (const [clave, contenido] of entradas) {
    const ruta = prefijo ? `${prefijo}.${clave}` : clave;
    if (contenido && typeof contenido === "object" && !Array.isArray(contenido) && !(contenido instanceof Date)) {
      aplanarRutas(contenido, ruta, salida);
    } else {
      salida.push(ruta);
    }
  }
  return salida;
}

function coincideRuta(actual, relevante) {
  return actual === relevante
    || actual.startsWith(`${relevante}.`)
    || relevante.startsWith(`${actual}.`);
}

/** ¿Alguna ruta modificada altera datos que aparecen en la página de estado? */
export function afectaPaginaEstadoActor(cambios, modulo = "ecos-frontera") {
  const claves = aplanarRutas(cambios);
  if (!claves.length) return false;
  const rutas = RUTAS_ACTOR_ESTADO.map(ruta => ruta.replaceAll("ecos-frontera", modulo));
  return claves.some(clave => rutas.some(ruta => coincideRuta(clave, ruta)));
}

/** Solo los efectos que cambian heridas, secuelas o estados mostrados invalidan la página. */
export function afectaPaginaEstadoEfecto(efecto, modulo = "ecos-frontera") {
  if (!efecto) return false;
  const estados = Array.from(efecto.statuses ?? []);
  if (estados.some(estado => ESTADOS_EFECTO_ESTADO.has(estado))) return true;

  const tipo = efecto.getFlag?.(modulo, "tipo") ?? efecto.flags?.[modulo]?.tipo;
  if (tipo === "secuela") return true;

  return (efecto.changes ?? []).some(cambio =>
    RUTAS_EFECTO_ESTADO.some(ruta => coincideRuta(String(cambio?.key ?? ""), ruta))
  );
}

/** ¿La actualización puede disparar muerte, caída a 0 PG o una secuela por agotamiento/atributos? */
export function afectaProcesarActualizacion(cambios, opciones) {
  const ecos = opciones?.ecos ?? {};
  if (ecos.golpe || ecos.salvacion || opciones?.ecosTope || opciones?.ecosEco || opciones?.ecosDespierta) return true;
  const claves = aplanarRutas(cambios);
  const rutas = [
    "system.attributes.hp",
    "system.attributes.exhaustion",
    "system.abilities"
  ];
  return claves.some(clave => rutas.some(ruta => coincideRuta(clave, ruta)));
}
