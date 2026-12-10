# Auditoría semántica dirigida de técnicas · 3.89

**Rama de trabajo:** `audit/sustitucion-choque-herencias-2026-12-06`  
**Alcance:** 953 técnicas jugables, incluidas las cuatro reacciones dinámicas que se añaden al catálogo en ejecución.  
**Estado:** pasada de consistencia completa sobre las 953 fichas y correcciones textuales específicas; la lectura humana individual de cada párrafo y la prueba funcional en Foundry siguen abiertas.

## 1. Método y alcance

Se tomó la fila de cada técnica del informe editorial 3.89, que conserva el identificador, el texto de reglas original y la ficha guiada completa que ve el jugador. Se compararon sistemáticamente:

- fórmulas de daño citadas en el texto frente a los dados que presenta la ficha;
- número de ataques citado frente al que muestra la actividad;
- límites de usos por Descanso Corto/Largo frente al estado de usos mostrado;
- duraciones expresas frente a la duración de la actividad;
- ataques que además disparan una salvación secundaria;
- alcance, áreas, salvaciones, reacciones y condiciones recurrentes para localizar lenguaje que el jugador pueda interpretar de más de una manera.

Los grupos se solapan: una técnica puede pertenecer a varias categorías. Sus cifras son filtros de búsqueda, no una medida de complejidad ni una puntuación de calidad.

## 2. Cobertura de los filtros

| Señal encontrada en el texto original | Técnicas |
|---|---:|
| Área, zona, radio, cono, línea, cubo, esfera, etc. | 136 |
| Duración, repetición o condición temporal | 520 |
| Salvación, prueba o resultado de éxito/fallo | 379 |
| Reacción o evento que la dispara | 45 |
| Excepción, límite o condición restrictiva | 115 |
| Coste, gasto o recuperación de recurso | 248 |
| Estados o efectos de control | 279 |
| **Total de técnicas procesadas** | **953** |

## 3. Consistencias comprobadas

En esta pasada automatizada de comparación de texto y ficha guiada:

- **0 discrepancias** entre las fórmulas de dados expresas en el texto original y las fórmulas que aparecen en la ficha guiada.
- **0 discrepancias** entre el número de ataques descrito y el número de ataques presentado por la actividad.
- **0 discrepancias** entre los límites expresos de uso por descanso y los usos limitados expuestos en la ficha.
- **0 casos** con una duración numérica expresa en el texto y sin campo de duración en la ficha guiada.
- Se localizaron cuatro técnicas cuyo ataque incluye además una salvación secundaria. Se clasificaron como resolución de dos pasos descrita en el texto, no como contradicción del tipo de actividad: Lanza de Verbe, Palma amarga, Filo interior y Puño que lleva el mundo. Su secuencia debe quedar presente en la lectura guiada y confirmarse en una prueba de mesa.

Estos resultados verifican consistencia entre lo escrito y lo expuesto por los datos que utiliza el informe; no garantizan que el motor de Foundry automatice todos los pasos secundarios.

## 4. Correcciones textuales aplicadas

Las tres correcciones se incorporaron a `tools/clarify-catalog.mjs`, después de la generación de las entradas y antes de construir la ficha guiada. No cambian dados, costes, tiempos, alcance, duración, tipo de actividad, salvaciones ni efectos.

| ID | Hallazgo | Corrección |
|---|---|---|
| `cuerpo-patada` · Patada que eleva | «Fuerza para evitarlo» no identificaba explícitamente una salvación ni el resultado de superarla. | La ficha dice ahora que el blanco hace una salvación de Fuerza contra la dificultad del Verbe; superar evita el lanzamiento y fallarla conserva el efecto descrito. |
| `tierra-quiebre` · La tierra se abre | «Hace Destreza cada turno» no identificaba la tirada. La explicación mezclaba tres consecuencias distintas. | Se explicitan las salvaciones de Destreza, la salvación de Constitución para mantener Concentración y qué sucede al fallar cada una. Se conservan las cifras y el área de la ficha. |
| `forma-pura-empujon` · Empujón de Verbe | El texto solo decía «salvación de Fuerza» y no explicaba qué pasaba con éxito o fallo. | Se explicita que el éxito evita daño y empuje y el fallo aplica el daño que ya contiene la ficha y el desplazamiento. La distancia no figura en los datos; se deja expresamente a resolución del DM, sin inventar una cifra. |

Las regresiones de `tests/semantic-clarity.test.mjs` comprueban estas tres explicaciones. Para Empujón de Verbe, el test también comprueba que la actividad sigue siendo una salvación de Fuerza con 1d10 de fuerza. Para La tierra se abre, comprueba que se conserva la esfera de 30 m y el alcance de 150 m.

## 5. Casos revisados que no se reescribieron

