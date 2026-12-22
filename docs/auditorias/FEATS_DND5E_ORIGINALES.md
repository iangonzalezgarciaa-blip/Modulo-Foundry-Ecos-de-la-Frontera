# Feats originales compatibles con D&D 5e

## Política de diseño

El catálogo jugable de Ecos contiene feats originales. Los compendios externos sirven únicamente para detectar ideas generales que merecen una solución de diseño; sus nombres, descripciones, Rule Elements, rasgos, textos y estructuras no se copian al contenido jugable. Cada entrada se redacta desde cero y se expresa con las herramientas de D&D 5e: características, competencias, pruebas, CD, Acciones, Acciones adicionales, Reacciones, puntos de golpe, descansos y equipo de D&D.

No se trasladan como si existieran en D&D los grados de éxito PF2e, la regla de ±10, MAP, acciones de tres tiempos, estados graduados, bonificadores tipados, CD de clase ni recursos de foco. Cuando una idea requiera una base que D&D no proporciona, se deberá diseñar y probar un feat original de prerrequisito, nombrarlo explícitamente y hacer que el feat principal lo exija; nunca se simulará la regla fuente por debajo.

La taxonomía de adquisición por huecos (clase, especie/linaje, habilidad y general) es una regla opcional de progresión de Ecos, no una regla básica de D&D. Los efectos descritos en cada feat sí deben poder resolverse con D&D 5e y las reglas de campaña expresamente indicadas.

## Etapa 1 · feats de habilidad priorizados

| Feat original | Requisitos D&D | Resolución |
|---|---|---|
| **Herbolaria de campaña** | Competencia en Naturaleza | Permite elegir Sabiduría (Naturaleza) para el procedimiento de heridas de campaña. No sustituye Medicina en otras tareas ni concede competencia. |
| **Desvío instintivo** | Destreza 13 y competencia en Acrobacias | Cuando te eligen como objetivo, antes de la tirada puedes gastar tu Reacción para obtener +2 CA contra ese ataque. Si no alcanza la CA nueva, falla. |
| **Susurros de la hojarasca** | Druida, nivel 1; Sabiduría 13 y competencia en Naturaleza | Dote de clase de Druida. Comunicación limitada y sensorial con plantas y hongos; una pregunta por Descanso Largo, sin control ni información que el organismo no pudiera percibir. |
| **Primeros auxilios tácticos** | Competencia en Medicina y kit de sanador con carga | Acción, alcance 5 pies, prueba de Medicina CD 12; éxito: 1d6 + bonificador de competencia PG. Un objetivo solo puede beneficiarse una vez hasta su Descanso Largo. |

## Etapa 2 · 30 feats de habilidad adicionales

El catálogo acumulado contiene 34 feats originales: los cuatro de la etapa 1 y estos 30 diseños nuevos. Todos se guardan como documentos D&D 5e dentro de `data/dotes-dnd5e-originales.json`; el selector de la hoja los carga desde el archivo integrado, sin instalar un compendio ni subir un JSON local.

| Feat | Requisitos D&D | Resolución |
|---|---|---|
| **Descenso amortiguado** | Competencia en Acrobacias | Reacción al caer al menos 10 pies: reduce el daño en 1d6 + competencia; uso por Descanso Corto o Largo. |
| **Equilibrio sereno** | Competencia en Acrobacias | Ventaja en Acrobacias para mantenerte en pie o cruzar superficies estrechas, resbaladizas o inestables. |
| **Contorsionista metódico** | Destreza 13 y competencia en Acrobacias · nivel 4 | Ventaja en Acrobacias para escapar de presas o ataduras no mágicas. |
| **Escalada fluida** | Competencia en Atletismo | Velocidad de trepar igual a la mitad de la velocidad caminando si tienes una mano libre y no llevas armadura pesada. |
| **Salto medido** | Fuerza 13 y competencia en Atletismo | Aumenta el salto horizontal en tu bonificador de competencia y el vertical en la mitad, redondeada hacia arriba. |
| **Rescate vertical** | Competencia en Atletismo · nivel 4 | Reacción para sujetar a una criatura que cae a 5 pies: Atletismo CD 12, una mano libre, límite de tamaño y uso por Descanso Corto o Largo. |
| **Rastreador persistente** | Competencia en Supervivencia | Ventaja al seguir rastros; con éxito estima número, tamaño y antigüedad aproximada de las criaturas que pasaron. |
| **Huellas ocultas** | Destreza 13 y competencia en Supervivencia · nivel 4 | El grupo que viaja a mitad de velocidad por terreno natural impone desventaja a quienes intenten seguir sus huellas. |
| **Recolector eficiente** | Competencia en Supervivencia | Duplica el resultado de un forrajeo exitoso, una vez por día. No crea recursos ni vuelve comestible lo peligroso. |
| **Pronóstico de intemperie** | Sabiduría 13 y competencia en Supervivencia | Tras 10 minutos, Supervivencia CD 15 para conocer el tiempo natural probable en 5 millas durante 24 horas. |
| **Cartógrafo de rutas** | Sabiduría 13 y competencia en Supervivencia · nivel 4 | Cartografía una ruta recorrida; hasta competencia criaturas obtienen ventaja para orientarse en ella durante 24 horas. |
| **Fogonero de campaña** | Competencia en Supervivencia | Ventaja para encender o mantener fuegos no mágicos bajo lluvia ligera o viento, con combustible adecuado. |
| **Naturalista de campo** | Competencia en Naturaleza | Ventaja para reconocer flora, hongos y bestias comunes; permite valorar si una planta/hongo no mágico es comestible, irritante o dañino. |
| **Lectura de toxicidad** | Competencia en Naturaleza · nivel 4 | Naturaleza o Medicina CD 15 tras examinar una muestra: detecta veneno no mágico, putrefacción o contaminante, sin identificarlo ni neutralizarlo. |
| **Amansador paciente** | Sabiduría 13 y competencia en Trato con animales | Trato con animales CD 13 y 1 minuto para calmar una bestia no hostil agitada por causa no mágica durante 10 minutos. |
| **Lector de fauna** | Competencia en Trato con animales | Tras observar 1 minuto, CD 13 para conocer señales emocionales, heridas visibles y conducta territorial/de protección evidente. |
| **Montura serena** | Competencia en Trato con animales · nivel 4 | Ventaja para controlar una montura entrenada; suma tu competencia a sus salvaciones contra miedo no mágico mientras la montas. |
| **Triaje de descanso** | Sabiduría 13, competencia en Medicina y kit de sanador con carga · nivel 4 | Durante un Descanso Corto, 10 minutos y una carga: añade competencia al resultado de un Dado de Golpe gastado por el paciente; una vez hasta su siguiente Descanso Largo. |
| **Diagnóstico metódico** | Sabiduría 13 y competencia en Medicina | Medicina CD 13 tras 1 minuto: distingue enfermedad no mágica, veneno o lesión física y da ventaja a la siguiente prueba de Medicina sobre la misma dolencia durante 1 hora. |
| **Prevención de campaña** | Competencia en Medicina y kit de sanador con carga · nivel 4 | 10 minutos y una carga: elige un veneno/enfermedad no mágica; ventaja a la siguiente salvación contra ese efecto durante 24 horas. |
| **Archivista de campo** | Competencia en Historia | Tras estudiar fuentes 10 minutos, ventaja a la siguiente prueba de Historia relacionada durante 8 horas. |
| **Investigador de indicios** | Inteligencia 13 y competencia en Investigación | Investigación CD 13 tras 1 minuto: detecta manipulación reciente de indicios y recibe una pista física existente, sin identificar autor. |
| **Analista de mecanismos** | Inteligencia 13 y competencia en Investigación · nivel 4 | Investigación CD 15 sobre mecanismo/trampa no mágico: identifica activador y una forma plausible de evitarlo o desactivarlo. |
| **Memoria de testimonio** | Inteligencia 13 y competencia en Historia | Una vez por Descanso Largo reproduce hasta 25 palabras que oyó personalmente durante los últimos 7 días y comprendió. |
| **Lectura labial** | Competencia en Percepción · nivel 4 | Comprende labios a 60 pies si ve la boca, conoce el idioma y hay luz/visibilidad suficientes; el DM puede pedir Percepción. |
| **Vigía meticuloso** | Sabiduría 13 y competencia en Percepción | Tras observar 1 minuto una zona de 60 pies, ventaja a la siguiente prueba para detectar criaturas/objetos ocultos en 10 minutos; uso por Descanso Corto o Largo. |
| **Interrogador paciente** | Sabiduría 13 y competencia en Perspicacia · nivel 4 | Tras conversar 1 minuto, ventaja a la primera Perspicacia para valorar emoción u ocultación deliberada; una vez por criatura y Descanso Largo. |
| **Negociador sereno** | Carisma 13 y competencia en Persuasión · nivel 4 | En negociación de 10 minutos con criatura amistosa/indiferente, si rechaza la petición puedes proponer otra y sumar competencia a la segunda prueba; una vez por criatura y Descanso Largo. |
| **Código de señales** | Inteligencia 13 y competencia en Engaño | Enseña en 10 minutos un código de gestos sencillos a competencia criaturas; comunicación visual silenciosa a 60 pies. |
| **Red de señales** | Sabiduría 13, competencia en Percepción y Código de señales · nivel 4 | Amplía la red a doble competencia criaturas, señales directas a 120 pies y relevos hasta 300 pies si cada participante ve al siguiente. |

### Requisitos y límites de automatización de la etapa 2

- Los 30 feats se integran automáticamente en el selector y se filtran por categoría, nivel, competencia y característica.
- **Triaje de descanso** y **Prevención de campaña** exigen un kit de sanador con al menos una carga: el selector ahora consulta el inventario y no acepta un kit agotado. El consumo durante el uso descrito en cada feat sigue siendo responsabilidad del jugador/DM.
- **Red de señales** no puede elegirse sin haber adquirido **Código de señales**; el selector comprueba el ID original del feat previo.
- Los efectos de la etapa 2 están redactados como reglas D&D 5e completas, pero sus acciones, Reacciones, ventajas, frecuencias y consumos se resuelven desde el texto del feat y la adjudicación de mesa. Esta etapa no crea 30 botones individuales ni consume automáticamente Reacciones, Dados de Golpe o kits durante su uso. No debe confundirse la carga/validación del catálogo con una automatización de cada efecto.
- Los requisitos estructurados y las descripciones Foundry se validan contra el catálogo para evitar que el texto mostrado difiera del texto auditado.

