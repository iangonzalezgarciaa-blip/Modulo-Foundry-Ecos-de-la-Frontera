# Auditoría mecánica de legados de sangre · bloque 05
## Ahnkree, Gracefeel, Cazador, Seyra y Dhoren · base 3.92.34

## Alcance y criterio

Esta pasada cubre los cinco árboles que faltaban para completar la revisión individual de los **21 legados**: 55 beneficios en total (cinco Marcas, 45 escalones de rama y cinco Destinos). Las reglas se contrastan con `tools/nimerios/legados.mjs`, la progresión de sangre y las funciones ya presentes en el runtime.

Los 55 beneficios están clasificados actualmente como **beneficios de mesa**. Ninguno se declara automáticamente funcional en Foundry. Las facultades que manipulan posición o estado temporal (Retorno, El que devuelve, Camino de los muertos, Doble, Una sola carne y Puerta de las Luces) necesitan límites de espacio, estado y consecuencias antes de tocar fichas reales. No se convierten en teletransportes, copias de actor o reversión completa de estado por inferencia.

## Ahnkree · Legado del ojo que devuelve · 11/11 manuales

### Marca

- **Retorno.** Una vez al día vuelve al lugar donde durmió la noche anterior; el texto especifica «acción, 1 minuto». Hay que definir si el minuto es tiempo de lanzamiento, si puede interrumpirse, si solo funciona en el mismo plano, qué sucede si el punto está ocupado/destruido y si transporta equipo/objetos llevados. El destino se vincula al lugar real donde durmió, no a una coordenada estimada ni a cualquier Santuario que visite.

### Rama Dinastía

- **Sangre de dinastía.** Ventaja en Persuasión con quienes respetan linajes. Falta identificar si el objetivo debe reconocer el linaje del portador y cómo determina la mesa que lo respeta. No concede ventaja ante cualquier noble, guardia o miembro de una familia.
- **Llamar a los míos.** Una vez por Descanso Largo llama a un pariente de sangre que llega en 1d4 horas. Debe definirse distancia máxima, cómo encuentra el pariente al llamante, si el pariente debe estar vivo/libre y si acepta acudir. No crea una criatura ni fuerza la voluntad de un familiar.
- **El que devuelve.** Una vez por semana devuelve a alguien a donde estaba hace un día. La redacción habla de posición/lugar, no de restaurar toda su ficha. Debe fijarse si solo se cambia la ubicación o también se revierte estado, PG, objetos, recursos y memoria; además, destino ocupado, plano, objetos transportados y consentimiento del objetivo. La implementación conservadora no revierte daño ni decisiones sin una regla expresa.

### Rama Cuerpo mutable

- **Cambiar la cara.** Cambia la cara a voluntad. Falta establecer si altera solo rasgos faciales o también voz, edad aparente, olor, pelo y marcas; no concede recuerdos, ropa ni capacidades de otra persona. Debe definirse si puede reconocerse mediante sentidos mágicos.
- **Cambiar el cuerpo.** Una vez por Descanso Corto cambia de forma, obtiene armas naturales 1d8 y +3 m de velocidad. Faltan acción, duración, tamaños/formas permitidos, tipo de daño de las armas, número de ataques y cómo se equipara con ataques ya existentes. No se da por hecho que copie una criatura concreta ni que conserve todas sus estadísticas.
- **Mil cuerpos.** Una vez por Descanso Largo se transforma en cualquier humanoide que haya visto. Debe limitarse a apariencia o especificar si copia voz, tamaño, sexo aparente y rasgos físicos; no copia estadísticas, recuerdos, idioma ni capacidades. Faltan duración y acción; tampoco se presupone que el efecto elimine toda forma mágica de identificación.

### Rama Sueño grande

- **Sueño que no sabe.** Ventaja en salvaciones para evitar quedar Hechizado. La condición es suficientemente concreta para estudiar una aplicación automática a salvaciones contra Hechizado. Debe comprobarse que no se convierta en inmunidad, que no se aplique a pruebas distintas y que se retire al quitar la dote.
- **Fieles de la Dinastía.** Tiene seguidores: 1d4 personas leales. Faltan perfiles, nivel de competencia, número de seguidores presentes a la vez, ubicación, equipo, iniciativa y alcance de su lealtad. No aparecen automáticamente como tokens ni se convierten en criaturas de combate sin bloque de estadísticas.
- **Despertar del sueño.** Si el portador llega a saber lo que es, gana una técnica de grado 9 elegida por el DM. Es una concesión condicionada por revelación e historia; requiere que el DM determine qué técnica es compatible con sus reglas y si se aplican requisitos/costes normales. No se elige al comprar la dote ni se otorga automáticamente al alcanzar nivel.