- En técnicas como Lanza de Verbe, Palma amarga, Filo interior y Puño que lleva el mundo, la salvación ocurre **después** de impactar con el ataque. No se debe convertir toda la actividad en una salvación ni borrar el ataque inicial.
- En controles como Suelo de la marea adhesiva, Prisión del cristal vivo, Nudo de los cinco cauces o Bosque de las flores dormidas, la salvación inicial y el intento de liberarse/repetir después pueden usar características diferentes. No se debe igualar una a la otra por una coincidencia de términos.
- Las expresiones «Fuerza o Destreza» usadas para soltarse de una presa pueden describir una prueba de escape, no una salvación. Se conservan hasta confirmar el tipo de prueba y el momento exacto que quiere la regla.
- Las condiciones recurrentes de técnicas como Red eléctrica, Río de magma, Beber el Verbe o Herida soñada están descritas en texto; que exista una actividad de daño inicial no implica que el motor aplique automáticamente el daño de cada turno.
- Las acciones narrativas sin medida mecánica explícita —por ejemplo el desplazamiento de Empujón de Verbe— quedan señaladas para arbitraje, no reciben una cifra inventada.

## 6. Validación pendiente

1. Ejecutar la nueva suite en CI y comprobar que `catalog:expand`, las pruebas, `check`, las auditorías y el empaquetado siguen en verde.
2. Completar lectura editorial humana de las filas restantes, prestando especial atención a referencias de historia, alcance narrativo y límites que dependan del contexto.
3. Probar en Foundry las actividades con salvación secundaria, daño recurrente, áreas y reacciones. La ficha guiada no demuestra por sí sola que Midi-QOL o el flujo nativo aplique todos esos pasos.
4. Confirmar con el autor si Empujón de Verbe necesita una distancia fija de empuje o si el DM debe decidirla en cada escena.
5. Confirmar si las expresiones de escape «Fuerza o Destreza» son pruebas de característica, pruebas de habilidad o salvaciones, y en qué momento se pueden repetir.

**Conclusión:** la pasada encuentra y corrige tres ambigüedades textuales concretas y no encuentra divergencias en las comparaciones numéricas enumeradas. No certifica todavía la lectura humana final de las 953 técnicas ni su funcionamiento real dentro de Foundry.


## 7. Disparadores de las reacciones en la ficha del jugador

La lectura de las 953 fichas detectó **44 técnicas** presentadas como reacción. En **16**, la frase de «Qué hace» no incluía por sí misma una formulación explícita del tipo «cuando…» o «antes de…». Algunas describían la defensa o contratécnica de forma comprensible, pero el campo de activación ya guardaba el disparador exacto.

Se corrigió `scripts/verbe-reading.js`: al generar «Cómo se usa», las técnicas de reacción muestran ahora **«Se activa cuando»** si `system.activation.condition` contiene un disparador. Se conserva literalmente el dato de la actividad; no se deduce ni inventa un evento a partir del nombre o de la categoría.

La regresión comprueba el caso «Dintel de guardia» y recorre las reacciones con condición estructurada para verificar que la ficha completa la muestre. El selector de técnicas ya mostraba ese campo; el defecto estaba en la ficha larga, no en el selector ni en el consumo de la reacción.



## 8. Controles con salvación inicial y vía de escape posterior

La comparación detectó un grupo de técnicas en las que la característica de la salvación inicial no coincide con la característica usada para salir del control, o donde el texto dice «repite» sin precisar si es una salvación, una prueba o una acción. No se han cambiado: puede ser intencional que evitar el efecto y liberarse de él sean desafíos distintos.

| Técnica | Entrada al efecto | Salida / repetición | Pregunta pendiente |
|---|---|---|---|
| `forma-agua-adhesiva` · Suelo de la marea adhesiva | Destreza para evitar quedar Apresado por el fluido. | Fuerza cada turno; también puede evitarse tocar el suelo o abrir paso con agua/corte. | ¿La repetición de Fuerza es salvación o prueba de característica? ¿Se hace al final del turno y requiere acción? |
| `sangre-cristal-prision` · Prisión del cristal vivo | Constitución para evitar el apresamiento. | Fuerza cada turno o cortar el cristal; el cristal tiene PG propios. | ¿La repetición es salvación o prueba? ¿Cortar el cristal consume acción y qué tirada usa? |
| `sello-madera-prision` · Casa de los cuatro pilares | Destreza para evitar quedar encerrado. | Fuerza cada turno o atacar una pared de CA 15 y 30 PG. | ¿La repetición de Fuerza es salvación o prueba y cuándo se puede elegir atacar la pared? |
| `vasija-isobu-coral` · Coral de las tres colas | Constitución para evitar quedar Apresado por el coral. | Fuerza cada turno o cortar el coral. | ¿La repetición de Fuerza es salvación o prueba? ¿Cortar el coral requiere una acción y qué ataque puede hacerlo? |
| `forma-tierra-prision-absorbe` · Prisión del cuenco de tierra | Fuerza para resistir la cúpula y evitar quedar Apresado. | Fuerza cada turno; además puede romper un muro de CA 16 y 40 PG. | Confirmar si la repetición es salvación o prueba y si romper el muro es una alternativa de acción. |
| `forma-tierra-rocas-cierre` · Dos montañas que se cierran | Fuerza para evitar que las paredes encierren al blanco. | Fuerza cada turno o destruir una pared de 40 PG para abrir salida. | Confirmar tipo y momento de la repetición; precisar el coste de atacar la pared solo si la regla lo define. |
| `sello-cinco-elementos` · Nudo de los cinco cauces | Constitución para resistir el sello de contacto. | Constitución cada turno mientras esté Apresado. | Confirmar si el intento recurrente es salvación al final del turno y qué condición termina el bloqueo del depósito. |