### Prerrequisitos entre feats

- **Etapa 1:** no introduce prerrequisitos entre feats.
- **Etapa 2:** **Red de señales** exige haber adquirido **Código de señales**. La hoja valida el identificador original del feat; no basta con tener un objeto de nombre parecido.
- Ninguna etapa traslada un requisito o una acción propios de PF2e sin convertirlos explícitamente a reglas D&D.

### Límites explícitos

- Herbolaria de campaña afecta solo el procedimiento de heridas ya definido por Ecos; no reescribe el uso general de Medicina.
- Desvío instintivo no es un aumento permanente de CA: se decide antes de la tirada, afecta a un único ataque y gasta la Reacción aunque ese ataque ya fuese a fallar.
- Susurros de la hojarasca no equivale a *Hablar con las plantas*: la información depende de la percepción limitada del organismo.
- Primeros auxilios tácticos no usa grados de éxito. Una prueba de habilidad de D&D solo tiene éxito si iguala o supera la CD. Un 1 o 20 natural no cambia automáticamente el resultado de una prueba de habilidad. No trata Herida No Tratada, Malherido ni Secuelas.



## Etapa 3 · 30 feats originales adicionales

La tercera etapa incorpora otros 30 diseños originales: **26 dotes de habilidad y 4 generales**. El catálogo jugable pasa a **65 feats D&D 5e**. Cada entrada es una redacción nueva; las fuentes PF2 sirven solo para detectar un concepto de diseño, nunca para copiar texto, identificadores o estructuras.

| Feat original | Nivel | Efecto de D&D 5e |
|---|---:|---|
| **Presa de coloso** | 4 | Amplía a dos categorías el límite de tamaño para apresar o empujar mediante la acción de Ataque. |
| **Dominio de colosos** | 8 | Exige Presa de coloso y Pericia en Atletismo; amplía ese límite a tres categorías. |
| **Protocolo antitóxico** | 4 | Tras una prueba exitosa de Medicina al tratar un veneno, el objetivo suma el bonificador de competencia del sanador a su próxima salvación de Constitución contra ese veneno. |
| **Resistencia antitóxica** | 8 | Exige Protocolo antitóxico y Pericia en Medicina; añade +2 a la salvación posterior tras un tratamiento exitoso. |
| **Intérprete acrobático** | 1 | Permite usar Acrobacias para actuaciones centradas en proezas físicas. |
| **Tácticas de emboscada** | 4 | Tras 10 minutos de preparación, un grupo oculto obtiene ventaja en su primera iniciativa. |
| **Disfraz de reserva** | 1 | Facilita adoptar una identidad ya preparada, sin crear ilusiones ni documentos. |
| **Comentario oportuno** | 1 | Crea una distracción social para facilitar una prueba de Sigilo de un aliado. |
| **Planificador de batallas** | 4 | Un plan previo concede el bonificador de competencia a iniciativa de un grupo limitado. |
| **Ojo biográfico** | 4 | Una conversación permite deducir un dato observable y no secreto sobre una persona. |
| **Trepador de combate** | 4 | Reacción para sumar competencia a una prueba destinada a evitar una caída mientras trepas. |
| **Confabulador** | 4 | Una vez por Descanso Largo permite reformular una explicación social con ventaja en una nueva prueba de Engaño. |
| **Contactos del submundo** | 4 | Busca un contacto clandestino en un asentamiento; el DM define precio, riesgo y disponibilidad. |
| **Falsa devoción** | 1 | Permite usar Religión en vez de Engaño al representar una fe que conoces. |
| **Indagación discreta** | 1 | Una conversación cuidadosa concede ventaja en una prueba de investigación social. |
| **Interpretación distractora** | 4 | Una actuación crea una oportunidad limitada para que aliados crucen una zona con Sigilo. |
| **Conocimiento incierto** | 1 | Tras fallar Arcanos, el DM ofrece una pista plausible que se marca como no verificada. |
| **Palabras de aliento** | 4 | Acción para conceder PG temporales a un aliado, una vez por Descanso Corto. |
| **Impresión colectiva** | 4 | Extiende una prueba de Persuasión a un grupo, comparando la CD de cada objetivo por separado. |
| **Intimidación colectiva** | 4 | Aplica una prueba de Intimidación a varios objetivos sin imponer la condición Asustado. |
| **Confraternizador** | 1 | Facilita reunir rumores públicos tras convivir en un asentamiento. |
| **Herramienta improvisada** | 1 | Permite resolver una manipulación sencilla con materiales comunes, sin conceder competencia con herramientas. |
| **Inoculación de campaña** | 4 | Con Medicina y kit concede ventaja en la próxima salvación contra una enfermedad no mágica específica. |
| **Ojos de la ciudad** | 4 | Busca pistas públicas recientes sobre el paso de una persona conocida en un asentamiento. |
| **Ojo para cantidades** | 1 | Estima cantidades de objetos que se ven claramente. |
| **Mirada intimidante** | 1 | Permite amenazar de forma no verbal a una criatura que te vea, aunque no compartáis idioma. |
| **Presencia intimidante** | 4 | Una demostración física concede competencia adicional a una prueba posterior de Intimidación. |
| **Trepador líder** | 4 | Ayuda a aliados a escalar la misma ruta, concediendo ventaja en una prueba de Atletismo. |
| **Dado fiable** | 4 | Una vez por Descanso Largo puede fijar en 10 una prueba de Investigación antes de tirar. |
| **Explorador de rutas** | 1 | Preparación breve concede ventaja a una prueba de Supervivencia para evitar perderse. |

### Cadenas nuevas de prerrequisitos y migración

- **Presa de coloso → Dominio de colosos.** La base amplía a dos categorías de tamaño únicamente las maniobras de D&D **apresar** y **empujar**. La avanzada exige el feat base, Fuerza 15 y Pericia en Atletismo; amplía el límite a tres categorías. No se trasladan Desarmar, Zancadilla ni Reposicionar como acciones universales de D&D.
- **Protocolo antitóxico → Resistencia antitóxica.** La base usa una prueba binaria de Sabiduría (Medicina); si tiene éxito, aplica el bonificador de competencia del sanador a la siguiente salvación de Constitución del paciente contra ese veneno. La avanzada exige el feat base y Pericia en Medicina; añade +2 a ese mismo bono. No usa éxitos críticos, fallos críticos ni la regla de ±10.

Los Items PF2e antiguos que representaban «Luchador titánico» se migran primero a **Presa de coloso**. Si el personaje tenía Pericia en Atletismo, el DM puede conceder **Dominio de colosos** para conservar la capacidad ampliada. «Recuperación robusta» se sustituye por **Protocolo antitóxico** más **Resistencia antitóxica**; los personajes que ya tenían el Item antiguo deben recibir el feat base además de la avanzada al migrar. No se borran Items antiguos hasta completar una migración reversible de fichas.

### Límite explícito del subsistema de venenos

El tratamiento de venenos del feat se resuelve con éxito/fallo de D&D, sin mejorar grados ni penalizar un 1 natural. La progresión por etapas y cuatro resultados del veneno continúa siendo una **regla casera de campaña de Ecos**, separada del catálogo de feats y de las reglas básicas de D&D 5e. No se declara que ese subsistema completo sea regla oficial de D&D.

## Integración y publicación

El catálogo está versionado en `data/dotes-dnd5e-originales.json`, dentro del repositorio y del paquete del módulo. Foundry debe leer este archivo incluido en el módulo; no se debe pedir al DM que exporte, coloque o suba JSON desde su carpeta local. GitHub Actions valida esquema, identificadores, requisitos, acciones y términos prohibidos. La publicación de una nueva versión en `main` activa el Release de GitHub y el actualizador nativo de Foundry.

Cada etapa se considera lista solo cuando sus feats, integración en la hoja, pruebas y paquete pasan CI. Las etapas 1–13 cubren 76 diseños originales; la revisión del inventario fuente continúa por tandas y no declara adaptadas las 6.469 entradas PF2e.


## Etapa 4 · Aptitud polivalente

El catálogo suma **65 dotes originales D&D 5e**. **Aptitud polivalente** es una dote general de nivel 4, redactada desde cero:

- En una prueba de característica basada en una habilidad en la que no tienes competencia, añade la mitad de tu bonificador de competencia, redondeada hacia abajo.
- No se acumula con otra fuente que ya añada cualquier parte de tu bonificador de competencia a esa misma prueba (incluida media competencia).
- No se aplica a salvaciones, ataques, pruebas con herramientas ni habilidades competentes.
- El runtime consulta el bonificador de competencia vigente de D&D 5e en cada tirada; no crea un Active Effect fijo. Al retirar la dote, el siguiente chequeo deja de aplicar el bono.
- Los Items antiguos de **Improvisación no entrenada** se reconocen como compatibilidad y reciben esta misma regla D&D. Se abandona la fórmula por nivel de PF2e; no se traslada al catálogo jugable ni a la hoja D&D.

## Etapa 5 · Tratamiento coordinado e Impresión colectiva

El catálogo suma **66 dotes originales D&D 5e**.

### Tratamiento coordinado
- Dote de habilidad de nivel 4; exige Pericia en Medicina.
- En el procedimiento de heridas de campaña permite incluir a dos pacientes en una única prueba de Sabiduría (Medicina).
- El resultado se compara por separado con la CD de cada paciente; el intento diario y el progreso de Herida No Tratada, Malherido y Secuelas se resuelven individualmente.
- Solo se aplica al usar Medicina. Elegir Naturaleza mediante Herbolaria de campaña limita el tratamiento a un paciente; no altera Primeros auxilios tácticos.

### Impresión colectiva
- El feat D&D original se integra con el botón **Influir**.
- Exige Persuasión entrenada, una conversación de al menos 10 minutos con todos los objetivos y no puede completarse durante combate activo.
- El límite de objetivos es PB + modificador de Carisma; una única tirada se compara por separado con la CD/actitud de cada objetivo.
- Solo se usa una vez hasta completar un Descanso Largo. El módulo registra el uso en el actor y lo restablece con `dnd5e.restCompleted`.
- Los Items PF2e antiguos de Impresión de grupo conservan su escala heredada de 10/20 objetivos únicamente como compatibilidad; esa escala no se usa para el feat D&D original.


## Etapa 6 · movilidad avanzada

