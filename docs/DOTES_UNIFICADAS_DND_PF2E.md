> **AVISO — SISTEMA HISTÓRICO, NO VIGENTE.** La progresión activa fue sustituida por el sistema de mega-dones de tres clasificaciones. La regla actual, los 14 huecos, las cadenas y el catálogo jugable están en [MEGA_DONES.md](MEGA_DONES.md) y en `data/mega-dones.json`. Este documento se conserva como referencia de auditoría y compatibilidad; no debe usarse para crear nuevas elecciones de personaje.

# Catálogo unificado de dotes y progresión personal

## Objetivo

La progresión opcional de Ecos representa los talentos que distinguen a una persona de otra. No debe limitar al jugador a una sola familia de dotes: cada hito de progresión abre una elección entre las familias compatibles con su personaje.

Esta regla es propia de la campaña y no forma parte de la progresión estándar de D&D 5e. La distribución de elecciones y los desbloqueos de nivel están detallados en [Progresión de dotes nivel a nivel](PROGRESION_DOTES_NIVEL_A_NIVEL.md).

## Hitos de elección

Se conservan los catorce niveles definidos por la campaña:

| Nivel de personaje | Elección |
|---:|---|
| 2 | Dote a elegir |
| 3 | Dote a elegir |
| 5 | Dote a elegir |
| 6 | Dote a elegir |
| 7 | Dote a elegir |
| 9 | Dote a elegir |
| 10 | Dote a elegir |
| 11 | Dote a elegir |
| 13 | Dote a elegir |
| 14 | Dote a elegir |
| 15 | Dote a elegir |
| 17 | Dote a elegir |
| 18 | Dote a elegir |
| 20 | Dote a elegir |

Los identificadores de los huecos siguen siendo los niveles, por lo que los personajes que ya tienen elecciones guardadas mantienen su asignación. El hueco de linaje de nivel 1 continúa siendo independiente y solo aparece cuando la ficha o el DM lo habilitan.

## Familias que compiten en cada hito

Todos los hitos normales admiten estas familias. El selector conserva un filtro por familia, pero deja de imponer una categoría obligatoria al nivel.

- **Origen:** opciones de nivel 1, principalmente de D&D 2024.
- **General:** dotes generales y talentos universales.
- **Clase y combate:** opciones que requieren una característica de clase o un estilo de combate.
- **Habilidad:** especialización, entrenamiento, pericia y talentos ligados a competencias.
- **Especie y linaje:** opciones de ascendencia que deben coincidir con la especie o linaje del personaje.

La categoría no elimina los requisitos originales. Una dote de clase sigue exigiendo la característica o clase correspondiente; una dote de especie no se ofrece como compatible con cualquier ascendencia.

## Fuentes del catálogo

### D&D 5e oficial

El selector lee los documentos directamente de los compendios D&D5e instalados en el mundo de Foundry:

- `dnd5e.items`: dotes del catálogo SRD heredado de 2014.
- `dnd5e.feats24`: familias de dotes de 2024.
- Otros compendios instalados cuyo identificador o etiqueta los declare expresamente como `Feats` o `Dotes` del sistema D&D5e.

Los documentos originales no se duplican ni se reescriben dentro del repositorio. Se conservan su descripción, imagen y fuente en el compendio de origen. Se deduplican copias repetidas de una misma dote y edición, pero se mantienen separadas las versiones 2014 y 2024 cuando son reglas diferentes. No se importan compendios de rasgos de clase, raza, trasfondo o monstruos como si fueran dotes de elección.

El catálogo solo puede mostrar las fuentes que estén instaladas y disponibles en ese mundo. No descarga ni añade automáticamente libros que no estén presentes.

### Dotes propias de Ecos

Las 88 dotes originales del catálogo `data/dotes-dnd5e-originales.json` se mantienen como opciones de pleno derecho. No se reemplazan por el catálogo oficial; compiten con él en los mismos hitos y conservan sus requisitos, nivel y reglas propias.

### Conversiones PF2e → D&D 5e

El conversor mantiene las conversiones en el compendio local de Foundry y las marca, de origen, como pendientes de revisión individual. La automatización de un efecto no equivale a una aprobación de equilibrio.

En la pestaña de dotes, el DM puede activar **Mostrar conversiones PF2e pendientes para revisar**, abrir cada ficha y leer su adaptación antes de registrar la aprobación individual. El botón de aprobación escribe:

- `revisionIndividual: "aprobada"`
- `compatibilidadDnd: "verificada"`
- responsable y fecha de revisión en los metadatos de adaptación.

