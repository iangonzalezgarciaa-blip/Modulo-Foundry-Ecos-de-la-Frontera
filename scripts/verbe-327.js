/**
 * Ajustes de 3.27 (pedidos del autor). Reglas puras, sin Foundry: se prueban con node.
 *
 * 1. Familias por nacimiento. Las «Artes de familia» (Crecer, Atadura de sombra, Cambio de mente, Enjambre,
 *    Compañero de colmillo y Tinta viva) pedían «un maestro»: cualquiera podía aprenderlas con el visto bueno del DM.
 *    Ahora piden la familia (la tradición del mismo nombre), y esa tradición solo se tiene por nacimiento: el DM la da
 *    por historia o la tira al azar. Nadie la gana subiendo una rama.
 * 2. Todo en pies. El catálogo mide en metros; lo que se lee (textos, alcances, fichas, chat) pasa a pies
 *    (1,5 m = 5 ft). Las cuentas internas siguen en metros y las hojas reciben pies.
 * 3. Aprender por días. Pagar los Trazos es el primer paso: después hay días de práctica con una tirada diaria.
 * 4. La reserva y su recuperación, ligadas a la Constitución.
 * 5. La economía del Verbe: una acción Verbe y una reacción Verbe por turno, aparte de las de D&D.
 */

/* ---------- 1. Familias ---------- */
/** Las seis familias. `req` reconoce el texto viejo («un maestro de Crecer»). */
export const FAMILIAS = {
  sombra: { dios: "nocta", nombre: "Atadura de sombra", req: /atadura de sombra/i },
  expansion: { dios: "cendra", nombre: "Expansión corporal (Crecer)", req: /crecer|expansi[oó]n corporal/i },
  mente: { dios: "gracefeel", nombre: "Cambio de mente", req: /cambio de mente/i },
  enjambre: { dios: "ikkra", nombre: "Colonia de insectos", req: /enjambre|colonia de insectos/i },
  colmillo: { dios: "cazador", nombre: "Manada de colmillos", req: /colmillo/i },
  tinta: { dios: "aster", nombre: "Tinta viva", req: /tinta viva/i }
};
export const esFamilia = id => Object.prototype.hasOwnProperty.call(FAMILIAS, id);
/**
 * 3.31: las familias son legados de un dios. Quien lleva esa sangre (o una de las que el legado reúne) con cualquier
 * fuerza distinta de «Sin sangre» tiene la familia. Pura: `linajes` es la lista del catálogo.
 */
export function familiaDeSangre(linajes, linajeId, fuerza) {
  if (!linajeId || !fuerza || fuerza === "ninguna") return null;
  const l = (linajes ?? []).find(x => x.id === linajeId), dios = l?.dios ?? l?.id ?? linajeId;
  return Object.entries(FAMILIAS).find(([, f]) => f.dios === dios)?.[0] ?? null;
}
/** La familia de una técnica de «Artes de familia» (por su requisito o por su id). Null si no es de familia. */
export function familiaDeTecnica(t) {
  if (!t) return null;
  const acc = t.acceso?.tradicion ?? t.item?.flags?.["ecos-frontera"]?.verbe?.acceso?.tradicion;
  if (esFamilia(acc)) return acc;
  if (t.sec !== "familia") return null;
  const texto = `${t.req ?? ""} ${t.id ?? ""}`;
  for (const [id, f] of Object.entries(FAMILIAS)) if (f.req.test(texto)) return id;
  const porId = String(t.id ?? "").match(/^familia-(sombra|mente|enjambre|colmillo|tinta)/)?.[1];
  if (porId) return porId;
  if (/^familia-(crecer|gigante|mano-gigante)/.test(String(t.id ?? ""))) return "expansion";
  return null;
}
/**
 * Marca en el catálogo qué técnicas son de familia y que su tradición es de nacimiento. Cambia `D` en su sitio y
 * devuelve cuántas técnicas marcó. Las técnicas guardan la marca en `acceso.tradicion` (la que mira accesoShinobi).
 */
export function marcarFamilias(D) {
  let n = 0;
  for (const t of D?.tecnicas ?? []) {
    const fam = familiaDeTecnica(t);
    if (!fam) continue;
    t.familia = fam;
    t.acceso = { ...(t.acceso ?? {}), tradicion: fam };
    const meta = t.item?.flags?.["ecos-frontera"]?.verbe;
    if (meta) { meta.acceso = { ...(meta.acceso ?? {}), tradicion: fam }; meta.familia = fam; }
    if (/maestro/i.test(t.req ?? "")) t.req = null;
    n += 1;
  }
  for (const tr of D?.tradicionesShinobi ?? []) if (esFamilia(tr.id)) tr.familia = true;
  return n;
}
/** Lo que el jugador puede ver de una técnica de familia: solo si es de su familia. */
export const familiaVisible = (t, tradiciones = []) => { const f = familiaDeTecnica(t); return !f || tradiciones.includes(f); };

/* ---------- 2. Pies ---------- */
const NUM = "(\\d+(?:[.,]\\d+)?)";
/** Metros → pies a la manera de D&D: 1,5 m = 5 ft; de 5 ft para arriba, al múltiplo de 5 más cercano. */
export function metrosAPies(m) {
  const v = Number(String(m).replace(",", "."));
  if (!Number.isFinite(v)) return m;
  const ft = v / 0.3, de5 = Math.round(ft / 5) * 5;
  return (ft >= 5 && Math.abs(ft - de5) <= 0.5) ? de5 : Math.max(1, Math.round(ft));
}
const RE_CON_PIES = new RegExp(`${NUM}\\s?(?:m|metros?)\\s*\\(\\s*${NUM}\\s*(?:pies|ft)\\s*\\)`, "g");
const RE_M = new RegExp(`(^|[^\\w.,])${NUM}\\s?(?:m|metros?)(?![\\wáéíóúñ²³])`, "g");
/** Cambia las distancias de un texto de metros a pies. Lo que ya decía pies entre paréntesis queda solo en pies. */
export function aPiesTexto(s) {
  if (typeof s !== "string" || !/\d\s?(?:m|metros?)(?![\wáéíóúñ²³])/.test(s)) return s;
  return s.replace(RE_CON_PIES, (_, __, pies) => `${pies} ft`)
    .replace(RE_M, (_, antes, n) => `${antes}${metrosAPies(n)} ft`);
}
/** Recorre un objeto y pasa a pies todos los textos (no toca números, unidades ni claves). Devuelve cuántos cambió. */
export function textosAPies(obj, vistos = new WeakSet()) {
  let n = 0;
  if (!obj || typeof obj !== "object" || vistos.has(obj)) return 0;
  vistos.add(obj);
  for (const k of Object.keys(obj)) {
    const v = obj[k];
    if (typeof v === "string") {
      if (k === "units" || k === "img" || k === "id" || k === "_id" || k === "uuid") continue;
      const nuevo = aPiesTexto(v);
      if (nuevo !== v) { obj[k] = nuevo; n += 1; }
    } else if (v && typeof v === "object") n += textosAPies(v, vistos);
  }
  return n;
}
/** Lo que el usuario escribe en pies, en metros para el catálogo (5 ft = 1,5 m). */
export const piesAMetros = ft => Math.round(Number(ft) * 0.3 * 100) / 100;

/* ---------- 3. Aprender por días ---------- */
/** Días de práctica y CD de la tirada diaria para aprender una técnica de ese grado. */
export function planEstudio(grado, talento = TALENTO_NEUTRO) {
  // 3.89: el aprendizaje escala con el grado. El talento innato modifica el tiempo y la CD.
  const g = Math.max(0, Math.floor(Number(grado) || 0));
  const base = { exitos: 3 + (2 * g), cd: 13 + Math.min(g, 7) };
  return ajustarPlanPorTalento(base, talento);
}
/**
 * Resultado de una práctica diaria. `natural` es el d20. Puro.
 * Éxito: +1 día de avance (un 20 natural, +2). Fallo: el día no cuenta. Un 1 natural: además se pierde 1 día de avance.
 */