El catálogo alcanza **68 feats originales D&D 5e**. Esta tanda añade dos diseños construidos con reglas de D&D y corrige la taxonomía de Empatía vegetal:

| Feat original | Nivel | Requisitos | Resolución |
|---|---:|---|---|
| **Ascenso experto** | 4 | Fuerza 13, Pericia en Atletismo y Escalada fluida | Tu velocidad de trepar pasa a igualar tu velocidad caminando si tienes una mano libre y no llevas armadura pesada. Conservas los límites de superficies lisas, resbaladizas o inestables y el riesgo de caída. |
| **Salto de potencia** | 7 | Fuerza 15, Pericia en Atletismo y Salto medido | Con carrera previa de 10 pies, añade 10 pies al salto horizontal y 5 pies al alto. El salto sigue consumiendo movimiento disponible y no evita pruebas o límites del terreno. |

**Empatía vegetal / Susurros de la hojarasca:** ahora se clasifica como dote de clase de Druida de nivel 1. No es una dote de especie Firbolg ni concede acceso automático a todos los personajes. La compatibilidad con Items antiguos conserva el efecto contextual ya implementado.

La etapa 6 no automatiza movimiento ni crea efectos permanentes: el resultado se aplica como regla del feat dentro de las reglas de salto y escalada de D&D. El selector comprueba los requisitos y el prerrequisito de Salto medido.


## Etapa 7 · sigilo y lectura de acuerdos

El catálogo alcanza **70 feats originales D&D 5e**. Esta etapa añade dos herramientas de habilidad con límites expresos:

| Feat original | Nivel | Requisitos D&D | Resolución |
|---|---:|---|---|
| **Guardado discreto** | 1 | Destreza 13 y competencia en Juego de manos | Ventaja al esconder un objeto Diminuto sobre tu persona ante observadores pasivos; no sirve contra un registro activo ni vuelve invisible el objeto. |
| **Lector de contratos** | 1 | Inteligencia 13 y competencia en Investigación | Tras 10 minutos, Investigación CD 15 sobre un acuerdo escrito no mágico; el DM señala una contradicción, ambigüedad u obligación textual. Una prueba por versión del documento. |

No se automatizan las tiradas ni se modifican pasivamente las fichas: el jugador aplica las condiciones descritas y el DM resuelve la prueba D&D correspondiente.


## Etapa 8 · examen de evidencias físicas

El catálogo alcanza **71 feats originales D&D 5e**. Esta etapa añade **Examen forense**, una herramienta de Medicina para investigar cadáveres sin convertir una prueba en una revelación automática:

| Feat original | Nivel | Requisitos D&D | Resolución |
|---|---:|---|---|
| **Examen forense** | 4 | Sabiduría 13 y competencia en Medicina | Tras 5 minutos, Sabiduría (Medicina) CD 15. Con éxito, el DM comunica una pista y categoría amplia; permite una prueba inmediata de seguimiento con +2, limitada a esa evidencia. Una vez por cadáver. |

El DM puede elevar la CD o negar información útil si los restos están alterados, incompletos o deteriorados. No identifica automáticamente el arma, veneno, enfermedad, autor o la hora exacta de muerte; tampoco revela causas mágicas. La dote no crea un procedimiento de autopsia automático ni sustituye el criterio del DM.


## Etapa 9 · infiltración social

El catálogo alcanza **72 feats originales D&D 5e**. Se añade **Paso de incógnito**, nivel 4:

- **Requisitos:** Carisma 13, Pericia en Engaño y Disfraz de reserva.
- **Efecto:** mientras llevas puesto el disfraz preparado y actúas según esa identidad, puedes usar Carisma (Engaño) en lugar de Destreza (Sigilo) para desplazarte discretamente entre una multitud o por una zona poblada donde tu papel no resulte inusual.
- **Límites:** no te vuelve invisible ni oculto, no permite cruzar áreas restringidas y no sustituye Sigilo ante un observador que te vigila directamente. Si contradices el papel asumido, el DM puede negar la sustitución.

La dote requiere Disfraz de reserva como prerrequisito estructurado; el selector no la ofrece como opción independiente.


## Etapa 10 · apoyo frente al miedo

El catálogo alcanza **73 feats originales D&D 5e**. Se añade **Voz serena**, una dote de habilidad de nivel 1:

- **Requisitos:** Carisma 13 y competencia en Persuasión.
- **Uso:** como una Acción, elige hasta un número de aliados igual a tu bonificador de competencia, a 10 pies o menos, que puedan oírte y estén Asustados.
- **Beneficio:** cada objetivo tiene ventaja en la siguiente tirada de salvación que realice durante el próximo minuto para terminar el efecto específico que le impone Asustado, si ese efecto permite repetir esa salvación.
- **Frecuencia:** una vez por Descanso Largo.

Voz serena no elimina Asustado ni concede una salvación inmediata; no se activa contra efectos que no permitan una nueva salvación. No se acumula con otras fuentes de ventaja. Es distinta de Palabras de aliento, que concede puntos de golpe temporales.


## Etapa 11 · defensa frente a mentiras directas

El catálogo alcanza **74 feats originales D&D 5e**. Se añade **Ojo del embustero**, dote de habilidad de nivel 1:

- **Requisito:** competencia en Engaño.
- **Efecto:** cuando el DM pide una prueba de Sabiduría (Perspicacia) para determinar si una afirmación dirigida directamente a ti es una mentira deliberada durante una conversación bilateral, puedes hacer una prueba de Carisma (Engaño) en su lugar.
- **Límites:** no se aplica a discursos que solo escuchas, textos escritos, mensajes de terceros, omisiones ni engaños involuntarios. No concede ventaja ni revela cuál es la verdad.

Ojo del embustero no sustituye Interrogador paciente: esa dote concede ventaja limitada para valorar emociones u ocultación después de conversar; esta permite sustituir una habilidad concreta al evaluar una mentira directa.


## Etapa 12 · movilidad montada

El catálogo alcanza **75 feats originales D&D 5e**. Se añade **Montaje veloz**, una dote de habilidad de nivel 4:

- **Requisitos:** Destreza 13 y competencia en Trato con animales.
- **Efecto:** una vez por turno, al montar una criatura dispuesta que cumpla las reglas de D&D o al desmontar de ella, gastas 5 pies de movimiento en lugar de la mitad de tu velocidad.
- **Límites:** no cambia el requisito de tamaño, anatomía, voluntad o proximidad de la montura; no permite montar si no tienes movimiento disponible. No altera iniciativa, acciones permitidas ni el funcionamiento de monturas controladas o independientes.

Montaje veloz es distinto de **Montura serena**, que mejora las pruebas para controlar una montura entrenada y sus salvaciones contra miedo no mágico mientras la montas.


## Etapa 13 · combate subacuático

El catálogo alcanza **76 feats originales D&D 5e**. Se añade **Estilo de combate acuático**, una dote de habilidad de nivel 1:

- **Requisito:** competencia en Atletismo.
- **Efecto:** cuando no tienes velocidad de nado y estás bajo el agua, no sufres la desventaja que las reglas de combate subacuático apliquen a tus tiradas de ataque cuerpo a cuerpo con armas contundentes o cortantes.
- **Límites:** no concede velocidad de nado ni modifica movimiento, respiración o habla bajo el agua. No afecta a ataques a distancia ni a ataques cuerpo a cuerpo sin arma. No otorga un beneficio adicional a las armas perforantes cuando las reglas normales ya las eximen de esa desventaja.

La dote no elimina la regla de que el personaje necesita una velocidad de nado para evitar las limitaciones subacuáticas generales; solo cubre las armas contundentes y cortantes que normalmente sufrirían desventaja.


## Etapa 14 · lectura de señales en terreno natural

El catálogo alcanza **77 feats originales D&D 5e**. Se añade **Rastros del entorno**, dote de habilidad de nivel 1:

- **Requisitos:** Sabiduría 13 y competencia en Supervivencia.
- **Uso:** dedicas 10 minutos a examinar un área natural de hasta 300 pies a tu alrededor y realizas Sabiduría (Supervivencia) CD 13.
- **Beneficio:** con éxito, el DM indica si existen señales naturales observables de paso, alimentación, refugio o anidación durante las últimas 24 horas. Cuando sea posible, comunica una categoría amplia de criaturas y la dirección general de la actividad más marcada.
- **Límites:** no revela cantidad, especie exacta, identidad, posición actual ni intención; tampoco confirma que las criaturas permanezcan allí. Solo puede intentarse una vez en la misma área durante 24 horas. Lluvia, tránsito y cambios ambientales pueden elevar la CD o impedir información útil.

No duplica **Rastreador persistente**, que mejora el seguimiento de un rastro concreto y permite estimar tamaño, número y antigüedad, ni **Lector de fauna**, que interpreta el comportamiento de una bestia visible. Rastros del entorno sirve para una inspección amplia del lugar, no para seguir una criatura ni leer su conducta.

La prueba se resuelve con una habilidad D&D; el módulo no realiza una detección automática de criaturas ni revela datos ocultos al jugador. La información concreta sigue bajo el control del DM.


## Etapa 15 · sigilo adaptado al terreno

El catálogo alcanza **78 feats originales D&D 5e**. Se incorpora **Mimetismo del terreno**, una dote de habilidad de nivel 4:

- **Requisitos:** Destreza 13 y competencia en Sigilo.
- **Elección:** al obtenerla, eliges escombros sueltos, matorral denso o nieve acumulada.
- **Efecto:** mientras estés en ese entorno, puedes usar la acción Esconderse cuando sus elementos te proporcionen ocultación ligera o media cobertura, aunque las reglas normales exijan estar muy oscurecido o tener cobertura de tres cuartos o total.
- **Límites:** debes seguir fuera de la línea de visión de todos los enemigos, realizar la prueba normal de Destreza (Sigilo) CD 15 y aplicar las reglas normales para que te encuentren. No concede ocultación automática, no permite esconderte de quien te ve claramente y no crea invisibilidad mágica.

La dote amplía de forma concreta las condiciones ambientales que permiten intentar Esconderse; no sustituye la habilidad, la prueba ni las consecuencias normales de ser descubierto. Se diferencia de **Huellas ocultas**, que dificulta seguir el rastro del grupo, y de **Paso de incógnito**, que permite una sustitución social en una multitud con un disfraz preparado.


## Etapa 16 · persuasión mediante una mentira relevante