**Criterio aplicado:** el sistema conserva la característica y el texto ya definidos. No se sustituye Fuerza por Constitución, ni una salvación por una prueba de habilidad, hasta que la regla de campaña confirme el tipo, el momento y el coste de cada intento. La ficha guiada debe mostrar esos datos cuando se aprueben; la prueba funcional verificará además que el usuario puede escoger una vía de escape y que el estado no se elimina por una repetición gratuita o fuera de turno.


## 9. Consistencia entre salvación narrada y actividad principal

Se comparó la primera salvación explícita que aparece en el texto de cada técnica con el campo «Tirada» de la ficha guiada:

- **217 técnicas** exponen una salvación como actividad principal y la característica coincide con la primera salvación narrada.
- **0 discrepancias** de característica entre esos dos campos.
- **18 técnicas** mencionan una salvación en el texto, pero su actividad principal no es una salvación: el efecto se produce después de un ataque, durante una utilidad, al activar un estado sostenido o como riesgo secundario. Están individualizadas en la sección 8 o en la fila de la técnica. No se contaron como contradicciones porque la ficha principal describe otro paso de la resolución.

El criterio no compara una salvación inicial con una repetición de escape de característica diferente. Tampoco convierte automáticamente los efectos secundarios narrados en otra actividad de Foundry: eso requiere confirmar si el DM debe resolverlos en mesa o si la campaña quiere una segunda actividad explícita.

## 10. Regresión de la visibilidad del disparador

La suite ahora comprueba que el campo estructurado `system.activation.condition` se vea en la ficha larga. La regla nueva del auditor `disparador-no-visible-en-ficha` avisa si una reacción guarda una condición pero la descripción generada no la presenta.

Las cuatro reacciones añadidas en tiempo de carga —`sello-resguardo`, `pulso-amortiguador`, `umbral-paso-fugaz` y `vasija-manto-huesped`— se construyen ahora mediante `fichaLecturaHTML`, no mediante una ficha HTML abreviada independiente. Sus pruebas verifican que las cuatro incluyen «Qué es», «Cómo se usa» y la condición exacta.

**Resultado CI 769:** `catalog:expand`, `npm test`, `npm run check`, documentación del catálogo, balance, vistas previas, auditorías de texto/escritura/progresión/uso en escena y `npm run package` terminaron correctamente.



## 11. Salvaciones secundarias que la actividad principal no tira

La comparación aisló 18 técnicas donde la descripción narrativa exige una salvación, pero la actividad principal de Foundry es un ataque, una utilidad o una activación sostenida. No son discrepancias de característica del campo principal: son pasos posteriores o riesgos adicionales que el DM resuelve desde la descripción. Para evitar que el jugador suponga que la tarjeta principal lanza automáticamente esa segunda tirada, la ficha guiada indica ahora que el DM debe solicitarla cuando se cumpla la condición de «Qué hace».