### Destino

- **El sueño que no sabe.** La sangre pertenece a un sueño que cree ser dios y, si lo descubre, algo cambia. Es un giro de campaña; no debe disparar una transformación concreta ni revelar información al jugador antes de que el DM lo narre.

## Gracefeel · Legado de la Sangre de despedida · 11/11 manuales

### Marca

- **Llama serena.** Sabe si alguien a 9 m está a punto de morir. Se debe definir qué significa «a punto de morir» en las reglas de Ecos: 0 PG/Acechado, muerte real por Agotamiento 6, característica en 0 o daño masivo, o una amenaza letal inminente. Falta si detecta dirección/identidad y si atraviesa paredes. No debe anunciar como muerto a quien solo está a 0 PG.

### Rama Almas

- **Ver el alma.** Ve el alma y sabe si una criatura está poseída o cambiada. Debe determinarse qué incluye «cambiada» (posesión, transformación corporal, alteración mental, ilusión o sustitución) y si puede detectar el origen/autor. No identifica automáticamente todas las maldiciones o Velos.
- **Cambio de mente.** Las técnicas de Cambio de mente cuestan 1 Verbe menos. Falta catálogo/etiqueta exacta, coste mínimo, interacción con mantenimiento y orden respecto de otros descuentos. No se extiende a técnicas que solo alteran recuerdos o emociones si no son de esa familia.
- **Viajera de almas.** Una vez por Descanso Largo, el alma sale del cuerpo durante 10 minutos y viaja. Faltan velocidad, sentidos, alcance, posibilidad de atravesar paredes/planos, comunicación, interacción con objetos, protección del cuerpo, retorno si expira el tiempo y qué sucede si el cuerpo recibe daño o muere. No se trata como un token volador que puede ignorar cualquier barrera.

### Rama Viajeros

- **Caminante.** El portador no se pierde y su grupo no se cansa al viajar. Falta definir ritmo de viaje, quién compone el grupo, tipos de terreno/condiciones y qué Agotamiento evita. No duplica la velocidad ni elimina el cansancio de combate.
- **Albergue.** Una vez por semana encuentra refugio en cualquier pueblo. Se debe precisar si es una cama/comida o un refugio seguro, si el pueblo debe estar habitado y qué pasa en poblaciones hostiles, abandonadas o bajo asedio. No teletransporta ni garantiza seguridad contra perseguidores.
- **Camino de los muertos.** Permite caminar una hora por el camino de los muertos para llegar a cualquier lugar donde alguien murió. Es un viaje de alcance extraordinario. Hay que definir si debe conocerse el destino, si sirve una muerte muy antigua, si puede llevar acompañantes/equipo, cómo se abre/termina el trayecto, si atraviesa planos y si el punto de llegada debe ser seguro. No se abre un portal a cualquier lugar sin esa regla de destino.

### Rama Despedidas

- **Última palabra.** Habla con un muerto reciente. Falta definir cuánto tiempo cuenta como reciente, si requiere cuerpo/espíritu presente, cuánto dura la conversación y qué ocurre si el muerto no puede o no quiere contestar. No se garantiza que el difunto conozca lo que ocurrió después de morir.
- **Despedida.** Una vez por Descanso Corto, una criatura a 0 PG puede decir sus últimas palabras y actuar un turno más. En Ecos, 0 PG implica Acechado por la Muerte y no es automáticamente muerte real. Debe especificarse si este turno permite acciones normales, movimiento, reacciones y técnicas, y cómo interactúa con la salvación de muerte automática, daño recibido y el final del turno. No se prolonga la vida ni se evita la muerte real por inferencia.
- **Llama que guía.** Los no muertos a 9 m tienen desventaja. Falta determinar en qué tiradas (ataques contra el portador, salvaciones, pruebas o todas) y si se aplica a todos los no muertos o solo a los afectados por la luz/llama del portador. No se extiende a todo efecto contra no muertos.

