import { RAMAS_TALENTO, normalizarTalentos } from "./verbe-talento.js";

/**
 * 3.31 · Explicaciones para el DM que no conoce el módulo (pedido del autor): cada desplegable del despertar y de la
 * pestaña DM dice qué es y qué significa la opción elegida para el jugador. Puro: solo textos, sin Foundry.
 */
export const ETAPAS_JUGADOR = {
  1: { titulo: "Aprendiz", resumen: "Recién despertado: siente el Verbe y aprende con alguien al lado.",
    puede: ["Ve su barra de Verbe, la habilidad Control y el panel del Verbe en su hoja.",
      "Aprende técnicas de una sola rama, de grado 0 y 1 (las más simples: un golpe reforzado, un salto, un sentido).",
      "Gasta Trazos para aprender y Verbe para usar. Su reserva al despertar es su dado más su modificador de CON."],
    noPuede: ["Abrir una segunda rama.", "Descubrir su naturaleza (fuego, agua, viento, tierra o rayo): eso empieza en Practicante.", "Técnicas de grado 2 o más."],
    mesa: "En combate tiene 1 o 2 trucos por pelea; el resto lo hace con D&D. Es la etapa para un personaje que recién empieza a entrenar." },
  2: { titulo: "Practicante", resumen: "Entrena con guía y empieza a encontrar su forma.",
    puede: ["Hasta dos ramas.", "Técnicas hasta grado 3.", "Entrenar para descubrir su naturaleza (desde nivel 5, o nivel 3 con rango Entrenado en Forma): cuesta Trazos, días y una prueba de Control."],
    noPuede: ["Una tercera rama.", "Técnicas de grado 4 o más."],
    mesa: "Ya cambia peleas: ablanda defensas con Brecha o Grieta, se escapa con Sustitución y usa su elemento." },
  3: { titulo: "Iniciado", resumen: "Domina lo básico y elige su camino.",
    puede: ["Hasta cuatro ramas.", "Técnicas hasta grado 6 (las de grado 6 piden además Maestría en su rama)."],
    noPuede: ["Las técnicas de grado 7 o más."],
    mesa: "Es un usuario serio del Verbe: un ejército normal no puede con él. Las facciones empiezan a quererlo." },
  4: { titulo: "Pleno", resumen: "Sin techo de etapa.",
    puede: ["Todas las ramas que abra.", "Cualquier grado que permitan su nivel, su rango en cada rama y sus dotes."],
    noPuede: ["Nada por la etapa; lo limita su nivel, sus rangos y la historia."],
    mesa: "La etapa de los maestros. Solo dásela a quien ya entrenó con alguien que la tenga, o por un hito enorme." }
};

/** Qué es cada campo. */
export const AYUDA_CAMPO = {
  car: "La característica con la que maneja el Verbe. Se suma a la dificultad (CD) de sus técnicas, a su ataque con técnicas y a sus pruebas de Control del Verbe. No cambia cuánto Verbe tiene: eso sale del dado y de la CON. Elige la característica alta del personaje que mejor le pegue a cómo pelea.",
  etapa: "Cuánto le abrió el Verbe quien le enseña: cuántas ramas puede usar y hasta qué grado de técnica. Es el freno de la historia: aunque suba de nivel, no pasa de su etapa hasta que alguien le enseñe más (tú lo abres con «Abrir la siguiente etapa»).",
  natModo: "Cómo conoce su primera naturaleza (el elemento de su Verbe: fuego, agua, viento, tierra o rayo). Las técnicas de un elemento solo funcionan del todo si es suyo.",
  segundaModo: "Más adelante puede descubrir una segunda naturaleza. Aquí decides si saldrá al azar con su dado o si la fijas tú (la «naturaleza oculta» de abajo).",
  nat: "Si la fijas, la primera naturaleza ya queda decidida. Déjala en blanco para que salga al azar o la elija el jugador, según el modo de arriba.",
  oculta: "La segunda naturaleza que tiene escondida. Solo la ves tú. Si el modo de la segunda es «la fijas tú», esta es la que descubrirá.",
  linaje: "La sangre de un dios que lleva (o ninguna). Le da una herencia, abre la rama Sangre y, desde 3.31, el legado de ese dios: un árbol de dotes propias que solo tú concedes. Lo eliges siempre tú; el jugador nunca lo elige.",
  familia: "Las artes de familia (Crecer, Sombra, Mente, Enjambre, Colmillo, Tinta). Desde 3.31 cada familia es parte del legado de un dios: quien lleva esa sangre con cualquier fuerza ya tiene su familia. Este desplegable sirve para dar una familia sin la sangre (por adopción, un pacto o la historia).",
  fuerza: "Cuánto de esa sangre lleva. Rastro, Débil, Media o Plena: más fuerza abre técnicas de Sangre más altas, más dones y más escalones de su legado.",
  linajeVisible: "Si el jugador sabe de qué sangre viene. Si no lo sabe, en su panel dice «Desconocido»: no ve la rama Sangre ni su legado hasta que se lo reveles.",
  principal: "Su especialidad de partida. En su rama principal cada rango cuesta 1 Trazo menos y los dones llegan un rango antes. Déjala en blanco si quieres que la elija el jugador.",
  reservaModo: "Cómo crece su Verbe al subir de nivel. «Tirar dados» es como los PG: cada nivel tira su dado. «Promedio» usa la tabla fija. En los dos casos suma su modificador de CON por nivel.",
  lleno: "Si empieza con la barra llena. Desmárcalo si despierta herido o agotado: entonces empieza vacía y la recupera descansando (lleva varios días)."
};

