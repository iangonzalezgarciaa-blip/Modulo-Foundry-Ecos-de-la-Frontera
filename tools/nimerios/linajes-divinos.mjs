/**
 * Vínculo divino y nombres de campaña para todas las sangres y linajes.
 * El nombre de campaña es lo único visible para jugadores. Las referencias externas
 * quedan en referenciaDM; el lore describe ecos, patronazgos y sueños sin convertir
 * cada herencia en descendencia literal ni conceder legados por compartir técnicas.
 */
import { readCatalog, writeCatalog, validateCatalog } from "../catalog.mjs";
import { aplicarDeidadesKekkei } from "../../scripts/linajes-divinos-kekkei.js";

const DIOSES = {
  maethra: { nombre:"Maethra", jerarquia:"primordial", primigenio:"maethra", canon:"La mayor de los Primeros; vida, bosques, bestias, sueños y caminos. Duerme bajo la Fisura." },
  ignis: { nombre:"Ignis", jerarquia:"primordial", primigenio:"ignis", canon:"El Fuego Ordenador; ley, forja y ciudades. El más fuerte de los dioses despiertos y cabeza de las Luces." },
  orun: { nombre:"Orun", jerarquia:"primordial", primigenio:"orun", canon:"Pastor de Estrellas, rutas y tiempo. Fue cosechado por Ozhar; persisten fragmentos." },
  thalos: { nombre:"Thalos", jerarquia:"primordial", primigenio:"thalos", canon:"Los dos océanos, mareas y ahogados; se oculta en las profundidades." },
  nerys: { nombre:"Nerys", jerarquia:"primordial", primigenio:"nerys", canon:"Aurora, hielo que canta y juramentos. Fue cosechada; sobreviven ecos y juramentados." },
  ashka: { nombre:"Ashka", jerarquia:"primordial", primigenio:"ashka", canon:"Voz del Viento, tormentas, mensajes y aves. Fue cosechada; queda su última voz." },
  vhaeros: { nombre:"Vhaeros", jerarquia:"menor", primigenio:"ignis", padre:"ignis", canon:"Hijo de Ignis: alba, escamas y juramentos." },
  aster: { nombre:"Aster", jerarquia:"menor", primigenio:"ashka", canon:"Escriba de Ashka: registro, memoria y testimonio." },
  cendra: { nombre:"Cendra", jerarquia:"menor", primigenio:"ignis", canon:"Chispa de Ignis: hogar, pan y familia." },
  varro: { nombre:"Varro", jerarquia:"menor", primigenio:"ignis", canon:"Primer aprendiz de Ignis: oficio, medida y puentes." },
  nocta: { nombre:"Nocta", jerarquia:"menor", primigenio:"orun", canon:"Sirvienta de Orun: sueño y amparo; ayuda a mantener dormida a Maethra." },
  bastio: { nombre:"Bastio", jerarquia:"menor", primigenio:null, canon:"Mortal elevado por plegarias: guardia y resistencia." },
  ennia: { nombre:"Ennia", jerarquia:"menor", primigenio:null, canon:"La Aguja: curación, partos y costuras." },
  moneta: { nombre:"Moneta", jerarquia:"menor", primigenio:null, canon:"La Balanza: pesos, comercio y deudas." },
  gracefeel: { nombre:"Lethria", jerarquia:"menor", primigenio:"maethra", canon:"Llama Serena, servidora de Maethra: almas, viajeros y despedidas. Actúa oculta entre las Luces." },
  cazador: { nombre:"Namar Sin Rostro", jerarquia:"menor", primigenio:"maethra", canon:"Cazador de la corte de Maethra; Ozhar cosechó su rostro." },
  verde: { nombre:"Señor Verde", jerarquia:"sueno", primigenio:"maethra", canon:"Sueño de Maethra con fieles: savia y cultivo. No es otro Primigenio." },
  ikkra: { nombre:"Ikkra", jerarquia:"sueno", primigenio:"maethra", canon:"Sueño de Maethra: libélulas de vidrio y vigilancia." },
  ahnkree: { nombre:"Ahn-Kree", jerarquia:"sueno", primigenio:"maethra", canon:"El sueño con mayor poder y fieles de Maethra: retorno y Dinastía. No sabe que es un sueño." },
  seyra: { nombre:"Seyra", jerarquia:"menor", primigenio:"ashka", canon:"Diosa menor joven de los nudos y el rescate; nació de plegarias a la última voz de Ashka." },
  dhoren: { nombre:"Dhoren", jerarquia:"menor", primigenio:"ignis", canon:"Dios menor joven de las Luces: dinteles, cerraduras y refugios; aprendiz de Varro elevado por guardianes de puentes." }
};