### Destino

- **Oculta entre las Luces.** El personaje protege la identidad de una diosa escondida entre sus enemigos y tendrá que elegir entre revelarla o protegerla. Es una decisión narrativa; no es una orden automática de revelarla ni un marcador de facción visible para jugadores.

## Cazador · Legado de la Sangre de rastro · 11/11 manuales

### Marca

- **Caza sin rostro.** Nadie recuerda la cara del portador si él no quiere. Falta definir a quién afecta (quienes lo ven una vez, quienes lo conocen, todos los presentes), si altera recuerdos ya formados, si funciona contra registros/imágenes y qué pasa con magia de lectura de memoria. No equivale a invisibilidad ni borra automáticamente su nombre o acciones.

### Rama Caza

- **Rastro.** Puede seguir cualquier rastro de hasta una semana. «Cualquier» requiere límites razonables: rastros borrados, lluvia, paso por agua/roca, multitudes, trampas y pistas deliberadamente falsas. Debe fijarse si lo consigue automáticamente o si obtiene una ventaja/bono en Supervivencia, y qué información permite deducir. No revela la ubicación actual si el rastro termina.
- **Presa marcada.** Una vez por Descanso Corto marca una presa y obtiene +1d6 a sus golpes contra ella durante 1 hora. Falta acción, alcance, visibilidad, si el dado se añade a cada impacto o una vez por turno, qué ataques cuentan como «golpes» y si la marca termina al perder de vista o al morir el objetivo. No se multiplica el dado por número de ataques sin aclarar el límite.
- **Cazador de dioses.** Los golpes contra criaturas de VD 10 o más dejan además Brecha. Debe fijarse si se aplica al impactar o causar daño, si afecta a todas las criaturas de ese VD (incluidos aliados) y cómo interactúa con Brecha existente. No se extiende a PNJ sin VD definido ni a ataques de otras fuentes si «golpes» se refiere a ataques del portador.

### Rama Manada

- **Colmillos.** Las técnicas de Manada de colmillos cuestan 1 Verbe menos. Debe definirse el grupo exacto de técnicas, coste mínimo y si el descuento afecta mantenimiento o solo activación. No se aplica a otras invocaciones animales por similitud temática.
- **Manada.** Una vez por Descanso Largo, una manada de lobos combate a su lado durante una hora. Faltan cantidad, bloques de estadísticas, iniciativa, órdenes, distancia a la que siguen y qué pasa si los lobos caen a 0 PG o se separan. No se crean lobos genéricos a partir de una sola frase.
- **Rey de la manada.** El compañero animal suma el bono de competencia al daño. Falta definir qué compañero cuenta, si se aplica a cada impacto o a una sola instancia por turno y si se suma antes/después de multiplicadores de crítico. No se duplica por cada compañero invocado.

### Rama Sin rostro

- **Máscara.** Ventaja en Engaño con disfraces. Es una posible ventaja contextual en una prueba de Engaño, pero debe especificarse si exige disfraz físico y si aplica a mantenerlo/ser reconocido, no a toda prueba de Engaño. Se debe conservar el modificador que ya tenga la prueba y no duplicar ventaja de otra fuente.
- **Cara robada.** Una vez por Descanso Largo toma la cara de alguien que mató. Debe definirse qué cambia exactamente: rasgos faciales, voz, cuerpo, ropa o identidad percibida. No copia recuerdos, habilidades ni personalidad sin una regla añadida.
- **Rostro devuelto.** Si encuentra el rostro cosechado sabe dónde está. Es necesario precisar si se refiere al rostro propio que le robaron, a otro rostro o a una pieza física, y si conoce dirección/distancia o coordenadas exactas. No concede rastreo de cualquier objeto.

### Destino

- **Devolverle el rostro.** Encontrar el rostro cosechado durante una campaña puede devolverle a alguien quién era. Es un arco narrativo; no crea una resurrección, una transformación automática ni una identidad nueva al comprar la dote.

## Seyra · Legado de la Sangre de nudo · 11/11 manuales

### Marca