const MODOS_TXT = {
  dado: "La descubre entrenando y la tira con un dado: ni tú ni el jugador saben cuál será. Lo más emocionante en mesa.",
  secreta: "Tú la fijas ahora y él la descubre entrenando. Útil si la historia ya decidió su elemento.",
  elige: "Cuando la descubra entrenando, el jugador elige cuál. Útil para jugadores que ya tienen una idea.",
  visible: "La sabe desde el principio: puede usar técnicas de su elemento de inmediato. Úsalo para PNJ o personajes ya formados."
};
const SEGUNDA_TXT = {
  dado: "Cuando le toque descubrirla, la tira con un dado (no repite la primera).",
  fija: "La que elegiste en «Naturaleza oculta» es la que descubrirá."
};
const CARS_TXT = {
  int: "Inteligencia: para quien piensa sus técnicas, usa sellos y lee al rival.",
  wis: "Sabiduría: para quien siente el Verbe, percibe, cura y engaña los sentidos.",
  cha: "Carisma: para quien impone, ilusiona o usa la voz.",
  con: "Constitución: para quien aguanta; su Verbe es tan duro como su cuerpo.",
  str: "Fuerza: para quien pelea con el cuerpo y golpea con el Verbe.",
  dex: "Destreza: para quien es rápido y preciso."
};
const RESERVA_TXT = {
  dados: "Cada nivel tira su dado: algunos tendrán más Verbe, otros menos. Siempre suma la CON.",
  promedio: "Todos los del mismo nivel tienen lo mismo (la tabla), más su CON."
};

/** HTML de la ayuda de un campo (un desplegable cerrado). */
export function ayudaCampoHTML(clave, esc = s => s) {
  const t = AYUDA_CAMPO[clave];
  return t ? `<details class="ecos-ayuda-campo"><summary>¿Qué es esto?</summary><p>${esc(t)}</p></details>` : "";
}
/** Lo que significa la etapa elegida para el jugador. */
export function etapaJugadorHTML(n, esc = s => s) {
  const e = ETAPAS_JUGADOR[Number(n)];
  if (!e) return "";
  return `<p><b>${esc(e.titulo)}:</b> ${esc(e.resumen)}</p><p><b>Puede:</b></p><ul>${e.puede.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`
    + `<p><b>Todavía no puede:</b></p><ul>${e.noPuede.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p><b>En la mesa:</b> ${esc(e.mesa)}</p>`;
}
/**
 * La explicación de una opción de los desplegables nuevos. `ctx` puede traer `familias` ({id: {nombre, dios}}),
 * `linajes` (lista del catálogo) y `ramas` (lista) para nombrar el dios o la rama.
 */