| ID · Técnica | Paso secundario descrito | Momento en que se resuelve |
|---|---|---|
| `cuerpo-martillo` · Golpe de martillo | Salvación de Fuerza para evitar Derribado. | Después de que el siguiente golpe cuerpo a cuerpo impacte. |
| `cuerpo-patada` · Patada que eleva | Salvación de Fuerza para evitar el lanzamiento. | Después de que el siguiente golpe impacte. |
| `forma-lanza` · Lanza de Verbe | Salvación de Destreza de la primera criatura situada detrás del objetivo. | Tras impactar al primer objetivo; la lanza continúa en línea. |
| `tierra-quiebre` · La tierra se abre | Destreza por turno, Constitución para mantener Concentración y Destreza sobre grietas. | Mientras la zona y sus grietas sigan activas. |
| `hilo-ata` · Hilo que ata | Salvación de Fuerza para evitar Apresado y daño recurrente. | Cuando el siguiente ataque con arma impacta; repetición al final de cada turno. |
| `hilo-hormiga` · Hormiga de la prisión | Destreza para evitar la captura y Fuerza para liberarse. | Al intentar la marioneta capturar; repetición al final del turno de la víctima. |
| `familia-colmillo-doble` · Colmillo doble | Salvación de Fuerza para evitar Derribado. | Si impactan tanto el ataque del usuario como los dos ataques del compañero. |
| `pulso-amarga` · Palma amarga | Salvación de Constitución para evitar Envenenada. | Después de que el ataque impacte; repetición al final del turno mientras dure el veneno. |
| `pulso-filo` · Filo interior | Salvación de Constitución para evitar que la velocidad se reduzca a la mitad. | Después de que el ataque interno impacte. |
| `quietud-respirar` · Respirar con el mundo | Salvación de Sabiduría del propio usuario; riesgo de Adopción/marca. | Tras recuperar Verbe con la meditación. |
| `quietud-dar` · Aliento compartido | Salvación de Sabiduría del propio usuario; riesgo de Adopción/marca. | Al transferir Verbe a otra criatura. |
| `quietud-estado` · Estado de Quietud | Salvación de Sabiduría del propio usuario; riesgo de Adopción/marca. | Cada minuto después del primero mientras mantiene el estado. |
| `quietud-puno-mundo` · Puño que lleva el mundo | Salvación de Sabiduría del propio usuario; riesgo de Adopción. | Después de resolver el golpe. |
| `quietud-uno` · Uno con el mundo | Salvación de Sabiduría del propio usuario; riesgo de dos niveles de Adopción. | Cada minuto mientras mantiene el estado. |
| `quietud-mundo-presta` · El mundo presta | Salvación de Sabiduría del propio usuario; riesgo de una marca salvaje. | Cada minuto mientras mantiene el estado. |
| `quietud-ser-valle` · Ser el valle | Salvación de Sabiduría del propio usuario; riesgo de pérdida permanente. | Al terminar el efecto de una hora. |
| `rastro-entero` · El valle entero | Salvación de Sabiduría del usuario; riesgo de Adopción. | Al leer el Verbe en el entorno del Vorrh. |
| `sangre-voz` · La Voz | Salvación de Sabiduría del usuario; riesgo de Adopción. | En cada uso. |

**Límite preservado:** el aviso no convierte esas salvaciones en actividades de Foundry ni las ejecuta automáticamente. Señala quién debe pedirlas, y remite al momento y al resultado que ya están escritos en «Qué hace». No cambia características, CD, daño, duración ni coste.

## 12. La auditoría refleja las unidades que ve el jugador

La carga normal del módulo ejecuta `prepararDatos327`: genera las fichas completas, añade las cuatro reacciones dinámicas y después aplica `textosAPies` a las cadenas de presentación. El informe editorial anteriormente generaba la ficha antes de ese último paso; podía mostrar metros aunque el cliente del módulo mostrara pies.

Se corrigió `tools/audit-redaccion-tecnicas.mjs` para aplicar la misma normalización de pies al catálogo antes de auditarlo y exportar las fichas. La prueba ahora comprueba que «La tierra se abre» muestre `20 ft` tanto en el texto como en la ficha guiada, y que una distancia explícita convertida de `3 m` a `10 ft` no sea clasificada como imprecisa.

La excepción del auditor ya no depende de un único valor («3 m»): admite cualquier medida numérica explícita en metros o pies antes de «más lejos». Las siete alertas aparecidas después de normalizar unidades eran de esta única forma de distancia en técnicas de Hilo; no representaban distancias vagas.

La conversión se amplió para que la ficha del jugador no mezcle unidades métricas con pies:
- kilómetros a pies, conservando la equivalencia interna de 1,5 m = 5 ft (por ejemplo, 1,5 km = 5.000 ft y 50 km = 166.667 ft);
- centímetros a décimas de pie (15 cm = 0,5 ft; 30 cm = 1 ft);
- metros cuadrados a pies cuadrados (1 m² = 11,1 ft²).

Se mantiene la regla de redondeo que utiliza el módulo: los alcances de 5 ft o más se aproximan a múltiplos de 5 ft cuando quedan a medio pie o menos; las medidas pequeñas se redondean al pie o a la décima de pie según la unidad. El área se calcula con el cuadrado de la equivalencia lineal. Las pruebas confirman los ejemplos del catálogo y evitan convertir superficies como si fueran longitudes.




## 13. Alcance de activación frente a viaje, percepción, rastreo y área

Al comparar las cifras del texto con «Cómo se usa» aparecían dos clases de distancia juntas en una misma técnica: el alcance de la actividad (dónde puede colocarse o activarse) y una distancia secundaria del efecto (hasta dónde viaja una criatura, qué puede percibir o rastrear, o cuánto cubre una zona). Son magnitudes distintas; no deben forzarse a coincidir con el campo `system.range`.

Se corrigieron las descripciones que podían hacerlas parecer un solo alcance:

| Técnica | Alcance de la actividad | Distancia secundaria aclarada |
|---|---|---|
| `pacto-mensajero` · Pequeño mensajero | Aparición del animal hasta 9 m (30 ft) del usuario. | El animal lleva el mensaje hasta 50 km (166.667 ft) y regresa. |
| `rastro-marcar` · Marcar la firma | La criatura debe estar a 18 m (60 ft) para aplicar la marca. | Mientras dure, se puede rastrear si sigue a 1,5 km (5.000 ft) o menos. |
| `rastro-hallar` · Hallar | Activación sobre el usuario. | Percepción/localización dentro de un radio de 1,5 km (5.000 ft); agua corriente y Barreras lo ocultan. |
| `rastro-ver-todo` · Ver todo el Verbe | Activación sobre el usuario. | Lectura de Verbe dentro de un radio de 1,5 km (5.000 ft). |
| `sello-marca` · Marca menor | Se aplica tocando el objeto o superficie. | Rastreo de la marca hasta 15 km (50.000 ft). |
| `sello-alarma` · Sello que avisa | Origen del cubo de vigilancia a no más de 9 m (30 ft); cubo de 6 m (20 ft) de lado. | La señal llega al usuario hasta 1,5 km (5.000 ft) del sello. El intruso queda marcado 8 h y puede rastrearse como con Marca menor. |
| `sello-vuelta` · Marca de vuelta | Se marca el lugar tocándolo. | El usuario puede regresar desde una distancia de hasta 1,5 km (5.000 ft). |
| `sangre-vhaeros-amanecer` · Amanecer | Esfera de 18 m (60 ft) donde se resuelven salvación, daño y Cegado. | El cielo se aclara visualmente hasta 1,5 km (5.000 ft); ese resplandor no amplía el área mecánica. |
| `divino-madre-caminos` · Caminos sin frontera | Punto de origen del umbral a no más de 18 m (60 ft). | El grupo viaja hasta 1 km (3.333 ft) desde el umbral. |

También se ajustó la frase automática del aspecto de las técnicas con alcance numérico: ahora dice «Puedes usarla a una distancia de hasta…» y no «Viaja hasta…». Esto evita que el jugador confunda el alcance de lanzamiento con el desplazamiento de un mensajero o del grupo.

**No se cambiaron los rangos estructurados de las actividades**, los radios, las duraciones, el número de objetivos ni el destino de ninguna técnica. Solo se diferenciaron los conceptos y se preservaron las cifras existentes. La nueva regresión verifica las nueve descripciones y la forma textual del alcance numérico.



## 14. Salvaciones repetidas, daño recurrente y acciones de turnos posteriores

La comparación de las 953 fichas generadas después de la normalización a pies arroja estos grupos:

| Paso posterior descrito en la regla | Técnicas |
|---|---:|
| Salvaciones repetidas (por turno, al recibir daño o cada 24 horas) | 82 |
| Daño recurrente durante el efecto | 17 |
| Acciones del usuario en turnos posteriores | 6 |
| Salvación secundaria que no corresponde a la actividad principal | 18 |

**Los grupos se solapan.** Una misma técnica puede exigir que la víctima repita una salvación y además reciba daño en cada turno, por lo que las cifras no se suman para formar un total de técnicas únicas.

Se mejoró `resolucionTexto(t)` en `scripts/verbe-reading.js` para que la ficha guiada identifique estos pasos cuando están descritos en «Qué hace» o «Límites». El mensaje diferencia:
- salvaciones repetidas;
- daño recurrente;
- acciones de turnos posteriores;
- una salvación secundaria que la actividad principal no lanza.

La ficha deja claro que la primera tarjeta/actividad no programa por sí sola una salvación al final de cada turno, un dado de daño recurrente ni una nueva acción. El DM solicita o aplica ese paso en el momento descrito. No se crean actividades automáticas, efectos temporizados ni daño programado: la modificación es explicativa y conserva la resolución de campaña existente.

**Casos usados en las regresiones:**

| Técnica | Paso posterior cubierto |
|---|---|
| Prisión de agua; Sello del pulso detenido; Rostro del miedo | Salvación repetida. |
| Red eléctrica; Sombra que aprieta; Fragua del mundo | Daño recurrente. |
| El cielo responde; Gran tormenta | Acción en turnos posteriores. |
| Burbuja; Ceniza que arde; La habitación sin puertas; Mano en la mente; El sueño que no termina; Hilos en el otro; Hilo que ata | Salvaciones repetidas en variantes de condición y momento. |

La expresión reconoce distintas formas de redactar el tiempo («al inicio de cada turno», «al empezar cada turno», «cada vez que recibe daño», etc.) y fórmulas de dados pegadas (`3d8`). La prueba que detectó la omisión de «Sombra que aprieta» y «Fragua del mundo» queda incluida en la suite.