- **Nudo del rescate.** Los nudos del portador no se sueltan si él no quiere. Debe aclararse qué nudos (cuerdas físicas, ataduras mágicas o ambos), si pueden cortarse/quemarse, qué fuerzas o herramientas los rompen y si el beneficio mantiene el nudo frente a la voluntad de la persona atada. No hace irrompible el material de la cuerda ante cualquier daño.

### Rama Nudos

- **Cuerda que salva.** La cuerda sostiene al portador y a un aliado en cualquier caída. Faltan longitud, anclaje, carga máxima, qué ocurre si el anclaje falla y si reduce daño o detiene la caída por completo. «Cualquier caída» no resuelve una cuerda inexistente, demasiado corta o sin punto de sujeción.
- **Nudo que ata.** Una vez por Descanso Corto, ata a una criatura a 9 m con salvación de DES fallida y la deja Apresada durante 1 minuto. Faltan acción, línea de visión, material necesario, tamaño máximo, repetición de salvación y método para escapar/romper el nudo. No se impone la condición si el objetivo supera la salvación.
- **Nudo del destino.** Une dos destinos y cada uno sabe lo que le pasa al otro. Hay que determinar si comparte ubicación, daño, PG, estados, emociones o solo avisos de acontecimientos; distancia, duración, consentimiento, posibilidad de cortar el vínculo y qué ocurre al morir uno. No se comparte todo el estado de actor por defecto.

### Rama Rescate

- **Rescatista.** Puede mover a un aliado consigo sin coste de movimiento. Falta definir distancia inicial, tamaño, consentimiento, si ambos se desplazan la misma distancia y si sigue provocando ataques de oportunidad. No da movimiento infinito ni transporta aliados que no puedan moverse sin límite.
- **Tirar del borde.** Una vez por Descanso Corto salva a un aliado de caer, ahogarse o ser arrastrado. Debe concretarse el disparador, distancia, momento de reacción, si lo mueve a un espacio seguro y qué ocurre cuando no hay espacio. No puede cancelar una caída ya resuelta ni revocar daño recibido sin una regla temporal.
- **Nadie se queda.** Una vez por Descanso Largo trae a su lado a un aliado que ve desde cualquier lugar. Es una teletransportación de alcance sin límite explícito. Debe definir plano, consentimiento, espacio libre, barreras, equipo transportado, si puede extraer a un aliado de una prisión o zona mortal y si ambos deben poder verse de forma directa. No se añade la condición de «misma escena» sin aprobación.

### Rama Gemelos

- **La misma carne.** Siente dónde está su gemelo o vínculo de sangre. Falta definir quién puede ser el vínculo, si la sensación da dirección, distancia o ubicación exacta y si funciona entre planos, bajo tierra o tras barreras. No identifica a cualquier pariente sin el vínculo establecido.
- **Doble.** Una vez por Descanso Corto se divide en dos durante 1 minuto, con la mitad de PG cada uno. Es una alteración de estado compleja: definir redondeo de PG impares, reparto de PG temporales, inventario/equipo, acciones y recursos, condiciones compartidas, iniciativa, daño a cada copia, qué ocurre si una cae a 0 PG o muere y cómo se reúnen. No se duplican recursos, técnicas ni usos.
- **Una sola carne.** El portador y su vínculo comparten PG y curaciones. Hay que decidir si es una reserva común o si el daño/curación se replica, distancia, consentimiento, reparto de daño por tipo, efectos de Malherido/HNT/Agotamiento y qué pasa si una criatura cae a 0 PG. El vínculo no se implementa como dos fichas escribiendo simultáneamente el mismo valor sin una regla de sincronización.

### Destino

- **Hija de la última voz.** Nació de plegarias a una diosa cosechada y será quien oiga primero si la voz vuelve. Es un hito de revelación narrativa, no un radar global ni un beneficio automático de comunicación.

## Dhoren · Legado de la Sangre de umbral firme · 11/11 manuales

### Marca

- **Dintel guardado.** Sabe si alguien cruzó una puerta que tocó durante el último día. Falta definir si identifica a la criatura, la hora, la dirección o solo detecta el paso, y si puede distinguir una puerta concreta tras tocar varias. No revela automáticamente quién cruzó ni permite mirar a través de la puerta.

### Rama Puertas