export function practicar(estudio, { total, natural = null, dia }) {
  const e = { ...estudio };
  if (e.ultimoDia === dia) return { ok: false, motivo: "Hoy ya practicó esta técnica. Mañana puede seguir.", estudio: e };
  const exito = natural === 20 || (natural !== 1 && Number(total) >= Number(e.cd));
  const antes = Number(e.progreso) || 0;
  let progreso = antes;
  if (exito) progreso += natural === 20 ? 2 : 1;
  else if (natural === 1) progreso = Math.max(0, progreso - 1);
  e.progreso = Math.min(Number(e.exitos) || 1, progreso);
  e.ultimoDia = dia;
  e.dias = (Number(e.dias) || 0) + 1;
  return { ok: true, exito, natural, progreso: e.progreso, antes, terminado: e.progreso >= (Number(e.exitos) || 1), estudio: e };
}



/* ---------- 3.89 · Auditoría de lectura de grados 0–1 ---------- */
export const TEXTOS_CLAROS_01 = {
  "viento-paso": "Aumentas tu velocidad de movimiento en 3 m hasta el final del turno actual. La técnica no te desplaza por sí sola: añade esos 3 m a la distancia que puedes recorrer durante ese turno.",
  "viento-pies": "Durante un máximo de 10 minutos, mientras mantengas la Concentración, aumentas tu velocidad de movimiento en 3 m y puedes saltar hasta el triple de tu distancia normal. La utilidad no mueve el token ni modifica su velocidad o sus saltos automáticamente: el jugador y el DM aplican esos beneficios y su duración en mesa.",
  "cuerpo-lluvia": "Realizas dos ataques cuerpo a cuerpo sin armas. Cada golpe se resuelve con su propia tirada de ataque y daño; ambos forman parte de la misma acción de la técnica.",
  "pulso-sostener": "Como acción, toca a una criatura que esté a 0 puntos de golpe y estabilízala. La criatura deja de hacer salvaciones contra muerte mientras siga estable, salvo que vuelva a recibir daño. Esta técnica no le devuelve puntos de golpe.",
  "pulso-quitar-dolor": "Tocas a una criatura y amortiguas temporalmente los efectos de su agotamiento. Durante 1 hora, trata su nivel de Agotamiento como si fuera uno menor al calcular sus penalizaciones. No elimina el nivel real de Agotamiento, no cuenta como descanso y no cura otros estados.",
  "forma-brillo": "Como acción, tocas tu mano o un objeto para que emita luz del color de tu Verbe durante 1 hora: luz brillante en un radio de 6 m y luz tenue otros 6 m. Puedes apagarla cuando quieras. Foundry no ajusta automáticamente la iluminación del token ni de un objeto: tú o el DM debéis activar la luz manualmente y apagarla cuando termine el efecto.",
  "forma-andar": "Como acción adicional, concentras el Verbe en tus pies y puedes caminar por paredes, techos y superficies de agua como si fueran suelo durante un máximo de 10 minutos, mientras mantengas la Concentración. Si pierdes la Concentración mientras estás en una pared o techo, caes. Esta técnica combina el entrenamiento de caminar por superficies verticales con el de caminar sobre el agua. Foundry no modifica la elevación ni la colisión del token: el DM debe resolver el recorrido y la caída.",
  "fuego-brasa": "Haz una tirada de ataque a distancia contra una criatura a 18 m o menos. Si impactas, causas 1d10 de daño de fuego. Los objetos inflamables que no estén siendo vestidos o transportados pueden prender si el DM considera que quedan alcanzados; la actividad no aplica por sí sola un estado de fuego a los objetos. Los dados aumentan en los niveles 5, 11 y 17.",
  "forma-mano": "Como acción, creas una mano de Verbe durante 1 minuto, a un máximo de 9 m. Puede levantar, empujar, tirar o abrir un objeto suelto de hasta 5 kg, como lo haría una mano normal. La mueves y manipulas el objeto con una acción adicional. No puede atacar, activar objetos mágicos ni hacer tareas que exijan más fuerza o precisión que una mano corriente. Foundry muestra la ficha, pero no crea un token de mano ni mueve el objeto por sí solo: tú y el DM resolvéis la manipulación.",
  "forma-replica": "Como acción, creas a tu lado una copia ilusoria e intangible de ti durante 1 minuto. No puede atacar, sujetar objetos, bloquear el paso ni realizar acciones. Cuando una criatura te ataca con una tirada de ataque, tira 1d20 antes de resolver el ataque: con 11 o más, el ataque se dirige a la copia y se compara con su CA (10 + tu modificador de Destreza); cuando el ataque se resuelve contra ella, la copia desaparece. Con 10 o menos, el ataque sigue dirigido contra ti. No engaña a quien percibe el Verbe. Cada grado adicional de la técnica permite una copia más, hasta un máximo de 3. Foundry no crea la copia ni redirige los ataques automáticamente: el DM debe pedir y resolver esta tirada en cada ataque.",
  "forma-transformacion": "Como acción, cambias tu apariencia durante 1 hora para parecer otra persona de tu tamaño o un objeto de tamaño semejante. La transformación cambia tu aspecto, no tu cuerpo ni tus capacidades: no concede propiedades físicas del objeto ni habilidades de la persona imitada. Una criatura que te toque o que supere una prueba de Investigación contra tu CD descubre el engaño. Foundry no cambia la imagen del token automáticamente; tú o el DM debéis ajustar su apariencia y restaurarla al terminar.",
  "forma-tres-puntas": "Lanzas tres puntas de Verbe contra criaturas que puedas ver dentro del alcance. No haces tiradas de ataque: cada punta impacta automáticamente y causa 1d4 + 1 de daño de fuerza. La actividad de Foundry aplica una punta a cada objetivo seleccionado, hasta tres objetivos. Si repartes más de una punta contra la misma criatura, el sistema no distribuye esos impactos por separado: el DM debe aplicar manualmente cada daño adicional. Al aumentar el grado, obtienes una punta más por cada mejora indicada. La ficha incluye el efecto Brecha cuando se aplica el daño.",
  "fuego-soplo": "Como acción, lanzas un cono de fuego de 3 m. Foundry coloca la plantilla y pide una salvación de Destreza a cada criatura alcanzada, excepto a ti. Si una criatura falla, recibe 1d6 de daño de fuego; si tiene éxito, no recibe daño. Los dados aumentan en los niveles 5, 11 y 17.",
  "agua-cortina": "Cuando un ataque con tirada está a punto de impactarte, puedes usar tu reacción Verbe para obtener +3 a la CA contra ese ataque. Si la activas al recibir daño de fuego, te mojas y obtienes resistencia al daño de fuego durante la duración de la técnica. No protege contra áreas ni salvaciones. El módulo ofrece esta reacción genérica y cobra su coste de 2 Verbe y la reacción del combate, pero no aplica el +3 a la CA ni la resistencia automáticamente: el DM debe resolverlos en el ataque correspondiente.",
  "tierra-escudo": "Cuando un ataque con tirada está a punto de impactarte, puedes usar esta reacción para obtener +5 a la CA contra ese ataque. A cambio, tu velocidad pasa a 0 hasta el inicio de tu próximo turno. No protege contra áreas ni sustituye una salvación. El módulo ofrece la reacción y cobra su coste de Verbe y la reacción correspondiente, pero no aplica el +5 CA ni la velocidad 0 automáticamente: el DM resuelve ambos efectos.",
  "tierra-pozo": "Como acción, eliges una criatura Grande o menor que puedas ver a 18 m o menos; hace una salvación de Destreza contra tu CD. Si falla, recibe 1d6 de daño contundente por la caída y queda Derribada; la actividad aplica ambos resultados. Si tiene éxito, evita caer y no recibe daño. Foundry no crea el pozo de 3 m ni calcula la trepada para salir: el DM representa el hueco y resuelve el movimiento necesario.",
  "rastro-leer": "Cuando una criatura a 18 m o menos que puedas ver utiliza una técnica del Verbe, puedes identificar su nombre, grado y naturaleza. Si durante este mismo turno participas en un choque contra esa técnica, tienes ventaja en la tirada de Control que resuelve el choque. Esta reacción no revela técnicas que no puedas ver.",
  "cuerpo-aguantar": "Cuando recibes daño contundente, cortante o perforante, puedes reducir ese único daño en 2d8 + el mayor de tus modificadores de Fuerza o Destreza. Aplica la reducción antes de restar puntos de golpe; no reduce otros tipos de daño ni cancela estados o efectos secundarios. Al mejorar la técnica, añade 1d8 por cada grado adicional indicado. Consume tu reacción Verbe.",
  "sangre-eco": "El Eco tiene dos formas de manifestarse. Respuesta involuntaria: cuando caes a 0 puntos de golpe o ves que alguien a quien quieres está a punto de morir, el Eco puede activarse como reacción: te desplaza hasta 9 m a un espacio que puedas ver y puede llevar consigo a una criatura que toques. Si estabas a 0 puntos de golpe, vuelves a 1. Esta manifestación espontánea cuesta 1 nivel de Agotamiento y el breve instante que dura el Eco. Uso voluntario: una vez Despierto, puedes invocar el mismo desplazamiento cuando decidas y pagar el coste de Verbe indicado por la técnica; no necesitas esperar a caer a 0 puntos de golpe. En ambos casos necesitas un espacio de llegada válido y poder tocar a la criatura que llevas contigo.",
  "sello-alarma": "Dedicas 1 minuto a colocar un sello en un cubo de 6 m de lado, cuyo punto de origen esté a 9 m o menos de ti. Durante 8 horas, cuando una criatura que no hayas autorizado entra en el área, recibes una señal: te despierta si estás dormido o notas un pinchazo si estás despierto. Además, el intruso queda marcado por el sello y puedes conocer su dirección y distancia aproximada mientras permanezca dentro de 1,5 km, como ocurre con Marca menor.",
  "sello-peso": "Tocas un objeto o una criatura y multiplicas por diez su peso durante 1 minuto. Un objeto no hace salvación y queda afectado automáticamente. Una criatura hace una salvación de Fuerza contra tu CD; si falla, su peso se multiplica por diez, su velocidad se reduce a la mitad y no puede saltar ni volar. Puede repetir la salvación al final de cada uno de sus turnos; si tiene éxito, el efecto termina sobre ella. Si supera la primera salvación, evita el efecto.",
  "sello-cierre": "Tocas una puerta, un cofre o una ventana y la sellas durante 7 días. Tú y las personas que nombres al crear el sello podéis abrirla normalmente. Cualquier otra criatura debe superar una prueba de Control contra tu CD o romper físicamente el objeto para abrirlo. El sello no vuelve indestructible el objeto ni impide abrirlo por la fuerza.",
  "quietud-respirar": "Dedicas 1 hora a meditar y absorber Verbe del entorno. Recuperas una cantidad de Verbe igual a dos veces tu bonificador de competencia más tu modificador de Sabiduría. Después haces una salvación de Sabiduría contra CD 10 + el número de veces que hayas usado esta técnica hoy. Si fallas, ganas un nivel de Adopción o una marca de lo salvaje, según determine el DM. Cada uso del mismo día aumenta la dificultad.",
  "pulso-escuchar": "Durante 1 minuto, mientras mantengas la concentración, percibes a las criaturas que miras dentro de 9 m: conoces sus puntos de golpe actuales y sus estados exactos. Si además tocas a una criatura, sin gastar otra acción, conoces sus heridas persistentes (Malherido, Herida No Tratada y Secuelas), sus venenos y enfermedades, y si posee Verbe. No revela información que no pueda detectarse mediante el cuerpo o el Verbe.",
  "rayo-arco": "Como acción, haz un ataque a distancia contra una criatura a 9 m o menos. Si impactas, causas 2d12 de daño de relámpago, aplicas Cargado y Grieta (−2 a las salvaciones durante 1 minuto, hasta 3 acumulaciones) y mantienes el arco conectado durante 1 minuto mientras conserves la Concentración. En tus turnos posteriores puedes gastar una acción adicional para causarle 1d12 de daño de relámpago sin otra tirada, siempre que sea el mismo objetivo, siga a 9 m o menos y el arco continúe. Foundry resuelve el ataque, el daño inicial y los efectos vinculados, pero no ofrece una segunda actividad para la descarga de 1d12: el jugador/DM debe resolverla manualmente. El daño inicial aumenta en 1d12 por cada mejora indicada.",
  "fuego-aliento": "Como acción, lanzas un cono de fuego de 4,5 m desde ti; tú no eres un objetivo. Cada criatura alcanzada hace una salvación de Destreza contra tu CD de Verbe: si falla recibe 2d6 de fuego y si tiene éxito recibe la mitad. Al fallar, la ficha ofrece Ardiendo (1 asalto) y Brecha (−2 a la CA durante 1 minuto, hasta 3 acumulaciones). Ardiendo causa 1d6 al inicio del turno, pero ese daño periódico, apagar el fuego y prender objetos del entorno no se resuelven automáticamente: el DM los aplica. Cada grado adicional añade 1d6.",
  "fuego-humo": "Como acción, eliges un punto a 36 m o menos y creas una esfera de humo negro de 6 m de radio durante 10 minutos, mientras mantengas la Concentración. El humo oscurece mucho la zona y un viento fuerte lo dispersa. Foundry muestra la utilidad, pero no crea humo, bloquea visión ni cambia la iluminación por sí solo: el DM representa la zona y decide sus efectos de visibilidad. Cada grado adicional aumenta el radio en 3 m.",
  "agua-chorro": "Como acción, haz un ataque a distancia contra una criatura a 9 m o menos. Si impactas, causas 1d8 de daño contundente; la actividad incluye el efecto Empapado durante 1 asalto, que concede resistencia al fuego y vulnerabilidad al relámpago. Foundry resuelve la tirada y el daño; confirma/aplica Empapado desde el efecto de la tarjeta. El daño aumenta un dado en los niveles 5, 11 y 17.",
  "agua-mano": "Como acción, manipulas hasta 1,5 m³ de agua a 9 m o menos: puedes moverla, darle forma, enfriarla, apagar un fuego pequeño o condensar un balde de agua limpia del aire. No crea un ataque ni afecta criaturas como objetivo. La actividad es una utilidad: Foundry no mueve el agua, no apaga el fuego ni coloca el recipiente; el jugador y el DM representan y resuelven el cambio en la escena.",
  "agua-ola": "Como acción, llenas un cubo de 4,5 m desde ti con una ola; tú quedas fuera del área. Cada criatura alcanzada hace una salvación de Fuerza: si falla recibe 2d8 de daño contundente, es empujada 3 m y queda Empapada; si tiene éxito recibe la mitad del daño y evita esos efectos. La tarjeta ofrece Empapado y Grieta (−2 a las salvaciones durante 1 minuto, hasta 3 acumulaciones) cuando falla. Foundry no desplaza el token ni apaga los fuegos abiertos: el DM resuelve esas dos consecuencias. Cada grado adicional añade 1d8.",
  "viento-filo": "Como acción, haz un ataque a distancia contra una criatura a 18 m o menos. Si impactas, causas 1d8 de daño cortante. El ataque ignora la media cobertura, pero no la cobertura de tres cuartos. Foundry resuelve la tirada y el daño normales; la excepción de media cobertura no está configurada en la actividad y debe aplicarse manualmente cuando corresponda. El daño aumenta un dado en los niveles 5, 11 y 17.",
  "viento-palmada": "Como acción, lanzas un cono de viento de 4,5 m desde ti; tú quedas fuera del área. Cada criatura alcanzada hace una salvación de Fuerza: si falla recibe 2d8 de daño de trueno, es empujada 4,5 m y queda Desequilibrada; si tiene éxito recibe la mitad del daño. Al fallar, la ficha ofrece Desequilibrado (1 asalto) y Brecha (−2 a la CA durante 1 minuto, hasta 3 acumulaciones). El sonido llega hasta 90 m. Foundry resuelve la plantilla, la salvación, el daño y los efectos de la tarjeta; el empujón y la propagación del sonido se resuelven en mesa. Cada grado adicional añade 1d8.",
  "tierra-guijarro": "Como acción, realiza un ataque contra una criatura a 18 m o menos. Si impacta, causa 1d8 de daño contundente y reduce su velocidad 3 m hasta el inicio de tu próximo turno. El daño aumenta un dado en los niveles 5, 11 y 17. Foundry resuelve el ataque y el daño, pero la actividad no aplica la reducción de velocidad: el DM la registra durante el tiempo indicado.",
  "tierra-barro": "Como acción, manipulas la tierra suelta de un cubo de 1,5 m a 9 m o menos durante hasta 1 hora: puedes cavar, crear un relieve o convertir el área en terreno difícil. La actividad marca el cubo, pero no excava ni modifica el mapa, los objetos o el coste de movimiento. El DM y el jugador representan el cambio; conserva el cubo de 1,5 m de la plantilla.",
  "rayo-chispazo": "Como acción, haz un ataque de toque contra una criatura. Si impactas, causas 1d8 de daño de relámpago; el daño aumenta un dado en los niveles 5, 11 y 17. La actividad resuelve el ataque y el daño, pero no concede ventaja contra armaduras metálicas ni impide las reacciones del objetivo hasta tu próximo turno: el DM aplica esas dos consecuencias cuando correspondan.",
  "rayo-aguja": "Como acción, haz un ataque a distancia contra una criatura a 18 m o menos. Si impactas, causas 1d8 de daño de relámpago; el daño aumenta un dado en los niveles 5, 11 y 17. La actividad resuelve el ataque y el daño, pero no descuenta el bonificador de CA de un escudo equipado: el DM ajusta manualmente la CA del objetivo cuando corresponda.",
  "rayo-carrera": "Como acción adicional, obtienes 9 m adicionales de movimiento durante este turno y tu movimiento no provoca ataques de oportunidad. La actividad no suma velocidad ni aplica el estado Desenganchado automáticamente. El jugador registra los 9 m; para que el control de movimiento del módulo respete la excepción, el DM puede aplicar el estado Desenganchado hasta el final del turno.",
  "velo-susurro": "Como acción, creas a 9 m o menos un sonido o una imagen quieta de hasta 1,5 m que dura 1 minuto. Una criatura puede descubrir el engaño con una prueba de Investigación contra tu CD; la imagen no resiste el contacto físico. En combate, la imagen puede servir para esconderte detrás como cobertura hasta que la descubran. Foundry no crea el sonido o la imagen, no detecta el contacto y no concede cobertura ni resuelve Investigación: el DM representa y adjudica esos efectos.",
  "velo-punzada": "Como acción, una criatura a 18 m o menos hace una salvación de Sabiduría contra tu CD. Si falla, recibe 1d6 de daño psíquico y resta 1d4 a su próxima salvación antes del final de tu próximo turno; el daño aumenta un dado en los niveles 5, 11 y 17. La actividad resuelve la salvación y el daño, pero no aplica el −1d4 a la próxima salvación. Fuera de combate puedes elegir no causar daño y darle desventaja en su próxima prueba de Percepción o Perspicacia durante el minuto siguiente; el DM registra esa alternativa.",
};
const IDS_REACCION_CONDICION_01 = {
  "sangre-eco": "Cuando caes a 0 puntos de golpe o ves que alguien a quien quieres está a punto de morir delante de ti.",
  "agua-cortina": "Cuando un ataque con tirada está a punto de impactarte o cuando recibes daño de fuego.",
  "tierra-escudo": "Cuando un ataque con tirada está a punto de impactarte.",
  "velo-paso-falso": "Cuando una criatura que te ve va a realizar un ataque contra ti.",
  "rastro-leer": "Cuando una criatura que puedes ver a 18 m o menos usa una técnica del Verbe.",
  "cuerpo-aguantar": "Cuando recibes daño contundente, cortante o perforante.",
  "mirada-aster-leer": "Cuando una criatura que puedes ver te ataca.",
  "velo-romper": "Cuando un efecto del Velo te afecta o al empezar tu turno si ya estás bajo uno."
};
const ACLARACIONES_NOVATO_31_40 = {
  "velo-romper": " El módulo ofrece la reacción Verbe y registra su coste, pero no detecta ni elimina el efecto del Velo automáticamente: el DM resuelve la prueba de Control contra la CD del efecto y termina sus consecuencias si se supera.",
  "velo-miedo": " Foundry resuelve la salvación y aplica Asustado al fallar. La huida de un animal o vigilante, la ventaja en Intimidación durante 10 minutos y cualquier repetición de salvación condicionada a la visibilidad se adjudican en mesa.",
  "velo-parpados": " La actividad aplica la primera salvación y la incapacitación inicial. No resuelve la segunda salvación al final del próximo turno ni convierte al objetivo en dormido si vuelve a fallar; tampoco gestiona por sí sola que el daño o una acción de un aliado lo despierte. El DM aplica esa secuencia.",
  "velo-imagen": " Foundry muestra el área y la utilidad, pero no crea la imagen, no bloquea línea de visión ni concede cobertura u ocultación automáticamente. El DM representa la ilusión y adjudica contacto físico, Investigación y qué criaturas creen verla.",
  "velo-amigo": " La condición Hechizado se mantiene durante la hora completa de la técnica. El módulo no aplica por sí solo la ventaja en pruebas de Carisma ni decide la conducta del objetivo; el DM aplica esas consecuencias de la condición.",
  "velo-paso-falso": " El módulo ofrece la reacción Verbe y paga su coste, pero no impone desventaja al ataque que la activa ni aplica las ventajas fuera de combate. El DM ajusta ese ataque y adjudica las pruebas de Juego de manos o Sigilo.",
  "cuerpo-golpe-hondo": " Foundry reconoce el dado adicional del próximo golpe cuerpo a cuerpo y lo añade al siguiente ataque compatible; el bono se consume al impactar. El desplazamiento, derribo u otra consecuencia que dependa del texto se resuelve aparte si no aparece como efecto de la actividad.",
  "cuerpo-impulso": " La actividad no modifica automáticamente la distancia de salto, la elevación del token ni el daño por caída. El jugador y el DM aplican el salto mejorado y la reducción de caída en la escena.",
  "cuerpo-postura": " No se aplica un efecto global de ventaja a todas las pruebas para resistir ser Derribado, empujado o apresado. El jugador avisa al DM cuando se da uno de esos disparadores y el DM concede la ventaja indicada.",
  "cuerpo-martillo": " Foundry reconoce el daño adicional del próximo golpe cuerpo a cuerpo y lo añade al siguiente ataque compatible; se consume al impactar. La salvación de Fuerza del objetivo y el estado Derribado posterior no se resuelven automáticamente y deben adjudicarse al impactar."
};
/** Aplica solo aclaraciones de texto; no modifica actividades, efectos, costes ni requisitos. Idempotente. */
export function aplicarTextosClaros01(datos) {
  let revisadas = 0;
  const ramas = new Set();
  for (const t of datos?.tecnicas ?? []) {
    if (Number(t.g) > 1 || Number(t.g) < 0) continue;
    ramas.add(t.rama);
    let texto = TEXTOS_CLAROS_01[t.id] ?? String(t.texto ?? "");
    texto = texto.replaceAll(
      "Pega poco a propósito: lo que importa es la debilidad que deja.",
      "El daño es secundario: el efecto principal es la debilidad que deja, descrita a continuación."
    );
    const anexo = ACLARACIONES_NOVATO_31_40[t.id];
    if (anexo && !texto.includes(anexo)) texto = `${texto.trim()}${anexo}`;
    if (texto !== t.texto) {
      t.texto = texto;
      t.e = texto;
      if (Object.hasOwn(t, "textoJ")) t.textoJ = texto;
      revisadas++;
    }
  }
  return { revisadas, ramas: ramas.size };
}
/** Aclara la dote Aliento III según el gancho real: el modificador solo se suma cuando es positivo. */
export function aplicarTextosDotesVerbe(datos) {
  const dotes = Array.isArray(datos) ? datos : (datos?.dotes ?? []);
  const porId = new Map(dotes.filter(d => d?.id).map(d => [d.id, d]));
  let revisadas = 0;
  const aliento = porId.get("innato-aliento-3");
  const textoAliento = "Cuando gastas un Dado de Golpe para recuperar puntos de golpe, añades a esa curación tu modificador de la característica de Control del Verbe, pero solo si es positivo. Si el modificador es 0 o negativo, añades 0: nunca reduce la curación del Dado de Golpe.";
  if (aliento && aliento.texto !== textoAliento) {
    aliento.texto = textoAliento;
    if (Object.hasOwn(aliento, "textoJ")) aliento.textoJ = textoAliento;
    if (Object.hasOwn(aliento, "e")) aliento.e = textoAliento;
    revisadas++;
  }
  const automatizacion = {
    "innato-paso-2": "Parcialmente automática: el Active Effect añade +3 m a tu velocidad de marcha. Caminar por paredes o sobre agua, sostenerte sobre agua en movimiento y no caer al recibir daño requieren adjudicación del DM.",
    "afinidad-natural": "Automática: a nivel 5 puedes subir tu primera naturaleza de Despierta a Entrenada pagando 2 Trazos sin maestro. La subida posterior a Maestra sigue requiriendo maestro y 4 Trazos.",
    "corazon-agua": "Parcialmente automática: el módulo añade 9 m de velocidad de nado y duplica la duración del estado Empapado que aplican tus técnicas. Respirar bajo el agua no se automatiza; el DM lo adjudica.",
    "corazon-fuego": "Manual: tus técnicas de fuego ignoran resistencia al fuego, pero no inmunidad. El módulo no modifica automáticamente la resistencia del objetivo; el DM aplica esta excepción al resolver el daño.",
    "corazon-rayo": "Parcialmente automática: el Active Effect añade +2 a iniciativa. Ignorar media cobertura con técnicas de rayo requiere adjudicación manual; el módulo no cambia automáticamente la cobertura."
  };
  for (const [id, texto] of Object.entries(automatizacion)) {
    const dote = porId.get(id);
    if (dote && dote.automatizacion !== texto) {
      dote.automatizacion = texto;
      revisadas++;
    }
  }
  return { revisadas };
}

