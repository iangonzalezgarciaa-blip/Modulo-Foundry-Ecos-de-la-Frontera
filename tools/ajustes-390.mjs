/**
 * 3.90 · Usos cotidianos de Cuerpo (grados 0–1).
 * Da a cada técnica de la rama una aplicación explícita fuera de combate,
 * sin cambiar acciones, daño, alcance, costes ni duración.
 * Idempotente; se ejecuta antes de ajustes-374 para reconstruir las fichas legibles.
 */
import { readCatalog, writeCatalog, validateCatalog } from './catalog.mjs';

const USOS = {
  'cuerpo-golpe-hondo': 'Puedes dirigir el golpe contra una puerta, tablón, poste o barrera inanimada que esté a tu alcance. El DM determina su CA y PG según material y tamaño. No aplica Brecha ni derriba objetos por ser criaturas, y no abre cerraduras ni destruye materiales resistentes automáticamente.',
  'cuerpo-guardia': 'Si una trampa o peligro visible te obliga a defenderte con una tirada de ataque contra tu CA durante este instante, conserva el +1 a la CA aunque debas permanecer inmóvil. No ayuda contra peligros que pidan una salvación o no hagan una tirada de ataque.',
  'cuerpo-impulso': 'Puedes duplicar tus saltos para cruzar una zanja, alcanzar un saliente o subir a una plataforma. La distancia sigue limitada por tu salto normal duplicado y la caída segura solo cubre 6 m; no atraviesas obstáculos ni alcanzas un lugar que no tenga espacio para aterrizar.',
  'cuerpo-nudos-libres': 'Fuera de combate, puedes aflojar cuerdas, nudos, redes y ataduras mundanas de una persona voluntaria o de un objeto. Sigues haciendo la prueba de Destreza o Juego de Manos contra la CD fijada por el DM; no libera cadenas, grilletes cerrados, presas ni sellos mágicos.',
  'cuerpo-postura': 'Puedes mantener el equilibrio sobre suelo resbaladizo, una embarcación que se balancea o una superficie inestable. La ventaja se aplica solo a las pruebas o salvaciones que el DM pida para resistir una caída, empujón o agarre mientras dure la postura.',
  'cuerpo-aguantar': 'La misma reacción sirve ante una caída, un derrumbe, una trampa o un objeto que te golpee, siempre que la fuente cause daño contundente, cortante o perforante. No reduce otros tipos de daño y conserva el coste de reacción y el disparador de la técnica.',
  'cuerpo-codazo': 'Puedes golpear un objeto inanimado expuesto —por ejemplo, una tabla quebradiza, una junta floja o un mecanismo atascado— usando las reglas normales de CA y PG de objetos. El derribo y Brecha solo afectan a criaturas; el golpe no abre cerraduras ni rompe materiales resistentes automáticamente.',
  'cuerpo-martillo': 'El golpe reforzado también puede clavar una cuña, asentar una estaca o quebrar una pieza frágil de madera, yeso o material similar. Si el DM trata la pieza como objeto, usa su CA y PG normales; no aplicas el derribo a objetos ni ignoras su resistencia.',
  'cuerpo-lluvia': 'Puedes emplear los dos golpes para apartar escombros sueltos o romper una barrera frágil que obstruya un paso. Cada impacto se resuelve contra la CA y los PG del objeto; no daña automáticamente una estructura sólida ni convierte dos golpes en una única prueba superada.',
  'familia-mano-gigante': 'El alcance aumentado te permite recoger un objeto, accionar una palanca o alcanzar una cuerda a hasta 3 m adicionales si está libre y puedes manipularlo. No aumenta tu capacidad de carga, no te permite agarrar a alguien sin una prueba y no atraviesa paredes ni cierres.',
  'cuerpo-palma-desvia': 'También puedes apartar con la reacción un proyectil o mecanismo de trampa visible que te ataque mediante una tirada contra tu CA. El +3 se aplica solo contra ese ataque; no protege contra áreas, explosiones ni efectos que pidan una salvación.',
  'cuerpo-juntura': 'Puedes golpear una unión expuesta, bisagra o punto débil de un objeto para aflojarlo o dañarlo. El DM usa la CA y PG del objeto según su material; Brecha solo afecta a criaturas y el golpe no desmonta automáticamente una pieza bien asegurada.',
  'cuerpo-escape': 'Fuera de combate, el desplazamiento de hasta 3 m te permite salir de una baldosa inestable, cruzar un hueco corto o apartarte de un mecanismo que acaba de activarse, siempre que veas y puedas ocupar la casilla de destino. No atraviesas paredes, rejas ni puertas cerradas.',
  'cuerpo-salto': 'El salto triple sirve para alcanzar una cornisa, superar un obstáculo, subir a un tejado bajo o llegar hasta alguien que necesita ayuda. Sigues necesitando espacio para aterrizar y una ruta físicamente posible; la inmunidad al daño de caída no evita quedar atrapado o golpearte con obstáculos laterales.',
  'cuerpo-sombra-danzante': 'Puedes usar el desplazamiento para alcanzar un saliente, una rama firme, una ventana abierta o una posición elevada desde la que ayudar a otra persona. El destino debe ser visible y físicamente alcanzable; no atraviesas superficies, no vuelas y el desplazamiento continúa limitado a 3 m.'
};

const D = readCatalog();
let cambiadas = 0;
for (const [id, uso] of Object.entries(USOS)) {
  const t = D.tecnicas.find(x => x.id === id);
  if (!t) throw new Error(`Falta la técnica de Cuerpo: ${id}`);
  const texto = String(t.texto ?? '');
  const marker = 'Fuera de combate:';
  let base = texto;
  const old = texto.indexOf(marker);
  if (old >= 0) base = texto.slice(0, old).trim();
  const nuevo = `${base}\\n\\nFuera de combate: ${uso}`;
  if (nuevo !== texto) { t.texto = nuevo; cambiadas++; }
}
D.ajustes390 = { usosCotidianosCuerpo: Object.keys(USOS).length, cambiadas };
const errores = validateCatalog(D);
if (errores.length) throw new Error(errores.join('\\n'));
writeCatalog(D);
console.log(`3.90: ${Object.keys(USOS).length} técnicas de Cuerpo con uso fuera de combate explícito (${cambiadas} modificadas).`);