- **Cerradura.** Abre y cierra cerraduras con Verbe. Faltan acción, coste, alcance, tipo de cerradura, resistencia, CD y si puede afectar cierres mágicos. No se deduce que abra cualquier puerta o barrera sellada por otra facultad.
- **Puerta firme.** Una vez por Descanso Corto sella una puerta para que nadie la abra durante una hora. Hay que precisar si bloquea ambos lados, si resiste fuerza/daño, llaves, herramientas, magia, teletransporte y si «nadie» incluye al portador. No se vuelve indestructible: bloquear apertura y destruir el objeto son cosas distintas.
- **Umbral.** Las técnicas de Umbral cuestan 1 Verbe menos. Debe delimitarse la familia exacta, coste mínimo, mantenimiento y orden frente a otros descuentos. No se aplica a cualquier técnica de movimiento o teletransporte solo por su resultado.

### Rama Refugio

- **Refugio.** Una casa que el portador guarda no se incendia ni se derrumba por sí sola. Falta definir periodo de protección, qué significa «guardar», si cubre solo causas naturales/accidentales y qué pasa con incendios intencionales, explosiones, terremotos o daños desde dentro. No hace invulnerable la estructura.
- **Santuario.** Una vez por semana consagra un lugar como Santuario. La campaña ya define Santuario y sus efectos concretos de descanso, PG, Dados de Golpe y tratamiento médico. Debe confirmarse si esta dote concede exactamente el Santuario de las reglas de casa, qué superficie/edificio cuenta, duración, requisitos de seguridad, número de usuarios y si el DM valida el lugar. No se crea un Santuario que evite las reglas de heridas por el solo hecho de activar la dote.
- **Puerta de las Luces.** Una vez por Descanso Largo abre una puerta a un refugio de las Luces. Faltan localización/destino, dimensiones, duración, número de viajeros, retorno, plano y quién puede cruzarla. El refugio no debe tratarse como destino libre ni visible para jugadores que no conocen las Luces.

### Rama Guardianes

- **Guardián.** Ventaja en Percepción al hacer guardia. Es un candidato a ventaja contextual si el sistema registra quién está haciendo guardia; debe limitarse a pruebas de Percepción pertinentes y no dar ventaja a toda prueba de Percepción durante todo el día.
- **Relevo.** Un aliado que hace guardia con el portador no se cansa. Hay que precisar duración del turno, qué Agotamiento/efecto de fatiga evita y si el beneficio requiere alternar guardias o simplemente estar juntos. No elimina el cansancio por viaje o combate.
- **Dios de los guardianes.** Los guardias respetan al portador y le dejan pasar. Debe definirse qué grupos de guardias reconocen esta autoridad y si evita controles, órdenes, peajes o solo facilita el trato. No obliga a toda criatura armada a dejarlo pasar.

### Destino

- **El aprendiz elevado.** El personaje pertenece a un dios joven y sus actos pueden hacerlo crecer o caer. Es una consecuencia de campaña; no aumenta automáticamente el nivel del dios ni altera una facción por comprar la dote.

## Resultado del bloque 05

- **55/55 beneficios revisados**: cinco Marcas, 45 escalones de rama y cinco Destinos.
- **55/55 siguen siendo beneficios de mesa** en el runtime actual. No se encontró una automatización existente que deba corregirse o que pueda presentarse como probada.
- Candidatos parciales para futura implementación, con pruebas específicas: **Sueño que no sabe** (ventaja en salvaciones contra Hechizado), **Máscara** (ventaja de Engaño condicionada a disfraz) y **Guardián** (ventaja de Percepción cuando hace guardia). **Presa marcada** y **El que devuelve** tienen números/frecuencia expresos, pero requieren resolver el disparador y alcance antes de programarse.
- Los efectos de viaje, resurrección, duplicación, vínculo de PG, portales y retorno temporal no pueden implementarse como operaciones genéricas de teletransporte/rollback: necesitan límites y reglas de estado explícitas.
- Los Destinos conservan su naturaleza narrativa, sujetos al DM.

Esta auditoría es de catálogo y código. No certifica comportamiento visual en una mesa real. Las futuras automatizaciones de muerte, PG compartidos, división de actor y portales requieren pruebas multiusuario en Foundry, no solo pruebas puras.