**CI 800:** 639 pruebas superadas y 0 fallidas. `catalog:expand`, `npm test`, `check`, documentación, balance, vistas previas, auditorías de texto/escritura/progresión/uso en escena y empaquetado terminaron correctamente. La auditoría editorial procesa 953 técnicas después de normalizar las unidades visibles a pies y registra 0 alertas heurísticas.



## 15. Regeneración shinobi: efecto periódico que no se creaba

La revisión de los textos que dicen «regeneras», «recuperas PG» o «al comienzo de cada turno» encontró una avería funcional, no solo una omisión en la lectura:

- El catálogo de tres técnicas guardaba `regenera` (1d8, 2d8 y 1d8), y el hook de inicio de turno ya sabía tirar ese dado y curar.
- `tools/build-shinobi.mjs` solo creaba el Active Effect cuando había estados, cambios, modo o invocación. Las técnicas que solo declaraban `regenera` no entraban en esa condición.
- Sin Active Effect, `scripts/verbe.js` no recibía la marca `regenera` en el actor y el hook no podía aplicar la curación.

**Corrección:** se incluye `s.regenera` en la condición que crea el efecto. Al usar la técnica, el efecto con `aplicarUsuario` llega al actor; el inicio de su turno lee `regenera`, tira el dado y llama a la curación nativa. La ficha completa explica que ese pulso es automático y no requiere volver a usar la técnica. Las curaciones periódicas que no tengan esa marca siguen claramente indicadas como tarea manual.

**Cobertura de regresión:**
- las tres técnicas deben crear el efecto correcto en el catálogo;
- el efecto debe marcarse `aplicarUsuario`;
- usar Renovación celular debe crear en el actor un Active Effect con `regenera=1d8`;
- al inicio del turno, el test simula la curación nativa y comprueba que el dado aplicado aumenta los PG;
- la revisión de identidad recoge explícitamente el cambio intencional en esas tres técnicas.

**CI 817:** 645 pruebas superadas y 0 fallidas; `catalog:expand`, `check`, documentación, balance, vistas previas, auditorías textual/escritura/progresión/escena y empaquetado terminaron correctamente. La huella estructurada actual de 3.89.0 fue actualizada en `tools/text-baseline.json` tras verificar que el único cambio corresponde a los efectos de regeneración omitidos. 



## 16. Actualización semántica 3.90 · blancos múltiples, control sostenido y Quebrado

La pasada 3.90 contrasta el texto con el número de blancos, el tipo de actividad, el daño, los estados y la duración estructurada. Se corrigieron estas ambigüedades confirmadas, sin cambiar valores mecánicos:

- **Cien pasos** (`cuerpo-cien-pasos`): la actividad admite cinco criaturas y el registro histórico de correcciones excluye al lanzador. La descripción ahora indica una salvación de Destreza independiente por criatura, hasta cinco, mitad de daño con éxito, daño completo con fallo y exclusión del usuario.
- **La tierra se abre** (`tierra-quiebre`): ahora se precisa que los edificios que reciben 50 de daño por turno deben estar dentro de la esfera de 100 ft de radio.
- **Presa de acero** (`cuerpo-presa`) y **Red eléctrica** (`rayo-red`): la ficha distingue salvación inicial, daño, estado de control y daño recurrente al inicio del turno de cada criatura mientras siga atrapada. Expone el máximo de 1 minuto y la Concentración ya declarados en la actividad. No se añadió una salvación de escape que los datos no contienen.
- **Latido roto** (`pulso-latido-roto`), **Respiración ajena** (`quietud-respiracion-ajena`) y **Sello que destempla** (`sello-destempla`): la descripción identifica Constitución, 3d6 y tipo de daño, y deja claro que el fallo aplica Quebrado hasta el final del próximo turno del objetivo, mientras que el éxito evita el daño y el estado.

Las regresiones de `tests/audit-redaccion.test.mjs` comprueban esas frases junto al máximo de cinco blancos y el estado de ruptura almacenado en los datos de la técnica. El detalle de los cambios y los casos que se mantienen abiertos está en `docs/REVISION_SEMANTICA_TECNICAS_3.90.md`.

### Casos que siguen necesitando una decisión de reglas

La relectura no cierra todavía estas preguntas del apartado 8: las siete técnicas que permiten liberarse con Fuerza o Constitución requieren confirmar si ese intento es una salvación o una prueba, cuándo ocurre y si consume acción. Las paredes/cristales que pueden romperse requieren confirmar si el ataque usa una acción y qué acciones pueden dañarlos. No se transforman esas frases en automatizaciones ni se les asigna un coste sin una regla aprobada.

También siguen pendientes de decisión:
- **Sombra que ata** (`familia-sombra-ata`): cómo se resuelve exactamente «copiar tus movimientos» cuando el usuario tiene velocidad 0.
- **Ojos cerrados** (`velo-ojos`): qué termina exactamente cuando la salvación repetida tiene éxito.
- **Cielo partido** (`viento-cielo-partido`): dirección del desplazamiento que expulsa al blanco del área.
- **Empujón de Verbe**, **Esfera del huésped magnético** y **Sesenta y cuatro cauces** conservan sus decisiones expresamente manuales del DM.

