# Auditoría mecánica de legados de sangre · bloque 03
## Vhaeros, Aster, Nocta y Bastio · base 3.92.34

## Alcance y criterio

Esta pasada continúa la revisión de los 21 árboles y cubre **44 beneficios**: cuatro Marcas, 36 facultades de rama y cuatro Destinos. Se contrasta la definición fuente en `tools/nimerios/legados.mjs` con las rutas de ejecución disponibles en el módulo.

Los 44 beneficios de este bloque se reparten en **43 de mesa y 1 automático**. «Piel escamosa» (Vhaeros) añade +1 CA como bonificador aditivo pasivo, condicionado por el linaje, la fuerza, la Marca y la concesión del DM. Los otros 43 beneficios mantienen su adjudicación manual; no se inventan acciones, CDs, salvaciones, radios, duraciones, límites de objetivos, compatibilidad con objetos ni reglas de concentración ausentes.

## Vhaeros · Legado de la Sangre del alba · 10 manuales + 1 automática

### Marca

- **Escama del alba.** Recupera PG iguales al nivel al amanecer. Falta fijar si ocurre una vez por cada amanecer del mundo o una vez por día del personaje, qué cuenta como amanecer cuando está bajo tierra o en otro plano y si el personaje debe estar despierto. La curación no debe superar los PG máximos; tampoco se convierte en regeneración durante todo el día.

### Rama Escama

- **Piel escamosa (automatizada).** Añade `+1` a `system.attributes.ac.bonus` en modo ADD (2). Es un bonificador aditivo: no sustituye la CA de armadura/escudo, no define CA natural y no se aplica dos veces. Solo está activo cuando el personaje tiene la dote concedida, nivel 3, fuerza Débil o superior y linaje Vhaeros o Calor seco; el agregador elimina la contribución al perder esos requisitos.
- **Coraza del alba.** Una vez por Descanso Corto otorga resistencia a todo daño durante un asalto. Falta definir la acción de activación, cuándo empieza y termina el asalto, si «todo daño» incluye daño especial/no tipado y cómo interactúa con inmunidad, vulnerabilidad y otras resistencias. No se implementa como inmunidad.
- **Dragón del amanecer.** Una vez por Descanso Largo, se transforma en dragón joven durante 1 minuto y obtiene aliento de fuego 8d6 en cono de 9 m. «Dragón joven» necesita un bloque de estadísticas o una lista explícita de rasgos; también faltan acción de transformación, tamaño, movimiento, CA, PG, sentidos, equipo, conservación de Verbe/técnicas y salvación del aliento. No se importa un bloque de monstruo por el nombre ni se inventa CD.

### Rama Calor seco

- **Aire seco.** El agua que toca se evapora y los Empapados a 1,5 m dejan de estarlo. Hay que definir qué cantidad y tipo de agua se evapora, si requiere tocar físicamente el agua, si la eliminación de Empapado es automática y si afecta a agua dentro de recipientes o cuerpos. No equivale a evaporar líquidos de criaturas ni a causar daño.
- **Momificar.** Las técnicas de Fuego dejan además Grieta. Falta confirmar si Grieta se aplica al impactar, al causar daño o al fallar una salvación; si afecta a todos los objetivos de un área; y si una técnica que ya aplica Grieta la renueva, acumula o la deja una sola vez. El hook de efectos de técnicas necesita un disparador inequívoco.
- **Desierto.** Una vez por Descanso Largo, un calor seco de 9 m impone Agotamiento 1 a quien falle CON. No se define si 9 m es radio, diámetro o distancia desde el usuario; faltan acción, duración del calor, selección de enemigos, repetición de salvación e interacción con inmunidad a Agotamiento. La CD no figura y no se añade una.

### Rama Juramento del alba

- **Alba que protege.** Los aliados a 3 m tienen +1 a las salvaciones. Es una posible aura pasiva, pero deben concretarse el radio, cuándo se comprueba que un aliado está dentro y si el +1 se aplica a todas las salvaciones o a una categoría. También se debe decidir si suma con otras fuentes del mismo tipo y cómo se actualiza al cruzar el área.
- **Primera luz.** Una vez por Descanso Corto, ciega a una criatura visible con salvación de CON. Falta acción de activación, alcance, duración de Cegado y si el objetivo vuelve a salvar. No se aplica una condición indefinida ni se presume una duración de un asalto.
- **Hijo del fuego.** Permite pedir una vez en la vida la ayuda de la Sangre de brasa, a decisión del DM. Es una autorización narrativa; el catálogo no define un aliado, una invocación, una cantidad de usos de combate ni una respuesta garantizada. La ayuda concreta debe decidirse antes de que el módulo intente modelarla.

