/**
 * El diario de cada sangre (3.26). Cuando el DM elige un linaje o un ojo en el panel del Verbe, se abre una ventana
 * que resume esa sangre y lo lleva a la página del diario del mundo que la cuenta entera: el dios, cómo llegó a la
 * sangre y lo que le dejó a su línea. Las páginas viven en el mundo (no en el módulo) y se reconocen por la marca
 * `flags["ecos-frontera"].linaje = <id del linaje>`; la portada lleva `linaje = "_indice"`.
 * Aquí no hay nombres de dioses ni lore: el texto sale del catálogo cifrado y de los diarios del DM.
 */
const MOD = "ecos-frontera";
export const INDICE = "_indice";

/** Etiqueta del selector de linajes. La referencia canónica solo se muestra en la interfaz del DM. */
export function rotuloLinaje(l, { dm = false } = {}) {
  if (!l) return "";
  const alias = l.alias ?? l.nombre ?? "Linaje";
  if (!dm) return alias;
  const aliasPlano = String(alias).toLocaleLowerCase();
  const referencia = l.referenciaDM
    ? "(" + l.referenciaDM + ")"
    : (l.real && l.real !== alias && !aliasPlano.includes(String(l.real).toLocaleLowerCase()) ? "(" + l.real + ")" : null);
  return [alias, referencia].filter(Boolean).join(" ");
}


/**
 * Etiqueta completa del desplegable de sangre.
 * La información de herencia y la reseña son exclusivamente para el DM:
 * el jugador recibe únicamente el alias de campaña, incluso si el catálogo
 * conserva nombres canónicos en los campos internos.
 */
export function opcionLinajeTexto(l, D, { dm = false } = {}) {
  if (!l) return "";
  const titulo = rotuloLinaje(l, { dm });
  if (!dm) return titulo;
  const herencia = typeof l.herencia === "string" ? l.herencia.trim() : "";
  const yaIncluida = herencia && titulo.toLocaleLowerCase().includes(herencia.toLocaleLowerCase());
  const referenciaHerencia = herencia && !l.referenciaDM && !yaIncluida ? "(" + herencia + ")" : null;
  const detalle = descripcionBreveLinaje(l, D);
  return [titulo, referenciaHerencia, detalle].filter(Boolean).join(" — ");
}


/** La primera página marcada con ese linaje. Puro: recibe páginas con {flags} y devuelve la primera que coincide. */
export function buscarPaginaLinaje(paginas, id) {
  if (!id) return null;
  for (const p of paginas ?? []) if (p?.flags?.[MOD]?.linaje === id) return p;
  return null;
}

/** El linaje que hay detrás de una elección del panel: un linaje directo, o el linaje del ojo elegido. Puro. */
export function linajeDeEleccion(campo, valor, D) {
  if (!valor || valor === "ninguno") return null;
  if (campo === "linaje") return D?.linajes?.find(l => l.id === valor)?.id ?? null;
  if (campo === "mirada") return D?.miradas?.find(m => m.id === valor)?.linaje ?? null;
  return null;
}

function todasLasPaginas() {
  const out = [];
  for (const j of game.journal ?? []) for (const p of j.pages ?? []) out.push(p);
  return out;
}
export const paginaDeLinaje = id => buscarPaginaLinaje(todasLasPaginas(), id);

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);


