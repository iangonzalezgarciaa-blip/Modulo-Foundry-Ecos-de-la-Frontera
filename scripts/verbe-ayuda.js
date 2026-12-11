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
    <p>Al despertar, tu maestro hizo una tirada de d20 por cada rama. Estos resultados miden tu facilidad natural para aprenderla; no indican cuáles están abiertas. Las ramas cerradas también recibieron su resultado. Un 1 natural se convierte en talento 0 y bloquea el progreso en esa rama.</p>
    <ul class="ev-talentos-lista">${filas}</ul>
    <p class="ecos-nota">10/20 es talento neutral. Un resultado alto reduce el tiempo y la CD del entrenamiento; un 20 es talento excepcional. El talento no sustituye los requisitos de maestro, etapa, linaje, ojo, pacto o dotes.</p></section>`;
}


/** Repaso de los conceptos que un maestro debe explicar antes del Despertar. */
export function recordatorioMaestroHTML(esc = s => s) {
  const secciones = [
    ["Ningyo", "Ningyo identifica el pueblo u origen acuático del personaje en esta campaña. Es una identidad de especie/ascendencia: sus rasgos concretos los determina la ficha y la versión de Ningyo que usa la mesa. No es una rama del Verbe ni concede por sí solo entrenamiento Shinobi."],
    ["Shinobi", "Shinobi es una formación y tradición: disciplina, sigilo, observación, táctica y artes especiales. El complemento reúne técnicas, tradiciones, herencias, ojos, pactos, bestias, hitos y facultades propias. Un Ningyo también puede ser Shinobi."],
    ["Verbe", "Es la energía interior que aprendes a sentir y moldear. Tiene una reserva que gastas al usar técnicas y recuperas mediante las reglas de descanso. No es una especie, una clase ni un conjuro."],
    ["Control del Verbe", "Es la habilidad para conducir esa energía sin desperdiciarla. Se usa en prácticas, aprendizaje de técnicas, choques y pruebas de dominio. Normalmente se tira con Inteligencia y competencia si la tienes; Control por instinto cambia la característica a Sabiduría y Control por presencia a Carisma. La característica exacta se ve en tu ficha y en las dotes que tengas."],
    ["Trazos", "Son puntos de aprendizaje. Se pagan para aprender técnicas, subir rangos de rama y adquirir dotes. No se gastan cada vez que activas una técnica."],
    ["Técnicas", "Son las manifestaciones concretas del Verbe: ataques, defensas, movimientos, curación, percepción, engaño y sellos. Aprender exige requisitos y Trazos; usar exige Verbe y respeta acciones, alcance, duración y condiciones."],
    ["Ramas", "Son especialidades. Cada técnica pertenece a una rama y su rango limita el grado que puedes aprender. Tu talento innato mide la facilidad de aprendizaje, no abre la rama ni reemplaza el maestro, la etapa o sus requisitos."],
["Forma", "Da forma al Verbe para lanzar energía, crear manifestaciones y canalizar naturalezas. Es la vía más directa para proyectar el poder."],
    ["Velo", "Trabaja con ilusión, engaño y percepción. Confunde sentidos, oculta intenciones o altera lo que otros creen ver."],
    ["Cuerpo", "Es el Taijutsu del sistema: refuerza el cuerpo, los golpes, la resistencia y el movimiento. Sus técnicas emplean Fuerza, Destreza o Constitución según la maniobra."],
    ["Sello", "Usa marcas y sellos para proteger, contener, restringir o dejar efectos preparados. Sus requisitos y tiempos dependen de cada técnica."],
    ["Hilo", "Manipula hilos de Verbe para precisión, armas, mecanismos y control de objetos o trayectorias."],
    ["Quietud", "Sincroniza el Verbe con el entorno. Se relaciona con calma, equilibrio, meditación y uso paciente de la energía del lugar."],
    ["Rastro", "Se especializa en exploración, rastreo y sentidos: leer señales, seguir huellas y percibir detalles que otros pasan por alto."],
    ["Umbral", "Abre pasos y trabaja con espacio, anclas, posiciones y desplazamientos. No toda técnica de Umbral es teletransporte: manda su descripción."],
    ["Mirada", "Es la vía de las facultades oculares. Se despierta un ojo y se avanza por etapas; cada ojo tiene requisitos, dones y técnicas propias."],
    ["Pacto", "Canaliza un acuerdo o vínculo con una entidad aliada. El pacto habilita su camino, pero conserva sus condiciones y límites."],
    ["Pulso", "Trabaja con el pulso vital: percepción del cuerpo, curación y regulación de la vida. Requiere el acceso especial señalado por el sistema."],
    ["Sangre", "Reúne las técnicas de herencia y linaje. Exige una sangre compatible y su fuerza; no todo Shinobi posee una herencia especial."],
    ["Vasija", "Es el camino del huésped y la bestia vinculada. Sus técnicas dependen de la entidad, el vínculo y los hitos que haya concedido el DM."],
    ["Reserva de Verbe", "Es la cantidad de energía disponible. Crece con el nivel mediante el modo de dados o promedio configurado y suma la Constitución; no es lo mismo que Control."],
    ["Acciones del Verbe", "El Verbe tiene su propia economía: Acción, Acción adicional y Reacción Verbe, separadas de las acciones y reacción normales de D&D. Una técnica puede gastar una de esas cuotas además de su coste de energía."],
    ["Naturaleza", "Es el elemento de tu Verbe (Fuego, Agua, Viento, Tierra, Rayo, Madera y sus combinaciones). No es una rama: una técnica puede ser de Forma y tener naturaleza Fuego."],
    ["Grados y etapas", "El grado mide la potencia de una técnica. El nivel de personaje pone un límite; el rango de rama pone otro. La etapa mide cuánto te ha enseñado tu maestro y limita cuántas ramas y qué grados puedes estudiar. Subir de nivel no sustituye la enseñanza."],
    ["Linaje y Sangre", "El linaje es la herencia que llevas; la fuerza de sangre determina qué dones y técnicas hereditarias puedes alcanzar. La rama Sangre tiene requisitos propios y no todos los Shinobi poseen una herencia especial."],
    ["Dotes y addon", "Las dotes conceden permisos o mejoran capacidades. El addon Shinobi incorpora tradiciones, linajes, Kekkei Genkai y Tōta, Miradas, Pactos, Vasijas, bestias vinculadas, artefactos, hitos y técnicas. Son caminos distintos: tener uno no concede automáticamente todos los demás."],
    ["Hiden o tradición secreta", "Es una escuela o arte transmitido por enseñanza y práctica, no una herencia biológica por defecto. El DM concede el acceso a la tradición; después debes aprender sus técnicas y pagar sus costes normales. Si abandonas o pierdes el acceso, las técnicas que dependan de ella dejan de estar disponibles."],
    ["Kekkei Genkai", "Es una facultad hereditaria de clan o linaje. Puede proceder de una combinación de naturalezas, de una particularidad corporal u otra herencia. El registro del addon relaciona cada herencia con sus técnicas y requisitos; no basta con elegirla en una lista ni se aprenden todas sus técnicas de golpe."],
    ["Kekkei Tōta", "Es una combinación hereditaria extraordinaria de tres naturalezas. El catálogo registra Jinton como la Tōta confirmada en este repertorio. Exige las naturalezas y el hito correspondiente; el DM concede ese acceso."],
    ["Kekkei Mōra", "Es una categoría distinta de Kekkei Genkai y Kekkei Tōta. El compendio la separa del inventario estricto de herencias; no conviertas cualquier poder ocular o divino en una nueva herencia sin que su ficha lo indique."],
    ["Mirada", "Es una facultad ocular con etapas. Despertar el ojo abre la etapa que corresponda y puede conceder su técnica de apertura; las facultades adicionales requieren avanzar, cumplir sus requisitos y aprenderlas. El desgaste y los hitos oculares se registran por separado."],
    ["Pacto", "Es un vínculo acordado con una entidad o criatura. El pacto habilita su camino y sus técnicas, pero no significa que todas sus facultades sean gratuitas ni que el aliado actúe sin límites. Sus condiciones concretas dependen del pacto y de la historia."],
    ["Vasija y bestia vinculada", "Vasija representa a quien lleva dentro o mantiene vinculada una entidad o bestia. La criatura y el vínculo son accesos de historia: el addon registra quién está vinculado y qué técnicas puede aprender el huésped. No crea por sí solo una ficha, un token ni turnos independientes para la bestia."],
    ["Bestia vinculada", "Es la criatura o entidad concreta unida al personaje. La vinculación es un permiso de historia que concede el DM; no convierte automáticamente a la criatura en compañero controlable ni le da iniciativa, acciones o una ficha propia. Sus facultades y límites dependen de su vínculo y de las técnicas disponibles."],
    ["Hito", "Es un acontecimiento o logro de la historia que abre una facultad. No se compra con Trazos ni aparece solo por subir de nivel; el DM lo concede cuando ocurre y el catálogo utiliza ese permiso para validar técnicas."],
    ["Artefacto o reliquia", "Es un objeto excepcional con sus propios requisitos y facultades. Recibirlo o equiparlo no enseña automáticamente todas sus técnicas: cada capacidad se aprende y se paga por separado cuando corresponda."],
    ["Linaje, familia y tradición", "El linaje describe una herencia; las familias ligadas a una sangre proceden de ella. Una tradición Hiden, en cambio, se aprende y no se convierte por ello en sangre. El addon mantiene estas vías separadas para que una escuela no se confunda con parentesco."],
    ["Regla del maestro", "No basta con ver una técnica en el catálogo. Debes tener acceso, rama y rango válidos, etapa suficiente y cumplir los requisitos de naturaleza, linaje, mirada, tradición, hito y dotes que correspondan."]
  ];
  return `<details class="ev-bienvenida ev-recordatorio-maestro" open>
    <summary><b>Lo que tu maestro te enseñó · Recordatorio</b></summary>
    <p>El Despertar ocurre después de que alguien te haya explicado estas bases. Vuelve aquí cuando necesites recordar qué significa cada término.</p>
    ${secciones.map(([nombre, texto]) => `<p><b>${esc(nombre)}:</b> ${esc(texto)}</p>`).join("")}
  </details>`;
}