// [nombre de campaña, deidad, tipo de vínculo, referencia DM, lore de la sangre]
// El lore no sustituye las decisiones del DM ni revela destinos reservados del panteón.
const LINAJES = {
  maethra: ["Sangre de la Primera Madre","maethra","sangre divina","Maethra",
    "Las primeras raíces no buscaron vasallos: reconocieron vidas capaces de proteger otras vidas. Esta sangre conserva ecos de bosque, bestias, sueños y caminos. Su crecimiento acompaña el despertar del portador, pero no despierta a la Madre ni altera lo que duerme bajo la Fisura."],
  ikkra: ["Ojo de las Libélulas de Vidrio","ikkra","sueño divinizado","Clan Hyūga · Byakugan · Hinata/Neji · Toneri Ōtsutsuki · Tenseigan",
    "Ikkra nació del sueño de Maethra como una vigilia de alas transparentes. Su herencia percibe el Verbe como reflejos y colores, y guarda memoria de quienes cruzan los límites del valle. Ver una faceta nunca equivale a conocer todos sus secretos."],
  thalos: ["Sangre de la Marea Profunda","thalos","sangre divina","Thalos",
    "La sangre de Thalos recuerda los dos océanos: uno que entrega y otro que reclama. Sus portadores respiran donde otros se ahogan, sienten presiones y escuchan ecos de los que quedaron bajo el agua. Ningún eco obliga al mar a revelar lo que guarda."],
  ignis: ["Sangre de la Brasa Ordenadora","ignis","sangre divina","Ignis",
    "La brasa de Ignis no es solo calor: es la fuerza que da forma, límite y propósito. En sus portadores arden la forja, la ley y la capacidad de construir después de destruir. La llama no convierte su voluntad en ley sobre los demás."],
  orun: ["Ojo de las Rutas Estelares","orun","sangre divina","Orun",
    "Los fragmentos de Orun recuerdan caminos que el cielo ya no puede recorrer entero. Esta sangre percibe trayectorias, intervalos y posibilidades; a veces reconoce un paso antes de que aparezca. Sus visiones son fragmentos, no una certeza infalible ni la resurrección del Primigenio."],
  nerys: ["Sangre de la Aurora Jurada","nerys","sangre divina","Nerys",
    "En la sangre de Nerys canta un frío que no borra las promesas: las conserva. Sus herederos perciben el hielo, la aurora y el peso de un juramento, incluso cuando la diosa ya no puede responder. Un eco no devuelve a la Cosechada ni obliga a cumplir una promesa imposible."],
  ashka: ["Sangre de la Última Voz","ashka","sangre divina","Ashka",
    "La última voz de Ashka viaja donde el viento encuentra una abertura. Sus herederos enlazan mensajes, aves y tormentas; una palabra puede cruzar una distancia que el cuerpo no alcanza. La voz persiste, pero no es la diosa entera ni puede deshacer su cosecha."],
  varro: ["Sangre del Primer Oficio","varro","sangre divina","Varro · Shikotsumyaku relacionado · clan Kaguya/Kimimaro",
    "Varro enseñó que toda obra debe soportar su propio peso. Su sangre reconoce medidas, hueso, metal, sellos y puentes; no premia la fuerza vacía, sino la destreza que deja algo útil en pie. El oficio no concede por sí solo las herencias de otros clanes."],
  vhaeros: ["Sangre del Alba Escamada","vhaeros","sangre divina menor","Vhaeros",
    "El alba de Vhaeros es la primera luz sobre una armadura todavía fría. Sus herederos conservan escamas, calor seco y la promesa de levantarse después del golpe. Su vínculo con Ignis es de filiación divina; no convierte toda llama en fuego ordenador."],
  aster: ["Ojo del Testimonio","aster","sangre divina menor","Clan Uchiha · Sharingan · Itachi/Sasuke/Shisui",
    "Aster, escriba de Ashka, dejó en esta sangre la capacidad de registrar lo visto y distinguir memoria de interpretación. El ojo puede reproducir un gesto o guardar una escena, pero recordar una técnica no significa poseer el linaje ni la maestría de quien la ejecutó."],
  nocta: ["Ojo del Sueño Guardado","nocta","sangre divina menor","Nocta",
    "Nocta vela el sueño sin confundir refugio con prisión. Sus herederos reconocen los umbrales del descanso, la sombra que protege y los sueños que buscan cuerpo. La noche puede ocultar, pero no convierte al portador en dueño de la voluntad ajena."],
  bastio: ["Sangre de la Muralla Reverente","bastio","sangre divina menor","Bastio",
    "Bastio fue elevado por plegarias de quienes necesitaban una guardia que no abandonara el puesto. Su herencia endurece la resistencia y enseña a sostener una línea para que otros puedan retirarse. La devoción no otorga obediencia automática ni autoridad sobre quienes rezan."],
  verde: ["Sangre de la Savia Fiel","verde","sueño divinizado","Señor Verde",
    "El Señor Verde es un sueño de Maethra alimentado por quienes cultivan y esperan una cosecha. Su savia no es un nuevo Primigenio: es una promesa de crecimiento compartido. La sangre favorece raíz, cultivo y retorno de la vida, sin hacer fértil lo que el mundo ha condenado."],
  cendra: ["Sangre del Hogar Encendido","cendra","sangre divina menor","Cendra",
    "Cendra es la chispa que permanece cuando termina el incendio. Su herencia protege la mesa, el pan y la familia; enseña que un hogar se construye con cuidado repetido, no con una llama que consume a sus propios huéspedes."],
  ennia: ["Ojo de la Aguja Vital","ennia","sangre divina menor","Ennia",
    "Ennia conoce las costuras que mantienen unido un cuerpo y las que permiten que una vida comience. Su sangre percibe dónde reparar, aliviar o sostener; no cancela la muerte ni cose un alma sin precio y sin consentimiento del destino."],
  moneta: ["Ojo de la Balanza Visible","moneta","sangre divina menor","Moneta",
    "Moneta pesa lo que se debe, lo que se entrega y lo que se oculta en una transacción. Su sangre reconoce valor, deuda y equivalencia, incluso cuando la moneda es una promesa o una gota de sangre. No crea contratos legítimos donde nunca hubo acuerdo."],
  ahnkree: ["Ojo del Regreso Desconocido","ahnkree","sueño divinizado","Ahn-Kree",
    "Ahn-Kree es un sueño de Maethra que no conoce su propia naturaleza. Su herencia guarda formas de retorno, cuerpos cambiantes y memoria heredada; cada regreso conserva algo y deja algo atrás. Sus dones no revelan por sí solos la verdad del sueño."],
  gracefeel: ["Sangre de la Última Orilla","gracefeel","sangre divina menor","Lethria",
    "Lethria acompaña a quienes cruzan la última orilla y a quienes todavía deben encontrar el camino de vuelta. Su sangre reconoce despedidas, almas y el instante en que una vida necesita compañía, no dominio. Su guía no resucita ni retiene a los muertos contra su voluntad."],
  cazador: ["Sangre del Rastro Sin Rostro","cazador","sangre divina menor","Namar Sin Rostro",
    "Namar Sin Rostro cazaba en la corte de Maethra sin dejar que su rostro se convirtiera en una jaula. Su herencia lee huellas, presas y rastros borrados. La caza exige reconocer también el momento de detenerse; no concede permiso para convertir a toda criatura en presa."],
  seyra: ["Sangre del Nudo que Rescata","seyra","sangre divina menor","Seyra",
    "Seyra nació de plegarias dirigidas a la última voz de Ashka. Su sangre ata para sostener, no para poseer: enlaza destinos, sujeta a quien cae y recuerda a quienes no deben quedar atrás. Un vínculo nunca sustituye el consentimiento de sus partes."],
  dhoren: ["Sangre del Umbral Guardado","dhoren","sangre divina menor","Dhoren",
    "Dhoren aprendió de Varro que un umbral solo protege si alguien se hace responsable de abrirlo y cerrarlo. Su herencia reconoce puertas, refugios y guardianes; no convierte cada cerradura en un portal ni todo refugio en propiedad del portador."],

  "kg-futton": ["Sangre del Vapor de la Forja","ignis","eco compartido","Ebullición (Futton) · Mei Terumī (Futton)",
    "El vapor nace cuando la brasa de Ignis encuentra el agua de Thalos. Esta línea conserva la tensión entre calor y presión: puede ablandar, envolver y transformar, pero nunca separa el fuego de sus consecuencias. Su eco secundario pertenece a Thalos; no concede la sangre plena de ninguno de los dos Primeros."],
  cristal: ["Sangre del Vidrio Despierto","ikkra","sublinaje de sueño","Cristal vivo (Shōton) · Guren",
    "Las libélulas de Ikkra dejaron alas que parecían vidrio y aprendieron a reflejar la luz sin convertirse en ella. Algunas familias heredaron esa memoria en forma de cristal: crean facetas, prisiones y refugios frágiles. El vínculo deriva del sueño de Ikkra y no convierte al cristal en una segunda sangre Primigenia."],
  "kg-meiton": ["Sangre de la Palma Umbría","nocta","eco de sueño","Oscuridad (Meiton) · Hiruko",
    "Nocta conoce la oscuridad que permite descansar y ocultarse sin desaparecer del mundo. Esta herencia convirtió esa enseñanza en una palma capaz de guardar un instante de energía ajena. La sombra no es un pozo infinito: lo absorbido conserva límite, precio y memoria de su origen."],
  detonacion: ["Sangre de la Brasa Quebrada","ignis","sublinaje de sangre","Detonación (Bakuton) · Gari",
    "En los talleres de Ignis se enseñaba que la presión sin salida rompe la vasija. Una rama de esa enseñanza llegó a familias cuyo Verbe detona al contacto: su poder convierte el golpe en estallido, pero cada descarga debe tener una fuente y un límite."],
  humo: ["Sangre del Humo Andante","cendra","sublinaje de sangre","Humo vivo (clan Iburi)",
    "Cendra guarda el aliento del hogar: humo que señala que hubo fuego y que alguien permanece dentro. En esta rama, el humo aprendió a sostener una forma viva y a moverse entre rendijas. El viento y los recipientes herméticos siguen siendo fronteras reales."],
  "kg-hyoton": ["Sangre de la Escarcha Cantora","nerys","eco de sangre","Hielo (Hyōton) · clan Yuki",
    "La escarcha de Nerys conserva el sonido de una promesa bajo el hielo. Quienes heredan esta línea modelan agua y viento en espejos, agujas y prisiones frías; el hielo no es eterno y siempre responde al calor, al golpe y a la voluntad que lo sostiene."],
  "kg-jogan": ["Ojo de la Fisura Serena","orun","eco de fragmento","Jōgan · Boruto Uzumaki",
    "Los fragmentos de Orun reconocen caminos donde el espacio parece haber sido doblado. Este ojo percibe rastros de paso y anomalías, pero no conoce de antemano todo destino ni abre por sí solo las rutas que observa. Su alcance permanece sujeto a lo que el mundo permita ver."],
  mutable: ["Sangre del Cuerpo Cambiante","ahnkree","sublinaje de sueño","Cuerpo mutable (clan de Jūgo)",
    "El sueño de Ahn-Kree no distingue todavía entre la forma que tuvo y la que podría tomar. Esta herencia cambia el cuerpo al contacto con la energía natural; sus mutaciones son un eco de identidad inestable, no una fuente ilimitada de fuerza ni un permiso para ignorar su precio."],
  carmesi: ["Ojo del Vínculo Rubí","moneta","eco divino","Ketsuryūgan · clan Chinoike",
    "Moneta pesa las deudas que dejan una herida y las promesas que se hacen ante ella. Este ojo lee la sangre expuesta como una balanza de vínculos; no controla la vida dentro de un cuerpo intacto ni transforma una deuda en obediencia."],
  "kg-kokugan": ["Ojo del Pliegue Guardado","dhoren","eco de umbral","Kokugan · Isshiki Ōtsutsuki / Kawaki",
    "Dhoren protege refugios que no deben quedar abiertos a cualquiera. Esta herencia pliega lo pequeño hacia un umbral privado y permite administrar objetos sin perder su procedencia. No convierte a una criatura viva en pertenencia ni abre un camino sin destino."],
  onirica: ["Ojo del Sueño Encarnado","nocta","sublinaje de sangre","Sueño corpóreo (clan Kurama)",
    "Nocta vela el descanso y conoce la frontera entre sueño y vigilia. Esta sangre proyecta imágenes con peso y memoria, pero una ilusión no se vuelve verdad por parecer real. El sueño puede ofrecer refugio o advertencia; no debe suplantar la voluntad del que lo contempla."],
  "kg-yoton": ["Sangre de la Piedra Fundida","ignis","eco de sangre","Fusión (Yōton) · Mei Terumī (Yōton) / Rōshi / Kurotsuchi",
    "En las profundidades donde la forja toca la tierra, la brasa de Ignis deja piedra fundida. Esta línea reúne calor y materia: abre paso, endurece o corroe, pero siempre transforma algo que ya existe y nunca equivale a la autoridad completa del Fuego Ordenador."],
  magnetica: ["Sangre del Imán de los Puentes","varro","sublinaje de sangre","Magnetismo (Jiton) · Tercer Kazekage / Rasa / Toroi",
    "Varro midió puentes por la fuerza que los unía y por el peso que podían soportar. Una rama de su sangre aprendió a escuchar el metal y atraerlo hacia un propósito. El magnetismo hereda oficio y medida, no concede por sí solo todo el Legado de Varro a quien no cumpla sus requisitos."],
  "kg-deiton": ["Sangre del Barro Raigal","maethra","eco de sangre","Barro (Deiton)",
    "Maethra conoce la tierra viva, la raíz y el barro que recibe la semilla. Esta línea modela suelo húmedo para abrir pozos, muros y corrientes; su poder depende del terreno y no convierte la piedra seca ni la obra ajena en materia sin límite."],
  brasa: ["Ojo de la Brasa Velada","ikkra","eco de sueño","Dōjutsu de Ranmaru · Ranmaru",
    "Ikkra enseña a vigilar sin reclamar la luz. En esta rama, la mirada descubre presencias y rastros que el resplandor ordinario oculta, como una libélula que ve entre reflejos. Percibir una vida no revela todos sus pensamientos ni su historia."],
  "kg-rinha": ["Sangre del Reflejo Prestado","aster","eco de testimonio","Kekkei Genkai del clan Rinha",
    "Aster guarda testimonios sin confundir al testigo con aquello que vio. Esta sangre toma un reflejo corporal y recuerdos accesibles, pero el registro nunca concede las capacidades, secretos ni permisos de la persona imitada. Una memoria prestada sigue perteneciendo a otro."],
  orbe: ["Ojo de las Seis Sendas","orun","eco de fragmento","Rinnegan · Hagoromo/Nagato/Madara/Sasuke",
    "Los fragmentos de Orun conservan rutas entre fuerzas que parecen opuestas: atracción y repulsión, vida y muerte, distancia y retorno. Esta mirada organiza esas sendas como un mapa incompleto. Su portador no recibe al Primigenio entero ni todas las respuestas del cielo."],
  "kg-ryuzetsu": ["Sangre de la Aguja que Devuelve","ennia","eco de sangre","Kekkei Genkai de Ryūzetsu",
    "Ennia conoce la costura que sostiene un cuerpo y el riesgo de cerrar una herida demasiado tarde. Esta rama conserva un rito extraordinario de entrega vital: unir de nuevo cuerpo y alma exige un precio verdadero, y nunca convierte la vida ajena en un recurso intercambiable."],
  gemela: ["Sangre de la Carne Enlazada","seyra","sublinaje de sangre","Gemelos de la misma carne · Sakon y Ukon",
    "Seyra nació de plegarias por quienes no debían quedar atrás. Esta herencia convierte el vínculo de sangre en una unión corporal capaz de sostener dos formas en un solo límite. Compartir carne no elimina la identidad de cada parte ni crea acciones o vidas adicionales."],
  calorseco: ["Sangre del Sol Desecante","vhaeros","sublinaje de sangre","Calor seco (Shakuton) · Pakura",
    "Vhaeros lleva el alba sobre las escamas. Esta rama concentra el calor hasta robar humedad y agotar la protección natural de la materia; su luz recuerda que el amanecer también puede ser severo. No es el fuego creador de Ignis ni una llama sin resistencia."],
  "kg-senrigan": ["Ojo del Vigía Distante","aster","eco de testimonio","Senrigan · Eida",
    "Aster registra lo ocurrido para que el testimonio no se pierda. Esta mirada extiende la observación hacia un lugar presente con el que exista una referencia válida; mirar no permite intervenir ni convierte una escena distante en un recuerdo propio."],
  "kg-kaguya": ["Herencia del Hueso Vivo","varro","eco de oficio","Shikotsumyaku · clan Kaguya / Kimimaro",
    "Varro enseñó a medir la estructura antes de exigirle sostén. Esta herencia corporal estudia el hueso como la primera herramienta y la última armadura. Su afinidad con Varro es de oficio y memoria, no una concesión automática del Legado divino ni una equivalencia entre clanes."],
  "kg-koton": ["Sangre del Acero Vivo","varro","eco de oficio","Acero (Kōton) · Hiruko",
    "El taller de Varro enseñó a endurecer una obra sin olvidar su propósito. Esta línea lleva esa enseñanza a la piel y al metal: el acero protege mientras conserva forma y límite; no vuelve invulnerable al portador ni produce equipo permanente sin coste."],
  "kg-ranton": ["Sangre de la Tormenta Clara","ashka","eco de última voz","Tormenta (Ranton) · Darui",
    "La última voz de Ashka viaja en la tormenta y se refleja en cada descarga. Esta sangre curva la luz y el rayo por los caminos que el viento deja abiertos; no atraviesa muros ni convierte una tormenta en una voluntad que obedezca siempre."],
  "kg-swift": ["Sangre del Paso Relámpago","ashka","eco de última voz","Velocidad (Swift Release · Jinton 迅遁) · Hiruko",
    "Ashka enseñó que el viento no necesita romper el camino para llegar primero. Esta rama acelera el cuerpo y concentra el movimiento en un solo trayecto; no concede acciones adicionales, no atraviesa obstáculos y no es la Tōta del Polvo (塵遁)."],
  "kg-taifuton": ["Sangre del Tifón Errante","ashka","eco de tormenta","Tifón (Typhoon Release)",
    "La tormenta de Ashka conserva dirección incluso cuando gira sobre sí misma. Esta herencia envuelve el viento en un remolino capaz de contener y desplazar, siempre sujeto al espacio libre, al tamaño del objetivo y a las fuerzas que mantienen el paso."],
  senju: ["Herencia del Primer Bosque","maethra","patronazgo mortal","Clan Senju · Mokuton · Hashirama",
    "El clan Senju es mortal y no desciende de Maethra. Su vínculo con la Primera Madre nació del cuidado de los bosques y de una afinidad transmitida con la tierra y el agua. Maethra es patrona y raíz espiritual de su tradición; la facultad de dar forma a la madera sigue siendo una herencia del clan, no sangre divina."],
  uzumaki: ["Vitalidad de la Espiral","maethra","patronazgo mortal","Clan Uzumaki · Vitalidad hereditaria y Cadenas Adamantinas",
    "El clan Uzumaki es mortal y no desciende de Maethra. La Primera Madre inspira su vínculo con la fuerza vital, la resistencia y la continuidad de la vida; el patronazgo es cultural y espiritual, no una sangre divina. La vitalidad no concede por sí sola la mordida curativa de Karin, técnicas de sellado ni las Cadenas Adamantinas."],
  "kg-yanaru": ["Sangre del Enlace de Voces","ashka","eco de última voz","Kekkei Genkai de Yanaru",
    "La última voz de Ashka une mensajes que la distancia separaría. Esta sangre enlaza las impresiones de quienes comparten una misma creación, sin leer la mente de extraños ni multiplicar las acciones de sus portadores. Comunicar no significa controlar."],
  fluyente: ["Sangre de la Corriente Viva","thalos","herencia vinculada","Cuerpo fluyente · clan Hōzuki",
    "Thalos conoce el agua como camino y como cuerpo. Esta herencia permite ceder rigidez y seguir la corriente, pero el agua también conserva vulnerabilidades: puede dispersarse, agotarse o quedar contenida. La fluidez no equivale a intangibilidad ni a inmunidad universal."]
};