/** Corrige el objetivo ficticio de Mano de agua: manipula agua/escena, no una criatura. Idempotente. */
export function corregirTargetsUtilidadVerbe(datos) {
  const t = (datos?.tecnicas ?? []).find(x => x?.id === "agua-mano");
  const a = t?.item?.system?.target?.affects;
  if (!a) return { revisadas: 0 };
  const cambio = a.type !== "" || a.count !== "" || a.special !== "";
  if (!cambio) return { revisadas: 0 };
  a.type = "";
  a.count = "";
  a.special = "";
  const motivo = "3.92.18: se elimina el objetivo de criatura; Mano de agua manipula un volumen de agua y no selecciona una criatura.";
  t.cambios = [...new Set([...(t.cambios ?? []), motivo])];
  return { revisadas: 1 };
}

/** Pozo: añade el daño fijo de caída que faltaba en la actividad de salvación. Idempotente. */
export function corregirDanoPozoVerbe(datos) {
  const t = (datos?.tecnicas ?? []).find(x => x?.id === "tierra-pozo");
  const actividad = Object.values(t?.item?.system?.activities ?? {}).find(a => a?.type === "save");
  if (!actividad) return { revisadas: 0 };
  const dano = actividad.damage ??= { onSave: "none", parts: [] };
  dano.parts ??= [];
  const tiene = dano.parts.some(p => Number(p.number) === 1 && Number(p.denomination) === 6 && (p.types ?? []).includes("bludgeoning"));
  if (dano.onSave === "none" && tiene) return { revisadas: 0 };
  dano.onSave = "none";
  if (!tiene) dano.parts.push({ number: 1, denomination: 6, bonus: "", types: ["bludgeoning"], custom: { enabled: false, formula: "" }, scaling: { mode: "", number: 0, formula: "" } });
  const motivo = "3.92.18: Pozo incorpora 1d6 contundente en la actividad de salvación, solo cuando falla; la ficha ya describía ese daño de caída.";
  t.cambios = [...new Set([...(t.cambios ?? []), motivo])];
  return { revisadas: 1 };
}