Solo las conversiones con ambas marcas aprobadas entran en las elecciones de los jugadores. La aprobación es individual, nunca por lote. Si el conversor vuelve a generar una dote, sus marcas vuelven al estado pendiente y se requiere revisar la nueva versión.

### Conversiones PF2e que ya tienen contraparte D&D

Las siguientes identidades fuente no se ofrecen otra vez desde el compendio PF2e importado, porque ya cuentan con su opción u opciones D&D dentro del catálogo de Ecos:

| Identidad PF2e | Opción D&D integrada en Ecos |
|---|---|
| Natural Medicine | Herbolaria de campaña |
| Battle Medicine | Primeros auxilios tácticos |
| Robust Recovery | Protocolo antitóxico y Resistencia antitóxica |
| Titan Wrestler | Presa de coloso y Dominio de colosos |
| Nimble Dodge | Desvío instintivo |
| Group Impression | Impresión colectiva |
| Plant Empathy | Susurros de la hojarasca |

La ficha D&D adaptada es la que participa en la progresión de los jugadores. El documento PF2e heredado se conserva para compatibilidad de personajes existentes, pero no debe aprobarse como una segunda elección con el mismo efecto.

### Conversiones nuevas de las etapas 25 y 26

Las dos tandas siguientes ampliaron la selección con talentos propios de D&D 5e, inspirados en conceptos PF2e pero reescritos y nivelados para la economía de D&D:

| Fuente PF2e | Dote D&D de Ecos | Nivel D&D |
|---|---|---:|
| Secret Speech | Discurso cifrado | 1 |
| Train Animal | Adiestramiento de campo | 2 |
| Rapid Mantel | Saliente rápido | 4 |
| Folk Dowsing | Radiestesia de campo | 4 |
| Shield Block | Bloqueo reactivo | 4 |
| Supertaster | Paladar experto | 8 |
| Quick Climb | Escalada magistral | 8 |
| Incredible Scout | Vanguardia alerta | 12 |
| Legendary Linguist | Lengua franca | 16 |
| Legendary Guide | Guía del horizonte | 16 |

**Criterios de adaptación:** las acciones PF2e se sustituyeron por acciones, Reacciones, competencias y descansos D&D; los grados de éxito y escalados de cuatro rangos se descartaron. Las cadenas de prerrequisitos se mantienen como dependencias de dotes D&D: Escalada magistral exige Escalada fluida; Vanguardia alerta exige Vigía meticuloso; Guía del horizonte exige Cartógrafo de rutas. Lengua franca requiere cinco idiomas registrados en la ficha y Pericia en Historia.

La competencia con escudos de Bloqueo reactivo se comprueba en las proficiencias de armadura de la hoja. Los idiomas de Lengua franca se comprueban desde los idiomas declarados y personalizados en la ficha. No se ofrecen por el mero texto descriptivo.

## Nivelación y requisitos

- Ninguna dote puede tomarse antes de su nivel mínimo.
- Las dotes de Origen de 2024 comienzan en nivel 1.
- Las dotes generales de 2024 respetan su requisito de nivel 4.
- Los Dones Épicos de 2024 respetan su requisito de nivel 19; por eso solo están disponibles en el último tramo de la progresión.
- Las dotes heredadas de 2014 sin un nivel explícito usan nivel 4 como umbral inicial de campaña, acorde a su adquisición habitual mediante Mejora de característica.
- Las dotes con prerrequisitos de característica, competencia, pericia, clase o dote anterior deben cumplirlos. Cuando el módulo no puede validar un prerrequisito complejo, la ficha queda pendiente de confirmación del DM; no se trata como cumplido.
- Las opciones poco comunes o raras conservan el control del DM.
- Las dotes repetibles solo pueden volver a escogerse cuando su propia regla lo permite.

La selección automática y la aprobación del DM son controles distintos: el DM puede revisar una excepción, pero una dote no se vuelve elegible para un jugador por el mero hecho de que el módulo haya podido leer su documento.

## Comprobaciones de equilibrio para conversiones PF2e

Antes de aprobar una conversión, el DM debe comprobar individualmente:

1. **Nivel y potencia:** comparar el beneficio total con dotes de D&D que se obtengan en el mismo tramo.
2. **Economía de acciones:** traducir acciones y reacciones de PF2e a acciones, acciones adicionales y reacciones de D&D sin conservar ventajas de la economía original.
3. **Recursos y frecuencia:** ajustar usos, descansos, costes, límites por turno y consumos a la economía de D&D.
4. **Duración, alcance y objetivos:** verificar concentración, distancias, número de criaturas, condiciones y límites temporales.
5. **Tiradas y progresión:** sustituir grados de éxito, bonificadores tipados y escalados de PF2e por salvaciones, competencias y escalados válidos en D&D.
6. **Interacciones:** revisar acumulación con clase, subclase, conjuros, objetos, otras dotes y reglas de la campaña.
7. **Automatización:** comprobar que el efecto implementado en Foundry coincide exactamente con el texto aprobado; los efectos manuales deben quedar claramente identificados.