El catálogo alcanza **79 feats originales D&D 5e**. Se incorpora **Mentira cautivadora**, una dote de habilidad de nivel 1:

- **Requisitos:** Carisma 13 y competencia en Engaño.
- **Desencadenante:** una acción de campaña **Influir** contra un NPC que entiende al personaje, usando Engaño y superando la CD correspondiente a la actitud.
- **Efecto posible:** el DM puede mejorar un paso la actitud del objetivo (Hostil → Indiferente o Indiferente → Amistoso), si la mentira aporta información relevante, resulta creíble según la personalidad/intereses del NPC y no contradice claramente sus valores.
- **Límites:** una vez por NPC hasta el próximo Descanso Largo del personaje; no se activa con mentiras triviales, pruebas de Engaño fuera de Influir ni objetivos que no entienden al personaje. No obliga a aceptar una petición contraria a los intereses del NPC.

### Integración con Influir

Tras un éxito de Engaño, el mensaje que reciben los DM puede mostrar el botón **Mentira cautivadora · mejorar actitud un paso**. El jugador no puede activarlo. El DM decide si la mentira fue relevante y creíble; al confirmar, el módulo cambia la actitud mediante el control existente, registra el NPC en la ficha del personaje y bloquea nuevos usos contra ese mismo NPC hasta un Descanso Largo. Si falla el guardado del cambio de actitud, el registro de uso se revierte.

La dote modifica la reacción social posible después de una Influencia exitosa; no altera la tirada, no crea éxito automático y no introduce control mental.


## Etapa 17 · equipo previsto y contingencias

El catálogo alcanza **80 feats originales D&D 5e**. Se incorpora **Planificación previsora**, dote general de nivel 4:

- **Requisitos:** Inteligencia 13 y competencia en Investigación.
- **Efecto:** una vez desde la última oportunidad real de comprar equipo, dedicas 1 minuto para declarar un objeto mundano de equipo de aventura que no hayas declarado antes.
- **Coste:** debe costar 10 po o menos, haber estado razonablemente disponible en el último mercado donde pudiste comprar y pagas su precio de lista al declararlo.
- **Carga y límites:** solo un objeto y una unidad; el peso no puede superar tu capacidad de carga. No incluye armas, armaduras, objetos mágicos o alquímicos, tesoros, servicios, criaturas, vehículos ni objetos personalizados.
- **Recuperación:** únicamente al disponer de una nueva oportunidad real de comprar equipo; descansar no reinicia el uso.

No crea equipo gratis ni permite obtener artículos de un mercado que el grupo no visitó. El DM decide la disponibilidad y el personaje paga el coste.


## Etapa 18 · resistencia preparada a temperaturas extremas

El catálogo alcanza **81 feats originales D&D 5e**. Se incorpora **Aclimatación de campaña**, dote de habilidad de nivel 8:

- **Requisitos:** Constitución 13 y Pericia en Supervivencia.
- **Preparación:** pasas una hora continua con hasta un número de aliados igual a tu bonificador de competencia en frío extremo o calor extremo no mágico; todos permanecen a 30 pies o menos.
- **Beneficio:** al concluir la hora, antes de la salvación correspondiente a esa exposición, tú y los aliados participantes obtenéis ventaja en las salvaciones de Constitución provocadas por ese mismo tipo de temperatura durante 8 horas.
- **Frecuencia:** una vez por Descanso Largo.
- **Límites:** no elimina la exposición, no concede resistencia ni inmunidad, no elimina los requisitos de agua o la desventaja por armadura media/pesada y no protege de daño de frío/fuego, agua helada, temperaturas mágicas ni otros peligros.

La dote modifica únicamente las salvaciones contra el mismo tipo de temperatura extrema. No sustituye los requisitos de supervivencia ni las decisiones del DM sobre condiciones ambientales.


## Etapa 19 · inspección de mercancía y negociación

El catálogo alcanza **82 feats originales D&D 5e**. Se incorpora **Ojo crítico del comprador**, una dote de habilidad de nivel 4:

- **Requisitos:** competencia en Investigación e Intimidación.
- **Inspección:** una vez por Descanso Largo, dedicas 1 minuto a examinar una pieza de mercancía no mágica que un vendedor esté ofreciendo. Realizas Inteligencia (Investigación) CD 15.
- **Éxito:** el DM indica si descubres un defecto real o una discrepancia relevante entre el estado del objeto y lo que afirma el vendedor, siempre que exista algo observable que pueda descubrirse mediante una inspección cuidadosa.
- **Negociación:** si el hallazgo es relevante y el vendedor puede resolverlo, tienes ventaja en una prueba de Carisma (Intimidación) contra esa misma persona durante los siguientes 10 minutos para solicitar un ajuste razonable del precio, reparación o reemplazo.
- **Límites:** no crea defectos, no garantiza descuento, venta o concesión, no fuerza al vendedor y no se aplica a servicios, objetos mágicos, mercancía que no puedas examinar o amenazas no relacionadas con la pieza inspeccionada.

La resolución queda en manos del DM; no hay escáner de inventario, descuento automático ni cambio de precio en la tienda. Es distinta de **Lector de contratos** (revisar obligaciones y contradicciones en un documento) y de **Negociador sereno** (proponer una solicitud alternativa tras un rechazo): esta dote examina un artículo físico y respalda una negociación concreta sobre él.


## Etapa 20 · lectura de formaciones

El catálogo alcanza **83 feats originales D&D 5e**. Se incorpora **Lector de formaciones**, una dote de habilidad de nivel 4:

- **Requisitos:** Inteligencia 13 y competencia en Historia.
- **Observación:** gastas una acción en analizar a un grupo de al menos tres criaturas que actúen coordinadamente y que puedas ver a 60 pies o menos.
- **Prueba:** Inteligencia (Historia) CD 15.
- **Éxito:** el DM comparte una conclusión táctica respaldada por la escena, como una prioridad defensiva, la protección visible de un integrante, el control de una ruta o una abertura evidente.
- **Frecuencia:** una vez por grupo hasta que su composición o forma de actuar cambie sustancialmente.
- **Límites:** no revela estadísticas, PG, CA, resistencias, vulnerabilidades, capacidades ocultas ni planes no observables. No altera tiradas, iniciativa ni salvaciones.

La observación consume una acción, por lo que puede usarse durante un encuentro, pero el límite de una lectura por grupo impide repetirla para buscar datos adicionales.\n\nSe diferencia de **Planificador de batallas**, que prepara una ventaja de iniciativa, y de **Tácticas de emboscada**, que se ocupa de la preparación de una emboscada. Lector de formaciones permite interpretar una disposición que ya puedes observar; su resultado es información narrativa bajo control del DM, no una desventaja mecánica para el adversario.

## Etapa 21 · especialidad artística

El catálogo alcanza **84 feats originales D&D 5e**. Se incorpora **Artista virtuoso**, una dote de habilidad de nivel 1:

- **Requisito:** competencia en Interpretación.
- **Elección:** al obtenerla, anotas una especialidad artística: actuación, comedia, danza, teclados, oratoria y recitado, percusión, canto, instrumentos de cuerda o instrumentos de viento.
- **Beneficio:** una vez por Descanso Largo, antes de una prueba de Carisma (Interpretación) que corresponda claramente a la especialidad elegida, puedes obtener ventaja.
- **Límites:** la ventaja solo se aplica a esa especialidad; no concede competencia ni pericia, no mejora Persuasión o Engaño y no se aplica a pruebas de característica con herramientas que no se resuelvan como Interpretación.

La dote adapta la idea general de especialización artística de *Virtuosic Performer* sin copiar los bonificadores circunstanciales escalados de PF2e. Se diferencia de **Intérprete acrobático**, que permite aplicar Acrobacias a actuaciones de proezas físicas, y de **Interpretación distractora**, que facilita que aliados atraviesen una zona entre público. La especialidad debe quedar anotada en la ficha; la dote no altera automáticamente la competencia del personaje.

## Etapa 22 · supervivencia y desactivación de trampas

El catálogo alcanza **86 feats originales D&D 5e**. Se incorporan dos dotes de habilidad, ambas con resolución manual y límites explícitos:

### Conocedor del terreno
- **Requisito:** competencia en Supervivencia; nivel de dote 1.
- **Elección:** un terreno al obtenerla: acuático, ártico, desierto, bosque, montaña, llanura, pantano o subterráneo.
- **Beneficio:** +1 al resultado de una prueba de Sabiduría (Supervivencia) cuando la tarea dependa directamente del terreno elegido.
- **Límites:** no concede ventaja, no se aplica a otras habilidades o salvaciones y no cubre otros terrenos. Solo permite anotar una especialidad; no se acumulan varias elecciones de esta dote.

La adaptación toma como idea la familiaridad con un entorno de *Terrain Expertise*, pero expresa el efecto como un +1 directo de D&D, sin importar el bonificador circunstancial PF2e. Se omite «cielo» de la selección: no es una categoría de terreno suficientemente definida para resolverla de manera uniforme en la mesa. El DM decide cuándo el entorno influye directamente en la prueba.

### Instinto de desactivación
- **Requisito:** Pericia con herramientas de ladrón; nivel de dote 2.
- **Activación:** una prueba con esas herramientas para desactivar un mecanismo o una trampa no mágica falla y provoca directamente el peligro.
- **Beneficio:** eliges +2 a la CA contra el ataque inicial o +2 a la primera tirada de salvación provocada por la activación.
- **Límites:** solo cubre el primer efecto directamente desencadenado por ese fallo; no cubre ataques repetidos, fases posteriores de trampas complejas, efectos mágicos ni peligros ajenos al fallo.

La equivalencia de «experto en Latrocinio» no se importa como rango PF2e; la adaptación exige Pericia D&D con herramientas de ladrón y el selector comprueba el valor real de la herramienta. La protección se adjudica en mesa cuando se conoce qué efecto activó el intento fallido. No es una reacción ni concede CA permanente.

Ambas dotes son diseños nuevos basados en conceptos de terreno y precaución ante trampas; sus textos, nombres, requisitos y efectos jugables están escritos para D&D 5e, no copiados de la fuente.

La automatización solo valida los requisitos de herramienta. El +1 contextual y la defensa frente a la trampa siguen siendo decisiones manuales del DM; no se altera de forma permanente la hoja ni la CA.

## Etapa 23 · Recuperación cómica