**Estado:** consistencia texto/ficha automatizada sobre 953 técnicas; siete aclaraciones de texto nuevas cubiertas por regresión. La lectura humana una por una de las 953 y las pruebas en Foundry siguen abiertas. No se certifica que Midi-QOL o el flujo nativo ejecuten por sí solos los pasos manuales recurrentes.


## 17. Revisión en los generadores de las siete vías de escape

La revisión cotejó la tabla de la sección 8 con las entradas fuente, no solo con el texto final. Se confirma que las siete técnicas conservan una salvación inicial y que sus límites se guardan como texto libre. No existe en esas entradas un campo estructurado que indique tipo de repetición, momento exacto o coste de acción.

| ID | Fuente consultada | Hecho comprobado |
|---|---|---|
| `forma-agua-adhesiva` | `tools/shinobi/elements.mjs` | Destreza inicial; «Repite FUE cada turno»; puede evitar el suelo o abrir paso con agua/corte. |
| `sangre-cristal-prision` | `tools/shinobi/addenda.mjs` | Constitución inicial; «Repite FUE cada turno»; cristal de 25 PG. |
| `sello-madera-prision` | `tools/shinobi/elements.mjs` | Destreza inicial; «Repite FUE cada turno» o romper pared CA 15/30 PG. |
| `vasija-isobu-coral` | `tools/shinobi/threshold-hosts.mjs` | Constitución inicial; repetir FUE cada turno o cortar coral. |
| `forma-tierra-prision-absorbe` | `tools/shinobi/elements.mjs` | Fuerza inicial; repetir FUE cada turno; muro CA 16/40 PG; transferencia de Verbe bajo resolución del DM. |
| `forma-tierra-rocas-cierre` | `tools/shinobi/elements.mjs` | Fuerza inicial; repetir FUE cada turno; dos muros de 40 PG, destruir uno abre salida y no aplasta automáticamente. |
| `sello-cinco-elementos` | `tools/shinobi/crafts.mjs` | Constitución inicial; repetir CON cada turno; el bloqueo del depósito se resuelve manualmente y no borra naturaleza, linaje ni toda la reserva. |

### Por qué el generador no decide la repetición

En `tools/build-shinobi.mjs`, los controles sin `limite` personalizado reciben la guía predeterminada «repite la salvación al final de cada turno; el éxito termina el efecto». Las siete entradas anteriores sí declaran `limite` personalizado y, por tanto, sustituyen esa guía. Sus textos solo nombran Fuerza o Constitución y «cada turno». El código no permite deducir si se trata de salvación o prueba, si se efectúa al final del turno o si exige una acción.

No se cambia el tipo de tirada por analogía con la salvación inicial: el diseño puede haber querido una prueba de escape, y romper una pared o cortar coral es una vía distinta. Las fichas deben seguir mostrando el paso como resolución manual del DM hasta que el autor apruebe tipo, momento y acción.

### Otros tres puntos que permanecen abiertos

- **Sombra que ata** (`familia-sombra-ata`): la ficha muestra una salvación de Fuerza inicial, repetición al final de cada turno y velocidad 0 para usuario y víctima, pero no define qué significa copiar movimientos cuando no pueden compartir la misma trayectoria. No se localizó un generador actual de ese ID; es una entrada histórica.
- **Ojos cerrados** (`velo-ojos`): Sabiduría inicial y repetición al final de cada turno; falta definir si el éxito termina toda la ilusión o solo la Ceguera.
- **Cielo partido** (`viento-cielo-partido`): el blanco sale despedido hasta 30 ft fuera del área; la actividad no incluye dirección o vector. La corrección de 3.5 excluye al lanzador, pero no establece dirección de expulsión.

**Resultado:** las ambigüedades quedaron delimitadas con evidencia de los generadores. No se añadieron salvaciones, pruebas, acciones, costes, direcciones ni duraciones por inferencia.


## 18. Distinción de Marca de vuelta y Marca del Regreso; conservación de Sello que avisa

Se corrigió la asociación documental de dos técnicas distintas:

- `sello-vuelta` · **Marca de vuelta** (grado 5): el usuario toca un lugar y deja allí una marca; puede regresar a él mientras siga activa y se encuentre dentro de 5.000 ft. Lleva su equipo y hasta un aliado tocado. La marca dura 7 días.
- `sello-regreso` · **Marca del Regreso** (grado 3): el usuario se traslada junto a una Marca menor propia. La actividad nativa mantiene 5.000 ft como alcance de activación; a grado 7, el efecto permite llegar a una marca dentro del mismo continente. Se conserva la resolución manual del DM y no se amplía el rango nativo. Grado 5 permite llevar una criatura tocada.