### Destino

- **El alba que vuelve.** La sangre anuncia un amanecer y el futuro depende de los actos del personaje. Es un hilo de historia, no una forma automática de resurrección o una invocación al alcanzar nivel 17.

## Aster · Legado del ojo que registra · 11/11 manuales

### Marca

- **Memoria exacta.** Recuerda palabra por palabra lo que leyó u oyó durante la última semana. Falta delimitar si puede recordar un idioma que no entiende, textos incompletos, información oída parcialmente y la diferencia entre recordar una fuente y saber que su contenido era verdadero. No concede comprensión automática ni revela información que no llegó a percibir.

### Rama Registro

- **Ojo que anota.** Al ver una técnica una vez conoce su nombre, rama y grado. Es una facultad de identificación; debe precisarse qué cuenta como verla (inicio, ejecución completa o efecto), y si una técnica disfrazada, copiada o de grado oculto ofrece esos datos. No entrega acceso ni permiso para aprenderla.
- **Copia.** Una vez por Descanso Largo copia una técnica vista en ese combate, de grado hasta la mitad del nivel, y la usa una vez. Antes de implementar hay que decidir si la técnica debe estar disponible para el usuario, si conserva naturaleza/requisitos de sangre, costes y alcance, si la copia permite técnicas de otras ramas y qué ocurre con rasgos que dependen del usuario original. «Usarla una vez» no puede eliminar los costes ni autorizar un grado superior al límite escrito.
- **Archivo vivo.** Permite conservar dos técnicas copiadas simultáneamente hasta el próximo Descanso Largo. Debe aclararse si cada una sigue pudiéndose usar una sola vez, si copiar una tercera reemplaza una de las dos y si la duración de ambas se renueva al copiar de nuevo. No se trata como dos usos gratuitos del mismo poder.

### Rama Tinta

- **Tinta que corre.** Permite escribir sin pluma con el Verbe y hace que la tinta no se borre. Falta definir qué superficies/materiales admite y si «no se borra» significa resistencia a agua/desgaste o permanencia sobrenatural contra toda forma de eliminación. No permite escribir sobre materia inexistente ni crear contenido sin coste que el texto no indique.
- **Bestias de tinta.** Las técnicas de Tinta viva cuestan 1 Verbe menos y sus dibujos tienen +5 PG. Hay que definir qué técnicas pertenecen a Tinta viva, qué dibujos reciben PG (criaturas, objetos, barreras o todos), coste mínimo y cómo se actualizan los PG máximos de creaciones ya existentes. No se aplica a todo efecto visual de tinta.
- **Libro que despierta.** Una vez por Descanso Largo, lo escrito en una página se vuelve real durante 1 minuto, como una invocación de VD hasta la mitad del nivel. Faltan el bloque de criatura permitido, si el texto debe describirla antes de la activación, acción, iniciativa, órdenes, PG, equipo, duración de la invocación y qué puede materializarse. «Como una invocación» no identifica por sí solo una actividad o perfil de estadísticas.

### Rama Testimonio

- **Testigo.** Sabe si alguien miente acerca de algo que el portador vio. Se debe limitar a una afirmación concreta y a una mentira consciente sobre ella; no debe detectar errores sinceros, omisiones, metáforas ni hechos que el portador no presenció. Falta además precisar si requiere conversación, proximidad o una tirada.
- **Ojo carmesí.** Con el ojo abierto, tantas veces como PB por Descanso Largo, impone desventaja a un ataque contra el portador sin gastar reacción. Debe fijarse cuándo se declara (antes de la tirada de ataque), si requiere ver al atacante y si funciona contra ataques de área, ataques indirectos o enemigos ocultos. El texto no habilita a imponer desventaja a cualquier ataque contra cualquier aliado.
- **Testimonio verdadero.** Una vez por Descanso Largo muestra a otros algo que vio como si lo vivieran. Falta concretar número de receptores, duración, sentidos transmitidos, si incluye sonido/contexto, si el recuerdo puede editarse y si el receptor puede resistirlo. No es lectura de memoria de los participantes.

### Destino

- **El escriba de la última voz.** La sangre conserva lo ocurrido durante la cosecha de los dioses y ese recuerdo podría cambiarlo todo. Es un recurso narrativo; no identifica automáticamente un dato oculto ni concede conocimiento total de la historia.