El catálogo alcanza **87 dotes originales D&D 5e**. Se incorpora **Recuperación cómica**, adaptación de *Comical Recovery* (PF2e ID S4emcZI9KsvCjSvF):

- **Requisito:** competencia en Interpretación; nivel de dote 1.
- **Disparador:** fallas una prueba de característica cuyo resultado te haría caer Tumbado, o una criatura supera una prueba enfrentada que te dejaría Tumbado.
- **Reacción:** antes de aplicar Tumbado, haces una prueba de Carisma (Interpretación) contra la CD original o, si fue una prueba enfrentada, contra el resultado total de la criatura que te derribaría.
- **Éxito:** evitas quedar Tumbado. **Fallo:** caes Tumbado como estaba previsto.
- **Coste:** gastas tu Reacción tanto si tienes éxito como si fallas.

La adaptación reemplaza el «fallo crítico» de PF2e por el fallo normal de D&D: el sistema D&D no usa los grados de éxito de habilidad de PF2e. También omite el efecto adicional de crítico que impedía usar Reacciones a una criatura adyacente durante una ronda; ese control mental no se importa por una simple traducción, y habría elevado el poder de la dote. La Reacción consumida sirve como límite de economía de acciones.

No evita la condición Tumbado impuesta por ataques, tiradas de salvación, conjuros u otros efectos que no provengan directamente de una prueba de característica. Tampoco revierte daño, desplazamiento u otras consecuencias del evento. La resolución de la prueba de Interpretación se hace en mesa; no se altera automáticamente el estado del token.

## Etapa 24 · desplazamiento al apretujarse

El catálogo alcanza **88 feats originales D&D 5e**. Se incorpora **Escurrirse con agilidad**, una dote de habilidad de nivel 1:

- **Requisito:** competencia en Acrobacias.
- **Beneficio:** al apretujarte por un pasaje que tenga espacio para una criatura de una categoría de tamaño menor que la tuya, cada pie recorrido consume solo un pie de movimiento. No pagas el pie adicional por cada pie que normalmente cuesta apretujarse.
- **Consecuencias conservadas:** mientras sigues apretujado, tienes desventaja en tiradas de ataque y salvaciones de Destreza; las tiradas de ataque contra ti tienen ventaja.
- **Límites:** no permite entrar en aberturas menores que las admitidas por las reglas normales, cambiar de tamaño, atravesar objetos o criaturas, ni obtener velocidades de trepar, nadar, excavar o volar.

La dote adapta el coste de movimiento de apretujarse a las reglas de D&D 5e. No importa la distancia fija por ronda ni los grados de éxito de la fuente; tampoco elimina las vulnerabilidades que hacen peligroso combatir en un espacio estrecho. Su efecto es pasivo y se aplica solo mientras el personaje realmente se desplaza apretujado.


## Etapa 25 · cinco adaptaciones PF2e niveladas en D&D

El catálogo alcanza **93 dotes originales y adaptadas D&D 5e**. Esta etapa añade cinco talentos al conjunto común: **Discurso cifrado** (nivel 1), **Adiestramiento de campo** (nivel 2), **Saliente rápido** (nivel 4), **Radiestesia de campo** (nivel 4) y **Bloqueo reactivo** (nivel 4). Sus contrapartes PF2e se conservan en el compendio de origen para compatibilidad de fichas antiguas, pero ya no aparecen como elecciones duplicadas.

- Discurso cifrado se puede escoger varias veces para aprender códigos distintos.
- Adiestramiento de campo enseña una conducta sencilla a una bestia no mágica tras siete días de entrenamiento.
- Saliente rápido usa movimiento y una mano libre para alcanzar un borde.
- Radiestesia de campo da dirección aproximada a la mayor fuente natural de fluido del área.
- Bloqueo reactivo exige Constitución 13 y competencia con escudos; usa Reacción y usos limitados por Descanso Largo.

## Etapa 26 · cinco adaptaciones PF2e de rango avanzado

El catálogo alcanza **98 dotes originales y adaptadas D&D 5e**. La tanda añade **Paladar experto** (nivel 8), **Escalada magistral** (nivel 8), **Vanguardia alerta** (nivel 12), **Lengua franca** (nivel 16) y **Guía del horizonte** (nivel 16).

- Paladar experto requiere Pericia en Percepción y Sabiduría 15; detecta venenos no mágicos perceptibles antes de ingerir una muestra.
- Escalada magistral exige Escalada fluida, Pericia en Atletismo y Fuerza 15; eleva la velocidad de trepar a la velocidad caminando.
- Vanguardia alerta exige Vigía meticuloso, Pericia en Percepción y Sabiduría 15; después de reconocer el terreno prepara a un grupo con +2 a iniciativa en un encuentro próximo.
- Lengua franca exige Pericia en Historia, Inteligencia 15 y cinco idiomas registrados; permite intercambiar conceptos básicos con criaturas con idioma, sin traducir textos ni sustituir magia.
- Guía del horizonte exige Cartógrafo de rutas, Pericia en Supervivencia y Sabiduría 15; ayuda a un grupo a mantener su ritmo de viaje por terreno difícil natural durante una jornada.

Los cinco talentos avanzados usan niveles mínimos D&D 8, 12 o 16, por lo que empiezan a aparecer en los hitos 9, 13 y 17, respectivamente. Sus reglas y límites están documentados en `docs/PROGRESION_DOTES_NIVEL_A_NIVEL.md`.



## Etapa 27 · utilidad social y guía narrativa

El catálogo alcanza **100 dotes originales y adaptadas D&D 5e**. Esta tanda añade dos opciones PF2e reescritas con reglas propias de D&D:

- **Un hogar en cada puerto** (nivel 12): requiere Carisma 16. Tras 8 horas, permite encontrar alojamiento cómodo y comidas por 24 horas para el personaje y hasta tantos aliados como su bonificador de competencia. Solo una vez por asentamiento cada 7 días, y el DM decide si hay un anfitrión dispuesto.
- **Guía divina** (nivel 16): requiere Sabiduría 15 y Pericia en Religión. Dedica 10 minutos a estudiar o meditar y realiza Sabiduría (Religión) CD 15 para recibir una pista orientadora del DM. Solo una vez por Descanso Largo y no revela secretos inaccesibles ni resuelve automáticamente el problema.

Se excluyeron opciones que dependían de economía de acciones, subsistemas de exploración o magia de PF2e difícil de traducir. Estas dos adaptaciones no requieren automatizaciones nuevas en Foundry; sus límites quedan explícitos en la descripción y el DM resuelve la parte narrativa.


## Etapa 28 · entrenamiento fonético

El catálogo alcanza **101 dotes originales y adaptadas D&D 5e**. Se incorpora **Entrenamiento fonético** (nivel 4), inspirada en *Phonetic Training*:

- Requiere Inteligencia 13 y competencia en Historia.
- Permite reproducir y transcribir fonéticamente palabras o frases breves de una lengua desconocida que se hayan escuchado con claridad.
- La transcripción conserva sonidos, no significado. No permite entender, traducir, leer ni conversar en esa lengua.

La adaptación mantiene el efecto lingüístico de la fuente sin crear reglas de descifrado, traducción ni memoria extraordinaria. El efecto se resuelve manualmente en mesa.


## Etapa 29 · comunicación visual y desactivación cautelosa

El catálogo alcanza **103 dotes originales y adaptadas D&D 5e**. Esta etapa adapta dos opciones PF2e:

- **Lengua de señas** (nivel 1): requiere competencia en Perspicacia y un idioma conocido. Aprende modalidades de señas asociadas a los idiomas del personaje y permite conversaciones completas con criaturas que conozcan la misma lengua visual. Requiere visibilidad, atención y ambas manos para mensajes complejos; no es secreta ni sirve para conversar de forma completa en combate.
- **Desactivación cautelosa** (nivel 8): requiere Destreza 15 y Pericia en Juego de Manos. Si el personaje falla al desactivar una trampa no mágica y esta se activa contra él, puede gastar su Reacción para obtener un bonificador igual a su bonificador de competencia a la CA contra el ataque desencadenado o ventaja en la salvación contra el efecto inicial. No evita la activación ni protege contra efectos posteriores.

Ambas adaptaciones reutilizan competencias y Reacciones de D&D, sin crear nuevos subsistemas o automatizaciones específicas.


## Etapa 30 · supervivencia acuática y respiración

El catálogo alcanza **105 dotes originales y adaptadas D&D 5e**. Esta etapa añade dos opciones PF2e reescritas con límites propios de D&D:

| Fuente PF2e | Dote D&D de Ecos | Nivel D&D |
|---|---|---:|
| Underwater Marauder (iOY6YfGBaOvMNAor) | Combate subacuático | 2 |
| Breath Control (aJUXbe9HJVvv0Mxa) | Control de la respiración | 4 |

**Combate subacuático** requiere competencia en Atletismo y puede elegirse desde el hito 2. Si el personaje no tiene velocidad de nado y tanto él como su objetivo están completamente sumergidos, ignora la desventaja que provenga exclusivamente del combate subacuático al atacar cuerpo a cuerpo con armas contundentes o cortantes. No concede velocidad de nado, no mejora el movimiento y no elimina otras fuentes de desventaja.

**Control de la respiración** requiere Constitución 13 y competencia en Atletismo. Permite contener la respiración durante diez veces el tiempo normal determinado por la Constitución y otorga ventaja en las salvaciones contra venenos inhalados y peligros no mágicos que dependan de respirar una sustancia. No permite respirar en un ambiente sin aire ni protege contra sustancias que actúen por contacto o ingestión.

Ambas dotes se resuelven mediante el texto y las reglas habituales de D&D; no añaden automatizaciones al módulo.


## Etapa 31 · control de incendios

El catálogo alcanza **106 dotes originales y adaptadas D&D 5e**. Se incorpora **Sofocar llamas**, adaptación simplificada de *Stifle Flames* (PF2e ID TZDQM59QbGDLheEM), como dote de habilidad de nivel 1.

- **Requisito:** competencia en Naturaleza o Supervivencia; el selector acepta cualquiera de las dos.
- **Beneficio:** +2 a las pruebas de característica que el DM solicite para extinguir o contener un fuego no mágico.
- **Límites:** requiere medios adecuados; no apaga automáticamente un incendio, no afecta llamas mágicas y no modifica ataques, daño ni salvaciones contra el fuego.