## Criterio de publicación

Una opción se considera lista para jugadores cuando tiene nivel, familia, requisitos, texto D&D, efectos, costes, límites y pruebas revisados. Una conversión automática, parcial o manual puede seguir siendo útil para el DM, pero no se incorpora a la selección de jugadores hasta que pase la revisión individual.

Esta política evita declarar como convertidas y equilibradas miles de entradas solo porque el conversor pudo importarlas.


## Etapa 27 · utilidad social y orientación narrativa

Se añaden dos conversiones sencillas, sin nuevas automatizaciones de combate ni subsistemas:

| Fuente PF2e | Dote D&D de Ecos | Nivel D&D |
|---|---|---:|
| A Home in Every Port | Un hogar en cada puerto | 12 |
| Divine Guidance | Guía divina | 16 |

**Un hogar en cada puerto** requiere Carisma 16 y permite encontrar alojamiento cómodo y comidas corrientes para el personaje y hasta tantos aliados como su bonificador de competencia, durante 24 horas. El uso se limita a una vez por asentamiento cada siete días y depende de que exista un residente dispuesto.

**Guía divina** exige Sabiduría 15 y Pericia en Religión. Tras diez minutos de estudio o meditación, una prueba de Sabiduría (Religión) CD 15 puede dar una pista simbólica proporcionada por el DM. El uso se limita a una vez por Descanso Largo; no resuelve el acertijo ni revela información inaccesible para el personaje.


## Etapa 28 · transcripción fonética

Se incorpora **Entrenamiento fonético**, adaptación de *Phonetic Training* de PF2e, como dote de habilidad D&D de nivel 4:

- **Requisito:** Inteligencia 13 y competencia en Historia.
- **Beneficio:** permite reproducir palabras o frases breves de un idioma desconocido que se hayan escuchado claramente, y escribir una transcripción fonética para reproducir sus sonidos después.
- **Límites:** la transcripción representa sonidos, no significado. No concede comprensión, traducción, lectura ni conversación en ese idioma. Las conversaciones extensas deben registrarse mientras se escuchan y la memoria mantiene sus límites normales.

El catálogo alcanza **101 dotes originales/adaptadas de Ecos**. La adaptación es narrativa y no requiere automatización adicional.


## Etapa 29 · comunicación visual y defensa ante trampas

Se incorporan dos adaptaciones sencillas:

| Fuente PF2e | Dote D&D de Ecos | Nivel D&D |
|---|---|---:|
| Sign Language | Lengua de señas | 1 |
| Wary Disarmament | Desactivación cautelosa | 8 |

**Lengua de señas** requiere competencia en Perspicacia y al menos un idioma conocido. Permite comunicarse mediante la modalidad visual de los idiomas que conoce el personaje, con criaturas que conozcan la misma lengua de señas. Requiere visibilidad, atención y, para conversaciones complejas, ambas manos. No es un código secreto y no permite conversar de forma completa durante un combate.

**Desactivación cautelosa** requiere Destreza 15 y Pericia en Juego de Manos. Si fallas al desactivar una trampa no mágica y tu fallo la activa contra ti, puedes usar tu Reacción antes de resolver el efecto para obtener un bonificador igual a tu bonificador de competencia a la CA contra el ataque desencadenado o ventaja en la salvación correspondiente. Solo protege del primer efecto, no desactiva la trampa ni protege a otras criaturas.

El catálogo alcanza **103 dotes originales/adaptadas de Ecos**. No se han añadido automatizaciones nuevas: la comunicación y la reacción se resuelven mediante las reglas descritas y la gestión normal de la Reacción en D&D.



## Etapa 30 · supervivencia acuática

Se incorporan dos adaptaciones de bajo alcance, útiles en escenas bajo el agua sin crear un subsistema nuevo:

| Fuente PF2e | Dote D&D de Ecos | Nivel D&D |
|---|---|---:|
| Underwater Marauder | Combate subacuático | 2 |
| Breath Control | Control de la respiración | 4 |

**Combate subacuático** requiere competencia en Atletismo y puede elegirse desde el hito 2. Si el personaje no tiene velocidad de nado y tanto él como su objetivo están completamente sumergidos, ignora la desventaja que provenga exclusivamente del combate subacuático al atacar cuerpo a cuerpo con armas contundentes o cortantes. No concede velocidad de nado ni elimina otras fuentes de desventaja.

