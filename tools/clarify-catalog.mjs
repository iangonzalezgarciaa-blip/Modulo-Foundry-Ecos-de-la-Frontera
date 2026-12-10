import {readCatalog,writeCatalog,validateCatalog} from './catalog.mjs';
import {fichaLecturaHTML} from '../scripts/verbe-reading.js';
const D=readCatalog();
const textos={
 'rastro-ver-todo':'Durante 8 horas ves el Verbe como luz. Dentro de un radio de 1,5 km a tu alrededor sabes dónde está toda criatura con Verbe, qué naturaleza tiene, si su Verbe es más débil, parejo o más fuerte que el tuyo, si su reserva está llena, a medias, baja o vacía y si su cuerpo está ileso, herido o a punto de caer (impresiones, no cifras). Ninguna ilusión ni Velo te engaña. Pide: El valle entero.',
 'fuego-aliento':'Las criaturas alcanzadas hacen una salvación de Destreza. Si fallan, reciben 3d6 de fuego; si tienen éxito, reciben la mitad. Prende los materiales inflamables que alcanza. Al elegir un grado mayor, añade 1d6 por cada grado adicional.',
 'forma-sustitucion':'Cuando ves un ataque con tirada que va a impactarte, puedes cambiarte por un objeto de tu tamaño o menor que esté a 3 m o menos. El ataque golpea al objeto y falla contra ti. Coste base: 2 Verbe; añade 2 por cada grado que el ataque supere tu grado máximo. El grado del ataque es el de la técnica o conjuro; para armas o criaturas se usa la mitad del nivel o valor de desafío, redondeada hacia arriba. Necesitas un objeto válido y ver el ataque. No sirve contra áreas ni salvaciones, salvo lo que permita la dote Sustitución amplia. El DM confirma el objeto y la nueva posición.',
 'pulso-cerrar':'El objetivo recupera una cantidad de puntos de vida igual a 2d8 más el modificador indicado en la ficha. Además cuenta como un tratamiento diario exitoso: deja tratado el estado Malherido y suma el día de tratamiento a la Herida No Tratada. Repetir la técnica no suma varios días de tratamiento en un mismo día ni elimina directamente un nivel de herida. Al elegir un grado mayor, añade 2d8 de curación por cada grado adicional.',
 'viento-filo-creciente':'El objetivo hace una salvación de Destreza. Si la supera, recibe la mitad del daño: 6d8 cortante. Un filo de aire con forma de luna que corre en línea recta hasta 120 ft. Al elegir un grado mayor, añade 1d8 por grado adicional. Pide: Tajo largo. Si falla la salvación, deja Brecha (−2 a la Clase de Armadura durante 1 minuto; hasta 3 se acumulan).',
 'rastro-entero':'Sientes todo el Verbe del área: usuarios, Barreras, lugares de poder y lo que despierta. En el entorno del Vorrh, la lectura resulta abrumadora: salvación de Sabiduría contra dificultad 15 o un nivel de adopción. Pide: Red de sentidos.',
 'pulso-pudrir':'El objetivo hace una salvación de Constitución. Si la supera, recibe la mitad del daño: 10d6 necrótico. Si falla, sus puntos de vida máximos se reducen en una cantidad igual al daño necrótico recibido hasta un Descanso Largo. Sus puntos de vida máximos no pueden bajar de 1. Ablanda: si falla la salvación, deja Grieta (−2 a todas sus salvaciones durante 1 minuto; hasta 3 se acumulan).',
 'quietud-respiracion-ajena':'Le robas el ritmo de la respiración: si falla la salvación, queda Quebrado. Pega poco a propósito: lo que importa es la debilidad que deja. Final: Quebrado: hasta el final de su próximo turno no cuenta su Coraza ni su Fortaleza y el daño ignora sus resistencias.',
 'pulso-cauce-vida':'Concentras tu Pulso en las manos mientras canalizas la técnica y lo vuelcas en una criatura que tocas: recupera puntos de vida. Límites: Técnica cargada: se canaliza desde el panel antes de soltarla; mientras, velocidad 0 y sin reacciones ni choques.',
 'rastro-esconde':'Sabes cuándo miente una criatura que esté dentro del alcance de esta técnica, salvo que supere una salvación de Carisma contra la dificultad de tu Verbe. No la obliga a decir la verdad.',
 'forma-agua-cinco-tiburones':'Cinco formas acuáticas atacan una zona sumergida de 6 m; Destreza mitad. Límites: Los objetivos deben estar sumergidos dentro de la zona y el agua presente debe permitir formar las cinco figuras; el DM determina si el volumen disponible basta. Una sola tirada para la formación, no cinco acciones o ataques completos. Ablanda: si falla la salvación, deja Grieta (−2 a todas sus salvaciones durante 1 minuto; hasta 3 se acumulan).',
 'mirada-aster-indra':'El avatar potenciado descarga una flecha de rayo sobre una franja de 150 m; Destreza reduce a la mitad. Límites: El número de bestias y la forma de reunir su energía se establecen como requisito de historia con el DM; invocar clones no sustituye esa fuente. Afecta a todo lo que cruce la franja, incluidos aliados. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).',
 'pacto-muchas-serpientes':'Serpientes invocadas sujetan hasta tres criaturas próximas entre sí, con Fuerza para resistir. Límites: Cada objetivo repite la salvación al final de cada turno; el éxito termina el efecto. No impone conductas suicidas.',
 'pacto-perro-divisible':'Una bestia vinculada se divide visualmente cuando recibe daño, conservando una única reserva de 60 puntos de vida y una acción de ataque conjunta. Límites: La división redistribuye cuerpos sin recuperar puntos de vida ni generar más acciones o reservas. Una técnica de contención que el DM considere capaz de detener todo el conjunto puede terminar el efecto.',
 'rastro-olfato-cazador':'Con un compañero canino presente obtienes ventaja narrativa para seguir un olor conocido dentro de un rastro reciente. Límites: Agua, olores intensos y magia de ocultación pueden romper el rastro. No revela invisibles: el DM decide si las condiciones permiten localizar el rastro con una prueba.',
 'sello-cuatro-simbolos':'Preparas un recipiente para contener energía o una entidad derrotada, con un ancla y fórmula concreta. Límites: Requiere una entidad vulnerable, un recipiente y autorización del DM. Antes del ritual, el DM determina si el recipiente sirve para esa entidad y fija capacidad, mantenimiento y posibles vías de escape. No captura a cualquier ser con una acción.',
 'sello-cosecha-espiritus':'El grupo acordado con el DM extrae lentamente una entidad sellada y la aloja en un receptáculo preparado. Límites: Antes de iniciar, el DM establece el número de participantes y los preparativos necesarios. Requiere una entidad, un receptáculo y autorización; el DM resuelve el destino del huésped. No roba una bestia ni mata a su portador desde el botón de una ficha.',
 'vasija-gudodama':'Hasta seis esferas de energía forman una guardia con +3 a la Clase de Armadura mientras mantengas Concentración. Límites: Comparten tu acción y reacción. No anulan todo ninjutsu, no destruyen almas o equipo automáticamente. El DM determina qué tipo de energía o técnica puede contrarrestarlas según sus propiedades.',
 'sangre-escape':'Tu sangre reconoce una casilla segura a no más de 3 m y te arrastra hacia ella. Te mueves hasta 3 m (10 ft) a una casilla que eliges, sin gastar movimiento ni provocar ataques de oportunidad. Cada criatura hostil a 18 m hace una prueba de Inteligencia (Arcanos) contra la dificultad de tu Verbe: si falla, te pierde de vista hasta que te encuentre (acción Buscar). Por cada grado por encima de 1, 1,5 m (5 ft) más. Límites: No es teletransporte salvo que la rama lo diga; necesitas un lugar donde estar. Quien te pierde de vista no te ataca hasta encontrarte.',
 'pacto-mensajero':'El animal diminuto aparece a una distancia de hasta 9 m de ti. Desde allí puede llevar un mensaje de 25 palabras a alguien que conoces, siempre que el destino esté a 50 km o menos; luego vuelve con la respuesta.',
 'rastro-marcar':'Puedes marcar el Verbe de una criatura que esté a 18 m o menos de ti cuando aplicas la técnica. Mientras la marca siga activa, sabes dónde está si permanece a 1,5 km o menos de ti.',
 'rastro-hallar':'Desde donde estás, sabes dónde está una criatura o un objeto que conoces si se encuentra dentro de un radio de 1,5 km. El agua corriente y las Barreras ocultan su ubicación.',
 'sello-marca':'Tocas un objeto o una superficie para dejar una marca invisible de tu Verbe. Mientras la marca siga activa, sabes en qué dirección y a qué distancia está mientras permanezca dentro de 15 km. Puedes mantener tantas marcas como tu competencia + 1.',
 'sello-alarma':'Dedicas 1 minuto a colocar un sello cuyo punto de origen esté a 9 m o menos de ti. Vigila un cubo de 6 m de lado. Durante 8 horas, si entra en ese cubo una criatura que no hayas autorizado, recibes una señal si estás a 1,5 km o menos del sello: te despierta si estás dormido o notas un pinchazo si estás despierto.',
 'sello-vuelta':'Tocas un lugar para dejar allí una marca. Mientras siga activa, puedes usar una acción para volver a ese lugar si estás a 1,5 km o menos, llevando lo que cargas y hasta un aliado que toques. Pide: Marca del Regreso.',
 'sangre-vhaeros-amanecer':'Las criaturas dentro de la esfera de 18 m hacen una salvación de Constitución. Si la superan, reciben la mitad del daño: 6d8 radiante. Quienes fallan quedan Cegados durante 1 minuto; los no muertos y los demonios hacen la salvación con desventaja. El cielo clarea visualmente hasta un radio de 1,5 km, pero esa claridad no amplía la esfera donde se resuelven la salvación, el daño y Cegado. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).',
 'divino-madre-caminos':'Tras preparar un umbral cuyo punto de origen esté a 18 m o menos de ti, tú y hasta seis compañeros podéis recorrer hasta 1 km hacia un lugar visitado de este mismo plano. El kilómetro es la distancia del viaje desde el umbral, no el alcance para prepararlo. El DM valida una ruta segura y autoriza un solo uso. No atraviesa Pilares, sellos activos ni dominios cerrados. Límites: No despierta a la Madre ni altera Pilares, Barreras o almas. Conserva los requisitos, acciones y cuotas del Verbe.',
 'sangre-thalos-marea':'Una vez por Descanso Corto, recuperas 1d6 + tu bonificador de competencia de Verbe. Esta recuperación respeta el máximo de reserva, paga la deuda al doble y consume el presupuesto breve compartido. Si ese presupuesto se agotó, no recuperas más. El DM resuelve y registra esta utilidad; mostrar la tarjeta no rellena la reserva por sí solo.',
 'cuerpo-patada':'Tu próximo golpe cuerpo a cuerpo que impacte lanza al aire a un blanco Grande o menor. El blanco hace una salvación de Fuerza contra la dificultad de tu Verbe; si tiene éxito, evita el lanzamiento. Si falla, sube 3 m y cae Derribado con 1d6 de daño. Puedes saltar tras él y darle un golpe sin armas como reacción.',
 'tierra-quiebre':'La tierra tiembla: quien esté en el suelo hace una salvación de Destreza contra la dificultad de tu Verbe cada turno; si falla, queda Derribado. Quien mantenga Concentración hace una salvación de Constitución contra esa dificultad; si falla, la pierde. Se abren grietas: quien esté sobre una de ellas hace una salvación de Destreza contra la dificultad de tu Verbe; si falla, cae 6 m. Los edificios reciben 50 de daño por turno. Pide: Remover la tierra.',
 'forma-pura-empujon':'Una onda corta de Verbe alcanza a una criatura cercana. El objetivo hace una salvación de Fuerza contra la dificultad de tu Verbe. Si tiene éxito, evita el daño y el empuje; si falla, recibe el daño de fuerza indicado en la ficha y es empujado. La ficha no fija la distancia del empuje: el DM resuelve el desplazamiento según la escena.',
 'hilo-ultimo-titiritero':'Cada una de hasta tres criaturas que veas hace una salvación de Fuerza contra la dificultad de tu Verbe. Quien falla queda atado como tu marioneta: en su turno se mueve y ataca como tú decidas, pero no usa técnicas ni conjuros. Cada criatura afectada repite la salvación al final de cada uno de sus turnos; si tiene éxito, queda libre. Las criaturas mayores hacen la salvación con ventaja. Pide: Marioneta viva. Herramienta: Hilo de Verbe (rollo de 50 ft). Con el rollo, llega 10 ft más lejos y la dificultad para soltarse sube 1. Sin él funciona igual, con hilo de tu propio Verbe.'};
