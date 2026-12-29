/**
 * Acciones de cualquiera (3.12, pedido del autor): lo que una persona común puede intentar, dentro y fuera del combate,
 * con las seis características. Todas las hojas reciben «Golpe sin armas» y seis rasgos («Acciones de Fuerza»,
 * «… de Destreza», etc.), cada uno con sus actividades de dnd5e. Si la clase ya trae algo mejor (un monje o un
 * pugilista con su golpe sin armas), manda lo de la clase.
 *
 * Las CD salen de la característica de quien actúa: 8 + modificador + competencia. Así, quien tiene 20 de Fuerza
 * derriba a más gente que quien tiene 10: son súper criaturas y las estadísticas pesan.
 *
 * Las definiciones y el HTML son puros (se prueban sin Foundry). `asegurarAccionesComunes` y los ganchos corren en Foundry.
 */
import { cambio } from "./compat.js";
import { limiteCategoriasTamanoManiobra, puedeManiobrarPorTamano } from "./dotes-habilidad.js";

const MOD = "ecos-frontera";
export const VERSION_ACCIONES = 14; // 14: las acciones propias sin alcance apuntan a uno mismo.
const DESPREVENIDO = "ecosDesprevenido";
const S = "systems/dnd5e/icons/svg/";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ACT = { action: "Acción", bonus: "Acción adicional", reaction: "Reacción", special: "Durante tu movimiento o fuera de combate" };
const NOMBRE_CAR = { str: "Fuerza", dex: "Destreza", con: "Constitución", int: "Inteligencia", wis: "Sabiduría", cha: "Carisma" };
const CORTO = { str: "FUE", dex: "DES", con: "CON", int: "INT", wis: "SAB", cha: "CAR" };

