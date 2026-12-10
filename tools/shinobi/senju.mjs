/** Técnicas hereditarias Mokuton añadidas al repertorio shinobi reproducible. */
import { SENJU_TECNICAS } from "../../scripts/senju-kekkei.js";
export default SENJU_TECNICAS.map(t => ({
  rama:"sangre", id:t.id, nombre:t.nombre, origen:t.origen, pagina:t.pagina,
  g:t.g, tipo:t.tipo, texto:t.texto, t:t.t, alcance:t.alcance, area:t.area,
  duracion:t.duracion, conc:t.conc, salv:t.salv, estados:t.estados, nat:t.nat,
  cambios:t.cambios, disparador:t.disparador, grupoModo:t.grupoModo, limite:t.limite
}));