/** Reescribe efectos confusos y explicita disparadores de reacción sin cambiar los requisitos de acceso. Idempotente. */
export function auditarTecnicasGrado01(datos) {
  const resultado = aplicarTextosClaros01(datos);
  for (const t of datos?.tecnicas ?? []) {
    if (Number(t.g) > 1 || Number(t.g) < 0) continue;
    const condicion = IDS_REACCION_CONDICION_01[t.id];
    if (t.t === "R" || t.item?.system?.activation?.type === "reaction") {
      const sistema = t.item?.system;
      if (sistema?.activation) {
        sistema.activation.type = "reaction";
        const actual = String(sistema.activation.condition ?? "").trim();
        const clara = condicion ?? (/^(?:Reacción\.?\s*)?Cuando\b/i.test(actual) ? actual.replace(/^Reacción\.?\s*/i, "") : null);
        if (clara) sistema.activation.condition = clara;
        else if (!actual || /^Reacción\.?$/i.test(actual)) {
          const inicio = String(t.texto ?? "").match(/(?:^|\s)(Cuando|Al)\s+[^.!?]+[.!?]?/i)?.[0]?.trim();
          sistema.activation.condition = inicio ?? "Cuando se cumpla el disparador descrito en el efecto de esta técnica.";
        }
      }
      if (t.item?.flags?.["ecos-frontera"]?.verbe) t.item.flags["ecos-frontera"].verbe.t = "R";
    }
  }
  return resultado;
}

