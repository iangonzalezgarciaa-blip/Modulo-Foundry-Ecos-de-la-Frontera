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
      req: "Senju", herencia: "Senju", familia: "senju", shinobi: true,
      nats: ["madera"], dios: "maethra", kekkeiGenkai: "mokuton"
    };
    catalogo.linajes.push(linaje);
  } else {
    Object.assign(linaje, {
      req: "Senju", herencia: "Senju", alias: linaje.alias ?? "Senju",
      familia: "senju", shinobi: true, dios: "maethra", kekkeiGenkai: "mokuton",
      nats: [...new Set([...(linaje.nats ?? []), "madera"])]
    });
  }

  // «Savia en las venas» conserva acceso al Mokuton ya implementado; es un eco del Señor Verde,
  // mientras Senju es una herencia de clan distinta, relacionada con Maethra.
  const verde = catalogo.linajes.find(x => x.id === "verde");
  if (verde) verde.nats = [...new Set([...(verde.nats ?? []), "madera"])];

  catalogo.combos.madera ??= { nombre: "Madera", de: ["agua", "tierra"] };
  catalogo.combos.madera.nombre ??= "Madera";
  catalogo.combos.madera.de = ["agua", "tierra"];

  const herencia = {
    nombre: "Senju", sangre: "senju", tipo: "clan", dios: "maethra", eco: "verde",
    kekkeiGenkai: SENJU_PROGRESION.nombre, progresion: SENJU_PROGRESION.grados,
    rasgo: "Herencia mortal del clan Senju. Su fuerza vital, resistencia y vínculo con el crecimiento se asocian en Nimerios a Maethra, Primigenia de la vida y los bosques. No es sangre divina ni concede por sí sola los dones primordiales.",
    despertar: "Despierta Mokuton (Madera), combinación hereditaria de Agua y Tierra. La progresión se aprende por grados 0–11 y requiere comprar las técnicas correspondientes. El Modo Sabio y las culminaciones de Hashirama conservan sus requisitos propios. El Señor Verde es un sueño de Maethra ligado a la savia, no el antepasado de los Senju."
  };
  const existente = catalogo.herencias.find(x => x.nombre === "Senju" || x.sangre === "senju");
  if (existente) Object.assign(existente, herencia);
  else catalogo.herencias.push(herencia);

  // Las técnicas de madera y los poderes de Hashirama siguen siendo utilizables por Savia,
  // pero ahora también reconocen la herencia Senju.
  for (const t of catalogo.tecnicas ?? []) {
    const meta = t.item?.flags?.[MOD]?.verbe;
    if (!meta) continue;
    const esMadera = meta.nat === "madera" || /^quietud-(modo-bosque|puertas-dios|mil-brazos|brazos-corona)$/.test(t.id);
    if (!esMadera) continue;
    sumarHerencia(meta);
    t.acceso = meta.acceso;
  }

  return true;
}