Es distinta de **Fogonero de campaña**: esa dote facilita encender o mantener fuegos de campamento, mientras que Sofocar llamas ayuda a controlarlos o extinguirlos. No requiere automatización nueva.
## Etapa 32 · equipo, engaño arcano y etiqueta nobiliaria

El catálogo alcanza **109 dotes originales y adaptadas D&D 5e**. Esta etapa añade tres dotes de habilidad de nivel 1, redactadas desde cero y con límites específicos de D&D:

### Auxiliar de armaduras
- **Requisito:** competencia en Atletismo.
- **Beneficio:** una prueba de Fuerza (Atletismo) CD 12 durante la colocación de una armadura reduce a la mitad el tiempo normal. También permite ayudar a una criatura voluntaria, dedicando el proceso a colocarle la armadura y superando la misma prueba.
- **Límites:** se aplica a una armadura por intento; no funciona en combate, no reduce el tiempo para quitarla, no modifica CA ni concede competencia con armaduras. La regla usa los tiempos de colocación de D&D 5e y no importa acciones de PF2e.

### Charlatán arcano
- **Requisito:** competencia en Engaño.
- **Beneficio:** al activar un objeto mágico que produce el efecto de un conjuro, realiza Carisma (Engaño) contra la Sabiduría (Perspicacia) pasiva de cada observador. Quien no supere la prueba puede atribuirte la ejecución aparente del conjuro.
- **Límites:** no oculta el objeto ni su activación visible o audible, no concede lanzamiento de conjuros, no altera sus componentes, alcance, duración, concentración o requisitos y no engaña automáticamente a quien conoce el objeto o su funcionamiento.

### Etiqueta cortesana
- **Requisito:** competencia en Historia.
- **Beneficio:** ventaja en Inteligencia (Historia) para reconocer casas nobles, heráldica, linajes, títulos, precedencias y protocolos de corte. Permite desenvolverse con el trato formal adecuado al interactuar con la nobleza.
- **Límites:** no concede títulos, identidades, invitaciones, autoridad, acceso, aliados ni mejoras automáticas de actitud; tampoco revela secretos familiares o políticos.

Las tres opciones se ofrecen en la familia de habilidad y se verifican por competencia y nivel. No requieren botones ni cambios de combate: sus efectos se resuelven con las pruebas y adjudicaciones normales de D&D. La etapa no declara cerrada la revisión individual del inventario fuente de 6.469 feats PF2e.
## Etapa 33 · carterismo e infiltración mediante disfraces

El catálogo alcanza **112 dotes originales y adaptadas D&D 5e**. Se incorporan tres dotes de habilidad que amplían la línea de subterfugio sin copiar beneficios ya presentes:

### Carterista
- **Inspiración revisada:** *Pickpocket*.
- **Requisito:** competencia en Juego de manos.
- **Beneficio:** ventaja en Destreza (Juego de manos) para sustraer un objeto pequeño, suelto y accesible de una criatura que no advierta el intento.
- **Límites:** no afecta objetos empuñados, vestidos, cerrados o firmemente sujetos; no se aplica si el objetivo vigila activamente sus pertenencias y no garantiza el éxito.

### Sustracción sutil
- **Inspiración revisada:** *Subtle Theft*.
- **Requisitos:** Destreza 13, Pericia en Juego de manos y la dote Carterista.
- **Beneficio:** después de un robo exitoso, los observadores distintos del objetivo tienen desventaja en las pruebas de Percepción para advertir el movimiento; la Percepción pasiva se reduce en 5.
- **Límites:** no protege frente a alguien que observa directamente la mano o el objeto, no oculta el objeto una vez visible y no evita que la víctima descubra la falta al revisar sus pertenencias.

### Disfraz rápido
- **Inspiración revisada:** *Quick Disguise*.
- **Requisito:** Pericia en Engaño.
- **Beneficio:** al utilizar un kit de disfraz, reduce a una décima parte el tiempo normal para preparar un disfraz no mágico, con un mínimo de un minuto.
- **Límites:** requiere materiales y ropa disponibles; no altera las pruebas de Engaño, no imita automáticamente a otra persona, no cambia mágicamente la voz ni crea documentos o materiales.

Las tres dotes se integran como Items de tipo feat de Foundry, con requisitos estructurados y límites de aplicación. **Carterista** y **Sustracción sutil** forman una progresión: la segunda exige la primera. **Disfraz rápido** complementa Disfraz de reserva, porque acelera la preparación de un disfraz nuevo y no el cambio a uno que ya estaba preparado.

La conversión no importa penalizadores numéricos de PF2e ni sus estados de «no detectado»: utiliza ventaja, desventaja y Percepción pasiva de D&D 5e.

## Etapa 34 · coacción breve y sociedades secretas

El catálogo alcanza **114 dotes originales y adaptadas D&D 5e**. Esta etapa incorpora dos opciones de habilidad investigadas y reescritas con los límites de D&D:

### Intimidación rápida
- **Inspiración revisada:** *Quick Coercion* (PF2e ID `ar2DUlvDK4LDcH9J`).
- **Requisito:** competencia en Intimidación.
- **Beneficio:** permite completar en un asalto de conversación, en lugar de un minuto, la conversación necesaria para una prueba de Carisma (Intimidación) destinada a coaccionar a una criatura.
- **Límites:** exige conversar con un objetivo que pueda entender la amenaza; no funciona en combate, no impone la condición Asustado ni obliga al objetivo a obedecer. El DM conserva la decisión sobre la reacción y los riesgos que acepta la criatura.

### Conocedor de sociedades secretas
- **Inspiración revisada:** *Schooled in Secrets* (PF2e ID `lEgYzFHransLkSvI`).
- **Requisito:** competencia en Arcanos.
- **Beneficio:** permite usar Inteligencia (Arcanos) en lugar de Carisma (Persuasión) al reunir información sobre cultos clandestinos, logias y sociedades secretas; también permite sustituir Carisma (Engaño) al hacerse pasar por miembro cuando la impostura depende de reconocer sus signos, rituales o terminología.
- **Reconocimiento:** quien pertenece realmente a una organización puede reconocer a sus miembros conocidos que no oculten su afiliación; estos reconocen su pertenencia y posición salvo que las oculte.
- **Límites:** no concede membresía, invitaciones, credenciales, acceso, secretos ni identidades automáticas. La sustitución de Engaño no cubre mentiras o actuaciones ajenas al conocimiento de la organización.

Ambas dotes usan requisitos estructurados, Items Foundry de tipo feat e identificadores únicos. Sus IDs fuente quedan marcados como convertidos para evitar que el selector ofrezca una segunda copia PF2e.

La revisión de esta etapa también descarta la conversión inmediata de **Callejeo** porque sus tareas de rumores y búsqueda urbana ya están cubiertas por Confraternizador, Ojos de la ciudad e Indagación discreta. **Aprovechar contactos** y **Contactos rápidos** quedan pendientes hasta definir una red general de contactos distinta de Contactos del submundo, Etiqueta cortesana y Negociador sereno. La revisión individual del inventario PF2e continúa abierta.


## Etapa 35 · especialización de oficio

El catálogo alcanza **115 dotes originales y adaptadas D&D 5e**. Se incorpora **Especialidad artesana**, inspirada en *Specialty Crafting* (PF2e ID `QLeMH5mQgh28sa5o`).

- **Nivel:** 1, dote de habilidad.
- **Requisito:** competencia con al menos una herramienta de artesano.
- **Elección:** al obtenerla, el personaje registra una herramienta de artesano en la que ya tenga competencia y una categoría concreta de objetos no mágicos que pueda fabricar con ella.
- **Beneficio:** +2 a una prueba de característica solicitada por el DM que use esa herramienta expresamente para fabricar un objeto de la especialidad elegida.
- **Límites:** no concede competencia, no crea tiradas donde las reglas de fabricación no las exijan, no reduce tiempo, coste ni materiales y no se aplica a reparaciones, tasación, identificación ni objetos mágicos.

La regla se apoya en la competencia de herramientas de artesano que ya lee el selector. La hoja comprueba que el personaje tenga competencia en al menos una herramienta de artesano; el jugador y el DM registran la herramienta concreta y la especialidad elegida en la dote.

### Conversiones deliberadamente aplazadas

