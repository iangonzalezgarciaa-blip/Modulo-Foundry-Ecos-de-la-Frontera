/**
 * Herencias shinobi ajenas a las sangres divinas de Nimerios.
 * Senju: clan mortal asociado a Maethra y al eco del Señor Verde; su Kekkei Genkai es Mokuton.
 */
import { SENJU_PROGRESION } from "./senju-kekkei.js";

const MOD = "ecos-frontera";
const sumarHerencia = (meta, nombres = ["Senju", "Savia en las venas"]) => {
  meta.acceso ??= {};
  const actuales = [
    ...(meta.acceso.herencias ?? []),
    ...(meta.acceso.herencia ? [meta.acceso.herencia] : [])
  ];
  meta.acceso.herencias = [...new Set([...actuales, ...nombres])];
  delete meta.acceso.herencia;
  return meta;
};

/** Repara el linaje sin convertirlo en una sangre divina ni quitar la herencia antigua de Savia. */
export function asegurarHerenciaSenju(catalogo) {
  if (!catalogo || typeof catalogo !== "object") return false;
  catalogo.linajes ??= [];
  catalogo.herencias ??= [];
  catalogo.combos ??= {};

  let linaje = catalogo.linajes.find(x => x.id === "senju");
  if (!linaje) {
    linaje = {
      id: "senju", nombre: "Sangre Senju", alias: "Senju", real: "Senju",
      req: "Senju", herencia: "Senju", shinobi: true,
      nats: ["madera"], deidadAsociada: "maethra", kekkeiGenkai: "mokuton"
    };
    catalogo.linajes.push(linaje);
  } else {
    Object.assign(linaje, {
      req: "Senju", herencia: "Senju", alias: linaje.alias ?? "Senju",
      shinobi: true, deidadAsociada: "maethra", kekkeiGenkai: "mokuton",
      nats: [...new Set([...(linaje.nats ?? []), "madera"])]
    });
  }

  // «Savia en las venas» conserva acceso al Mokuton ya implementado; es un eco del Señor Verde,
  // mientras Senju es una herencia de clan distinta, relacionada con Maethra.
  // La progresión histórica "Savia en las venas" conserva su condición de herencia separada.
  // Se comprueba por nombre, no se crea un linaje duplicado ni se reescribe su origen.

  catalogo.combos.madera ??= { nombre: "Madera", de: ["agua", "tierra"] };
  catalogo.combos.madera.nombre ??= "Madera";
  catalogo.combos.madera.de = ["agua", "tierra"];

  const herencia = {
    nombre: "Senju", sangre: "senju", tipo: "clan", deidadAsociada: "maethra", eco: "verde", nats: ["madera"],
    kekkeiGenkai: SENJU_PROGRESION.nombre, progresion: SENJU_PROGRESION.grados,
    rasgo: "Herencia mortal del clan Senju. Su fuerza vital, resistencia y vínculo con el crecimiento se asocian en Nimerios a Maethra, Primigenia de la vida y los bosques. No es sangre divina ni concede por sí sola los dones primordiales.",
    despertar: "Despierta Mokuton (Madera), combinación hereditaria de Agua y Tierra. La pertenencia al clan no concede por sí sola las técnicas de grado 0–11: se aprenden y compran de acuerdo con su progresión. El Modo Sabio requiere entrenamiento aparte; las culminaciones de Hashirama requieren sus propios requisitos. El Señor Verde es un sueño de Maethra ligado a la savia, no el antepasado de los Senju."
  };
  const existente = catalogo.herencias.find(x => x.nombre === "Senju" || x.sangre === "senju");
  if (existente) Object.assign(existente, herencia);
  else catalogo.herencias.push(herencia);

  // Las técnicas de madera y los poderes de Hashirama siguen siendo utilizables por Savia,
  // pero ahora también reconocen la herencia Senju.
  for (const t of catalogo.tecnicas ?? []) {
    const meta = t.item?.flags?.[MOD]?.verbe;
    if (!meta) continue;
    const esMadera = meta.nat === "madera" || ["quietud-modo-bosque","quietud-puertas-dios","quietud-mil-brazos","quietud-brazos-corona"].includes(t.id);
    if (!esMadera) continue;
    sumarHerencia(meta);
    t.acceso = meta.acceso;
  }

  return true;
}