const CLAVES_OBLIGATORIAS = [
  "maethra","ikkra","thalos","ignis","orun","nerys","ashka","varro","vhaeros","aster","nocta",
  "bastio","verde","cendra","ennia","moneta","ahnkree","gracefeel","cazador","seyra","dhoren",
  "kg-futton","cristal","kg-meiton","detonacion","humo","kg-hyoton","kg-jogan","mutable","carmesi",
  "kg-kokugan","onirica","kg-yoton","magnetica","kg-deiton","brasa","kg-rinha","orbe","kg-ryuzetsu",
  "gemela","calorseco","kg-senrigan","kg-kaguya","kg-koton","kg-ranton","kg-swift","kg-taifuton",
  "senju","uzumaki","kg-yanaru","fluyente"
];

function crearVinculo(id, datos) {
  const dios = DIOSES[datos[1]];
  if (!dios) throw new Error(id + ": deidad inexistente " + datos[1]);
  return {
    dios: datos[1],
    deidad: dios.nombre,
    jerarquia: dios.jerarquia,
    primigenio: dios.primigenio,
    padre: dios.padre ?? null,
    tipo: datos[2],
    lore: datos[4]
  };
}

export function aplicarLinajesDivinos(D) {
  const errores = [];
  for (const id of CLAVES_OBLIGATORIAS) {
    const datos = LINAJES[id];
    const l = D.linajes?.find(x => x.id === id);
    if (!datos) errores.push(id + ": falta definición de lore");
    else if (!l) errores.push(id + ": falta el linaje en el catálogo");
  }
  if (errores.length) throw new Error(errores.join("\n"));

  for (const [id, datos] of Object.entries(LINAJES)) {
    const l = D.linajes.find(x => x.id === id);
    if (!l) continue;
    const vinculo = crearVinculo(id, datos);
    l.nombre = datos[0];
    l.alias = datos[0];
    l.kekkeiAliasBase = datos[0];
    l.referenciaDM = datos[3];
    l.deidad = datos[1];
    l.deidadNombre = vinculo.deidad;
    l.deidadJerarquia = vinculo.jerarquia;
    l.deidadPrimigenia = vinculo.primigenio;
    l.vinculoDivino = vinculo;
    l.loreDivino = datos[4];
    l.rasgo = "Vínculo con " + vinculo.deidad + ": " + datos[4].split(/(?<=[.!?])\s+/u)[0];
    l.origenDivino = vinculo.tipo === "sangre divina" ? "sangre" :
      vinculo.tipo === "sueño divinizado" ? "sueño" :
      vinculo.tipo === "patronazgo mortal" ? "patronazgo" : "eco";
  }

  // Vincula cada beneficio de los 21 árboles a su origen sin tocar requisitos, IDs ni costes.
  for (const d of D.dotes ?? []) {
    if (!d.legado || !LINAJES[d.legado]) continue;
    const vinculo = crearVinculo(d.legado, LINAJES[d.legado]);
    d.deidad = vinculo.dios;
    d.vinculoDivino = vinculo;
  }

  // Los requisitos históricos de herencia permanecen intactos. Resuelve cada herencia por su ID de
  // linaje, el ID de Kekkei que la originó o su requisito explícito; nunca cambia la clave técnica.
  const herenciasSinLore = [];
  for (const h of D.herencias ?? []) {
    const linaje = D.linajes.find(l =>
      l.id === h.sangre ||
      l.kekkeiId === h.sangre ||
      l.herencia === h.nombre ||
      l.req === h.nombre ||
      (l.aliasHerencias ?? []).includes(h.nombre)
    );
    const id = LINAJES[h.sangre] ? h.sangre : (linaje?.id ?? h.sangre);
    const datos = LINAJES[id];
    if (!datos) {
      herenciasSinLore.push(h.nombre + " [" + String(h.sangre ?? "sin-sangre") + "]");
      continue;
    }
    h.nombreCampana = datos[0];
    h.referenciaDM = linaje?.referenciaDM ?? datos[3];
    h.deidad = datos[1];
    h.vinculoDivino = crearVinculo(id, datos);
    h.loreDivino = datos[4];
  }

  // El compendio conserva sus claves técnicas y todas sus entradas deben resolver una sangre con lore.
  const genkaiSinLore = [];
  for (const e of D.kekkeiNaruto?.genkai ?? []) {
    const datos = LINAJES[e.lineageId];
    if (!datos) {
      genkaiSinLore.push(e.id + " -> " + e.lineageId);
      continue;
    }
    e.nombreCampana = datos[0];
    e.deidad = datos[1];
    e.vinculoDivino = crearVinculo(e.lineageId, datos);
  }

  const linajesSinLore = (D.linajes ?? [])
    .filter(l => l.legado || l.shinobi || l.kekkeiGenkai || l.herencia)
    .filter(l => !LINAJES[l.id]);
  if (linajesSinLore.length || herenciasSinLore.length || genkaiSinLore.length) {
    const resumen = [
      ...linajesSinLore.map(l => "Linaje: " + l.id),
      ...herenciasSinLore.map(x => "Herencia: " + x),
      ...genkaiSinLore.map(x => "Kekkei: " + x)
    ];
    throw new Error("Faltan vínculos divinos/lore:\\n" + resumen.join("\\n"));
  }

  for (const m of D.miradas ?? []) {
    const linaje = D.linajes.find(x => x.id === m.linaje);
    if (!linaje?.loreDivino) continue;
    m.nombreCampana = linaje.alias;
    m.referenciaDM = linaje.referenciaDM;
    m.deidad = linaje.deidad;
  }

  D.loreLinajesDivinos = {
    version: 1,
    nota: "Las relaciones marcadas como eco, sueño o patronazgo no conceden automáticamente una sangre divina ni sus dotes.",
    totalLinajes: Object.keys(LINAJES).length,
    dioses: Object.entries(DIOSES).map(([id, d]) => ({ id, nombre: d.nombre, jerarquia: d.jerarquia, primigenio: d.primigenio, canon: d.canon }))
  };

  const deidadesKekkei = aplicarDeidadesKekkei(D);

  const fallos = validateCatalog(D);
  if (fallos.length) throw new Error(fallos.join("\n"));
  return { linajes: Object.keys(LINAJES).length, beneficios: (D.dotes ?? []).filter(d => d.vinculoDivino).length, deidadesKekkei: deidadesKekkei.deidades, linajesKekkei: deidadesKekkei.linajes };
}

if (import.meta.url === "file://" + process.argv[1]) {
  const D = readCatalog();
  const r = aplicarLinajesDivinos(D);
  writeCatalog(D);
  console.log("Vínculos divinos: " + r.linajes + " linajes; " + r.beneficios + " beneficios vinculados. IDs y requisitos preservados.");
}
