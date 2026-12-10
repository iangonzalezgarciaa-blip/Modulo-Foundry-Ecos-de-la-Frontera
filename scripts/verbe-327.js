import { fichaLecturaHTML } from "./verbe-reading.js";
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
/** Kilómetros → pies con la misma escala interna del módulo (1,5 m = 5 ft). */
export function kilometrosAPies(km) {
  const v = Number(String(km).replace(",", "."));
  return Number.isFinite(v) ? metrosAPies(v * 1000) : km;
}
/** Centímetros → pies a una décima: conserva grosores pequeños sin convertirlos en un pie entero. */
export function centimetrosAPies(cm) {
  const v = Number(String(cm).replace(",", "."));
  return Number.isFinite(v) ? Math.round((v / 100 / 0.3) * 10) / 10 : cm;
}
/** Metros cuadrados → pies cuadrados usando la misma equivalencia lineal del módulo. */
export function metrosCuadradosAPiesCuadrados(m2) {
  const v = Number(String(m2).replace(",", "."));
  return Number.isFinite(v) ? Math.round((v / (0.3 * 0.3)) * 10) / 10 : m2;
}
const RE_CON_PIES = new RegExp("(^|[^\\w.,])" + NUM + "\\s?(?:km|kil[oó]metros?|m|metros?)\\s*\\(\\s*" + NUM + "\\s*(?:pies|ft)\\s*\\)", "gi");
const RE_KM = new RegExp("(^|[^\\w.,])" + NUM + "\\s?(?:km|kil[oó]metros?)(?![\\wáéíóúñ])", "gi");
const RE_M2 = new RegExp("(^|[^\\w.,])" + NUM + "\\s?(?:m²|m2|metros?\\s+cuadrados?)(?![\\wáéíóúñ])", "gi");
const RE_CM = new RegExp("(^|[^\\w.,])" + NUM + "\\s?(?:cm|cent[ií]metros?)(?![\\wáéíóúñ])", "gi");
const RE_M = new RegExp("(^|[^\\w.,])" + NUM + "\\s?(?:m|metros?)(?![\\wáéíóúñ²³])", "gi");
/** Distancias y dimensiones métricas → pies. Respeta las equivalencias ya escritas entre paréntesis. */
export function aPiesTexto(s) {
  if (typeof s !== "string" || !/\d\s?(?:km|kil[oó]metros?|m|metros?|cm|cent[ií]metros?)(?![\wáéíóúñ²³])|\d\s?(?:m²|m2|metros?\s+cuadrados?)/i.test(s)) return s;
  return s.replace(RE_CON_PIES, (_, antes, __, pies) => antes + pies + " ft")
    .replace(RE_M2, (_, antes, n) => antes + metrosCuadradosAPiesCuadrados(n) + " ft²")
    .replace(RE_KM, (_, antes, n) => antes + kilometrosAPies(n) + " ft")
    .replace(RE_CM, (_, antes, n) => antes + centimetrosAPies(n) + " ft")
    .replace(RE_M, (_, antes, n) => antes + metrosAPies(n) + " ft");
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
export function planEstudio(grado) {
  // 3.89: el aprendizaje exige una inversión real y escala con el grado.
  // Grado 0: 3 días buenos / CD 13. Grado 1: 5 / CD 14. Grado 7+: CD 20.
  // La CD se limita a 20 para que la dificultad crezca sin volver imposible la práctica.
  const g = Math.max(0, Math.floor(Number(grado) || 0));
  return { exitos: 3 + (2 * g), cd: 13 + Math.min(g, 7) };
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
const TEXTOS_CLAROS_01 = {
  "viento-paso": "Aumentas tu velocidad de movimiento en 3 m hasta el final del turno actual. La técnica no te desplaza por sí sola: añade esos 3 m a la distancia que puedes recorrer durante ese turno.",
  "viento-pies": "Aumentas tu velocidad de movimiento en 3 m hasta el final del turno actual y puedes saltar hasta el triple de tu distancia normal. La técnica no te desplaza por sí sola.",
  "cuerpo-lluvia": "Realizas dos ataques cuerpo a cuerpo sin armas. Cada golpe se resuelve con su propia tirada de ataque y daño; ambos forman parte de la misma acción de la técnica.",
  "pulso-sostener": "Como acción, toca a una criatura que esté a 0 puntos de golpe y estabilízala. La criatura deja de hacer salvaciones contra muerte mientras siga estable, salvo que vuelva a recibir daño. Esta técnica no le devuelve puntos de golpe.",
  "pulso-quitar-dolor": "Tocas a una criatura y amortiguas temporalmente los efectos de su agotamiento. Durante 1 hora, trata su nivel de Agotamiento como si fuera uno menor al calcular sus penalizaciones. No elimina el nivel real de Agotamiento, no cuenta como descanso y no cura otros estados.",
  "forma-mano": "Creas una mano de Verbe capaz de levantar, empujar, tirar o abrir objetos como lo haría una mano normal. Puede manipular un objeto suelto de hasta 5 kg situado a un máximo de 9 m de ti. La controlas con una acción adicional. No puede atacar, activar objetos mágicos ni realizar tareas que exijan más fuerza o precisión que una mano corriente.",
  "forma-replica": "Creas una copia ilusoria de ti que aparece a tu lado. Cuando una criatura te ataca con una tirada de ataque, tira 1d20: con un resultado de 11 o más, el ataque se dirige a la copia en vez de a ti. La copia tiene CA 10 + tu modificador de Destreza. Cuando el ataque se resuelve contra ella, la copia desaparece. No engaña a quien percibe el Verbe. Al mejorar la técnica puedes mantener copias adicionales, hasta el máximo indicado en su progresión.",
  "forma-transformacion": "Cambias tu aspecto para parecer otra persona de tu tamaño o un objeto de tamaño semejante. La transformación altera tu apariencia, no tu cuerpo ni tus capacidades: no concede las propiedades físicas del objeto ni las habilidades de la persona imitada. Una criatura que te toque o que supere una prueba de Investigación contra tu CD descubre el engaño.",
  "forma-tres-puntas": "Lanzas tres puntas de Verbe que alcanzan automáticamente a los objetivos que elijas dentro del alcance y que puedas ver; no haces tiradas de ataque. Elige de uno a tres objetivos. Cada punta causa 1d4 + 1 de daño de fuerza. Antes de resolver, decide si asignas las tres puntas a un objetivo, dos a uno y una a otro, o una a cada uno de tres objetivos. La actividad de la ficha aplica el daño conjunto a un solo objetivo; cuando repartas las puntas, el DM resuelve por separado los dados de daño de cada objetivo. Al aumentar el grado, obtienes una punta adicional por cada mejora indicada.",
  "fuego-soplo": "Cada criatura alcanzada hace una salvación de Destreza contra la CD de tu Verbe. Si falla, recibe 1d6 de daño de fuego; si tiene éxito, evita ese daño. Los dados aumentan en los niveles 5, 11 y 17.",
  "agua-cortina": "Cuando un ataque con tirada está a punto de impactarte, obtienes +3 a la CA contra ese ataque. Si la reacción se activa porque recibes daño de fuego, te mojas y obtienes resistencia al daño de fuego durante la duración de la técnica. El bono a la CA solo se aplica contra el ataque que activó la reacción; no reduce por sí mismo el daño de un área ni una salvación. Consume tu reacción Verbe.",
  "tierra-escudo": "Cuando un ataque con tirada está a punto de impactarte, obtienes +5 a la CA contra ese ataque. A cambio, tu velocidad pasa a ser 0 hasta el inicio de tu próximo turno: no puedes desplazarte voluntariamente durante ese tiempo. El bono no se aplica a daño de áreas ni sustituye una salvación. Consume tu reacción Verbe.",
  "tierra-pozo": "Eliges una criatura Grande o menor que puedas ver a 18 m o menos. Se abre bajo ella un pozo de 3 m y la criatura hace una salvación de Destreza contra tu CD. Si falla, cae al fondo, recibe 1d6 de daño contundente y queda Derribada. Para salir debe trepar los 3 m del pozo, gastando movimiento según corresponda. Si supera la salvación, evita caer.",
  "rastro-leer": "Cuando una criatura a 18 m o menos que puedas ver utiliza una técnica del Verbe, puedes identificar su nombre, grado y naturaleza. Si durante este mismo turno participas en un choque contra esa técnica, tienes ventaja en la tirada de Control que resuelve el choque. Esta reacción no revela técnicas que no puedas ver.",
  "cuerpo-aguantar": "Cuando recibes daño contundente, cortante o perforante, puedes reducir ese único daño en 2d8 + el mayor de tus modificadores de Fuerza o Destreza. Aplica la reducción antes de restar puntos de golpe; no reduce otros tipos de daño ni cancela estados o efectos secundarios. Al mejorar la técnica, añade 1d8 por cada grado adicional indicado. Consume tu reacción Verbe.",
  "sangre-eco": "El Eco tiene dos formas de manifestarse. Respuesta involuntaria: cuando caes a 0 puntos de golpe o ves que alguien a quien quieres está a punto de morir, el Eco puede activarse como reacción: te desplaza hasta 9 m a un espacio que puedas ver y puede llevar consigo a una criatura que toques. Si estabas a 0 puntos de golpe, vuelves a 1. Esta manifestación espontánea cuesta 1 nivel de Agotamiento y el breve instante que dura el Eco. Uso voluntario: una vez Despierto, puedes invocar el mismo desplazamiento cuando decidas y pagar el coste de Verbe indicado por la técnica; no necesitas esperar a caer a 0 puntos de golpe. En ambos casos necesitas un espacio de llegada válido y poder tocar a la criatura que llevas contigo.",
  "sello-alarma": "Dedicas 1 minuto a colocar un sello en un cubo de 6 m de lado, cuyo punto de origen esté a 9 m o menos de ti. Durante 8 horas, cuando una criatura que no hayas autorizado entra en el área, recibes una señal: te despierta si estás dormido o notas un pinchazo si estás despierto. Además, el intruso queda marcado por el sello y puedes conocer su dirección y distancia aproximada mientras permanezca dentro de 1,5 km, como ocurre con Marca menor.",
  "sello-regreso": "Te trasladas al instante junto a una Marca menor tuya y llevas contigo el equipo que portas. A grado 3, la actividad nativa muestra un alcance de 5000 ft. A grado 5 puedes llevar también a una criatura que toques. A grado 7, la regla de campaña elimina el límite de distancia, pero solo si el destino está en el mismo continente que tu origen. La actividad nativa no amplía su rango al elegir ese grado: si el destino supera los 5000 ft, el DM debe confirmar que la marca existe, que el destino está en el mismo continente y que hay un espacio libre, y resolver el traslado manualmente. No permite viajar entre continentes ni planos.",
  "sello-peso": "Tocas un objeto o una criatura y multiplicas por diez su peso durante 1 minuto. Un objeto no hace salvación y queda afectado automáticamente. Una criatura hace una salvación de Fuerza contra tu CD; si falla, su peso se multiplica por diez, su velocidad se reduce a la mitad y no puede saltar ni volar. Puede repetir la salvación al final de cada uno de sus turnos; si tiene éxito, el efecto termina sobre ella. Si supera la primera salvación, evita el efecto.",
  "sello-cierre": "Tocas una puerta, un cofre o una ventana y la sellas durante 7 días. Tú y las personas que nombres al crear el sello podéis abrirla normalmente. Cualquier otra criatura debe superar una prueba de Control contra tu CD o romper físicamente el objeto para abrirlo. El sello no vuelve indestructible el objeto ni impide abrirlo por la fuerza.",
  "quietud-respirar": "Dedicas 1 hora a meditar y absorber Verbe del entorno. Recuperas una cantidad de Verbe igual a dos veces tu bonificador de competencia más tu modificador de Sabiduría. Después haces una salvación de Sabiduría contra CD 10 + el número de veces que hayas usado esta técnica hoy. Si fallas, ganas un nivel de Adopción o una marca de lo salvaje, según determine el DM. Cada uso del mismo día aumenta la dificultad.",
  "pulso-escuchar": "Durante 1 minuto, mientras mantengas la concentración, percibes a las criaturas que miras dentro de 9 m: conoces sus puntos de golpe actuales y sus estados exactos. Si además tocas a una criatura, sin gastar otra acción, conoces sus heridas persistentes (Malherido, Herida No Tratada y Secuelas), sus venenos y enfermedades, y si posee Verbe. No revela información que no pueda detectarse mediante el cuerpo o el Verbe.",
  "rayo-arco": "Haz una tirada de ataque a distancia contra una criatura a 9 m o menos. Si impactas, causas 2d12 de daño de relámpago y mantienes un arco eléctrico conectado al objetivo durante 1 minuto, mientras conserves la concentración. En tus turnos posteriores puedes gastar una acción adicional para causarle 1d12 de daño de relámpago sin otra tirada de ataque, siempre que siga a 9 m o menos y el efecto continúe. El daño inicial aumenta en 1d12 por cada mejora indicada."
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
/** Reescribe efectos confusos y explicita disparadores de reacción sin cambiar los requisitos de acceso. Idempotente. */
export function auditarTecnicasGrado01(datos) {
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
    if (texto !== t.texto) {
      t.texto = texto;
      t.e = texto;
      if (Object.hasOwn(t, "textoJ")) t.textoJ = texto;
      revisadas++;
    }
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
  return { revisadas, ramas: ramas.size };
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
    item.system.description.value = fichaLecturaHTML(t);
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
    return { modo: "ataque", veces, arma, dado: m ? { n: Number(m[1]), d: Number(m[2]), tipo: TIPO_DANO[m[3].toLowerCase()] } : null, niveles, sube: sube ? { n: Number(sube[1]), d: Number(sube[2]) } : null, nota: "" };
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