/** Tabla de progresión de una Genkai para la ventana exclusiva del DM. */
export function htmlProgresionGenkai(l) {
  const pasos = l?.progresionGenkai?.pasos;
  if (!Array.isArray(pasos) || !pasos.length) return "";
  const accesoTexto = acceso => {
    const a = acceso ?? {};
    const partes = [];
    if (a.herencia) partes.push("Herencia: " + a.herencia);
    if (Array.isArray(a.herencias) && a.herencias.length) partes.push("Herencias: " + a.herencias.join(", "));
    if (a.tradicion) partes.push("Tradición: " + a.tradicion);
    if (a.hitoAprendizaje) partes.push("Hito de aprendizaje: " + a.hitoAprendizaje);
    if (a.hito) partes.push("Hito: " + a.hito);
    if (Array.isArray(a.hitos) && a.hitos.length) partes.push("Hitos: " + a.hitos.join(", "));
    if (a.ojo) {
      const ojo = typeof a.ojo === "string" ? a.ojo : [a.ojo.id, a.ojo.etapa ? "etapa " + a.ojo.etapa : ""].filter(Boolean).join(" · ");
      if (ojo) partes.push("Mirada: " + ojo);
    }
    if (a.modo) partes.push("Modo: " + a.modo);
    return partes.length ? partes.map(esc).join(" · ") : "Sin requisito adicional registrado";
  };
  const filas = pasos.map(p => `<tr>
    <td>${Number.isFinite(Number(p.nivelMinimo)) ? Number(p.nivelMinimo) : "—"}</td>
    <td>${Number.isFinite(Number(p.grado)) ? Number(p.grado) : "—"}</td>
    <td>${esc(p.nombre ?? p.tecnica ?? "Técnica sin nombre")}</td>
    <td><code>${esc(p.tecnica ?? "sin-id")}</code></td>
    <td>${accesoTexto(p.acceso)}</td>
  </tr>`).join("");
  return `<section class="ecos-progresion-genkai">
    <h3>Progresión de aprendizaje · ${esc(l.progresionGenkai.nombre ?? l.nombre ?? "Genkai")}</h3>
    <table><thead><tr><th>Nivel mínimo</th><th>Grado</th><th>Técnica</th><th>ID de catálogo</th><th>Requisitos que conserva</th></tr></thead><tbody>${filas}</tbody></table>
    <p class="ecos-nota">Esta tabla indica el nivel mínimo de aprendizaje. No concede la Genkai, técnicas, hitos, implantes ni despertares automáticamente; los requisitos especiales y la autorización del DM siguen vigentes.</p>
  </section>`;
}



/**
 * Reseña breve y segura para el selector exclusivo del DM.
 * Se alimenta de la descripción ya escrita en el catálogo; nunca inventa equivalencias de lore.
 */
export function descripcionBreveLinaje(l, D) {
  if (!l) return "";
  const herencia = typeof l.herencia === 'string' && l.herencia.trim() ? l.herencia : null;
  const id = typeof l.id === 'string' && l.id.trim() ? l.id : null;
  const h = D?.herencias?.find(x => (herencia && x?.nombre === herencia) || (id && x?.sangre === id) || (herencia && x?.sangre === herencia));
  const obtencion = typeof l.obtencionKekkei?.etiqueta === "string" ? l.obtencionKekkei.etiqueta.trim() : "";
  if (obtencion) return `Obtención especial: ${obtencion}.`;
  const panteon = id ? D?.panteon?.find(x => x?.id === id) : null;
  const fuente = [typeof l.rasgo === "string" ? l.rasgo : null, typeof l.loreDivino === "string" ? l.loreDivino : null, h?.rasgo, panteon?.texto]
    .find(x => typeof x === "string" && x.trim());
  if (fuente) {
    const texto = fuente.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
    const primera = texto.split(/(?<=[.!?])\s+/u)[0] || texto;
    if (primera.length <= 76) return primera;
    const corte = primera.slice(0, 73);
    const espacio = corte.lastIndexOf(" ");
    return (espacio > 48 ? corte.slice(0, espacio) : corte).trimEnd() + "…";
  }
  if (l.kekkeiGenkai) return `Kekkei Genkai · ${l.kekkeiGenkai}`;
  if (l.jerarquia) return ({ primordial: "Sangre de Primigenio", menor: "Sangre de dios menor", sueno: "Linaje de sueño divinizado" })[l.jerarquia] ?? "Linaje divino";
  if (l.shinobi) return "Herencia de clan shinobi";
  if (l.portador) return "Sangre especial concedida por historia";
  if (Array.isArray(l.nats) && l.nats.length) return `Naturaleza heredada: ${l.nats.join(" + ")}`;
  return "Herencia sanguínea; sus dones dependen del despertar y la historia.";
}

/** Mensaje de ausencia de diario; los clanes mortales no se presentan como sangres divinas incompletas. */
export function textoLinajeSinPagina(l) {
  if (l?.id === "senju" || l?.kekkeiGenkai === "mokuton") {
    return "Clan mortal asociado a Maethra como patrona, no como antepasada divina. Su Kekkei Genkai es Mokuton · Madera, combinación hereditaria de Agua y Tierra. No necesita una página en «Las sangres de los dioses». Las técnicas se aprenden por grados; el Modo Sabio y las culminaciones mantienen sus requisitos propios.";
  }
  return "Este linaje todavía no tiene una página en los diarios del mundo (busca la marca del linaje en «Las sangres de los dioses»).";
}