export function explicarOpcion(tipo, valor, ctx = {}, esc = s => s) {
  if (tipo === "etapa") return etapaJugadorHTML(valor, esc);
  if (tipo === "car") return CARS_TXT[valor] ? `<p>${esc(CARS_TXT[valor])}</p>` : "";
  if (tipo === "natModo") return MODOS_TXT[valor] ? `<p>${esc(MODOS_TXT[valor])}</p>` : "";
  if (tipo === "segundaModo") return SEGUNDA_TXT[valor] ? `<p>${esc(SEGUNDA_TXT[valor])}</p>` : "";
  if (tipo === "reservaModo") return RESERVA_TXT[valor] ? `<p>${esc(RESERVA_TXT[valor])}</p>` : "";
  if (tipo === "familia") {
    if (!valor || valor === "ninguna") return `<p>Sin familia por historia. Si su linaje es el de un dios con familia, igual la tendrá por la sangre.</p>`;
    const f = ctx.familias?.[valor];
    if (!f) return "";
    const l = (ctx.linajes ?? []).find(x => x.id === f.dios);
    const dueno = ctx.nombreLegado?.(f.dios) ?? (l ? (l.alias ?? l.nombre) : f.dios);
    const aviso = ctx.linaje && ctx.linaje !== "ninguno" && f.dios && ctx.linaje !== f.dios
      ? `<p class="ecos-aviso"><b>Ojo:</b> esta familia es parte del ${esc(dueno)}, y el linaje elegido es otro. Está bien si la historia lo explica (adopción, pacto); si no, elige «Sin familia» y deja que la sangre decida.</p>` : "";
    return `<p><b>${esc(f.nombre)}</b> · parte del <b>${esc(dueno)}</b>. Sus artes solo las aprende quien nace en ella.</p>${aviso}`;
  }
  if (tipo === "principal") {
    if (!valor) return `<p>El jugador la elegirá en su panel la primera vez que lo abra.</p>`;
    const r = (ctx.ramas ?? []).find(x => x.id === valor);
    return r ? `<p><b>${esc(r.nombre)}</b> será su especialidad: rangos 1 Trazo más baratos y dones un rango antes.</p>` : "";
  }
  return "";
}
/** Qué familia trae una sangre al despertar (para precargar el desplegable). Puro. */
export function familiaSugerida(familias, linajes, linajeId) {
  if (!linajeId || linajeId === "ninguno") return "ninguna";
  const l = (linajes ?? []).find(x => x.id === linajeId), dios = l?.dios ?? l?.id ?? linajeId;
  return Object.entries(familias ?? {}).find(([, f]) => f.dios === dios)?.[0] ?? "ninguna";
}
/** Explicación de las ramas antes de aprender técnicas (panel Aprender). */
export const RAMAS_PRIMERO = {
  titulo: "Antes de elegir técnicas: tu rama manda",
  texto: [
    "Una rama es una especialidad del Verbe. Cada técnica pertenece a una rama y necesita que esa rama esté abierta.",
    "Tu rango en una rama decide hasta qué grado puedes aprender sus técnicas. Tu nivel de personaje y tu rango de rama son límites distintos: cumplir uno no sustituye al otro.",
    "Desde Experto, cada rango que subes suma un dado a las técnicas de esa rama que dañan o curan y te da un don de la rama: subir la rama potencia lo que ya sabes, no solo lo nuevo.",
    "Por eso el orden normal es: primero sube tu rama (Mejorar → Especialidades), después aprende aquí las técnicas que esa rama permite.",
    "Las dotes (Mejorar → Dotes) son otro camino: pueden mejorar técnicas y acciones, pero no abren por sí solas todas las ramas."
  ]
};

/** Reglas visibles para explicar que algunas ramas están cerradas al empezar. */
export const RAMAS_OCULTAS = {
  resumen: "Al despertar eliges una rama principal. No todas las demás ramas están abiertas ni aparecen como opciones iniciales: existen, pero debes descubrir cómo acceder a ellas durante la campaña.",
  normales: "Las ramas normales se abren entrenando: pagas 2 Trazos, completas 2 días buenos de práctica y superas una prueba de Control del Verbe CD 13. Un 20 natural abre la rama al instante. Además, tu etapa debe permitirte aprender otra rama: Aprendiz permite 1 rama, Practicante 2, Iniciado 4 y Pleno no impone un límite de etapa. El DM abre la siguiente etapa cuando la historia y la enseñanza lo justifiquen.",
  especiales: [
    ["Pulso", "Necesitas la dote Control fino del Verbe."],
    ["Mirada", "Debes despertar una Mirada y avanzar en ella."],
    ["Sangre", "Se abre por una herencia o por un hito especial de la historia."],
    ["Pacto", "Necesitas establecer un pacto."],
    ["Vasija", "Necesitas una bestia vinculada o uno de los hitos de historia que permiten esta rama."]
  ],
  nota: "Subir de nivel no abre automáticamente una rama ni elimina sus requisitos. Si todavía no puedes acceder a una, pregúntale al DM qué camino existe para descubrirla."
};

/** Aviso completo del primer menú: las ramas cerradas y sus caminos de acceso. */
export function ramasOcultasHTML(esc = s => s) {
  return `<details class="ev-ramas-primero" open>
    <summary><b>Importante: existen ramas que todavía están ocultas</b></summary>
    <p>${esc(RAMAS_OCULTAS.resumen)}</p>
    <p>${esc(RAMAS_OCULTAS.normales)}</p>
    <p><b>Ramas con requisitos especiales:</b></p>
    <ul>${RAMAS_OCULTAS.especiales.map(([nombre, requisito]) => `<li><b>${esc(nombre)}:</b> ${esc(requisito)}</li>`).join("")}</ul>
    <p>${esc(RAMAS_OCULTAS.nota)}</p>
  </details>`;
}