## Nocta · Legado del ojo que arropa · 11/11 manuales

### Marca

- **Arropar.** Quienes duermen junto al portador no tienen pesadillas y recuperan un Dado de Golpe adicional. Falta delimitar distancia de «junto», quién cuenta como durmiente beneficiario y si el Dado adicional se recupera al completar un Descanso Largo o en otro momento. Debe respetar el máximo de Dados de Golpe y no duplicarse por dormir junto a varios portadores.

### Rama Sombra

- **Atadura de sombra.** Las técnicas de Atadura de sombra cuestan 1 Verbe menos. Falta delimitar el conjunto exacto de técnicas (rama, etiqueta o escuela), el mínimo de coste y si se aplica a costes de mantenimiento. No se extiende a técnicas de cualquier naturaleza solo porque describan sombras.
- **Sombra que retiene.** Una vez por Descanso Corto, la sombra sujeta a una criatura a 9 m tras salvación de FUE fallida, dejándola Apresada durante 1 minuto. Faltan acción, línea de visión, tamaño máximo, repetición de salvación, forma de terminar el agarre y si la sombra requiere permanecer en oscuridad. No se supone Concentración ni un efecto de área.
- **La noche entera.** En oscuridad el portador es invisible para quien no tiene visión verdadera. Falta definir si cualquier oscuridad basta, cómo interactúa con visión en la oscuridad, sentido ciego y temblorsentido, y si atacar/lanzar técnicas revela la posición. No se convierte en invisibilidad universal fuera de oscuridad.

### Rama Sueño

- **Canción de cuna.** Una vez por Descanso Corto duerme a una criatura con PG iguales o inferiores a cinco veces el nivel, si falla SAB. Falta acción, alcance, duración, número de blancos, condición de despertar al recibir daño y si ciertos tipos de criatura quedan excluidos. No se importa automáticamente el conjuro Dormir.
- **Sueño corpóreo.** Una vez por Descanso Largo da cuerpo a un sueño: una criatura de VD hasta un tercio del nivel pelea durante 1 minuto. Faltan fuente y bloque de estadísticas, tamaño, acción, PG, iniciativa, órdenes, duración efectiva y si requiere Concentración. No se inventa la criatura ni se usa una invocación genérica sin perfil aprobado.
- **Mantener dormida.** Las técnicas de Velo dejan además Grieta. Se debe identificar qué técnicas pertenecen a Velo y qué disparador aplica Grieta: impacto, daño o fallo de salvación. También debe aclararse si Grieta se renueva o se acumula con el efecto base. No se aplica a todo poder de sueño.

### Rama Amparo

- **Manta.** Los aliados a 3 m tienen ventaja contra el miedo. Falta precisar si es ventaja en salvaciones contra la condición Asustado o también en pruebas/otros efectos de miedo, el radio exacto y cuándo se verifica la proximidad. No concede inmunidad al miedo.
- **Refugio de noche.** Una vez por Descanso Largo crea un refugio que nadie encuentra hasta el alba. Falta definir área, capacidad, entradas, si puede verse desde dentro, si protege físicamente a sus ocupantes y qué medios mágicos o de rastreo pueden detectarlo. «Nadie encuentra» no debe interpretarse como invulnerabilidad.
- **Sirvienta del Pastor.** Permite oír fragmentos de un dios cosechado al dormir cerca de ellos. Debe fijarse la distancia, qué se considera un fragmento, si solo oye o puede conversar y si el contenido es espontáneo o puede preguntarse. No se concede comunicación remota con cualquier dios.

### Destino

- **La que mantiene el sueño.** El personaje sabe cuándo se suelta aquello que duerme bajo el valle. Es un aviso narrativo condicionado por la historia, no un sensor global de todo peligro o una activación automática del despertar.

## Bastio · Legado de la Sangre de muralla · 11/11 manuales

### Marca

- **Muralla viva.** Aumenta la CA en 1 si el portador no se movió en su turno. Debe confirmarse si el requisito es no mover el token durante todo el turno propio o no haber gastado movimiento antes del ataque, y cuándo se pierde el +1. Es candidato a automatización contextual, no a un bono de CA permanente.

### Rama Guardia