- **Reparación rápida** (*Quick Repair*, PF2e ID `ASy9AKEIRxPYUi5o`): se adapta en la etapa 36 como **Reparador de campo**. No se importa la reducción de diez minutos a uno; se concede +2 a las pruebas de reparación mundana que el DM solicite cuando se usa una herramienta competente y adecuada.
- **Identificación rápida** (*Quick Identification*, PF2e ID `IlOQuCQIhjJpig3S`): no se reduce la identificación mágica a un minuto. D&D ofrece el conjuro *Identify* y la identificación de un objeto mágico durante un Descanso Corto; crear una vía genérica más rápida alteraría ese procedimiento.
- **Evaluación del artesano** (*Crafter's Appraisal*, PF2e ID `voYr7ygVcWmlg1f4`): no se sustituye Arcanos, Religión, Naturaleza u Ocultismo por herramientas de artesano para identificar magia, porque D&D no usa una prueba de habilidad universal equivalente para revelar propiedades de objetos mágicos.
- **Artesanía mágica** (*Magical Crafting*, PF2e ID `xWY5omyIcILNR7y1`) e **Inventor** (PF2e ID `XR95taODq1sq82Du`): se aplazan; fórmulas, requisitos y costes de creación mágica dependen de las reglas de objetos mágicos y de la decisión del DM. No se concede acceso adicional a fabricar objetos mágicos mediante una dote general.

La especialización no duplica **Ojo crítico del comprador**: esta última inspecciona mercancía para hallar defectos que permitan negociar; Especialidad artesana mejora una prueba de fabricación de un tipo de objeto.


## Etapa 36 · reparación mundana con herramientas

El catálogo alcanza **116 dotes originales y adaptadas D&D 5e**. Se incorpora **Reparador de campo**, adaptación de *Quick Repair* (PF2e ID `ASy9AKEIRxPYUi5o`), reescrita para no importar el tiempo fijo de reparación de PF2e.

- **Nivel:** 1, dote de habilidad.
- **Requisito:** competencia con al menos una herramienta de artesano.
- **Beneficio:** +2 a las pruebas de característica que el DM solicite para reparar un objeto no mágico dañado, siempre que se utilice una herramienta de artesano competente y apropiada para el material y el tipo de reparación.
- **Límites:** no crea pruebas donde no sean necesarias, no reduce tiempo ni coste, no aporta materiales o piezas, no reconstruye objetos destruidos ni repone componentes perdidos. No sirve para fabricar objetos nuevos, identificar objetos ni reparar objetos mágicos o restaurar sus propiedades mágicas.
- **Interacción con Remendar:** el conjuro *Remendar (Mending)* conserva sus reglas; si repara el objeto sin una prueba, esta dote no añade nada.

La dote exige competencia real en una de las 17 herramientas de artesano y no acepta herramientas de ladrón como sustituto. Se distingue de **Especialidad artesana**, que mejora fabricación, y de **Herramienta improvisada**, que permite improvisar un instrumento para ciertas pruebas sencillas.

La adaptación no convierte una reparación en una actividad con duración predeterminada. El DM conserva la adjudicación de viabilidad, CD, herramienta, coste, materiales y tiempo conforme al objeto y la situación.


## Etapa 37 · remiendo provisional de emergencia

El catálogo alcanza **117 dotes originales y adaptadas D&D 5e**. Se incorpora **Remiendo provisional**, adaptación de *Improvised Repair* (PF2e ID `xT593tHyPkumPuzz`), traducida a una Acción de D&D 5e.

- **Nivel y familia:** nivel 4, dote general; no exige una competencia previa.
- **Uso:** con una mano libre y materiales improvisados adecuados, el personaje remienda un objeto no mágico dañado pero no destruido que sostenga o que porte una criatura voluntaria a 5 pies.
- **Efecto:** el objeto recupera temporalmente solo su función mundana básica. El remiendo termina cuando el objeto recibe daño de nuevo o se repara normalmente.
- **Límites:** no restaura puntos de golpe, no mejora la calidad, no concede bonificadores, no repone componentes ausentes y no reconstruye objetos destruidos o reducidos a 0 puntos de golpe. No funciona con objetos mágicos ni recupera propiedades o activaciones mágicas. El DM decide si el daño admite el apaño.

No sustituye a **Herramienta improvisada** (crear un útil circunstancial para una prueba), **Reparador de campo** (+2 a una reparación real con herramienta competente) ni **Especialidad artesana** (+2 al fabricar una categoría concreta). Es un apaño temporal, no una reparación duradera.

Se registra el ID de origen para ocultar la entrada PF2e y evitar duplicados. La regla queda descrita en la ficha y se adjudica manualmente; no altera PG, estados ni el motor de objetos de Foundry.


## Etapa 38 · completar la adaptación de Perspicacia forense

Se completa la conversión de **Perspicacia forense** (*Forensic Acumen*, PF2e ID `Ws9JlysHcFoz6WAQ`) mediante la dote existente **Examen forense**. No se crea otra dote con el mismo uso: se conserva su ID de catálogo y Foundry, y se actualiza la regla para ajustarla mejor a D&D 5e.

- **Uso:** examen de un cadáver o restos suficientemente conservados durante **5 minutos**, una vez por cadáver; prueba de Sabiduría (Medicina) CD 15.
- **Éxito:** el DM comunica una pista física y una categoría amplia compatible. A continuación, el personaje puede realizar una prueba inmediata de seguimiento con **+2** para profundizar en esa misma evidencia.
- **Prueba de seguimiento:** el DM determina la característica y habilidad adecuadas —por ejemplo, Investigación para analizar el patrón de una herida o Medicina para estudiar sus efectos— y limita la conclusión a lo que las señales permitan sostener.
- **Límites:** no revela automáticamente el arma, veneno, enfermedad o responsable exactos; no determina la hora exacta de muerte ni explica causas mágicas sin evidencia adicional. Los restos alterados o deteriorados pueden impedir una conclusión útil.

El ID de origen queda registrado para ocultar la entrada PF2e y evitar opciones duplicadas. No se importa la escala de rangos de competencia ni los grados de éxito PF2e. El catálogo permanece en **117 dotes** porque esta etapa completa una conversión de una dote ya existente.


## Etapa 39 · aprovechamiento de la presa

El catálogo alcanza **118 dotes originales y adaptadas D&D 5e**. Se incorpora **Aprovechamiento de la presa**, adaptación de *All of the Animal* (PF2e ID `gnH9SpdNQegDqIar`).

- **Nivel y familia:** nivel 1, dote de habilidad.
- **Requisito:** competencia en Supervivencia.
- **Uso:** dedicar 1 hora a aprovechar el cadáver de una Bestia de tamaño Grande o superior que haya muerto durante las últimas 24 horas.
- **Beneficio:** obtienes alimento suficiente para ti y una criatura Mediana adicional durante un día. Solo una vez por cadáver.
- **Límites:** la carne debe ser apta para el consumo y el DM decide si el estado del cuerpo permite aprovecharla. No hace comestible la carne venenosa, contaminada o deteriorada, no la conserva más allá de lo normal y no genera componentes, materiales valiosos ni trofeos.
- **Distinción:** **Recolector eficiente** aumenta el alimento que encuentras al forrajear; esta dote aprovecha una presa concreta. No se duplican ni sustituyen entre sí.

No se convierte *Survey Wildlife* (PF2e ID `tGIXuk0XeWmG04CX`) en otra dote: su inspección de huellas, refugios y señales se solapa en buena parte con **Rastros del entorno**, aunque su prueba posterior de conocimiento de criaturas queda como diferencia pendiente de revisar. Tampoco se fuerza una dote de tasación mundana: las fuentes encontradas para evaluación de objetos son de identificación mágica o de negociación, no una tasación general compatible con D&D 5e. `Crafter's Appraisal` y `Quick Identification` continúan pendientes por afectar a la identificación mágica.


## Etapa 40 · facsímil de campo

El catálogo alcanza **119 dotes originales y adaptadas D&D 5e**. Se incorpora **Facsímil de campo**, adaptación de *Craft Facsimile* (PF2e ID `xLD9EmkEmT8hgwv7`), reescrita para las herramientas y límites de D&D 5e.

- **Nivel y familia:** nivel 4, dote de habilidad.
- **Requisito:** competencia con al menos una herramienta de artesano adecuada.
- **Uso:** con materiales disponibles, dedica 1 minuto a fabricar una imitación rudimentaria de un objeto mundano que puedas ver y que quepa en una mano.
- **Beneficio:** reproduce aproximadamente su silueta, tamaño y aspecto exterior; sirve como señuelo o sustituto visual mientras no sea examinado.
- **Límites:** no reproduce materiales, peso exacto, contenido, inscripciones legibles, sellos, mecanismos, estructura interna o propiedades mágicas. No funciona como llave, herramienta, arma, moneda, documento ni recipiente útil y no conserva el valor del original. Al examinarlo se descubre que es improvisado; quien conoce el objeto auténtico reconoce automáticamente la falsificación.

No concede una prueba de Engaño automática ni hace funcional al objeto sustituido. La dote se distingue de **Disfraz de reserva** y **Disfraz rápido**, que alteran la apariencia de criaturas, y de **Lector de contratos**, que analiza documentos reales. Se descarta el requisito de *Pathfinder Agent Dedication*, que no tiene equivalente directo en la progresión de dotes de D&D; se conserva el componente práctico de elaboración mediante competencia con herramientas de artesano.


## Etapa 41 · completar Intimidación colectiva

Se completa la equivalencia de **Intimidación colectiva** con *Group Coercion* (PF2e ID `gUqvezs2zzoTXFAI`). La dote D&D ya existía en el catálogo, por lo que no se crea una entrada duplicada: se conserva su ID de catálogo y Foundry, y se registra el ID PF2e para que el selector no ofrezca otra copia.

- **Nivel y familia:** nivel 4, dote de habilidad existente.
- **Requisitos:** Carisma 13 y competencia en Intimidación.
- **Uso:** dedicar 1 minuto a comunicar una advertencia o demostración de fuerza que puedan ver y oír los objetivos.
- **Beneficio:** una sola prueba de Carisma (Intimidación) se compara por separado con la CD de cada criatura del grupo, hasta un número igual al bonificador de competencia del personaje.
- **Límites:** el DM determina la reacción individual; no impone Asustado, obediencia, huida ni acciones contrarias a los intereses de las criaturas.

La adaptación mantiene la base de la fuente —una única coacción dirigida a varias criaturas con resultados independientes—, pero usa el bonificador de competencia de D&D como límite escalable en lugar de importar los rangos de competencia y cantidades de PF2e. Se distingue de **Impresión colectiva**, que usa Persuasión para causar una buena impresión, y de **Intimidación rápida**, que reduce el tiempo de coacción contra un objetivo.

El catálogo permanece en **119 dotes**: esta etapa registra y valida una conversión que ya existía, sin crear otra dote.


## Etapa 42 · guardado discreto frente a observadores pasivos

Se completa la equivalencia de **Guardado discreto** con *Experienced Smuggler* (PF2e ID `t3btih0O5RUwWynt`). Se conserva el ID existente de catálogo y Foundry, y se registra la fuente para impedir que se ofrezca una segunda dote duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisitos:** Destreza 13 y competencia en Juego de manos.
- **Beneficio base:** al ocultar un objeto Diminuto sobre tu persona frente a observadores pasivos, cualquier resultado del d20 inferior a **10** se trata como 10 antes de añadir el modificador.
- **Escala:** si tienes **Pericia en Juego de manos**, el mínimo del d20 aumenta a **15**.
- **Límites:** no ayuda ante una búsqueda activa, observación directa mientras ocultas el objeto ni inspección directa del lugar oculto. No oculta objetos mayores que Diminutos, no evita detección mágica y no garantiza superar la Percepción pasiva.

Se adapta el aumento de PF2e para maestría como Pericia de D&D, sin importar la categoría de competencia legendaria ni conceder éxito automático. Se elimina la ventaja anterior para evitar acumularla con el resultado mínimo; el efecto es consistente y verificable contra observadores pasivos.

El catálogo permanece en **119 dotes** porque se completa una conversión existente en lugar de crear otra.


## Etapa 43 · completar Intérprete acrobático

Se completa la equivalencia de **Intérprete acrobático** con *Acrobatic Performer* (PF2e ID `f0faBEUPtspdutKx`). La dote ya existía; se conserva su ID de catálogo y Foundry, se actualiza su texto y se registra la fuente para evitar una segunda entrada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisito:** competencia en Acrobacias.
- **Beneficio base:** puedes usar Destreza (Acrobacias) en lugar de Carisma (Interpretación) para una actuación cuyo atractivo principal sean saltos, equilibrios, giros o piruetas.
- **Beneficio adicional:** si también tienes competencia en Interpretación, sumas **+1** al resultado de esa prueba de Acrobacias.
- **Límites:** el +1 solo se aplica a la actuación acrobática; no afecta a discursos, música, actuación dramática, intentos de engaño o influencia verbal.

La conversión conserva el uso alternativo de habilidad de la dote D&D existente y traduce el +1 circunstancial de PF2e a un bonificador plano, sin duplicar el bonificador de competencia.

El catálogo permanece en **119 dotes** porque esta etapa completa una conversión existente, no crea otra dote.


## Etapa 44 · completar Rastros del entorno

Se completa la equivalencia de **Rastros del entorno** con *Survey Wildlife* (PF2e ID `tGIXuk0XeWmG04CX`). La dote D&D ya existía: se conserva su ID de catálogo y Foundry (`e03x000000000077`), sin añadir una ficha duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisito:** Sabiduría 13 y competencia en Supervivencia.
- **Primera prueba:** se mantienen los 10 minutos de inspección del área natural de hasta 300 pies, la prueba de Sabiduría (Supervivencia) CD 13 y la información básica sobre rastros observables.
- **Segunda prueba:** tras superar la inspección, se puede realizar una prueba de conocimiento apropiada, con característica y habilidad elegidas por el DM según los indicios, para deducir más sobre las criaturas que podrían haberlos dejado.
- **Penalizador:** la segunda prueba recibe −2 al resultado total. Se elimina si el personaje tiene **Pericia en Supervivencia**, traducción D&D del dominio avanzado de la fuente.
- **Límites:** la segunda prueba no crea información que las señales no contengan. No revela automáticamente cantidad, identidad o especie exacta, posición actual ni presencia actual de las criaturas. Fallarla no revoca la información de la primera prueba.

La conversión conserva una sola inspección por área cada 24 horas y la adjudicación del DM. Se registra el ID PF2e para ocultar la entrada fuente y evitar duplicados.


## Etapa 45 · completar Lectura labial

Se completa la equivalencia de **Lectura labial** con *Read Lips* (PF2e ID `yUuU9xyotrpwpTyC`). La dote D&D ya existía; se conserva su ID de catálogo y Foundry (`e02x000000000025`), su nivel y sus requisitos, sin crear una ficha duplicada.

- **Nivel y familia:** nivel 4, dote de habilidad existente.
- **Requisito:** competencia en Percepción.
- **Uso tranquilo:** cuando no hay presión ni dificultad, puedes leer automáticamente los labios de una criatura visible que esté a 60 pies o menos y hable un idioma que conozcas.
- **Encuentros y dificultad:** durante un encuentro o cuando el hablante se mueve, articula muy deprisa o tiene la boca parcialmente oculta, debes superar una prueba de Sabiduría (Percepción) con CD determinada por el DM.
- **Atención:** bajo presión debes mantener la vista en la boca del hablante. El DM determina si esa atención visual impide vigilar al mismo tiempo otros peligros.
- **Límites:** no permite entender idiomas desconocidos ni leer pensamientos. No importa las condiciones Fascinado o Desprevenido ni aplica penalizadores a la CA: la dificultad se resuelve con la prueba de Percepción y la atención que exige.

La equivalencia conserva la identidad de la dote D&D existente y traduce la prueba de Sociedad de PF2e a Sabiduría (Percepción). Las condiciones de PF2e que no tienen correspondencia directa se expresan como coste de atención, sin introducir estados o penalizadores ajenos a D&D 5e. El ID de origen queda registrado para ocultar la entrada PF2e y evitar duplicados.


## Etapa 46 · completar Pronóstico de intemperie

Se completa la equivalencia de **Pronóstico de intemperie** con *Predict Weather* (PF2e ID `Peyf3L7c9esRTsgR`). La dote D&D ya existía; conserva su ID de catálogo y Foundry (`e02x000000000010`), nivel y requisitos, sin crear una ficha duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisitos:** Sabiduría 13 y competencia en Supervivencia.
- **Uso:** observar el cielo y el entorno durante 10 minutos al aire libre; solo se permite un intento cada 24 horas.
- **CD:** 15 en condiciones normales; baja a 10 con una vista dominante de la región y sube a 25 cuando la visibilidad es muy deficiente. Se aplica solo el ajuste pertinente.
- **Información:** con éxito, el DM informa de la precipitación, temperatura y viento más probables en un radio de 5 millas durante las próximas 24 horas y de si se espera un fenómeno meteorológico natural significativo. La dote no revela necesariamente el tipo exacto ni la hora precisa del fenómeno.
- **Preparación:** si se prevé un fenómeno, obtienes **+1** a tu primera prueba de Sabiduría (Supervivencia) durante esas 24 horas para preparar refugio, ruta o equipo frente a él. El bono se consume una vez.
- **Límites:** no predice fenómenos mágicos o provocados deliberadamente ni condiciones fuera del área. Un fallo no produce información falsa. No se importan grados de éxito ni fallo crítico PF2e; la prueba usa el resultado binario D&D.

La adaptación conserva la CD y el alcance de la ficha D&D y traslada los ajustes de visibilidad a una escala D&D. Los grados de éxito de PF2e se simplifican: se conserva un único resultado de éxito, con una bonificación pequeña y consumible para preparar la respuesta.


## Etapa 47 · completar Ojo del embustero

Se completa la equivalencia de **Ojo del embustero** con *Lie to Me* (PF2e ID `Dvz54d6aPhjsmUux`). La dote D&D ya existía; conserva su ID de catálogo y Foundry (`e03x000000000074`), nivel y requisitos, sin crear una ficha duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisito:** competencia en Engaño.
- **Uso:** cuando una criatura te dirige una afirmación durante una conversación bilateral y el DM pide una prueba de Sabiduría (Perspicacia) para detectar una mentira deliberada, puedes realizar en su lugar una prueba de Carisma (Engaño).
- **Límites:** no se aplica a discursos unidireccionales, textos, mensajes de terceros, omisiones ni engaños involuntarios. No revela cuál es la verdad y no obliga al DM a pedir una prueba cuando no haya indicios o incertidumbre relevantes.

La fuente PF2e expresa la defensa como una CD pasiva de Engaño; en D&D 5e se conserva el diseño activo de la dote existente: el personaje realiza Engaño en lugar de Perspicacia. Esta traducción usa las pruebas de habilidad propias de D&D y mantiene el alcance conversacional bilateral. Se registra el ID PF2e para que el selector no ofrezca una segunda dote.


## Etapa 48 · completar Mirada intimidante

Se completa la equivalencia de **Mirada intimidante** con *Intimidating Glare* (PF2e ID `xQMz6eDgX75WX2ce`). La dote D&D ya existía; conserva su ID de catálogo y Foundry (`e03x000000000026`), nivel y requisitos, sin crear una ficha duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisito:** competencia en Intimidación.
- **Beneficio:** puedes realizar una amenaza mediante una mirada, una advertencia visual o una demostración silenciosa de fuerza. No necesitas compartir un idioma con el objetivo, siempre que pueda verte y comprenda que lo estás amenazando.
- **Límites:** la amenaza visual no transmite instrucciones ni palabras complejas, no impone la condición Asustado y no supera inmunidades al miedo. Si la interacción requiere explicar una amenaza compleja, el DM puede exigir comunicación comprensible.

La equivalencia conserva el uso de Intimidación basado en señales visuales de la fuente, adaptado al lenguaje de pruebas de D&D 5e. La ficha D&D existente ya expresa la ausencia de idioma común y los límites narrativos; la etapa registra el ID PF2e para evitar duplicados.


## Etapa 49 · completar Descenso amortiguado

Se completa la equivalencia de **Descenso amortiguado** con *Cat Fall* (PF2e ID `LQw0yIMDUJJkq1nD`). La dote D&D ya existía; conserva su ID de catálogo y Foundry (`e02x000000000001`), nivel y competencia requerida, sin crear una ficha duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisito:** competencia en Acrobacias.
- **Beneficio base:** trata cada caída como si su distancia fuera **10 pies menor** al calcular el daño.
- **Con Pericia:** la reducción es de **25 pies** en lugar de 10.
- **Uso:** beneficio pasivo; se aplica en cada caída, sin gastar Reacción ni usos por descanso.
- **Límites:** la distancia efectiva no baja de 0 pies. No evita la caída, no cambia la posición final ni elimina otras consecuencias adjudicadas por el DM. No se importan las escalas Maestro/Legendario de PF2e, que no tienen equivalencia directa en la progresión de competencia D&D 5e.

La conversión conserva la mecánica central de Cat Fall —acortar la distancia que cuenta para el daño— y traduce los grados de competencia a dos escalones D&D comprobables: competencia y Pericia en Acrobacias. Se registra el ID PF2e para ocultar la entrada fuente y evitar duplicados.


## Etapa 50 · revisión de calidad y familias

El catálogo jugable pasa de 119 a 140 dotes. Todas las fichas disponen ahora de una familia y etiquetas que alimentan el buscador. La revisión prioriza protección del grupo, control corporal, captura silenciosa, daño de lucha y especialidades de clase.

Los 2.874 documentos pendientes de revisión no aparecen como opciones aprobadas por defecto. Se mantienen separadas las dotes cuyos efectos son realmente distintos aunque compartan nombre. Una opción de visión nocturna que exige poseer ya visión en la oscuridad y vuelve a conceder exactamente el mismo sentido se excluye del selector.

Las cadenas nuevas tienen niveles y prerrequisitos explícitos. El selector comprueba clase, anatomía, competencia y dotes previas antes de permitir la elección. El estrangulamiento conserva el tiempo de respiración de las reglas normales y ofrece al objetivo oportunidades de escapar; no causa daño ni muerte inmediata.


## Etapa 51 · Artífice y anatomía precisa

Se añade Calibración de campo (Artífice), con una reacción defensiva y una aplicación de diagnóstico técnico fuera de combate. La compatibilidad de clase incluye Artífice.

Uhrak se registra como especie multibrazo. Athamasi no satisface el requisito de brazos manipuladores porque sus brazos secundarios no pueden sostener ni recuperar objetos. Animal volador no concede automáticamente alas, pues el concepto incluye criaturas planeadoras; el DM puede declarar alas reales mediante la anatomía de la ficha. La dote de vuelo no aparece solo por ralentizar caídas.