/** Qué hace cada sección de la pestaña DM del panel (para quien no conoce el módulo). */
export const AYUDA_SECCION = {
  "Reorientar un cultivo sin volver a cobrar": "Si cambiaste cómo funciona una técnica y el jugador ya la había mejorado en «Entrenar técnicas», aquí cambias su última mejora por otra sin cobrarle de nuevo.",
  "Archivo del Verbe: tradiciones, bestias y rituales": "Lo que se gana solo por historia y nunca con Trazos: tradiciones secretas (escuelas cerradas), hitos (logros que abren técnicas), una bestia vinculada, rituales preparados, el desgaste de los ojos y reliquias equipadas. Lo das tú cuando la historia lo justifique.",
  "Trazos": "Los Trazos son los puntos para aprender: técnicas, rangos de rama y dotes. Se ganan 4 por nivel (más 4 al despertar). Aquí das o quitas Trazos extra: premios, Monedas Antiguas o correcciones.",
  "Deshacer compras": "Si el jugador se equivocó al comprar algo, deshazlo aquí: vuelven los Trazos que pagó.",
  "Cambiar a mano (no toca los Trazos)": "Arreglos directos y gratis: característica del Verbe, naturaleza, rama principal, rango en una rama, afinidad, Control, dotes y técnicas. Úsalo para armar PNJ o corregir errores; al jugador no le cuesta nada.",
  "Reserva de Verbe: dados o promedio": AYUDA_CAMPO.reservaModo,
  "Etapa del Verbe (quién le enseña)": AYUDA_CAMPO.etapa + " Debajo, cada etapa dice qué puede y qué no puede hacer el jugador.",
  "Naturaleza secreta": "Los elementos de su Verbe (fuego, agua, viento, tierra, rayo). Nadie los sabe al despertar: se descubren entrenando. Aquí decides cómo se descubre la primera y la segunda, y cuál está escondida.",
  "Naturalezas y linaje": AYUDA_CAMPO.linaje + " " + AYUDA_CAMPO.familia,
  "Ramas, ojos, pactos y escuela": "Abrir una rama que está cerrada (Sangre, Mirada y otras solo se abren por historia), despertar un ojo y subir su etapa, dar un pacto o una escuela (técnicas propias de un maestro o un lugar).",
  "Aprender al instante (creación de personaje)": "Aprender una técnica normalmente lleva días de práctica con tiradas. Para un personaje que ya llega formado, o para un PNJ, actívalo: aprende al pagar.",
  "Defensa de la campaña (Coraza, Fortaleza o Cuerpo sordo)": "Las criaturas de VD ½ o más llevan una defensa alta: Coraza (sube la CA), Fortaleza (sube las salvaciones) o Cuerpo sordo (resiste el daño). D&D pega fuerte; el Verbe ablanda esa defensa con Brecha (−2 CA), Grieta (−2 salvaciones) y Quebrado (sin defensa ni resistencias).",
  "Herramientas": "Atajos del DM: abrir un choque de técnicas, quitar el Verbe o revisar la ficha."
};
export const ayudaSeccionHTML = (titulo, esc = s => s) => AYUDA_SECCION[titulo] ? `<p class="ecos-ayuda-sec">${esc(AYUDA_SECCION[titulo])}</p>` : "";


/** Muestra el resultado innato de las trece ramas sin confundir talento con acceso o rama abierta. */
export function talentosHTML(actual = {}, esc = s => s) {
  const talentos = normalizarTalentos(actual);
  const filas = Object.entries(RAMAS_TALENTO).map(([id, nombre]) => {
    const valor = talentos[id];
    const estado = valor === 0 ? "No puede progresar en esta rama"
      : valor === 20 ? "Genio"
      : valor >= 15 ? "Talento alto"
      : valor <= 5 ? "Talento bajo"
      : valor === 10 ? "Equilibrado" : "Talento favorable";
    return `<li><span><b>${esc(nombre)}</b><small>${esc(estado)}</small></span><strong>${valor}/20</strong></li>`;
  }).join("");
  return `<section class="ev-bienvenida ev-talentos"><h3>Tu talento innato por rama</h3>
    <p>Al despertar se tira un d20 por cada rama, también por las que siguen cerradas. El resultado mide la facilidad natural para entrenarla; no la abre ni sustituye al maestro, la etapa o sus requisitos. Un 1 natural se convierte en talento 0 y bloquea el progreso en esa rama.</p>
    <ul class="ev-talentos-lista">${filas}</ul>
    <p class="ecos-nota">10/20 es neutral. Un talento alto reduce los días y la CD del entrenamiento; 20/20 es excepcional. El talento no sustituye los requisitos de linaje, Mirada, pacto, dotes o acceso.</p></section>`;
}

