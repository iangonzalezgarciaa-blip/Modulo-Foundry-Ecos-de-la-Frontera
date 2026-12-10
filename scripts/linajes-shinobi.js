/**
 * Herencias shinobi ajenas a las sangres divinas de Nimerios.
 * Senju es una herencia de clan: no equivale a «Savia en las venas» ni concede
 * automáticamente Mokuton, Modo Sabio de Hashirama o sus técnicas excepcionales.
 */
export function asegurarHerenciaSenju(catalogo) {
  if (!catalogo || typeof catalogo !== "object") return false;
  catalogo.linajes ??= [];
  catalogo.herencias ??= [];

  let linaje = catalogo.linajes.find(x => x.id === "senju");
  if (!linaje) {
    linaje = {
      id: "senju",
      nombre: "Linaje senju",
      alias: "Senju",
      real: "Senju",
      req: "Senju",
      herencia: "Senju",
      shinobi: true
    };
    catalogo.linajes.push(linaje);
  } else {
    linaje.req ??= "Senju";
    linaje.herencia ??= "Senju";
    linaje.alias ??= "Senju";
    linaje.shinobi ??= true;
  }

  if (!catalogo.herencias.some(x => x.nombre === "Senju" || x.sangre === "senju")) {
    catalogo.herencias.push({
      nombre: "Senju",
      sangre: "senju",
      rasgo: "Herencia del clan Senju, asociado a una vitalidad y una fuerza vital extraordinarias. La pertenencia al clan no concede bonificadores numéricos automáticos: sus capacidades se desarrollan según la historia y el entrenamiento del personaje.",
      despertar: "La herencia Senju no concede por sí sola Mokuton, Modo Sabio de Hashirama, «Savia en las venas» ni las técnicas exclusivas de Hashirama. Esas facultades requieren sus propios requisitos y autorización del DM."
    });
  }
  return true;
}