async function abrirPagina(p) {
  if (!p) return;
  const j = p.parent;
  await j.sheet.render(true, { pageId: p.id });
}

/**
 * La ventana. `resumen` es el HTML que ya arma el panel (describir("linaje", …)); `pasos`, una lista opcional de
 * cómo dárselo. Solo el DM la ve. Si ya está abierta, se cierra y se abre con la sangre nueva.
 */
export async function ventanaLinaje(id, { D, resumen = "", pasos = [], actor = null } = {}) {
  if (!game.user.isGM || !id) return;
  const l = D?.linajes?.find(x => x.id === id);
  if (!l) return;
  const pagina = paginaDeLinaje(id), indice = paginaDeLinaje(INDICE);
  const ojos = (D?.miradas ?? []).filter(m => m.linaje === id).map(m => m.nombre);
  const { DialogV2 } = foundry.applications.api;
  const previa = foundry.applications.instances?.get?.("ecos-linaje-diario");
  if (previa) await previa.close({ animate: false });
  const titulo = rotuloLinaje(l, { dm: true });
  const progresionGenkai = htmlProgresionGenkai(l);
  const loreDivino = typeof l.loreDivino === "string" && l.loreDivino.trim()
    ? `<section class="ecos-lore-linaje"><p><b>Vínculo divino:</b> ${esc(l.vinculoDivino?.deidad ?? l.deidadNombre ?? "Panteón")} (${esc(l.vinculoDivino?.tipo ?? "herencia")}).</p><p><b>Relato de la sangre:</b> ${esc(l.loreDivino)}</p></section>`
    : "";
  const html = `<div class="ecos-linaje-diario">
    ${actor ? `<p class="ecos-nota">Para <b>${esc(actor.name)}</b>.</p>` : ""}
    ${resumen}
    ${progresionGenkai}
    ${l.loreDivino ? loreDivino : ""}
    ${ojos.length ? `<p><b>Ojo de esta sangre:</b> ${ojos.map(esc).join(", ")}.</p>` : ""}
    ${pasos.length ? `<details open><summary>Cómo dárselo</summary><ol>${pasos.map(x => `<li>${x}</li>`).join("")}</ol></details>` : ""}
    <p>${pagina ? `Su diario: <b>${esc(pagina.parent?.name)} · ${esc(pagina.name)}</b>. Cuenta el dios, cómo llegó a la sangre y todo lo que le dejó a su línea.`
      : esc(textoLinajeSinPagina(l))}</p>
  </div>`;
  const botones = [];
  if (pagina) botones.push({ action: "diario", label: "Abrir su diario", icon: "fa-solid fa-book-open", default: true, callback: () => abrirPagina(pagina) });
  else if (indice && l?.id !== "senju" && l?.kekkeiGenkai !== "mokuton") botones.push({ action: "indice", label: "Abrir el índice de las sangres", icon: "fa-solid fa-book", callback: () => abrirPagina(indice) });
  botones.push({ action: "cerrar", label: "Cerrar", icon: "fa-solid fa-xmark", default: !pagina });
  return DialogV2.wait({
    id: "ecos-linaje-diario",
    window: { title: `Sangre · ${titulo}`, icon: "fa-solid fa-dna", resizable: true },
    position: { width: 560, height: "auto" },
    content: html, buttons: botones, rejectClose: false
  });
}

/** Los pasos para darle a alguien un ojo como sangre (no como trasplante). */
export function pasosOjo(nombreLinaje, nombreOjo) {
  return [
    `En «Naturalezas y linaje», elige <b>${esc(nombreLinaje)}</b> y la fuerza (Plena para un portador de campaña). Marca «el jugador lo sabe» solo cuando lo descubra. Pulsa <b>Guardar</b>.`,
    `En «Ramas, ojos, pactos y escuela», elige <b>${esc(nombreOjo)}</b>, la etapa que corresponda y <b>no</b> marques «trasplantado». Pulsa <b>Despertar o subir</b>.`,
    "Si tenía otra sangre, el panel no deja poner una segunda: cambia primero el linaje y después despierta el ojo."
  ];
}