/** Registra la Vitalidad de la Espiral como herencia complementaria, sin convertirla en Genkai. */
export function asegurarHerenciaUzumaki(catalogo) {
  if (!catalogo || typeof catalogo !== "object") return false;
  catalogo.linajes ??= [];
  catalogo.herencias ??= [];
  const nombre = "Vitalidad de la Espiral";
  const datosLinaje = {
    id: "uzumaki", nombre, alias: nombre, real: "Clan Uzumaki",
    referenciaDM: "Clan Uzumaki", req: nombre, herencia: nombre,
    shinobi: true, tipoHerencia: "complementaria", deidadAsociada: "maethra"
  };
  const existente = catalogo.linajes.find(x => x.id === "uzumaki");
  if (existente) Object.assign(existente, datosLinaje);
  else catalogo.linajes.push(datosLinaje);

  const herencia = {
    nombre, sangre: "uzumaki", tipo: "herencia complementaria de clan",
    deidadAsociada: "maethra",
    rasgo: "Fuerza vital excepcional, longevidad, resistencia y recuperación gradual. Es una herencia mortal del clan; Maethra es patrona cultural en Nimerios, no antepasada divina.",
    despertar: "El DM confirma la ascendencia. La vitalidad no aumenta automáticamente PG máximos, no concede regeneración pasiva, no cura a terceros y no entrega técnicas de fūinjutsu. El Pulso se aprende desde nivel 11 y exige su hito individual. Las Cadenas se despiertan desde nivel 7 y la Prisión desde nivel 18, ambas con el hito excepcional y la tradición Hiden de sellado.",
    progresion: [
      { nivel: 1, grado: 0, nombre: "Fuerza vital heredada", tipo: "rasgo", via: "herencia", acceso: { herencia: nombre }, detalle: "Resistencia y longevidad como rasgos de ficción; no dan inmunidad, PG adicionales ni curación automática." },
      { nivel: 7, grado: 4, nombre: "Cadenas de la Espiral", tecnica: "sello-clan-uzumaki-cadenas", via: "hiden", hito: "cadenas-uzumaki-despertar", acceso: { herencia: nombre, tradicion: "uzumaki-fuinjutsu", hitoAprendizaje: "cadenas-uzumaki-despertar" }, detalle: "Manifestación excepcional, con hito concedido por el DM y enseñanza Hiden de sellado." },
      { nivel: 11, grado: 6, nombre: "Recuperación consciente", tecnica: "sangre-uzumaki-pulso-vital", via: "herencia", hito: "vitalidad-uzumaki-despertar", acceso: { herencia: nombre, hitoAprendizaje: "vitalidad-uzumaki-despertar" }, detalle: "Permite aprender la técnica de recuperación propia; no se concede gratis por elegir el linaje." },
      { nivel: 18, grado: 9, nombre: "Prisión de la Espiral Adamantina", tecnica: "sello-clan-uzumaki-cadenas-sello", via: "hiden", hito: "cadenas-uzumaki-despertar", acceso: { herencia: nombre, tradicion: "uzumaki-fuinjutsu", hitoAprendizaje: "cadenas-uzumaki-despertar" }, detalle: "Dominio avanzado de las Cadenas; exige los mismos requisitos de despertar y tradición." }
    ],
    limites: "La mordida curativa de Karin no forma parte de esta herencia común. Las cadenas no se presumen en todos los Uzumaki. Las artes de sellado son Hiden enseñado."
  };
  const anterior = catalogo.herencias.find(x => x.sangre === "uzumaki" || x.nombre === nombre);
  if (anterior) Object.assign(anterior, herencia);
  else catalogo.herencias.push(herencia);
  return true;
}

/** Visibilidad de una técnica de sangre para el portador cuyo requisito hereditario coincide. */
export function tecnicaSanguineaVisible(tec, requisito, aliasRequisitos = []) {
  const disponibles = new Set([requisito, ...(aliasRequisitos ?? [])].filter(Boolean));
  if (!disponibles.size) return false;
  const acceso = tec?.acceso ?? tec?.item?.flags?.[MOD]?.verbe?.acceso ?? {};
  const herencias = [
    ...(Array.isArray(acceso.herencias) ? acceso.herencias : []),
    ...(acceso.herencia ? [acceso.herencia] : [])
  ];
  // Una lista explícita de herencias define todas las vías permitidas; no se debe
  // abrir por accidente una sangre ajena solo porque el requisito histórico sea genérico.
  if (herencias.length) return herencias.some(x => disponibles.has(x));
  // «Una herencia» es genérica únicamente cuando no declara equivalencias específicas.
  if (tec?.req === "una herencia") return true;
  return disponibles.has(tec?.req);
}