**Control de la respiración** requiere Constitución 13 y competencia en Atletismo. El personaje puede contener la respiración durante diez veces el tiempo normal determinado por su Constitución y tiene ventaja en salvaciones contra venenos inhalados y peligros no mágicos que dependan de respirar una sustancia. No permite respirar en un ambiente sin aire ni protege contra sustancias que actúen por contacto o ingestión.

El catálogo alcanza **105 dotes originales/adaptadas de Ecos**. Estas dotes no añaden automatizaciones de Foundry: se resuelven mediante el texto y las reglas habituales de D&D.


## Etapa 31 · control de incendios

Se incorpora **Sofocar llamas**, adaptación de *Stifle Flames*, como dote de habilidad de nivel 1:

- **Requisito:** competencia en Naturaleza o Supervivencia. El selector admite cualquiera de las dos, sin exigir ambas.
- **Beneficio:** obtiene +2 a las pruebas de característica que el DM solicite para extinguir un fuego no mágico o contener su propagación.
- **Límites:** requiere medios apropiados, no apaga automáticamente un incendio, no afecta llamas mágicas y no modifica ataques, daño ni salvaciones contra el fuego.

La dote complementa **Fogonero de campaña**, que ayuda a encender y mantener fuegos; Sofocar llamas sirve para controlar o extinguir fuegos peligrosos. No se añade una automatización: el DM determina cuándo hay una prueba y qué medios son adecuados.

El catálogo alcanza **106 dotes originales/adaptadas de Ecos**.


## Búsqueda, lectura y anatomía

El selector busca sobre el catálogo completo por nombre, clase, especie, familia, etiquetas, requisitos y texto descriptivo disponible. La lista visual limita el número de fichas renderizadas; al escribir, filtra el índice completo, no solo las filas que están en pantalla. El detalle conserva la ficha íntegra en un panel separado. En pantallas estrechas, la lista y el detalle pasan a columnas apiladas.

Los requisitos anatómicos son excluyentes y se validan tanto al mostrar como al guardar una dote. No pueden saltarse con una asignación ordinaria del selector. La versión inicial reconoce alas en Dragoncito, Estrícido, Hada/Sprite, Aarakocra y Owlin, y cuatro brazos manipuladores en Thri-Kreen y Uhrak. Animal volador no registra alas automáticamente: puede representar planeo o un descenso controlado. El DM debe declarar alas reales cuando corresponda. Otras anatomías requieren una marca explícita del DM en `flags.ecos-frontera.anatomia` del documento de especie; no se deducen por semejanza de nombre, colas, patas ni brazos auxiliares no manipuladores.

Thri-Kreen no hereda dotes de Anadi, Kholo ni otras especies por una asociación temática. Su identidad se registra como especie propia y sus opciones multibrazo se desbloquean por anatomía. Las dotes que conceden vuelo desde el compendio heredado exigen alas; las mejoras de desplazamiento aéreo que no conceden velocidad de vuelo no reciben esa restricción.


## Caminos de especialización y búsqueda

Las dotes se presentan por familias y etiquetas: protección, lucha libre, exploración, medicina, intriga, señales, oficios, movilidad, clase y otras especialidades. El buscador consulta nombre, descripción, requisitos, especie, clase y etiquetas en el catálogo entero; para mantener la hoja ágil, limita a 120 fichas el render simultáneo y mantiene el panel de detalle separado.

Las dotes nuevas muestran únicamente requisitos y reglas de juego. La elegibilidad depende de la clase real, nivel, dotes previas, competencias y anatomía declarada. Las dotes de vuelo exigen alas registradas; las de presa múltiple exigen brazos manipuladores.


Artífice cuenta con Calibración de campo como dote de clase nivel 4. Las trece clases contempladas tienen una opción distintiva. Thri-Kreen y Uhrak se reconocen como especies multibrazo; Athamasi no desbloquea agarres múltiples porque sus brazos auxiliares no pueden manipular objetos.


## Filtro de especialidad y navegación

El selector separa el tipo mecánico de la especialidad del personaje. El buscador encuentra por nombre, descripción, habilidad, clase, especie, requisito y etiquetas; el filtro **Camino u oficio** permite limitar directamente la lista a una familia como Medicina y cuidado, Oficios y equipo, Exploración y supervivencia, Protección y resistencia o Lucha libre. El nivel sigue siendo un filtro independiente.

Los resultados se muestran en bloques de 120 para evitar una lista pesada. **Mostrar más** añade el siguiente bloque sin obligar a recorrer fichas irrelevantes. La ficha elegida se mantiene en un panel separado y muestra familia, etiquetas, requisitos y descripción completa.