- **Interponerse mejor.** Cuando el portador se interpone por un aliado, el ataque contra ese aliado tiene desventaja. Falta la definición exacta de «interponerse»: distancia, posición entre atacante y aliado, uso de reacción y si el ataque cambia de objetivo. No se aplica a todo ataque contra un aliado cercano.
- **Muralla.** Una vez por Descanso Corto, durante 1 minuto el portador es terreno imposible de cruzar en los 3 m a su lado. Debe precisarse si es un aura circular, una línea o una barrera, si el portador puede moverse, quién puede atravesarla y cómo afecta a vuelo, teletransporte, criaturas enormes y movimiento forzado. No se puede crear una zona de colisión estable sin geometría.
- **Bastión.** Los aliados a 3 m tienen resistencia al primer golpe de cada asalto. Se debe definir si cada aliado recibe resistencia contra su primer impacto individual, si es el primer impacto recibido por todo el grupo o si existe límite por tipo de daño; también el alcance exacto y la interacción con otras resistencias. La frase no autoriza resistencia permanente a todo daño.

### Rama Aguante

- **Plegaria del que aguanta.** Una vez por Descanso Largo, cuando cae a 0 PG queda a 1 PG. Es un disparador mecánico suficientemente concreto para estudiar una automatización de salvaguarda al llegar a 0, pero antes hay que establecer si el usuario puede elegir no activarlo y cómo interactúa con muerte instantánea/daño masivo. La prueba debe incluir daño letal y gasto/restablecimiento del uso.
- **Cuerpo de piedra.** Concede resistencia a daño contundente. Es un candidato directo a resistencia pasiva al tipo contundente. La implementación debe probar que afecta solo a ese tipo, que no duplica la resistencia de otras fuentes y que se retira al quitar el legado.
- **No cae.** Mientras tenga PG no pueden moverlo a la fuerza ni derribarlo. Falta precisar qué fuentes de desplazamiento quedan cubiertas, si la teletransportación cuenta como movimiento forzado y si se impide la condición Derribado provocada por cualquier efecto o solo por empujones físicos. No debe bloquear movimientos voluntarios ni efectos que no estén incluidos.

### Rama Plegaria

- **Oído de plegarias.** Escucha plegarias dirigidas al portador a 1,5 km. Falta si recibe ubicación del emisor, palabras exactas o solo intención, si oye todas simultáneamente y si puede filtrar/contestar. No es audición de cualquier conversación.
- **Elevado.** Una vez por semana, una plegaria hecha al portador cura 2d8 a quien la hizo. Falta qué cuenta como plegaria, quién decide que fue dirigida a él, momento y distancia de resolución y si la curación se activa automáticamente o requiere aprobación/respuesta. No se convierte en curación a voluntad.
- **Dios del muro.** Quienes rezan a la muralla conceden un Dado de Golpe adicional por Descanso Largo. Falta determinar si cada fiel concede un dado o el conjunto concede uno, cuánto dura la acumulación, qué requisito hace válida la plegaria y cómo se limita al máximo de Dados de Golpe. No se generan dados ilimitados por cada oración.

### Destino

- **El mortal que se volvió dios.** Plegarias suficientes pueden elevar al personaje. El número de plegarias, el tiempo y el resultado dependen del DM; no se crea una conversión automática ni se entrega un poder numérico por alcanzar nivel 17.

## Resultado del bloque 03

- **44/44 beneficios revisados**: cuatro Marcas, 36 escalones y cuatro Destinos, con la ambigüedad o la condición narrativa identificada.
- **43/44 siguen siendo beneficios de mesa; 1/44 es automático**: «Piel escamosa» añade +1 CA de forma pasiva y aditiva cuando se cumplen sus requisitos.
- Candidatos para una implementación posterior, siempre con pruebas de adquisición y retirada: **Cuerpo de piedra** (resistencia contundente) y **Plegaria del que aguanta** (quedar a 1 PG una vez por Descanso Largo). **Muralla viva** requiere una condición de movimiento durante el turno y es menos directa; debe probarse en combate antes de automatizarse.
- Los poderes de invocación, ilusión/recuerdo, invisibilidad, barreras, juramentos y control de terreno necesitan especificaciones adicionales. No se cambian sus reglas ni se reduce su alcance conceptual por conveniencia de programación.
- Los Destinos conservan su función narrativa y requieren intervención del DM; no se conceden automáticamente por nivel.

Esta es una auditoría de código y catálogo, no una prueba visual real en una mesa de Foundry. Cada automatización futura debe pasar pruebas automatizadas y la comprobación real del panel de diagnóstico antes de marcarse como validada.