for(const t of D.tecnicas){
 if(textos[t.id])t.texto=textos[t.id];
 if(t.id==='forma-rayo-lanza-tormenta')t.texto=t.texto.replace('la arrojas lejos','la arrojas contra el objetivo dentro del alcance indicado en la ficha');
 if(t.id==='forma-clon-sombra')t.texto=t.texto.replace('Es una técnica rara: pocos la aprenden.','Es una técnica poco común; su dominio depende de las dotes y etapas de clon que consigas.');
 if(t.id==='forma-clones-masivos')t.texto=t.texto.replace('Igual que Clon de sombra, pero divides tu Verbe en varias copias a la vez. El máximo depende de tu etapa de dominio y de las dotes de clones; cada copia usa el perfil que hayas desbloqueado.','Igual que Clon de sombra, pero divides tu Verbe en más de una copia a la vez. Clones múltiples permite hasta dos copias; Legión permite hasta tres en las etapas que la habilitan. La etapa, el nivel y las dotes determinan el perfil de cada copia.');
 if(t.divina){const lin=D.linajes.find(l=>l.id===t.acceso?.linaje);if(lin)t.textoJ=t.texto.replaceAll(lin.real,lin.id==='maethra'?'la Madre':'la deidad de este linaje');}
 else if((textos[t.id] || ['forma-rayo-lanza-tormenta','forma-clon-sombra','forma-clones-masivos'].includes(t.id)) && Object.prototype.hasOwnProperty.call(t,'textoJ')) t.textoJ=t.texto;
 t.item.system.description.value=fichaLecturaHTML(t);
}
// Verificación explícita de las tres fichas corregidas: debe ganar a los textos históricos de los datos.
for (const id of ['pulso-pudrir','viento-filo-creciente','rastro-entero']) {
 const t=D.tecnicas.find(x=>x.id===id), nuevo=textos[id];
 if(!t || !nuevo)throw Error(`No se pudo aplicar la corrección de redacción de ${id}.`);
 t.texto=nuevo;
 if(t.divina){const lin=D.linajes.find(l=>l.id===t.acceso?.linaje);t.textoJ=lin?t.texto.replaceAll(lin.real,lin.id==='maethra'?'la Madre':'la deidad de este linaje'):t.texto;}
 else if(Object.prototype.hasOwnProperty.call(t,'textoJ'))t.textoJ=t.texto;
 t.item.system.description.value=fichaLecturaHTML(t);
}
if(!D.tecnicas.find(x=>x.id==='pulso-pudrir')?.texto.match(/sus puntos de vida máximos no pueden bajar de 1/i))
 throw Error('Pulso: Pudrir no conservó la redacción de límite mínimo.');