/** Id estable de 16 caracteres a partir de un texto (actividades y efectos no cambian de id entre versiones). */
export function idEstable(texto) {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let h = 2166136261 >>> 0;
  for (const c of String(texto)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let out = "";
  for (let i = 0; i < 16; i++) { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; out += abc[h % 62]; }
  return out;
}

/**
 * Las acciones. Cada una es una actividad de dnd5e:
 *  - save: el objetivo salva `salv` contra 8 + `cd` + competencia de quien actúa (las de D&D base), o contra 8 + el bono
 *    de la pericia `cdPericia` de quien actúa (la mejor si hay varias; 3.14): así cuentan la competencia y la Pericia doble.
 *  - check: quien actúa hace una prueba (`car` y `pericias`), con `cdFija` si la hay.
 *  - utility: se aplica `efecto` a uno mismo o a quien se marque.
 *  - heal: PG temporales.
 * `pf2e` es la acción equivalente de Pathfinder 2e (o null si en PF2e es una acción propia de Ecos).
 * `base` es el nombre de la regla del Manual del jugador (2024) cuando la acción ya existe en D&D: se resuelve igual que en
 * el Manual y Ecos solo le pone el botón. Sin `base`, la acción es de Ecos y se suma a lo del Manual sin quitar nada (3.14).
 */
export const ACCIONES = [
  { car: "str", acciones: [
    { id: "presa", nombre: "Presa", act: "action", tipo: "save", salv: ["str", "dex"], cd: "str", estado: "grappled", alcance: 5, pf2e: "Grapple", base: "Presa (Golpe sin armas)",
      texto: "Elige una criatura que esté a 5 ft de ti y que no sea más de una categoría de tamaño mayor. Necesitas una mano libre. En lugar de uno de tus ataques, intentas agarrarla: el objetivo hace una salvación de Fuerza o Destreza contra tu CD de Fuerza. Si falla la salvación, queda Agarrado y su velocidad pasa a 0. Puedes moverte arrastrándolo a la mitad de tu velocidad. Para liberarse, el objetivo debe usar su acción y superar una prueba de Atletismo o Acrobacias contra la misma CD." },
    { id: "derribar", nombre: "Empujón: derribar", act: "action", tipo: "save", salv: ["str", "dex"], cd: "str", estado: "prone", alcance: 5, pf2e: "Trip", base: "Empujón (Golpe sin armas)",
      texto: "Elige una criatura que esté a 5 ft de ti y que no sea más de una categoría de tamaño mayor. En lugar de uno de tus ataques, intentas derribarla. El objetivo hace una salvación de Fuerza o Destreza contra tu CD de Fuerza. Si falla la salvación, queda Derribado." },
    { id: "apartar", nombre: "Empujón: apartar", act: "action", tipo: "save", salv: ["str", "dex"], cd: "str", alcance: 5, pf2e: "Shove", base: "Empujón (Golpe sin armas)",
      texto: "Elige una criatura que esté a 5 ft de ti y que no sea más de una categoría de tamaño mayor. En lugar de uno de tus ataques, intentas apartarla. El objetivo hace una salvación de Fuerza o Destreza contra tu CD de Fuerza. Si falla la salvación, lo empujas 5 ft. Puedes usarlo para alejarlo de una puerta, apartarlo de un aliado o empujarlo hacia un peligro, si la posición lo permite." },
    { id: "lanzar", nombre: "Lanzar a quien sujetas", act: "action", tipo: "save", salv: ["str"], cd: "str", estado: "prone", dano: [1, 6, "bludgeoning"], alcance: 5, pf2e: null,
      texto: "Elige a una criatura que tengas Agarrada y que esté a 5 ft de ti. La arrojas hasta 10 ft (15 ft si tu Fuerza es 18 o más). El objetivo hace una salvación de Fuerza contra tu CD de Fuerza. Si falla la salvación, cae Derribado y recibe 1d6 de daño contundente. Al resolver el lanzamiento, la Presa termina, tanto si supera la salvación como si falla." },
    { id: "rompe-guardia", nombre: "Romper la guardia", act: "action", tipo: "save", salv: ["str", "con"], cdPericia: ["ath"], alcance: 5, pf2e: null,
      efecto: { nombre: "Brecha", img: "systems/dnd5e/icons/svg/statuses/bleeding.svg", statuses: ["ecosBrecha"], cambios: [["system.attributes.ac.bonus", "add", "-2"]], brechaImpacto: true },
      texto: "Elige una criatura a 5 ft de ti. Intentas abrir su defensa con una maniobra física de Fuerza; el objetivo hace una salvación de Fuerza o Constitución contra una CD basada en tu Atletismo. Si falla la salvación, recibe una Brecha: −2 a la CA. Se pueden acumular hasta 3 Brechas. La Brecha básica desaparece cuando el objetivo recibe el siguiente impacto, incluso si el atacante tiene Ataque Extra. Solo una dote que prolongue expresamente la Brecha aumenta esa duración. Esta maniobra no busca infligir daño: debilita la defensa para el siguiente golpe." },
    { id: "abrirse-paso", nombre: "Abrirse paso", act: "special", tipo: "save", salv: ["str"], cdPericia: ["ath"], alcance: 5, pf2e: null,
      texto: "Una vez por turno, durante tu movimiento, intentas cruzar el espacio de un enemigo. Si falla la salvación, pasas (cuenta como terreno difícil). Si es dos tamaños más pequeño que tú, además cae Derribado." },
    { id: "escapar", nombre: "Escapar o forzar", act: "action", tipo: "check", pericias: ["ath", "acr"], pf2e: "Escape / Force Open", base: "Escapar de una presa",
      texto: "Usa esta acción para liberarte de una criatura que te tenga Agarrado o para forzar un obstáculo. Para escapar de una Presa, haz una prueba de Atletismo o Acrobacias contra la CD de quien te sujeta, como indica el Manual. Para forzar una puerta, unos grilletes o unos barrotes, haz una prueba de Atletismo: como referencia, CD 15 para madera, 20 para madera reforzada o grilletes y 25 para barrotes. El DM puede ajustar la CD según el material y la dificultad." },
    { id: "descerrajar", nombre: "Descerrajar", act: "action", tipo: "check", pericias: ["ath"], cdFija: 15, pf2e: null,
      texto: "Haz una prueba de Atletismo para forzar una puerta, tapa, reja o mecanismo trabado. La CD habitual es 15; como referencia, puede subir a 20 para madera reforzada y a 25 para metal. El DM ajusta la dificultad según el tamaño, el material y las herramientas disponibles." },
    { id: "preparar-esfuerzo", nombre: "Preparar el esfuerzo", act: "bonus", tipo: "utility",
      efecto: { nombre: "Esfuerzo preparado", img: `${S}abilities/strength.svg`, cambios: [["system.skills.ath.bonuses.check", "add", "2"]], turnos: 1 },
      texto: "Tensas el cuerpo y preparas el siguiente esfuerzo: +2 a tus pruebas de Atletismo hasta el inicio de tu siguiente turno. Afecta trepar, forzar, sujetar o escapar; no mejora las salvaciones ni se acumula consigo misma." },
    { id: "asegurar-caida", nombre: "Asegurar a quien cae", act: "reaction", tipo: "check", pericias: ["ath"], alcance: 5, pf2e: null,
      texto: "Cuando una criatura a 5 ft cae o es empujada hacia un borde, usas tu reacción para intentar sujetarla. Necesitas una mano libre. Atletismo contra la CD del DM; con éxito, la frenas o la dejas colgando. Es una reacción común y no sustituye ninguna reacción de clase." },
    { id: "sujetar-aliado", nombre: "Sujetar a un aliado", act: "reaction", tipo: "check", pericias: ["ath"], alcance: 5, pf2e: null,
      texto: "Cuando un aliado a 5 ft va a ser desplazado a la fuerza (empujón, arrastre o retroceso), usas tu reacción y una mano libre. Atletismo contra la CD del efecto; con éxito reduces 5 ft el desplazamiento. No evita una caída que ya haya comenzado: para eso usa «Asegurar a quien cae»." }
  ] },
  { car: "dex", acciones: [
    { id: "zancadilla", nombre: "Zancadilla", act: "action", tipo: "save", salv: ["dex"], cdPericia: ["acr"], estado: "prone", alcance: 5, pf2e: "Trip",
      texto: "Elige una criatura que esté a 5 ft de ti y que no sea más de una categoría de tamaño mayor. Puedes intentar derribarla con el pie, un arma de asta o un látigo. El objetivo hace una salvación de Destreza contra tu CD basada en Acrobacias. Si falla la salvación, queda Derribado." },
    { id: "desarmar", nombre: "Desarmar", act: "action", tipo: "save", salv: ["str", "dex"], cdPericia: ["ath", "acr"], alcance: 5, pf2e: "Disarm",
      texto: "Elige una criatura a 5 ft de ti que sostenga un objeto y que no sea más de una categoría de tamaño mayor que tú. En lugar de uno de tus ataques, intentas desarmarla: el objetivo hace una salvación de Fuerza o Destreza contra tu CD basada en Atletismo o Acrobacias (la mejor de las dos). Si falla la salvación, suelta el objeto; cae a sus pies o llega a tu mano si la tienes libre. Si sostiene el arma con ambas manos, hace la salvación con ventaja." },
    { id: "esquivar", nombre: "Esquivar", act: "action", tipo: "utility", efecto: { nombre: "Esquivando", statuses: ["dodging"], img: `${S}statuses/dodging.svg` }, pf2e: null, base: "Esquivar",
      texto: "Hasta el inicio de tu siguiente turno, los ataques contra ti se hacen con desventaja si puedes ver al atacante y tienes ventaja en las salvaciones de Destreza. El efecto termina antes si quedas Incapacitado o tu velocidad llega a 0." },
    { id: "cubrirse", nombre: "Ponerse a cubierto", act: "bonus", tipo: "utility", efecto: { nombre: "A cubierto", statuses: ["coverThreeQuarters"], img: `${S}statuses/cover-three-quarters.svg` }, pf2e: "Take Cover",
      texto: "La cobertura del Manual sigue igual y no cuesta nada: detrás de una mesa o una esquina ya tienes cobertura media (+2 a la CA y a las salvaciones de Destreza). Esta acción es para cuando ya la tienes: te agachas y la pegas a ti, y pasa a cobertura de tres cuartos (+5) hasta el inicio de tu siguiente turno. El movimiento que te quede se reduce a la mitad. No suma con otra cobertura: vale la mejor." },
    { id: "voltereta", nombre: "Voltereta", act: "special", tipo: "save", salv: ["dex"], cdPericia: ["acr"], alcance: 5, pf2e: "Tumble Through",
      texto: "Una vez por turno, durante tu movimiento, cruzas por el espacio de un enemigo rodando o saltando. Si falla la salvación, pasas, y cruzar su espacio no le da un ataque de oportunidad. Salir de su alcance después sí se lo da, como en el Manual; para eso está Destrabarse." },
    { id: "birlar", nombre: "Birlar", act: "action", tipo: "save", salv: ["wis"], cdPericia: ["slt"], alcance: 5, pf2e: "Steal / Palm an Object",
      texto: "Elige una criatura que esté a 5 ft de ti. Intentas quitarle o dejarle un objeto pequeño que no tenga en la mano, como una bolsa, una llave o una carta. El objetivo hace una salvación de Sabiduría contra tu CD basada en Juego de manos. Si falla la salvación, no se da cuenta. Si supera la CD por 5 o más, te descubre." },
    { id: "polvo", nombre: "Polvo en los ojos", act: "action", tipo: "save", salv: ["con"], cd: "dex", alcance: 5,
      efecto: { nombre: "Polvo en los ojos", statuses: ["blinded"], img: `${S}statuses/blinded.svg` }, pf2e: null,
      texto: "Elige una criatura que esté a 5 ft de ti y arroja arena, ceniza o sal a sus ojos. El objetivo hace una salvación de Constitución contra tu CD de Destreza. Si falla la salvación, queda Cegado hasta el final de su próximo turno. Solo puedes usar esta maniobra una vez por combate contra cada criatura; el DM debe registrar los usos. El efecto puede terminar antes si la criatura usa Sacudirse." },
    { id: "apuntar", nombre: "Apuntar", act: "bonus", tipo: "utility", efecto: { nombre: "Apuntando", img: `${S}abilities/dexterity.svg`, cambios: [["system.bonuses.rwak.attack", "add", "2"]] }, pf2e: null,
      texto: "Solo si no te has movido este turno: +2 a tus ataques a distancia hasta el final del turno. Después tu velocidad es 0 hasta el final del turno. Si tu clase tiene Apuntar con firmeza (pícaro), esa es mejor: da ventaja." },
    { id: "guardia-cerrada", nombre: "Guardia cerrada", act: "bonus", tipo: "utility",
      efecto: { nombre: "Guardia cerrada", img: "systems/dnd5e/icons/svg/checked-shield.svg", cambios: [["system.attributes.ac.bonus", "add", "1"]], turnos: 1 },
      texto: "Cierras la postura y proteges los huecos: +1 a la CA hasta el inicio de tu siguiente turno. Para mantenerla no puedes moverte voluntariamente después de activarla; si te desplazas, retira el efecto. No se acumula con otra activación de Guardia cerrada." },
    { id: "interponerse", nombre: "Interponerse", act: "reaction", tipo: "utility", pf2e: null,
      texto: "Cuando una criatura amenaza a un aliado cercano, usas tu reacción y debes conservar movimiento suficiente para alcanzar una casilla libre adyacente a quien amenaza. El módulo calcula el espacio alcanzable de menor coste, te desplaza junto al atacante y descuenta ese movimiento. El aliado recibe +1 a la CA hasta el inicio de su siguiente turno. Si no tienes movimiento suficiente, no puedes interponerte. Protección e Intercepción conservan sus beneficios especializados." },
    { id: "cubrir-aliado", nombre: "Cubrir la retirada", act: "reaction", tipo: "utility", pf2e: null,
      texto: "Cuando un aliado cercano necesita escapar o protegerse, gastas tu reacción para permitirle elegir una ayuda: Desengancharse o Esquivar sin gastar su Acción ni su propia reacción. Desengancharse se conserva hasta que el aliado pueda usar su movimiento en su siguiente turno; Esquivar dura hasta el inicio de ese turno." },
    { id: "cambiar-objetivo-fijado", nombre: "Cambiar objetivo fijado", act: "reaction", tipo: "utility", pf2e: null,
      texto: "Cuando una criatura distinta de tu objetivo fijado te amenaza, puedes gastar tu reacción para cambiar tu atención hacia ella u otro enemigo visible. El token gira hacia el nuevo objetivo, que queda fijado hasta tu siguiente turno. Sin esta reacción, no puedes cambiar libremente el objetivo fijado durante el turno." },
    { id: "desviar-proyectil", nombre: "Defensa improvisada", act: "reaction", tipo: "utility",
      efecto: { nombre: "Defensa improvisada", img: "systems/dnd5e/icons/svg/checked-shield.svg", cambios: [["system.attributes.ac.bonus", "add", "1"]], turnos: 1 },
      texto: "Cuando una criatura que ves te ataca, usas tu reacción para cubrirte: +1 a tu CA hasta el inicio de tu siguiente turno. Debes poder reaccionar y no estar Incapacitado. No se acumula con otra reacción defensiva. Es una defensa básica; los conjuros y rasgos especializados conservan sus beneficios superiores." },
    { id: "aferrar-arma", nombre: "Aferrar el arma", act: "reaction", tipo: "utility",
      efecto: { nombre: "Arma aferrada", img: `${S}abilities/dexterity.svg`, cambios: [["system.abilities.str.bonuses.save", "add", "1"], ["system.abilities.dex.bonuses.save", "add", "1"]], turnos: 1 },
      texto: "Cuando una criatura intenta desarmarte, usas tu reacción para aferrar el arma: +1 a la salvación de Fuerza o Destreza contra ese intento. Aplica el efecto antes de tirar y retíralo tras esa salvación; no protege contra otros efectos." },
    { id: "afirmar-pie", nombre: "Afirmar el pie", act: "reaction", tipo: "check", pericias: ["acr", "ath"], alcance: 5, pf2e: null,
      texto: "Cuando un golpe o una maniobra intenta empujarte, arrastrarte o derribarte, usas tu reacción para afirmarte. Acrobacias o Atletismo contra la CD del efecto; con éxito reduces 5 ft el desplazamiento forzado o evitas quedar Derribado, según el caso." },
    { id: "atrapar-al-vuelo", nombre: "Atrapar al vuelo", act: "reaction", tipo: "check", pericias: ["slt"], alcance: 5, pf2e: null,
      texto: "Cuando un objeto pequeño o un arma cae al suelo a 5 ft de ti, intentas atraparlo antes de que toque el suelo o llegue a otras manos. Juego de manos; el DM fija la CD según tamaño, velocidad y distancia. No arrebata objetos que alguien aún sostiene." },
    { id: "equilibrio", nombre: "Mantener el equilibrio", act: "special", tipo: "check", pericias: ["acr"], pf2e: "Balance",
      texto: "Cruzas una superficie estrecha, resbaladiza o inestable, aterrizas de un salto o te mantienes sobre algo que se mueve. Acrobacias contra la CD del DM; durante el combate puede resolverse dentro del movimiento." },
    { id: "esconderse", nombre: "Esconderse", act: "action", tipo: "check", pericias: ["ste"], cdFija: 15, pf2e: "Hide / Sneak", base: "Esconderse",
      texto: "Solo puedes intentar esconderte si los enemigos no pueden verte directamente: necesitas oscuridad intensa, un área muy oscurecida o cobertura de tres cuartos o total. Haz una prueba de Sigilo contra CD 15. Si tienes éxito, quedas Escondido. Una criatura que quiera encontrarte debe buscarte y superar tu resultado de Sigilo con una prueba de Percepción." }
  ] },
  { car: "con", acciones: [
    { id: "aguantar", nombre: "Aguantar", act: "bonus", tipo: "utility",
      efecto: { nombre: "Aguantando", img: `${S}abilities/constitution.svg`, cambios: [["system.abilities.str.bonuses.save", "add", "2"], ["system.abilities.con.bonuses.save", "add", "2"]] }, pf2e: null,
      texto: "Te plantas y aprietas los dientes: +2 a las salvaciones de Fuerza y Constitución hasta el inicio de tu siguiente turno. Sirve contra Presa, Empujón, venenos y para no perder la concentración." },
    { id: "cerrar-garganta", nombre: "Cerrar la garganta", act: "reaction", tipo: "utility",
      efecto: { nombre: "Garganta cerrada", img: `${S}abilities/constitution.svg`, cambios: [["system.abilities.con.bonuses.save", "add", "1"]], turnos: 1 }, pf2e: null,
      texto: "Cuando ves venir humo, gas o un veneno inhalado, cierras la boca y contienes el aire: +1 a la siguiente salvación de Constitución contra ese efecto. No sirve contra venenos ingeridos, contacto ni efectos que ya te afectaron." },
    { id: "mantener-concentracion", nombre: "Mantener la concentración", act: "reaction", tipo: "utility",
      efecto: { nombre: "Concentración firme", img: "systems/dnd5e/icons/svg/abilities/constitution.svg", cambios: [["system.abilities.con.bonuses.save", "add", "1"]], turnos: 1 },
      texto: "Cuando recibes daño mientras mantienes un conjuro, usas tu reacción antes de la salvación de Concentración: +1 a esa salvación de Constitución. Retira el efecto después de resolverla; no mejora otras salvaciones de Constitución." },
    { id: "sacudirse", nombre: "Sacudirse", act: "action", tipo: "check", car: "con", pf2e: null,
      texto: "Haz una prueba de Constitución contra la misma CD del efecto que te cegó, ensordeció o envenenó. Si tienes éxito, terminas ese efecto no mágico. Puede servir, por ejemplo, para quitarte polvo de los ojos, recuperarte del humo o expulsar un veneno leve. No elimina efectos mágicos ni condiciones que no procedan de esos efectos." },
    { id: "contener-aliento", nombre: "Contener el aliento", act: "special", tipo: "utility", pf2e: null,
      texto: "Fuera de combate, aguantas la respiración durante 1 + tu modificador de Constitución minutos (mínimo 30 segundos). Si realizas una acción agotadora, el DM puede pedir una prueba de Constitución." },
    { id: "resistir", nombre: "Resistir", act: "special", tipo: "check", car: "con", pf2e: null,
      texto: "Fuera de combate, lo que el Manual ya pide: una marcha forzada (salvación de CON CD 10 + 1 por hora de más), el frío, el hambre o una noche en vela. Las consecuencias son las del Manual. Para lo que el Manual no cubre, el DM pone la CD." }
  ] },
  { car: "int", acciones: [
    { id: "evaluar", nombre: "Evaluar al enemigo", act: "action", tipo: "check", pericias: ["arc", "his", "nat", "rel"], pf2e: "Recall Knowledge", base: "Estudiar",
      texto: "Aplica la acción Estudiar del Manual a una criatura que puedas ver. Elige la pericia adecuada: Arcanos para constructos, elementales o aberraciones; Historia para humanoides y órdenes; Naturaleza para bestias, plantas o monstruosidades; Religión para no muertos, infernales o celestiales. La CD es 10 + el VD de la criatura, y aumenta en 5 si es única o rara. Si superas la prueba, el DM revela un dato: su salvación más débil, una resistencia, vulnerabilidad o inmunidad, o una capacidad destacada. Obtienes un dato adicional por cada 5 puntos que superes la CD. El DM no revela información que tu personaje no podría conocer." },
    { id: "identificar-conjuro", nombre: "Identificar conjuro", act: "reaction", tipo: "check", pericias: ["arc"], alcance: 60, cdFija: 15, pf2e: null,
      texto: "Cuando ves a una criatura lanzar un conjuro a 60 ft, intentas reconocerlo al instante: Arcanos contra CD 15 + nivel del conjuro. Con éxito conoces su nombre, escuela y objetivo evidente; con fallo solo sabes que es magia. No lo interrumpes ni sustituyes Contraconjuro." },
    { id: "leer-tecnica", nombre: "Leer una técnica", act: "reaction", tipo: "check", pericias: ["arc", "inv", "nat"], alcance: 60, pf2e: null,
      texto: "Cuando ves a una criatura a 60 ft usar una capacidad especial que no sea un conjuro, intentas leer su funcionamiento: Arcanos, Investigación o Naturaleza contra CD 10 + su VD (o CD 15 si no se conoce). Con éxito, el DM revela un dato observable: tipo de salvación, alcance, área/objetivos o una limitación evidente. No revela daño exacto, requisitos ocultos ni interrumpe la capacidad." },
    { id: "examinar-mecanismo", nombre: "Examinar mecanismo", act: "action", tipo: "check", pericias: ["inv"], pf2e: null,
      texto: "Examina una cerradura, trampa, palanca u otro mecanismo sin activarlo. Haz una prueba de Investigación contra la CD que determine el DM según su complejidad. Si tienes éxito, descubres cómo funciona y una forma plausible de desarmarlo o abrirlo. El éxito no lo desactiva automáticamente." },
    { id: "planear", nombre: "Planear", act: "special", tipo: "check", pericias: ["inv"], cdFija: 15, pf2e: null,
      texto: "Un minuto fuera de combate (o una acción en combate) para explicar un plan. Con Investigación CD 15, tú y tantos aliados que te escucharon como tu INT (mínimo 1) tienen «Según el plan»: una vez, +1d4 a una tirada que siga el plan. Si el plan se rompe, se pierde. Un fallo por 5 o más: el plan tiene un agujero que el DM conoce." },
    { id: "plan", nombre: "Según el plan", act: "special", tipo: "utility", efecto: { nombre: "Según el plan", img: `${S}abilities/intelligence.svg`, horas: 1 }, pf2e: null,
      texto: "Pon este efecto en quienes escucharon el plan (marca sus tokens). Cada uno, una vez, suma 1d4 a una tirada que siga el plan y luego se lo quita." },
    { id: "grieta", nombre: "Buscar la grieta", act: "action", tipo: "save", salv: ["wis", "int"], cdPericia: ["inv", "nat", "arc", "med"], alcance: 30, pf2e: null,
      efecto: { nombre: "Grieta", img: "systems/dnd5e/icons/svg/statuses/cursed.svg", statuses: ["ecosGrieta"], cambios: [["system.bonuses.abilities.save", "add", "-2"]], segundos: 6 },
      texto: "Elige una criatura que esté a un máximo de 30 ft y estudia sus movimientos para detectar un punto débil: cómo respira, qué protege o qué parece temer. El objetivo hace una salvación de Sabiduría o Inteligencia contra tu CD basada en la mejor de estas pericias: Investigación, Naturaleza, Arcanos o Medicina. Si falla la salvación, recibe Grieta: −2 a todas sus salvaciones hasta el final de tu siguiente turno. Una dote de ruptura del Verbe puede prolongar la duración a 1 minuto; hasta 3 Grietas pueden acumularse." },
    { id: "terreno", nombre: "Aprovechar el terreno", act: "action", tipo: "check", pericias: ["inv", "sur"], cdFija: 12, pf2e: null,
      texto: "Examina el entorno en busca de algo que puedas aprovechar: una lámpara, una cuesta, un tablón suelto o una cuerda. Haz una prueba de Investigación o Supervivencia contra CD 12. Si tienes éxito, el DM describe qué elemento puedes usar y te concede uno de estos beneficios: +2 a tu próximo ataque, o desventaja en la próxima salvación que haga una criatura contra tu siguiente Presa, Empujón o Zancadilla." }
  ] },
  { car: "wis", acciones: [
    { id: "buscar", nombre: "Buscar", act: "action", tipo: "check", pericias: ["prc", "ins", "med", "sur"], pf2e: "Seek", base: "Buscar",
      texto: "Usa la acción Buscar para localizar algo o interpretar señales. Según lo que investigues, haz una prueba de Percepción para descubrir a alguien escondido (enfrentada a su Sigilo), de Supervivencia para seguir huellas, de Perspicacia para detectar una mentira o de Medicina para evaluar a un herido. Examinar un objeto con detalle o deducir cómo funciona algo corresponde a Estudiar (Investigación). El DM determina la CD según lo que intentas descubrir." },
    { id: "vigilar-flanco", nombre: "Vigilar el flanco", act: "bonus", tipo: "utility",
      efecto: { nombre: "Atento al flanco", img: `${S}abilities/wisdom.svg`, cambios: [["system.skills.prc.bonuses.check", "add", "2"], ["system.skills.ins.bonuses.check", "add", "2"]], turnos: 1 },
      texto: "Dedicas tu acción adicional a observar los alrededores y leer intenciones: +2 a tus pruebas de Percepción y Perspicacia hasta el inicio de tu siguiente turno. No revela por sí sola criaturas que no puedas percibir." },
    { id: "advertir-aliado", nombre: "Advertir al aliado", act: "reaction", tipo: "utility", alcance: 30,
      efecto: { nombre: "Advertido", img: `${S}abilities/wisdom.svg`, cambios: [["system.abilities.dex.bonuses.save", "add", "1"]], turnos: 1 }, pf2e: null,
      texto: "Cuando ves que un aliado a 30 ft va a quedar dentro de una trampa o efecto de área, le gritas para que se cubra: +1 a su siguiente salvación de Destreza contra ese mismo efecto. No cambia su posición ni evita el área." },
    { id: "instinto-protector", nombre: "Instinto protector", act: "reaction", tipo: "utility", alcance: 30,
      efecto: { nombre: "Voluntad reforzada", img: `${S}abilities/wisdom.svg`, cambios: [["system.abilities.wis.bonuses.save", "add", "1"]], turnos: 1 },
      texto: "Cuando un aliado a 30 ft debe hacer una salvación de Sabiduría contra miedo, hechizo o control mental, lo animas a resistir: +1 a esa salvación. Aplica el efecto antes de tirar y retíralo después de resolverla." },
    { id: "orientarse", nombre: "Orientarse", act: "special", tipo: "check", pericias: ["sur"], pf2e: null,
      texto: "Fuera de combate, determinas el norte, reconoces hitos y mantienes el rumbo. Supervivencia contra la CD del terreno, clima y visibilidad; un fallo puede hacerte perder tiempo o tomar una ruta más difícil." },
    { id: "leer", nombre: "Leer al rival", act: "action", tipo: "save", salv: ["cha"], cdPericia: ["ins"], alcance: 30,
      efecto: { nombre: "Desprevenido", img: "systems/dnd5e/icons/svg/statuses/surprised.svg", statuses: [DESPREVENIDO] }, pf2e: null,
      texto: "Elige una criatura que esté a un máximo de 30 ft y observa su postura, sus pies y su respiración. El objetivo hace una salvación de Carisma contra tu CD basada en Perspicacia. Si falla la salvación, queda Desprevenido hasta el final de tu siguiente turno: los ataques contra él reciben +2. Además, el DM te indica qué parece prepararse para hacer en su próximo turno; no revela pensamientos ni intenciones que no sean observables." },
    { id: "ayudar", nombre: "Ayudar", act: "action", tipo: "utility", alcance: 5, pf2e: "Aid", base: "Ayudar",
      texto: "Elige a un aliado al que puedas ayudar. Si lo ayudas en un ataque, debe atacar a una criatura que esté a 5 ft de ti; ese próximo ataque tiene ventaja. También puedes darle ventaja en su próxima prueba de característica cuando tu ayuda sea pertinente y tengas la competencia necesaria. El beneficio debe usarse antes del inicio de tu siguiente turno." },
    { id: "serenarse", nombre: "Serenarse", act: "action", tipo: "check", car: "wis", pf2e: null,
      texto: "Si estás Asustado o Hechizado por un efecto que te permite repetir la salvación para terminarlo, puedes usar esta acción para intentarlo ahora, en vez de esperar al momento habitual. Repite la salvación original con un bonificador de +2 y usa la misma CD. Si el efecto no permite repetir la salvación, esta acción no lo elimina." }
  ] },
  { car: "cha", acciones: [
    { id: "desescalar", nombre: "Desescalar", act: "action", tipo: "check", pericias: ["per", "itm"], alcance: 30, pf2e: null,
      texto: "Intenta reducir la hostilidad de una criatura o conseguir una pausa antes de que una discusión termine en combate. Haz una prueba de Persuasión o Intimidación, según el enfoque que uses, contra la CD que fije el DM. Un éxito puede calmar la situación o abrir una oportunidad para hablar; no obliga a ceder a un enemigo fanático ni a una criatura bajo control mágico." },
    { id: "fintar", nombre: "Fintar", act: "bonus", tipo: "save", salv: ["wis"], cdPericia: ["dec"], alcance: 5,
      efecto: { nombre: "Desprevenido", img: "systems/dnd5e/icons/svg/statuses/surprised.svg", statuses: [DESPREVENIDO], turnos: 1 }, pf2e: "Feint",
      texto: "Un amago antes de golpear. Si falla la salvación, queda Desprevenido hasta el final de tu turno: todo ataque contra él suma +2. Si falla por 5 o más, tu próximo 20 contra él elige el efecto." },
    { id: "intimidar", nombre: "Intimidar", act: "action", tipo: "save", salv: ["wis"], cdPericia: ["itm"], alcance: 30,
      efecto: { nombre: "Intimidado", statuses: ["frightened"], img: `${S}statuses/frightened.svg` }, pf2e: "Demoralize",
      texto: "Elige una criatura que esté a un máximo de 30 ft e intenta intimidarla con una amenaza creíble. El objetivo hace una salvación de Sabiduría contra tu CD basada en Intimidación. Si falla la salvación, queda Asustado de ti hasta el final de su próximo turno. Si supera la salvación, no puede volver a ser afectado por tu acción Intimidar durante este combate." },
    { id: "provocar", nombre: "Provocar", act: "bonus", tipo: "save", salv: ["wis"], cdPericia: ["itm"], alcance: 30,
      efecto: { nombre: "Provocado", img: `${S}abilities/charisma.svg` }, pf2e: null,
      texto: "Te haces el blanco. Si falla la salvación, hasta el final de su próximo turno tiene desventaja en los ataques contra cualquiera que no seas tú." },
    { id: "distraer", nombre: "Distraer", act: "action", tipo: "save", salv: ["wis"], cdPericia: ["dec"], alcance: 30,
      efecto: { nombre: "Distraído", img: `${S}statuses/hiding.svg` }, pf2e: "Create a Diversion",
      texto: "Elige una criatura que esté a un máximo de 30 ft y crea una distracción: un ruido, un señuelo, un clon o un grito en otra dirección. El objetivo hace una salvación de Sabiduría contra tu CD basada en Engaño. Si falla la salvación, tu próximo ataque contra él, realizado antes del final de tu siguiente turno, tiene ventaja. Si los clones, las ilusiones o el humo lo confunden de forma convincente, hace la salvación con desventaja." },
    { id: "arengar", nombre: "Arengar", act: "action", tipo: "heal", temp: "1d4 + @abilities.cha.mod", alcance: 30, pf2e: null,
      texto: "Elige a un aliado que pueda oírte y que esté a un máximo de 30 ft. Lo animas con un grito o unas palabras de aliento: obtiene 1d4 + tu modificador de Carisma en puntos de golpe temporales. Puedes Arengar a cada aliado una vez por combate." },
    { id: "parlamentar", nombre: "Parlamentar", act: "action", tipo: "check", pericias: ["per", "dec", "itm", "prf"], pf2e: null, base: "Influir",
      texto: "Usa la acción Influir del Manual durante un combate para proponer una salida: rendirse, negociar o abandonar la lucha, por ejemplo. Haz una prueba de Persuasión, Engaño, Intimidación o Interpretación, según tu propuesta. La CD es 15 o la puntuación de Inteligencia del objetivo, la que sea mayor. El DM decide si la criatura está dispuesta a escucharte. Si tienes éxito, duda y no te ataca durante su próximo turno, siempre que tú tampoco la ataques antes de entonces." }
  ] }
];

const NOMBRE_ITEM = Object.fromEntries(ACCIONES.map(g => [g.car, `Acciones de ${NOMBRE_CAR[g.car]}`]));
export const ACCIONES_PLANAS = ACCIONES.flatMap(g => g.acciones.map(a => ({ ...a, grupo: g.car })));

/** Lo que se lee de una acción en una línea: «Acción · el objetivo salva FUE o DES contra tu CD de FUE». */
export function resumenAccion(a, grupo = a.grupo) {
  const partes = [ACT[a.act] ?? a.act];
  if (a.tipo === "save") partes.push(`el objetivo salva ${a.salv.map(x => CORTO[x]).join(" o ")} contra ${a.cdPericia ? `8 + tu ${a.cdPericia.map(p => PERICIAS[p] ?? p).join(" o tus ")}${a.cdPericia.length > 1 ? " (el mejor)" : ""}` : `8 + competencia + tu ${CORTO[a.cd]}`}`);
  if (a.tipo === "check") partes.push(`prueba de ${a.pericias?.length ? a.pericias.map(p => PERICIAS[p] ?? p).join(", ") : NOMBRE_CAR[a.car ?? grupo]}${a.cdFija ? ` CD ${a.cdFija}` : ""}`);
  partes.push(a.base ? `regla base del Manual: ${a.base}` : "de Ecos, se suma al Manual");
  return partes.join(" · ");
}
const PERICIAS = { ath: "Atletismo", acr: "Acrobacias", ste: "Sigilo", arc: "Arcanos", his: "Historia", nat: "Naturaleza", rel: "Religión", inv: "Investigación",
  sur: "Supervivencia", prc: "Percepción", per: "Persuasión", dec: "Engaño", itm: "Intimidación", ins: "Perspicacia", slt: "Juego de manos", med: "Medicina", prf: "Interpretación", ani: "Trato con animales" };
/** CD de una acción por pericia: 8 + el bono total de la pericia (competencia, Pericia doble y bonos incluidos). */
export const formulaCdPericia = ps => ps.length === 1 ? `8 + @skills.${ps[0]}.total` : `8 + max(${ps.map(p => `@skills.${p}.total`).join(", ")})`;

function efectoDe(grupo, a, texto = a.texto) {
  const e = a.efecto ?? (a.estado ? { nombre: { grappled: "Agarrado", prone: "Derribado" }[a.estado] ?? a.estado, statuses: [a.estado], img: `${S}statuses/${a.estado}.svg` } : null);
  if (!e) return null;
  const brecha = e.brechaImpacto || e.statuses?.includes("ecosBrecha");
  const duracion = brecha ? {} : e.horas ? { seconds: e.horas * 3600 } : e.segundos ? { seconds: e.segundos, rounds: Math.max(1, Math.round(e.segundos / 6)) } : e.turnos ? { turns: e.turnos } : { rounds: 1, seconds: 6 };
  return { _id: idEstable(`ecos-accion-efecto-${grupo}-${a.id}`), name: e.nombre, img: e.img ?? `${S}abilities/${({ str: "strength", dex: "dexterity", con: "constitution", int: "intelligence", wis: "wisdom", cha: "charisma" })[grupo]}.svg`,
    statuses: e.statuses ?? [], changes: (e.cambios ?? []).map(([k, t, v]) => cambio(k, t, v)), duration: duracion, transfer: false, disabled: false,
    description: `<p>${esc(texto)}</p>`, flags: { [MOD]: { accionComunEfecto: a.id, ...(brecha ? { brecha: { consumirEnImpacto: true, prolongada: false } } : {}) } } };
}

/**
 * 3.36 · Las clases no pierden (pedido del autor): si la hoja ya tiene algo que hace lo mismo que una acción de
 * cualquiera (Maniobras, Maestro del escudo, Acción astuta, Luchador…), esa acción le sale mejor: +2 a su CD. Puro.
 */
export const BONO_CLASE = {
  derribar: /trip attack|ataque derribador|mano abierta|open hand|maestr[oa] del escudo|shield master/i,
  zancadilla: /trip attack|ataque derribador|mano abierta|open hand|acci[oó]n astuta|cunning action/i,
  apartar: /pushing attack|ataque de empuje|maestr[oa] del escudo|shield master|mano abierta|open hand|pendenciero|tavern brawler/i,
  presa: /grappler|luchador|presa experta|pendenciero|tavern brawler|atleta/i,
  lanzar: /grappler|luchador|presa experta|pendenciero|tavern brawler/i,
  "abrirse-paso": /atleta|athlete|furia|rage|carga|charger/i,
  desarmar: /disarming attack|ataque desarmador|desarm/i,
  fintar: /feinting attack|ataque fintado|finta|elegancia/i,
  birlar: /acci[oó]n astuta|cunning action|manos r[aá]pidas|fast hands/i,
  polvo: /acci[oó]n astuta|cunning action|juego sucio/i,
  leer: /perspica|insightful|observador|observant|ojo del t[aá]ctico|cazador|hunter/i,
  grieta: /perspica|observador|observant|cazador|hunter|favored enemy|enemigo predilecto/i,
  "rompe-guardia": /maniobra|maneuver|superioridad|superiority|golpe brutal|brutal strike|rompe/i
};
export function bonosDeClase(items) {
  const nombres = (items ?? []).filter(i => !i?.flags?.[MOD]?.accionComun && ["feat", "subclass", "class"].includes(i?.type)).map(i => i.name ?? "");
  const out = {};
  for (const [id, re] of Object.entries(BONO_CLASE)) { const n = nombres.find(x => re.test(x)); if (n) out[id] = { cd: 2, motivo: n }; }
  return out;
}
const huellaBonos = b => Object.entries(b ?? {}).map(([k, v]) => `${k}+${v.cd}`).sort().join(",");
function textoAccion(a, tamanoManiobra = 1) {
  if (!["presa", "derribar", "apartar"].includes(a?.id)) return a.texto;
  const limite = Math.max(1, Math.min(3, Number(tamanoManiobra) || 1));
  const complemento = limite === 1 ? "una categoría" : (limite === 2 ? "dos categorías" : "tres categorías");
  return a.texto.replaceAll(
    "no sea más de una categoría de tamaño mayor",
    `no sea más de ${complemento} de tamaño mayor`
  );
}

function actividadDe(grupo, a, bonos = {}, tamanoManiobra = 1) {
  const _id = idEstable(`ecos-accion-${grupo}-${a.id}`);
  const texto = textoAccion(a, tamanoManiobra);
  const ef = efectoDe(grupo, a, texto);
  const bono = bonos[a.id];
  const base = { _id, sort: 0, name: a.nombre, type: a.tipo === "heal" ? "heal" : a.tipo,
    activation: { type: a.act, value: a.act === "special" ? null : 1, condition: a.act === "reaction" ? texto : "", override: true },
    description: { chatFlavor: texto + (bono ? ` Tu clase ya lo hace (${bono.motivo}): +${bono.cd} a la CD.` : "") },
    range: a.alcance ? { override: true, units: "ft", value: String(a.alcance), special: "" } : { override: false },
    // 26-dic (pedido del autor): las reacciones que te protegen a ti (Defensa improvisada, Aferrar el arma…) se aplican
    // siempre a quien las usa, aunque tenga otro token como objetivo; antes el efecto caía en el objetivo marcado.
    target: a.tipo === "utility" && !a.alcance ? { override: true, affects: { count: "", type: "self", choice: false, special: "" }, prompt: false } : { override: true, affects: { count: "1", type: "creature", choice: false, special: "" }, prompt: false },
    effects: ef ? [{ _id: ef._id, onSave: false }] : [] };
  if (a.tipo === "save") Object.assign(base, {
    save: { ability: a.salv, dc: bono ? { calculation: "", formula: `${a.cdPericia ? formulaCdPericia(a.cdPericia) : `8 + @prof + @abilities.${a.cd}.mod`} + ${bono.cd}` }
      : a.cdPericia ? { calculation: "", formula: formulaCdPericia(a.cdPericia) } : { calculation: a.cd, formula: "" } },
    damage: { onSave: "none", parts: a.dano ? [{ number: a.dano[0], denomination: a.dano[1], bonus: "", types: [a.dano[2]], custom: { enabled: false, formula: "" }, scaling: { mode: "", number: null, formula: "" } }] : [] } });
  if (a.tipo === "check") Object.assign(base, { check: { ability: a.car ?? (a.pericias?.length ? "" : grupo), associated: a.pericias ?? [], dc: { calculation: "", formula: a.cdFija ? String(a.cdFija) : "" } } });
  if (a.tipo === "utility") Object.assign(base, { roll: { formula: "", name: "", prompt: false, visible: false } });
  if (a.tipo === "heal") Object.assign(base, { healing: { number: null, denomination: null, bonus: "", types: ["temphp"], custom: { enabled: true, formula: a.temp }, scaling: { mode: "", number: null, formula: "" } } });
  return { actividad: base, efecto: ef };
}

/** Descripción de un rasgo de características: cada acción con lo que pide y lo que hace. */
export function descripcionGrupoHTML(g, tamanoManiobra = 1) {
  const notaTitan = tamanoManiobra > 1
    ? `<p><strong>Coloso Polímata:</strong> con competencia en Atletismo puedes usar Presa y Empujón (derribar o apartar) contra criaturas hasta dos categorías de tamaño mayores. Con Pericia en Atletismo, el límite aumenta a tres categorías.</p>`
    : "";
  return `<p><em>Lo que cualquiera puede intentar con su ${NOMBRE_CAR[g.car]}. Las que ya están en el Manual se resuelven como en el Manual; las de Ecos se suman sin quitar nada. Las CD salen de tus números.</em></p>
${notaTitan}
<ul>${g.acciones.filter(a => a.id !== "plan").map(a => `<li><strong>${esc(a.nombre)}</strong> <small>(${esc(resumenAccion(a, g.car))})</small>. ${esc(textoAccion(a, tamanoManiobra))}</li>`).join("")}</ul>`;
}

/**
 * Valida solo las maniobras ampliadas por Coloso Polímata. Las demás acciones conservan
 * su resolución original y la regla base de tamaño que ya tengan.
 */
const MANIOBRAS_COLOSO = new Set(["presa", "derribar", "apartar"]);
export function objetivoCumpleTamanoManiobra(actor, objetivo, accionId) {
  if (!MANIOBRAS_COLOSO.has(accionId)) return true;
  return puedeManiobrarPorTamano(actor, objetivo, accionId === "presa" ? "grapple" : "shove");
}

function validarTamanoEnUso(activity) {
  const marca = activity?.item?.flags?.[MOD]?.accionComun;
  if (!marca) return;
  const accion = ACCIONES_PLANAS.find(a => a.nombre === activity.name);
  if (!accion || !MANIOBRAS_COLOSO.has(accion.id)) return;
  const objetivos = Array.from(game.user?.targets ?? []);
  if (objetivos.length !== 1) return;
  const objetivo = objetivos[0]?.actor;
  if (!objetivo || objetivoCumpleTamanoManiobra(activity.actor, objetivo, accion.id)) return;
  const limite = limiteCategoriasTamanoManiobra(activity.actor);
  const cantidad = limite === 1 ? "una categoría" : limite === 2 ? "dos categorías" : "tres categorías";
  const motivo = limite > 1
    ? `Coloso Polímata permite apresar o empujar criaturas hasta ${cantidad} de tamaño mayores que tú.`
    : "La regla normal permite apresar o empujar criaturas hasta una categoría de tamaño mayor que tú.";
  ui.notifications.warn(`No puedes usar ${accion.nombre} contra una criatura de ese tamaño. ${motivo}`);
  return false;
}

/** Los seis rasgos («Acciones de Fuerza»…) como datos de objeto de dnd5e. */
export function datosRasgosComunes(bonos = {}, tamanoManiobra = 1) {
  return ACCIONES.map(g => {
    const activities = {}, effects = [];
    g.acciones.forEach((a, i) => { const { actividad, efecto } = actividadDe(g.car, a, bonos, tamanoManiobra); actividad.sort = (i + 1) * 100; activities[actividad._id] = actividad; if (efecto) effects.push(efecto); });
    return { name: NOMBRE_ITEM[g.car], type: "feat", img: `${S}abilities/${({ str: "strength", dex: "dexterity", con: "constitution", int: "intelligence", wis: "wisdom", cha: "charisma" })[g.car]}.svg`,
      system: { description: { value: descripcionGrupoHTML(g, tamanoManiobra), chat: "" }, type: { value: "", subtype: "" }, identifier: `ecos-acciones-${g.car}`, activities, source: { custom: "Ecos · Acciones de cualquiera" } },
      effects, flags: { [MOD]: { accionComun: { id: g.car, v: VERSION_ACCIONES, tamanoManiobra, bonos: huellaBonos(Object.fromEntries(Object.entries(bonos).filter(([k]) => g.acciones.some(a => a.id === k)))) } } } };
  });
}

/**
 * El golpe sin armas de la clase, si existe: un dado de escala de monje, pugilista o artes marciales.
 * Devuelve la fórmula («@scale.monk.martial-arts») o null.
 */
export function dadoDeClase(datosTirada) {
  const escala = datosTirada?.scale ?? {};
  for (const [clase, valores] of Object.entries(escala)) for (const clave of Object.keys(valores ?? {}))
    if (/martial-arts|artes-marciales|fisticuffs|punos|puños|unarmed/i.test(clave)) return `@scale.${clase}.${clave}`;
  return null;
}
/** ¿Ya tiene un golpe sin armas propio (de su clase, de la importación o hecho a mano)? */
export const tieneGolpePropio = items => (items ?? []).some(i => i?.type === "weapon" && !i?.flags?.[MOD]?.accionComun
  && (i.system?.identifier === "unarmed-strike" || /golpe sin armas|ataque sin armas|unarmed strike|puñetazo/i.test(i.name ?? "")));

/** «Golpe sin armas»: 1 + Fuerza contundente; con un dado de clase, ese dado y Fuerza o Destreza. */
export function datosGolpe(dado = null) {
  const id = idEstable("ecos-accion-golpe");
  return { name: "Golpe sin armas", type: "weapon", img: `${S}damage/bludgeoning.svg`,
    system: { description: { value: `<p>Puños, codos, rodillas, cabeza. Ataque cuerpo a cuerpo a 5 ft: ${dado ? "el dado de tu clase" : "1"} + tu ${dado ? "Fuerza o Destreza" : "Fuerza"} contundente. Lo tiene todo el mundo. Las técnicas de Cuerpo que piden un golpe pueden usarlo.</p>`, chat: "" },
      type: { value: "natural", baseItem: "" }, identifier: "ecos-golpe-sin-armas", quantity: 1, equipped: true, proficient: 1, properties: dado ? ["fin"] : [],
      damage: { base: { number: null, denomination: null, bonus: "", types: ["bludgeoning"], custom: { enabled: true, formula: dado ?? "1" }, scaling: { mode: "", number: null, formula: "" } } },
      activities: { [id]: { _id: id, sort: 0, name: "Golpe sin armas", type: "attack", activation: { type: "action", value: 1, override: false },
        attack: { ability: "", bonus: "", flat: false, type: { value: "melee", classification: "unarmed" }, critical: { threshold: null } },
        damage: { includeBase: true, parts: [], critical: { bonus: "" } } } },
      source: { custom: "Ecos · Acciones de cualquiera" } },
    flags: { [MOD]: { accionComun: { id: "golpe", v: VERSION_ACCIONES, dado: dado ?? null } } } };
}

/** Qué objetos crear o actualizar en una hoja: compara con lo que ya tiene. Puro. */
export function planAcciones(items, datosTirada, actor = null) {
  const propios = new Map((items ?? []).filter(i => i?.flags?.[MOD]?.accionComun).map(i => [i.flags[MOD].accionComun.id, i]));
  const crear = [], actualizar = [];
  const tamanoManiobra = limiteCategoriasTamanoManiobra(actor);
  const deseados = datosRasgosComunes(bonosDeClase(items), tamanoManiobra);
  if (!tieneGolpePropio(items)) deseados.unshift(datosGolpe(dadoDeClase(datosTirada)));
  for (const d of deseados) {
    const id = d.flags[MOD].accionComun.id, ya = propios.get(id);
    if (!ya) crear.push(d);
    else if ((ya.flags[MOD].accionComun.v ?? 0) < VERSION_ACCIONES || (id === "golpe" && (ya.flags[MOD].accionComun.dado ?? null) !== (d.flags[MOD].accionComun.dado ?? null))
      || (id !== "golpe" && ((ya.flags[MOD].accionComun.bonos ?? "") !== (d.flags[MOD].accionComun.bonos ?? "")
        || Number(ya.flags[MOD].accionComun.tamanoManiobra ?? 1) !== Number(d.flags[MOD].accionComun.tamanoManiobra ?? 1))))
      actualizar.push({ _id: ya._id ?? ya.id, ...d });
  }
  return { crear, actualizar };
}

/* ---------- La página para todos ---------- */
const FUERA = [
  ["Fuerza", "Levantar o arrastrar algo pesado (Atletismo), trepar sin cuerda, romper una cadena, sostener una puerta que empujan."],
  ["Destreza", "Abrir una cerradura con ganzúa (herramientas de ladrón), caminar por una cornisa (Acrobacias), escabullirse (Sigilo), hacer un truco de manos."],
  ["Constitución", "Aguantar la respiración, una marcha forzada, una noche en vela, el frío, una borrachera: «Resistir»."],
  ["Inteligencia", "Recordar algo (Historia, Arcanos, Naturaleza, Religión), deducir quién estuvo aquí (Investigación), descifrar una nota, preparar un plan: «Planear»."],
  ["Sabiduría", "Seguir un rastro (Supervivencia), notar una mentira (Perspicacia), oír a alguien detrás de la puerta (Percepción), calmar a un animal (Trato con animales), estabilizar a un herido (Medicina)."],
  ["Carisma", "Convencer (Persuasión), mentir (Engaño), asustar (Intimidación), regatear con un mercader, actuar o cantar por unas monedas (Interpretación)."]
];

/** «12 · Lo que cualquiera puede intentar», para «Reglas de la casa». Sin secretos: la ven todos. */
export function guiaAccionesHTML() {
  return `<section class="ecos-acciones"><h1>Lo que cualquiera puede intentar</h1>
<p><em>Desde la versión 3.12, todas las hojas traen «Golpe sin armas» y seis rasgos: «Acciones de Fuerza», «de Destreza», «de Constitución», «de Inteligencia», «de Sabiduría» y «de Carisma». Úsalos como cualquier otro rasgo: el sistema pide la tirada o la salvación y pone el estado si falla.</em></p>
<h2>Cómo funcionan</h2>
<ul><li><strong>Primero, D&amp;D:</strong> Presa, Empujón, Escapar, Esquivar, Esconderse, Buscar, Ayudar, Estudiar (Evaluar) e Influir (Parlamentar) ya están en el Manual del jugador y se resuelven exactamente igual: Ecos solo les pone un botón en la hoja. Las demás son de Ecos y se suman a lo del Manual sin quitar ni cambiar nada. Cada fila dice cuál es cuál.</li>
<li><strong>La CD es tuya:</strong> cuando <em>tú</em> haces la acción, el objetivo tira una salvación contra <em>tu</em> CD. En las del Manual, la del Manual (Presa y Empujón: 8 + Fuerza + competencia). En las de Ecos, 8 + tu total en la habilidad de la acción (Fintar: Engaño; Intimidar: Intimidación; Birlar: Juego de manos…), con la competencia y la Pericia doble ya sumadas. Ejemplo: con Engaño +5, tu Finta es CD 13; el objetivo tira Sabiduría y, si falla, queda Desprevenido. Quien tiene 20 de Fuerza derriba a más gente que quien tiene 10, y un pícaro experto finta mejor que un guerrero. En este mundo hay súper criaturas: las estadísticas pesan.</li>
<li><strong>En lugar de un ataque:</strong> Presa, los dos Empujones, Zancadilla y Desarmar ocupan uno de tus ataques. Si tienes Ataque Extra, puedes golpear y derribar en la misma acción.</li>
<li><strong>Tu clase manda:</strong> si tu clase te da un golpe sin armas mejor (monje, pugilista), se usa el de tu clase. Si tu clase ya tiene algo parecido (Apuntar con firmeza del pícaro, las maniobras del Maestro de batalla, el estilo Protección, Defensa paciente del monje), lo de tu clase sigue igual y suele ser mejor. Cuestan la misma acción, así que no se suman en el mismo turno.</li>
<li><strong>La ventaja la pides tú:</strong> cuando algo te dé ventaja (Distraer, Ayudar, el plan), elígela en la ventana Normal / Ventaja / Desventaja antes de tirar.</li>
<li><strong>El 20 y el 1:</strong> sacar 20 o 1 en estas tiradas también saca un efecto de la tabla del d20 («13 · El 20 y el 1»).</li></ul>
${ACCIONES.map(g => `<h2>${NOMBRE_CAR[g.car]}</h2><table><thead><tr><th>Acción</th><th>Cuándo y contra qué</th><th>Qué pasa</th></tr></thead><tbody>${g.acciones.filter(a => a.id !== "plan").map(a => `<tr><td><strong>${esc(a.nombre)}</strong></td><td>${esc(resumenAccion(a, g.car))}</td><td>${esc(a.texto)}</td></tr>`).join("")}</tbody></table>`).join("\n")}
<h2>Fuera de combate</h2>
<p>Todo lo de arriba sirve también fuera de combate. Además, cualquiera puede intentar:</p>
<table><thead><tr><th>Característica</th><th>Ejemplos</th></tr></thead><tbody>${FUERA.map(([c, t]) => `<tr><td><strong>${c}</strong></td><td>${esc(t)}</td></tr>`).join("")}</tbody></table>
<p>CD de referencia: fácil 10, media 15, difícil 20, casi imposible 25. Si ayudas a alguien que sabe, tiene ventaja.</p>
<h2>Ideas para jugar con cabeza</h2>
<ul><li><strong>Engañar:</strong> mézclate entre clones, humo o gente y usa «Distraer»: el enemigo salva con desventaja y tu próximo ataque tiene ventaja.</li>
<li><strong>Planear:</strong> un minuto de plan antes de entrar da a todo el grupo un +1d4 que se gana siguiéndolo.</li>
<li><strong>Saber antes de pegar:</strong> «Evaluar al enemigo» te dice su salvación más débil o qué lo daña. «Leer al rival» te dice qué va a hacer.</li>
<li><strong>Usar el sitio:</strong> «Aprovechar el terreno» convierte una lámpara, una cuesta o un barril en ventaja.</li></ul>
</section>`;
}

/* ---------- Foundry ---------- */
const ajusteActivo = () => { try { return game.settings.get(MOD, "accionesComunes") !== false; } catch { return true; } };
const soyDM = () => !!game.user?.isGM && (game.users?.activeGM ? game.users.activeGM.isSelf : true);
const colas = new Map();

/** Pone o actualiza las acciones en una hoja (solo el DM principal). Devuelve cuántos objetos tocó. */
export async function asegurarAccionesComunes(actor) {
  if (!actor || !["character", "npc"].includes(actor.type) || !soyDM() || !ajusteActivo() || !actor.isOwner) return 0;
  const clave = actor.uuid ?? actor.id;
  const previo = colas.get(clave) ?? Promise.resolve(0);
  const trabajo = previo.catch(() => 0).then(async () => {
    const items = actor.items.contents ?? Array.from(actor.items);
    const { crear, actualizar } = planAcciones(items.map(i => i.toObject?.() ?? i), actor.getRollData?.() ?? {}, actor);
    if (crear.length) await actor.createEmbeddedDocuments("Item", crear, { ecosAcciones: true });
    // Los rasgos los genera el módulo: al cambiar de versión se rehacen enteros (con sus efectos), no se parchean.
    if (actualizar.length) {
      await actor.deleteEmbeddedDocuments("Item", actualizar.map(x => x._id), { ecosAcciones: true });
      await actor.createEmbeddedDocuments("Item", actualizar.map(({ _id, ...x }) => x), { ecosAcciones: true });
    }
    return crear.length + actualizar.length;
  });
  colas.set(clave, trabajo);
  try { return await trabajo; } finally { if (colas.get(clave) === trabajo) colas.delete(clave); }
}

/** Todas las hojas del mundo, también los PNJ (botón del DM y API). */
export async function accionesEnTodas({ npcs = true } = {}) {
  let n = 0;
  for (const a of game.actors ?? []) if (a.type === "character" || (npcs && a.type === "npc")) n += await asegurarAccionesComunes(a);
  return n;
}

const huellaHTML = s => { let h = 2166136261; for (const c of String(s ?? "")) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return `${String(s ?? "").length}:${(h >>> 0).toString(16)}`; };
/**
 * Una página de reglas para todos en «Reglas de la casa», marcada con `bandera`. Se crea una vez y se pone al día
 * mientras nadie la edite. La ven todos (hereda el permiso del diario).
 */
export async function paginaReglas(bandera, nombre, html) {
  if (!soyDM() || !globalThis.JournalEntry) return null;
  const diario = game.journal.get("G0rD0J3JkpOkXM00") ?? game.journal.find(j => /reglas de la casa/i.test(j.name));
  if (!diario) return null;
  const pag = diario.pages.find(p => p.getFlag(MOD, bandera));
  if (!pag) {
    const orden = Math.max(0, ...diario.pages.map(p => p.sort ?? 0)) + 100000;
    const [nueva] = await diario.createEmbeddedDocuments("JournalEntryPage", [{ name: nombre, type: "text", sort: orden,
      text: { content: html, format: 1 }, flags: { [MOD]: { [bandera]: { huella: huellaHTML(html) } } } }]);
    return nueva;
  }
  if (pag.text?.content !== html && huellaHTML(pag.text?.content) === pag.getFlag(MOD, bandera)?.huella)
    await pag.update({ "text.content": html, [`flags.${MOD}.${bandera}`]: { huella: huellaHTML(html) } });
  return pag;
}
/** «12 · Lo que cualquiera puede intentar». */
export const asegurarGuiaAcciones = () => (ajusteActivo() ? paginaReglas("guiaAcciones", "12 · Lo que cualquiera puede intentar", guiaAccionesHTML()) : null);

if (globalThis.Hooks) {
  Hooks.once("init", () => {
    try {
      game.settings.register(MOD, "accionesComunes", { name: "Acciones de cualquiera en las hojas", hint: "Golpe sin armas, Presa, Empujón, Zancadilla, Fintar, Esquivar, Evaluar y el resto: se añaden a cada hoja nueva o importada, a los PJ al cargar el mundo y a los PNJ al entrar en combate o en una escena.",
        scope: "world", config: true, type: Boolean, default: true });
      game.settings.register(MOD, "accionesPNJVersion", { scope: "world", config: false, type: Number, default: 0 });
    } catch { /* ya registrado */ }
  });
  Hooks.once("ready", async () => {
    const api = (game.modules.get(MOD).api ??= {});
    api.acciones = { enHoja: asegurarAccionesComunes, enTodas: accionesEnTodas, guia: asegurarGuiaAcciones };
    if (!soyDM()) return;
    try {
      await asegurarGuiaAcciones();
      for (const a of game.actors ?? []) if (a.type === "character") await asegurarAccionesComunes(a);
      // 3.45 (pedido del autor): también en todos los PNJ, sin excepción. Una vez por versión de las acciones.
      let hecha = 0; try { hecha = Number(game.settings.get(MOD, "accionesPNJVersion")) || 0; } catch { /* sin ajuste */ }
      if (hecha < VERSION_ACCIONES) {
        let n = 0; for (const a of game.actors ?? []) if (a.type === "npc") n += await asegurarAccionesComunes(a);
        await game.settings.set(MOD, "accionesPNJVersion", VERSION_ACCIONES);
        if (n) ui.notifications.info(`Acciones de cualquiera puestas en ${n} PNJ.`);
      }
    }
    catch (err) { console.error(`${MOD} | acciones de cualquiera`, err); }
  });
  // 3.36: al subir de nivel o sumar un rasgo, las acciones de cualquiera se rehacen si cambia algún bono de clase.
  Hooks.on("createItem", (item, _o, userId) => {
    if (!["feat", "class", "subclass"].includes(item.type) || item.flags?.[MOD]?.accionComun || !(item.parent instanceof Actor) || game.user.id !== userId && !game.user.isGM) return;
    asegurarAccionesComunes(item.parent).catch(err => console.error(`${MOD} | acciones de cualquiera`, err));
  });
  Hooks.on("createActor", actor => { asegurarAccionesComunes(actor).catch(err => console.error(`${MOD} | acciones de cualquiera`, err)); });
  Hooks.on("createCombatant", c => { if (c.actor) asegurarAccionesComunes(c.actor).catch(err => console.error(`${MOD} | acciones de cualquiera`, err)); });
  Hooks.on("createToken", t => { if (t.actor) asegurarAccionesComunes(t.actor).catch(err => console.error(`${MOD} | acciones de cualquiera`, err)); });
  Hooks.on("dnd5e.preUseActivity", activity => validarTamanoEnUso(activity));
}


export { validarTamanoEnUso as _validarTamanoEnUsoParaPruebas };