/* ---------- 3.89 · Reacciones de las ramas sin defensa propia ---------- */
const REACCIONES_RANGO_01 = [
  {
    id: "sello-resguardo", nombre: "Sello de resguardo", rama: "sello", requisito: "Marca menor",
    texto: "Cuando un ataque con tirada que ves te va a impactar, el sello que grabaste con Marca menor en tu ropa o armadura desvía el golpe: obtienes +2 a la CA contra ese ataque. La pieza debe llevar tu marca antes de que se declare el ataque. Consume tu reacción Verbe; solo protege contra ese ataque y no se acumula con otra reacción defensiva."
  },
  {
    id: "pulso-amortiguador", nombre: "Pulso amortiguador", rama: "pulso", requisito: "Control fino del Verbe",
    texto: "Cuando un ataque te impacta y vas a recibir su daño, haces que tu cuerpo absorba parte del golpe: reduce ese daño en 1d8 + tu modificador de Constitución (mínimo 0). Aplica la reducción antes de restar puntos de vida. Solo reduce el daño del ataque que activó la reacción; no cura, no estabiliza y no elimina estados ni efectos adicionales. Consume tu reacción Verbe."
  },
  {
    id: "umbral-paso-fugaz", nombre: "Paso fugaz", rama: "umbral", requisito: null,
    texto: "Cuando una criatura que ves va a impactarte con un ataque, después de conocer la tirada y antes de aplicar el daño, pliegas el espacio y te desplazas hasta 1,5 m a un espacio libre que puedas ver. El atacante debe repetir la tirada de ataque con desventaja y quedarse con el menor resultado. El movimiento no gasta tu movimiento ni provoca ataques de oportunidad. No atraviesas paredes, criaturas ni espacios ocupados. Si el nuevo lugar hace que el atacante ya no pueda alcanzarte o verte, el DM puede declarar que el ataque falla; de lo contrario, resuelve el ataque con la nueva tirada. Consume tu reacción Verbe."
  },
  {
    id: "vasija-manto-huesped", nombre: "Manto del huésped", rama: "vasija", requisito: "Una bestia vinculada",
    texto: "Cuando un ataque te impacta, tu huésped interior cubre tu cuerpo y te concede puntos de golpe temporales iguales a 1d6 + tu bonificador de competencia. Recíbelos antes de aplicar el daño del ataque. Los puntos temporales no se suman a otros: conserva los que ya tengas si son mayores. Duran hasta el inicio de tu próximo turno. Consume tu reacción Verbe y requiere que tu bestia vinculada coopere."
  }
];
const copiarDato = valor => typeof structuredClone === "function" ? structuredClone(valor) : JSON.parse(JSON.stringify(valor));
const idCatalogo = valor => {
  let a = 2166136261, b = 2246822519;
  for (const c of String(valor)) { const n = c.charCodeAt(0); a = Math.imul(a ^ n, 16777619); b = Math.imul(b ^ n, 3266489917); }
  return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
};
const escaparCatalogo = valor => String(valor ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/** Añade en tiempo de carga las cuatro reacciones de grado 1 que completan las ramas sin una reacción propia. Es idempotente. */
export function agregarReaccionesRango01(datos) {
  if (!Array.isArray(datos?.tecnicas)) return 0;
  const base = datos.tecnicas.find(t => t.id === "pacto-guardian") ?? datos.tecnicas.find(t => t.t === "R");
  if (!base?.item?.system?.activities) return 0;
  const ids = new Set(datos.tecnicas.map(t => t.id));
  let agregadas = 0;
  for (const spec of REACCIONES_RANGO_01) {
    if (ids.has(spec.id)) continue;
    const ramaBase = datos.tecnicas.find(t => t.rama === spec.rama);
    const t = copiarDato(base);
    const acceso = spec.rama === "vasija" ? { vasija: true } : {};
    Object.assign(t, {
      id: spec.id, n: spec.nombre, rama: spec.rama, sec: spec.rama, g: 1, t: "R", alc: "yo", dur: spec.rama === "vasija" ? "1 asalto" : "inst.",
      comp: "G", nat: null, area: null, tir: null, dmg: null, mitad: false, sube: null, rara: false,
      req: spec.requisito, previa: null, incl: false, grupo: null, trazos: 2, costo: 2, veces: 1,
      texto: spec.texto, e: spec.texto, textoJ: spec.texto, alias: [spec.nombre], acceso, soloDM: false,
      contra: false, nivelMin: 1, obtencion: { nivel: 1, etapa: 0, rama: spec.rama },
      uso: "Reacción · sobre ti", usoL: "Reacción · sobre ti · consume tu reacción Verbe",
      automatizacion: spec.rama === "sello"
        ? "El módulo ofrece esta reacción al recibir un ataque. El bono de +2 a la CA se aplica durante la resolución de ese ataque."
        : "El módulo ofrece esta reacción al recibir un ataque; el jugador y el DM aplican manualmente el efecto descrito antes de resolver el daño o después del fallo, según su disparador.",
      intenciones: ["proteger"]
    });
    const item = t.item;
    // Cada actor Item y cada actividad/efecto necesita su propio ID: no reutilizar los del clon base.
    item._id = idCatalogo(`${spec.id}:item`);
    const actividadesNuevas = {};
    for (const [i, actividad] of Object.values(item.system.activities ?? {}).entries()) {
      const aid = idCatalogo(`${spec.id}:activity:${i}`);
      actividad._id = aid;
      actividad.name = spec.nombre;
      actividad.type = "utility";
      actividad.effects = [];
      actividadesNuevas[aid] = actividad;
    }
    item.system.activities = actividadesNuevas;
    for (const [i, efecto] of (item.effects ?? []).entries()) efecto._id = idCatalogo(`${spec.id}:effect:${i}`);
    item.name = spec.nombre;
    item.system.identifier = spec.id;
    item.system.level = 1;
    item.system.school = ramaBase?.item?.system?.school ?? item.system.school;
    item.system.activation = {
      type: "reaction", value: 1,
      condition: spec.rama === "sello" ? "Cuando un ataque que ves te va a impactar y llevas tu Marca menor en la pieza de equipo."
        : spec.rama === "pulso" ? "Cuando un ataque te impacta y vas a recibir daño."
        : spec.rama === "umbral" ? "Cuando una criatura que ves va a impactarte con un ataque, después de la tirada y antes de aplicar el daño."
        : "Cuando un ataque te impacta."
    };
    item.system.duration = spec.rama === "vasija" ? { units: "round", value: 1 } : { units: "inst", value: null, special: "" };
    item.system.range = { units: "self", value: null, special: "" };
    item.system.target = { affects: { choice: false, count: "1", type: "self", special: "" }, template: {} };
    item.system.description.value = `<div class="ev-lectura"><h3>Qué hace</h3><p>${escaparCatalogo(spec.texto)}</p><h3>Cómo se usa</h3><p>Se activa fuera de tu turno, cuando se cumple el disparador. Consume tu reacción Verbe de la ronda y no tu reacción de D&amp;D.</p><h3>Qué cuesta</h3><p>Aprenderla cuesta 2 Trazos. El panel calcula el coste de Verbe al usarla según el grado y los ajustes de tu personaje.</p></div>`;
    // Sello de resguardo usa el flujo nativo de defensas: el bono se aplica antes de la comprobación de impacto de Midi-QOL.
    item.effects = [];
    if (spec.rama === "sello") {
      (datos.defensas ??= {})[spec.id] = {
        tipo: "ca", ca: 2,
        texto: "Obtienes +2 a la CA contra el ataque que activa la reacción.",
        aviso: "Debes llevar Marca menor en la pieza de equipo antes de que se declare el ataque."
      };
    }
    const meta = item.flags?.["ecos-frontera"]?.verbe;
    if (meta) Object.assign(meta, {
      id: spec.id, rama: spec.rama, sec: spec.rama, g: 1, nat: null, rara: false,
      req: spec.requisito, incl: false, grupo: null, sube: null, veces: 1,
      usa: "verbe", acceso, contra: false, obtencion: { nivel: 1, etapa: 0, rama: spec.rama }
    });
    ids.add(spec.id);
    datos.tecnicas.push(t);
    agregadas++;
  }
  return agregadas;
}

/* ---------- Naturaleza por dado ---------- */
/** La naturaleza que sale con un dado sobre la lista de las que quedan. `tirada` va de 1 a lista.length. */
export function naturalezaPorDado(lista, tirada) {
  const i = Math.trunc(Number(tirada)) - 1;
  return lista[Math.max(0, Math.min(lista.length - 1, i))] ?? null;
}

/* ---------- 4. Reserva y Constitución ---------- */
/** Lo que la Constitución suma a la reserva: su modificador por nivel, como los PG (sin bajar de 0 en total). */
export const reservaPorCon = (modCon, nivel) => Math.trunc(Number(modCon) || 0) * Math.max(1, Math.trunc(Number(nivel) || 1));
/**
 * Recuperación en un Descanso Largo (3.28, pedido del autor: la Constitución pesa más y llenarse tarda varios días):
 * el 15 % de la reserva más el modificador de Constitución por cada dos niveles (la mitad del nivel, hacia arriba).
 * Con CON +0 tarda de 5 a 7 días en llenarse; con CON +3, unos 3. Nunca menos de 1.
 */
export function recuperacionLargaCon(max, modCon, nivel, frac = 0.15) {
  const tramos = Math.max(1, Math.ceil((Math.max(1, Number(nivel) || 1)) / 2));
  return Math.max(1, Math.floor(Math.max(0, Number(max) || 0) * frac) + Math.trunc(Number(modCon) || 0) * tramos);
}
/** Cuántos descansos largos tarda en llenarse desde 0. */
export const diasParaLlenar = (max, rec) => (rec > 0 ? Math.ceil(Math.max(0, max) / rec) : Infinity);

/* ---------- 5. Acción Verbe ---------- */
/** Qué gasta una técnica según su tiempo: la acción Verbe, la reacción Verbe o nada (más de un turno). */
export function gastoVerbe(tiempo) {
  if (["R", "reaction"].includes(tiempo)) return "reaccion";
  if (["AA", "bonus"].includes(tiempo)) return "adicional";
  if (["A", "action"].includes(tiempo)) return "accion";
  return null;
}
/** El estado de la acción y la reacción Verbe en el turno. `combate` es {id, ronda, turno, actorEnTurno}. Puro. */
export function economiaVerbe(e, combate) {
  const t = e?.turnoVerbe ?? {};
  const mismo = !!combate && t.combate === combate.id && t.ronda === combate.ronda;
  const mismoTurno = mismo && t.turno === combate.turno;
  return { accion: !!(mismoTurno && t.accion), reaccion: !!(mismo && t.reaccion), enCombate: !!combate };
}
export const TIEMPOS_EXPLICADOS = {
  A: ["Acción Verbe", "Usa tu acción Verbe del turno: no gasta tu Acción de D&D. Una por turno."],
  AA: ["Acción adicional Verbe", "Usa tu acción adicional Verbe del turno: no gasta tu Acción adicional de D&D ni tu acción Verbe. Una por turno."],
  R: ["Reacción Verbe", "Una por ronda y aparte de tu Reacción de D&D. Responde a algo que pasa fuera de tu turno: las técnicas de reacción (Sustitución, Liberar el Velo…) la gastan, y con ella transformas en reacción una técnica de acción o de acción adicional para lanzarla contra la que viene y generar un choque de técnicas."],
  "1 min": ["1 minuto", "Fuera del turno: no cabe en un combate de 6 segundos."],
  "10 min": ["10 minutos", "Fuera de combate."],
  "1 h": ["1 hora", "Fuera de combate."],
  "8 h": ["8 horas", "Ritual largo."],
  "3 días": ["Ritual de 3 días", "Ritual: pide preparación y permiso del DM."]
};

/* ---------- 6. Técnicas de golpe: con tu arma, o el próximo golpe ---------- */
export const TIPO_DANO = { fuerza: "force", contundente: "bludgeoning", cortante: "slashing", perforante: "piercing", fuego: "fire", "frío": "cold", frio: "cold",
  rayo: "lightning", "relámpago": "lightning", relampago: "lightning", trueno: "thunder", "ácido": "acid", acido: "acid", veneno: "poison",
  "necrótico": "necrotic", necrotico: "necrotic", radiante: "radiant", "psíquico": "psychic", psiquico: "psychic" };
const DADO = "(\\d+)d(\\d+)";
const TIPO = `(${Object.keys(TIPO_DANO).join("|")})`;
/**
 * Lee del texto de una técnica si es un golpe con arma («Haces un ataque con un arma…») o si carga el próximo golpe
 * («Tu próximo golpe… suma 2d6 de fuerza»). Devuelve null si no es ninguna. Pura.
 * { modo: "ataque"|"siguiente", veces, arma: "cac"|"arma"|"arrojadiza"|"sinArmas"|"cacLigera", dado: {n,d,tipo}|null, niveles: [5,11,17]|null, sube: {n,d}|null, nota }
 */
export function golpeDeTexto(texto) {
  const t = String(texto ?? "");
  const sube = t.match(new RegExp(`Sube: \\+${DADO}`, "i"));
  const niveles = /Sube un dado en los niveles 5, 11 y 17|en el nivel 5, \d+d\d+ en el 11 y \d+d\d+ en el 17/i.test(t) ? [5, 11, 17] : null;
  const ataque = t.match(/^Haces (un|dos|tres) (?:ataques?|golpes?) (con un arma cuerpo a cuerpo o un golpe sin armas|con un arma arrojadiza|con un arma|sin armas|cuerpo a cuerpo)?/i)
    ?? t.match(/^Lanzas un arma (arrojadiza)[^:]*: haces (dos|tres) ataques/i)?.slice?.(0)?.map?.((x, i, a) => (i === 1 ? a[2] : i === 2 ? "con un arma arrojadiza" : x));
  if (ataque) {
    const veces = { un: 1, dos: 2, tres: 3 }[ataque[1].toLowerCase()] ?? 1;
    const como = (ataque[2] ?? "").toLowerCase();
    const arma = /arrojadiza/.test(como) ? "arrojadiza" : /golpe sin armas/.test(como) ? "cac" : /sin armas/.test(como) || /golpes sin armas/i.test(t) ? "sinArmas" : /cuerpo a cuerpo/.test(como) ? "cac" : "arma";
    const m = t.match(new RegExp(`Si impacta, suma ${DADO} de ${TIPO}`, "i"));
    const resto = m ? t.slice(m.index + m[0].length).replace(/\s*Sube:.*$/i, "").replace(/\s*Sube un dado.*$/i, "").replace(/\s*Pide:.*$/i, "").replace(/^[\s,.:y]+/, "").trim() : "";
    return { modo: "ataque", veces, arma, dado: m ? { n: Number(m[1]), d: Number(m[2]), tipo: TIPO_DANO[m[3].toLowerCase()] } : null, niveles, sube: sube ? { n: Number(sube[1]), d: Number(sube[2]) } : null, nota: resto };
  }
  const sig = t.match(/Tu próximo (golpe|ataque)( cuerpo a cuerpo o con arma ligera| cuerpo a cuerpo| con arma)?( que impacte)?( este turno| en el próximo minuto)?/i);
  if (!sig) {
    // Mientras dure la técnica: «tus golpes cuerpo a cuerpo suman 4d10 de fuerza».
    const dur = t.match(new RegExp(`tus (golpes|ataques)( cuerpo a cuerpo| con arma)? suman ${DADO} de ${TIPO}`, "i"));
    if (!dur) return null;
    return { modo: "durante", veces: 1, arma: /cuerpo a cuerpo/i.test(dur[2] ?? "") ? "cac" : "arma", dado: { n: Number(dur[3]), d: Number(dur[4]), tipo: TIPO_DANO[dur[5].toLowerCase()] }, niveles, sube: sube ? { n: Number(sube[1]), d: Number(sube[2]) } : null, nota: "" };
  }
  const como = (sig[2] ?? "").toLowerCase();
  const arma = /ligera/.test(como) ? "cacLigera" : /cuerpo a cuerpo/.test(como) ? "cac" : "arma";
  let dado = null;
  const suma = t.match(new RegExp(`suma ${DADO} de ${TIPO}`, "i"));
  if (suma) dado = { n: Number(suma[1]), d: Number(suma[2]), tipo: TIPO_DANO[suma[3].toLowerCase()] };
  else if (/suma (este|el) daño/i.test(t)) {
    const ini = t.match(new RegExp(`^${DADO} ${TIPO}`, "i"));
    if (ini) dado = { n: Number(ini[1]), d: Number(ini[2]), tipo: TIPO_DANO[ini[3].toLowerCase()] };
  }
  const resto = t.slice(sig.index + sig[0].length).replace(new RegExp(`^\\s*suma ${DADO} de ${TIPO}`, "i"), "").replace(/^\s*suma (este|el) daño( de \w+)?/i, "")
    .replace(/\s*Sube:.*$/i, "").replace(/\s*Sube un dado.*$/i, "").replace(/\s*Pide:.*$/i, "").replace(/^[\s,.:y]+/, "").trim();
  return { modo: "siguiente", veces: 1, arma, dado, niveles, sube: sube ? { n: Number(sube[1]), d: Number(sube[2]) } : null, turno: /este turno/i.test(sig[4] ?? "") || /este turno/i.test(t), nota: resto };
}
/** Los dados del golpe para este uso: los de nivel (5, 11, 17), los de grado usado por encima del base y los de más. Pura. */
export function dadosGolpe(g, { nivel = 1, gradosExtra = 0, extra = 0 } = {}) {
  if (!g?.dado) return null;
  let n = g.dado.n + (g.niveles ? g.niveles.filter(x => nivel >= x).length : 0) + Math.max(0, Number(extra) || 0);
  if (g.sube && g.sube.d === g.dado.d) n += Math.max(0, Number(gradosExtra) || 0) * g.sube.n;
  return { n, d: g.dado.d, tipo: g.dado.tipo, formula: `${n}d${g.dado.d}[${g.dado.tipo}]` };
}
/** ¿Esa arma sirve para el golpe? `arma` es un objeto con {melee, ranged, thrown, light, unarmed}. Pura. */
export function armaSirve(req, a) {
  if (req === "sinArmas") return !!a.unarmed;
  if (req === "cac") return !!(a.melee || a.unarmed);
  if (req === "cacLigera") return !!(a.melee || a.unarmed || a.light);
  if (req === "arrojadiza") return !!a.thrown;
  return true;
}


/* ---------- Talento innato de las trece ramas ---------- */
/** 10 es un talento corriente. Los personajes despertados antes de esta regla se migran a 10 sin repetir dados. */
export const TALENTO_NEUTRO = 10;
export const TALENTO_MAXIMO = 20;

/** El 1 natural se convierte en talento 0; el resto conserva el resultado del d20. */
export function talentoDesdeD20(resultado) {
  const n = Number(resultado);
  if (!Number.isInteger(n) || n < 1 || n > 20) throw new RangeError("El talento innato necesita un resultado entre 1 y 20.");
  return n === 1 ? 0 : n;
}

/** Garantiza una puntuación para cada rama del catálogo, incluso las cerradas. */
export function normalizarTalentos(actual = {}, ramas = []) {
  return Object.fromEntries(ramas.map(r => {
    const id = typeof r === "string" ? r : r?.id;
    if (!id) return null;
    const valor = Number(actual?.[id]);
    return [id, Number.isInteger(valor) && valor >= 0 && valor <= TALENTO_MAXIMO ? valor : TALENTO_NEUTRO];
  }).filter(Boolean));
}

export function talentoDeRama(talentos = {}, rama) {
  const valor = Number(talentos?.[rama]);
  return Number.isInteger(valor) && valor >= 0 && valor <= TALENTO_MAXIMO ? valor : TALENTO_NEUTRO;
}

/** Ajusta cualquier plan de aprendizaje: bajo talento tarda más; talento alto, menos. */
export function ajustarPlanPorTalento(plan, talento = TALENTO_NEUTRO) {
  const puntuacion = Number(talento);
  if (!Number.isInteger(puntuacion) || puntuacion < 0 || puntuacion > TALENTO_MAXIMO) {
    throw new RangeError("El talento debe estar entre 0 y 20.");
  }
  if (puntuacion === 0) return { ...plan, bloqueada: true, motivo: "Sacaste un 1: tu talento en esta rama es 0 y no puedes desarrollarla." };
  if (puntuacion === TALENTO_NEUTRO) return { ...plan };
  if (puntuacion === TALENTO_MAXIMO) return {
    ...plan, exitos: 1, cd: Math.max(10, Number(plan.cd) - 4), bloqueada: false, genio: true
  };
  const diferencia = TALENTO_NEUTRO - puntuacion;
  return {
    ...plan,
    exitos: Math.max(1, Number(plan.exitos) + diferencia),
    cd: Math.max(10, Math.min(20, Number(plan.cd) + Math.trunc(diferencia / 2))),
    bloqueada: false,
    genio: false
  };
}

/** Clasificación explícita de técnicas conocidas de Cuerpo. Las nuevas pueden usar meta.atributoCuerpo. */
const CUERPO_POR_FUERZA = new Set([
  "cuerpo-golpe-hondo", "cuerpo-martillo", "cuerpo-lluvia", "cuerpo-patada", "cuerpo-pleno",
  "cuerpo-terremoto", "cuerpo-ultimo", "cuerpo-codazo", "cuerpo-presa", "cuerpo-espiral",
  "cuerpo-golpe-lejano", "cuerpo-parte-montanas", "cuerpo-combo-leon", "cuerpo-combo-replicas",
  "cuerpo-loto-frontal", "cuerpo-loto-inverso", "cuerpo-pavo-alba", "cuerpo-tigre-mediodia",
  "cuerpo-elefante-ocaso", "cuerpo-noche-ultima", "cuerpo-arhat", "cuerpo-lariat-rayo",
  "cuerpo-palma-vacio", "cuerpo-doble-palma", "cuerpo-sesenta-cuatro", "cuerpo-ciento-veintiocho",
  "cuerpo-rotacion-palmas", "cuerpo-leones-gemelos", "cuerpo-palma-rompe", "cuerpo-expansion-parcial",
  "cuerpo-tanque-carne", "cuerpo-tanque-espinas", "cuerpo-bombardeo-mariposa", "cuerpo-dos-esferas",
  "cuerpo-mil-esferas", "cuerpo-peso-extremo", "cuerpo-vapor-presion", "cuerpo-rodilla-aliento",
  "cuerpo-patada-quiebre", "cuerpo-juntura", "vida-cuerpo-palma-estibador"
]);
const CUERPO_POR_DESTREZA = new Set([
  "cuerpo-impulso", "cuerpo-postura", "cuerpo-ligero", "cuerpo-veloz", "cuerpo-salto",
  "cuerpo-instinto", "cuerpo-cien-pasos", "cuerpo-sombra-danzante", "cuerpo-puno-ebrio",
  "cuerpo-sesenta-cuatro", "cuerpo-ciento-veintiocho", "cuerpo-rotacion-palmas",
  "cuerpo-nudos-libres", "cuerpo-cuerpo-flexible", "cuerpo-rostro-prestado", "cuerpo-peso-ligero",
  "cuerpo-ligereza-grupo", "cuerpo-escape", "cuerpo-palma-desvia", "cuerpo-chidori",
  "cuerpo-raikiri", "vida-cuerpo-paso-danzante"
]);
const CUERPO_POR_CONSTITUCION = new Set([
  "cuerpo-guardia", "cuerpo-aguantar", "cuerpo-cerrado", "cuerpo-guardian-cauces",
  "cuerpo-mariposa", "cuerpo-magma-coraza"
]);

/** La característica de una técnica de Cuerpo se determina por su función, nunca por la característica general del Verbe. */
export function caracteristicaTecnicaCuerpo(tec, actor = null) {
  const meta = tec?.item?.flags?.["ecos-frontera"]?.verbe ?? tec?.meta ?? {};
  const explicita = meta.atributoCuerpo ?? meta.usaCuerpo ?? meta.usa;
  if (["str", "dex", "con"].includes(explicita)) return explicita;
  const id = String(meta.id ?? tec?.id ?? "");
  if (explicita === "fisica" || id === "cuerpo-aguantar") {
    const str = Number(actor?.system?.abilities?.str?.mod) || 0;
    const dex = Number(actor?.system?.abilities?.dex?.mod) || 0;
    return dex > str ? "dex" : "str";
  }

  const actividades = Object.values(tec?.item?.system?.activities ?? {});
  if (actividades.some(a => a?.type === "attack" && a?.attack?.type?.value === "ranged")) return "dex";
  if (actividades.some(a => a?.type === "attack" && /fin/i.test(String(a?.attack?.trait ?? "")))) return "dex";

  if (CUERPO_POR_CONSTITUCION.has(id)) return "con";
  if (CUERPO_POR_DESTREZA.has(id)) return "dex";
  if (CUERPO_POR_FUERZA.has(id)) return "str";

  const texto = [id, tec?.n, tec?.nombre, tec?.texto, tec?.item?.system?.description?.value]
    .filter(Boolean).join(" ").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();

  // Constitución: aguantar, endurecer, cubrirse, recuperar postura o mantener el cuerpo activo.
  if (/aguant|resist|soport|endurec|coraza|proteg|absor|contener|sostener|fortalec|blind|inmovil|recibir dano|sin retroceder|armadura|regener|vitalidad|aliento/.test(texto)) return "con";
  // Destreza: velocidad, evasión, equilibrio, precisión, coordinación y movimientos técnicos.
  if (/esquiv|evas|acrob|salt|trep|veloz|rapidez|precis|punter|equilib|paso fugaz|desplaz|giro|voltereta|correr|agil|reflejo|danza|pirueta|flexible|nudo|sigilo|sombra/.test(texto)) return "dex";
  // Fuerza: golpes, agarres, empujes, embestidas y esfuerzo físico directo.
  return "str";
}