if(!D.tecnicas.find(x=>x.id==='viento-filo-creciente')?.texto.includes('línea recta hasta 120 ft'))
 throw Error('Viento: Filo creciente no conservó su alcance visible.');
if(!D.tecnicas.find(x=>x.id==='rastro-entero')?.texto.includes('entorno del Vorrh'))
 throw Error('Rastro: Entero no conservó su condición contextual.');
// Las técnicas que eligen varios destinatarios deben permitir seleccionar todos los blancos declarados.
const cantidadesBlancos={
 'pacto-lechuzas':3,
 'familia-voz-mente':4,
 'sangre-cendra-horno':6,
 'hilo-ultimo-titiritero':3
};
for(const[id,cantidad]of Object.entries(cantidadesBlancos)){
 const t=D.tecnicas.find(x=>x.id===id);
 if(!t)throw Error(`Falta la técnica con selección múltiple ${id}.`);
 t.item.system.target??={};
 t.item.system.target.affects??={};
 t.item.system.target.affects.count=String(cantidad);
 t.blancos=cantidad;
}
D.lectura={version:1,tecnicas:D.tecnicas.length};
const errores=validateCatalog(D);if(errores.length)throw Error(errores.join('\n'));writeCatalog(D);
console.log(`Lectura guiada aplicada a ${D.tecnicas.length} técnicas.`);