/** Recordatorio de reglas de campaña; no atribuye lore nuevo a especies, clanes o linajes. */
export function recordatorioMaestroHTML(esc = s => s) {
  const secciones = [
    ["Ningyo", "Ningyo es una denominación de especie/ascendencia que puede aparecer en la ficha. Sus rasgos, cultura e historia se rigen por la ficha y el canon aprobado de la campaña; este recordatorio no añade características nuevas."],
    ["Shinobi", "Shinobi es el camino de técnicas y entrenamiento especial del módulo. Puede coexistir con la especie y la clase D&D del personaje."],
    ["Verbe", "Es la energía interior que el personaje aprende a sentir y moldear. Tiene una reserva que se gasta al usar técnicas y se recupera según las reglas de campaña."],
    ["Control del Verbe", "Es la habilidad para conducir esa energía. Se usa en prácticas, aprendizaje, choques y pruebas de dominio; la característica depende de las reglas y dotes de la ficha."],
    ["Trazos", "Son puntos de aprendizaje. Se pagan para aprender técnicas, subir rangos y adquirir dotes; no se gastan al activar cada técnica."],
    ["Ramas", "Son especialidades del Verbe. Cada técnica pertenece a una rama; el talento innato influye en su aprendizaje, mientras que el rango y la etapa determinan qué puede aprenderse."],
    ["Naturaleza", "Es el elemento del Verbe. No es una rama: una técnica de Forma puede, por ejemplo, emplear una naturaleza concreta."],
    ["Grados y etapas", "El grado mide la potencia de la técnica. El nivel, el rango de rama y la etapa del personaje fijan límites distintos; subir de nivel no sustituye la enseñanza."],
    ["Linaje y Sangre", "El linaje es un acceso hereditario concedido por el DM. La fuerza de sangre determina qué dones y técnicas pueden habilitarse; no concede automáticamente todo el repertorio."],
    ["Hiden", "Es una tradición o escuela transmitida por enseñanza. No se debe confundir con herencia biológica: el acceso se concede y mantiene según la campaña."],
    ["Kekkei Genkai", "Es una facultad hereditaria. El catálogo del módulo registra linajes, requisitos y técnicas relacionadas; recibir el linaje no enseña todas las técnicas de golpe."],
    ["Kekkei Tōta", "Es una categoría hereditaria distinta de Kekkei Genkai. El catálogo del módulo separa las Tōta confirmadas y sus requisitos."],
    ["Kekkei Mōra", "Se mantiene como categoría separada de Kekkei Genkai y Kekkei Tōta; no se debe convertir automáticamente cualquier facultad ocular o divina en una herencia."],
    ["Mirada", "Es un camino de facultades oculares con etapas y requisitos propios. Despertar un ojo no concede automáticamente todas sus técnicas."],
    ["Pacto", "Es un vínculo con una entidad o criatura. Habilita un camino de técnicas, sin eliminar sus costes, condiciones o límites."],
    ["Vasija y bestia vinculada", "Vasija representa el camino del huésped. La criatura y el vínculo se conceden por la historia; no crean por sí solos un token, iniciativa o turnos independientes."],
    ["Bestia vinculada", "Es la criatura o entidad concreta relacionada con el huésped. El DM concede el vínculo y define sus condiciones; este acceso no crea por sí solo una ficha, un turno o acciones independientes."],
    ["Hito", "Es un acontecimiento de historia que el DM concede como permiso. No se compra con Trazos ni aparece automáticamente al subir de nivel."],
    ["Artefacto o reliquia", "Es un objeto excepcional con sus propios requisitos. Equiparlo no enseña automáticamente todas sus técnicas o facultades."]
  ];
  return `<details class="ev-bienvenida ev-recordatorio-maestro">
    <summary><b>Lo que tu maestro te enseñó · Recordatorio</b></summary>
    <p>Consulta estas definiciones al preparar tu personaje. Los requisitos concretos siempre se muestran en la ficha y en cada técnica.</p>
    ${secciones.map(([nombre, texto]) => `<p><b>${esc(nombre)}:</b> ${esc(texto)}</p>`).join("")}
  </details>`;
}