La aclaración de `sello-regreso` debe ejecutarse después de los ajustes que reconstruyen las fichas 3.67–3.74 y antes de la última inserción de etiquetas **Pesada**, para no perder las explicaciones ni la etiqueta final.

También se restituye explícitamente en `sello-alarma` el efecto de 3.67: el sello se pega al intruso durante 8 h, con dirección y distancia como una Marca menor. La señal de entrada al cubo y el seguimiento del intruso son dos partes del mismo sello; ninguna sustituye a la otra.


## 19. Revisión de efectos de gran escala y Flecha del cielo de Arvem

Se hizo una lectura dirigida de técnicas de grado 8–11 que combinan áreas grandes, varios blancos, control prolongado, efectos de escenario o pasos de acción en turnos posteriores.

### Corrección aplicada

- `mirada-aster-indra` · **Flecha del cielo de Arvem**: la fuente de `tools/shinobi/eyes-blood.mjs` declara una línea de 150 m, Destreza y daño de relámpago con mitad. La ficha de 3.90 deja claro que se trata de una línea instantánea de 500 ft; todas las criaturas presentes en ella cuando se descarga hacen su propia salvación, incluidos aliados. No permanece como peligro de área después del disparo. Se añadió una regresión que verifica tipo de plantilla `line`, duración `inst`, 500 ft, aliados, característica, daño y resultado.
- No cambian el alcance, el daño de 13d6, la salvación ni la forma de la actividad.

### Decisiones que no se han inventado

- `rayo-cielo` · **El cielo responde** tiene una actividad principal con esfera de 120 ft, salvación de Destreza y 10d6 de relámpago. La descripción también permite gastar una acción en cada turno posterior para hacer caer rayos sobre hasta seis criaturas elegidas en el área. No especifica de forma independiente el daño ni la salvación de esas descargas posteriores. No se presupone que repitan los 10d6 completos ni que reutilicen sin cambios la salvación inicial.
- `rastro-hilo-vida` · **El hilo de cada vida** dura 24 h y permite, una vez por turno, desventaja en un ataque recibido o ventaja en una salvación contra una técnica que se percibe. Falta confirmar si esta protección es automática o consume una reacción.
- `forma-ultima` · **Forma última** dice que las «criaturas mayores» que llegarían a 0 PG dentro de su esfera quedan a 1 PG. La categoría no está definida como tamaño, VD, etapa ni clase especial. No se cambia a «Grande o superior» ni se inventa una categoría de jefe.
- `velo-mundo-entero` mantiene una ilusión de área con salvación repetida y concentración. Se preserva la resolución del DM para las salvaciones sucesivas; esta pasada no convierte la ilusión ni sus tiradas en automatizaciones inexistentes.

La lectura dirigida no declara certificadas todas las técnicas de grado alto: identifica las cuestiones que requieren una regla del autor y separa dichas preguntas de las correcciones justificadas por las actividades.


## 20. Aviso de ficha para las 41 repeticiones de característica no tipadas

El barrido dirigido del informe de 953 fichas detectó 41 técnicas cuyo escape posterior nombra una característica —Fuerza, Destreza, Constitución, Inteligencia, Sabiduría o Carisma— sin decir expresamente «salvación» o «prueba». Se distribuyen en 21 con momento indicado, 17 que dicen «cada turno» sin precisar inicio/final y 3 sin momento.

Se actualizó `scripts/verbe-reading.js` (`resolucionTexto`) para que la ficha visible avise de esa ambigüedad, indique si el momento ya está definido o si también falta, y pida al DM confirmar tipo de tirada y coste de acción. El texto no concede una salvación gratuita, no crea una acción nueva y no cambia la mecánica. Se añaden regresiones para ejemplos de los tres grupos y para comprobar que una repetición que sí dice «la salvación» no recibe el aviso falso.

La lista completa, agrupada por momento, está en `docs/REVISION_SEMANTICA_TECNICAS_3.90.md`. Esta advertencia mejora la transparencia de la ficha; no sustituye la decisión de reglas para cada técnica ni marca la revisión humana como completada.


### Recuento corregido de cobertura

El barrido detecta 41 entradas que nombran una característica repetida. Cuatro declaran en otra parte que la repetición es una salvación, así que el aviso específico de ficha cubre **37**:

- 17 con momento explícito (al final/inicio del turno), pero sin decidir si la tirada es salvación o prueba.
- 17 que dicen «cada turno» pero no distinguen inicio o final.
- 3 que no indican momento.

Las cuatro exclusiones porque sí nombran la repetición como salvación son `pulso-nervios-desorden`, `divino-seyra-nudo`, `divino-nerys-canto` y `velo-coro-sabio`. La prueba `tests/auditoria367.test.mjs` recorre los 37 IDs y comprueba que no se señale por error a estas cuatro excepciones.
