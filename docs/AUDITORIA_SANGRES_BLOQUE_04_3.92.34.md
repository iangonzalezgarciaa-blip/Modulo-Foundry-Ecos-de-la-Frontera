# Auditoría mecánica de legados de sangre · bloque 04
## Verde, Cendra, Ennia y Moneta · base 3.92.34

## Alcance y regla de compatibilidad

Esta pasada revisa **44 beneficios**: cuatro Marcas, 36 escalones de rama y cuatro Destinos. Se cotejan las definiciones de `tools/nimerios/legados.mjs` con el runtime, el catálogo de dones y las reglas de curación/heridas documentadas en `docs/AUDITORIA_CURACION.md`.

Los 44 beneficios de este bloque permanecen como **beneficios de mesa**; no se afirma que haya automatización ya existente. En particular, las curaciones de la campaña no son una única operación:
- **Tratamiento de herida** (botón «Curar»): Medicina, CD 10 + nivel de Herida No Tratada, límite diario por paciente, Malherido, Secuelas, infección y progreso de días. No equivale a recuperar PG.
- **Estabilizar**: procedimiento separado para alguien a 0 PG; Medicina o kit de sanador según las reglas de campaña.
- **Curación de PG**: magia, técnicas de Pulso y curas de emergencia pasan por el flujo de curación de puntos de golpe y respetan el tope por Malherido.
- **Primeros auxilios tácticos**: cura de emergencia de PG con su propio requisito, Acción, kit y bloqueo por Descanso Largo; no trata HNT, Malherido ni Secuelas.

Las facultades hereditarias de Medicina no pueden mezclarse con esos procedimientos sin respetar sus fronteras. No se añaden PG al botón «Curar» cuando la regla habla de vendajes o curación de PG; tampoco se permite que un beneficio de Medicina convierta Naturaleza en Medicina para estabilizar. No se inventan acciones, CDs, salvaciones, usos, áreas o intercambios de recursos ausentes.

## Verde · Legado de la Sangre de savia · 11/11 manuales

### Marca

- **Savia en las venas.** Las plantas crecen el doble «cerca» del portador y los venenos le hacen la mitad de efecto. Falta precisar la distancia de «cerca», qué medida se duplica (tiempo de crecimiento o cosecha) y qué significa la mitad del efecto de veneno: daño, duración, etapa, CD o todos ellos. El subsistema de venenos de Ecos usa etapas y efectos distintos; no se divide el daño o la duración arbitrariamente. Esta Marca no concede inmunidad a venenos.

### Rama Cultivo

- **Mano verde.** Una cosecha cuidada por el portador da el doble. Se debe definir qué cuenta como cuidar la cosecha (plantar, regar, proteger, llevar el ciclo completo) y si se duplica cantidad, calidad o ambas. No se duplican bienes de una cosecha que el personaje simplemente encuentra o compra.
- **Semilla de batalla.** Una vez por Descanso Corto, enredaderas sujetan a todos en 6 m tras una salvación de FUE. Faltan acción, forma del área, si 6 m es radio, duración, condición concreta (Apresado/Restringido u otra) y si afecta también a aliados. «Sujetar» no se convierte automáticamente en una condición concreta ni se añade una repetición de salvación.
- **Bosque en una noche.** Una vez por semana hace crecer un bosque pequeño durante una noche. Falta tamaño, terreno válido, impacto sobre construcciones/caminos, duración del bosque y si el crecimiento puede dañar criaturas u objetos. Es una transformación de escenario, no un efecto de mapa automático sin dimensiones.

### Rama Savia

- **Savia que cura.** Las curaciones del portador suman su modificador de SAB. Antes de automatizar debe definirse qué entra en «curaciones»: recuperación real de PG (magia, técnicas de Pulso, curas de emergencia) o también el tratamiento de HNT, Malherido y Secuelas. El tratamiento del botón «Curar» no entrega PG y tiene sus propias reglas; no se debe sumarle SAB como si fuera una cura de PG. La bonificación debe aplicarse una sola vez por instancia de curación y respetar el tope de PG de Malherido.
- **Corteza.** Una vez por Descanso Corto obtiene PG temporales iguales a dos veces su nivel. El valor es claro; falta la acción de activación y cuánto duran. La implementación debe usar la regla normal de PG temporales (no se acumulan: el usuario conserva el mayor valor) y retirar/renovar el uso en el descanso correcto. No suma PG máximos ni cura heridas de campaña.
- **Árbol.** Una vez por Descanso Largo se convierte en árbol durante una hora y las armas no pueden dañarlo. Falta definir si puede moverse, hablar, percibir, actuar o usar Verbe; si conserva CA/PG y equipo; qué cuenta como arma (natural, mágica, proyectil); y si los daños de conjuro, fuego, herramientas o caída siguen afectándolo. No equivale a invulnerabilidad general.

### Rama Fieles

- **Fieles del campo.** Los campesinos reconocen al portador como uno de ellos. Es identidad social y no debería convertir automáticamente a toda persona rural en amistosa ni garantizar acceso a cualquier comunidad.
- **Fiesta de la cosecha.** Una vez por estación, una fiesta del portador cura a todo el pueblo. Debe definirse el requisito de asistencia, el área/población que cuenta como pueblo, el tipo de curación (PG, HNT, Malherido, Secuelas o agotamiento), cantidad, coste y qué ocurre con enfermos/heridos que no asisten. No se aplica una cura masiva al conjunto de actores de la escena por defecto.
- **Sueño con fieles.** Permite hablar con el dios en sueños una vez por semana. Debe fijarse si el portador debe dormir, si el dios puede no responder, duración, idioma y posibilidad de repetir preguntas. Es comunicación narrativa, no conocimiento automático de todo el panteón.

### Destino

- **El sueño que da fruto.** Mientras recuerden al portador, «no muere del todo». Requiere definir quién debe recordarlo, cuántas personas, qué sucede tras una muerte según las reglas de la campaña y cómo se manifiesta el retorno. No sustituye las reglas de 0 PG, muerte real, Agotamiento, HNT, Malherido o Secuelas ni se interpreta como resurrección automática.

## Cendra · Legado de la Sangre de hogar · 11/11 manuales

### Marca

- **Brasa del hogar.** Cocinar para el grupo permite que, durante un Descanso Corto con comida, cada integrante cure un Dado de Golpe adicional. Hay que aclarar si significa gastar un Dado de Golpe adicional para recuperar PG o recuperar un Dado de Golpe gastado; son operaciones distintas. También falta determinar qué personajes cuentan como grupo, quién prepara/consume la comida y cómo funciona cuando el descanso ocurre fuera de Santuario. No entrega curación gratuita de PG ni sustituye los límites de Dados de Golpe de la campaña.

### Rama Hogar

- **Mesa grande.** Quienes comen con el portador tienen ventaja en su primera tirada del día. «Primera tirada» incluye potencialmente ataques, pruebas, salvaciones, iniciativa y tratamiento médico; debe definirse qué categorías se benefician y si la comida debe prepararse con esta Marca. No se consume la ventaja en una tirada irrelevante si el alcance previsto es otro, pero tampoco se limita a una habilidad sin aprobación.
- **Fuego del hogar.** Una vez por Descanso Corto, una brasa protege un lugar y los enemigos que entran reciben 2d6 de fuego. Faltan dimensión/forma del lugar, duración, activación, cómo se define enemigo, frecuencia de daño por entrada, salvación y posibilidad de apagar/romper la brasa. No se asume una trampa de fuego genérica.
- **Casa.** El lugar donde el portador duerme una noche se convierte en Santuario para el grupo. El proyecto ya tiene un Santuario con reglas de descanso, recuperación, curación y tratamiento de heridas. Debe confirmarse si «Santuario» de esta Marca concede exactamente esos beneficios de campaña y durante cuánto tiempo, además de requisitos de seguridad, consentimiento del dueño y límite de lugares. No se crea una etiqueta de Santuario que dé descanso completo si la mesa no ha confirmado que esta facultad tiene ese alcance.

### Rama Crecer

- **Cuerpo que crece.** Las técnicas de Expansión corporal cuestan 1 Verbe menos. Hay que fijar el mínimo del coste, qué técnicas pertenecen a Expansión corporal y si el descuento se aplica a mantenimiento/uso repetido o solo al coste inicial. No se combina con otros descuentos hasta determinar el orden de aplicación.
- **Gigante de la familia.** Una vez por Descanso Corto crece una categoría de tamaño durante 1 minuto y causa +1d6 de daño cuerpo a cuerpo. Faltan acción, si el tamaño cambia el espacio/alcance/capacidad de carga, si afecta a ropa/equipo, y si el daño extra se aplica una vez por turno o en cada impacto. No se usa el escalado automático de dados por tamaño de D&D sin una decisión de campaña.
- **Montaña de carne.** Al crecer obtiene PG temporales iguales al doble de nivel y empuja 3 m a quien golpea. Falta decidir qué transformaciones cuentan como «al crecer», si los PG temporales se obtienen cada vez o una vez por activación, y si el empuje ocurre en cada impacto o una vez por turno; tampoco hay salvación indicada. No añade un derribo ni una prueba de Fuerza que el texto no pide.

### Rama Humo

- **Humo vivo.** Una vez por Descanso Corto, el aliento llena 3 m de humo oscurecido. Faltan acción, radio/diámetro, duración, tamaño vertical, efecto del viento, si bloquea visión de todos y si el portador también queda oscurecido. No se aplica automáticamente a todas las nubes de humo de la escena.
- **Humo que ahoga.** El humo del portador causa Grieta a quien empieza su turno dentro. Debe aclararse si afecta únicamente al humo creado por Humo vivo, qué ocurre con criaturas inmunes al humo y si Grieta se aplica una vez por permanencia o al inicio de cada turno. Es necesario enlazar el origen del área, no detectar cualquier efecto visual de humo.
- **Chimenea.** Una vez por Descanso Largo se vuelve humo durante 1 minuto, vuela y pasa por rendijas. Falta acción, velocidad de vuelo, qué tamaño de rendija puede atravesar, si lleva equipo/aliados, qué ocurre con barreras selladas, respiración/daño ambiental y cuándo termina la forma. No se interpreta como inmunidad a todo daño ni como atravesar paredes cerradas.

### Destino

- **La chispa que no se apaga.** La sangre vuelve mientras la familia viva. Debe mantenerse como consecuencia narrativa definida por el DM; no crea una reserva de resurrecciones ni una mecánica de regeneración que no aparece en el catálogo.

## Ennia · Legado del ojo de aguja · 11/11 manuales

### Marca

- **Puntada exacta.** Las curaciones de Medicina «estabilizan siempre», pero el texto no aclara si garantiza el éxito de la prueba de Estabilizar, si estabiliza como efecto adicional cuando Medicina cura PG o si modifica otro procedimiento. En las reglas de campaña, **Estabilizar** es distinto del botón «Curar»: este último trata HNT/Malherido/Secuelas y progresa los días de tratamiento; Estabilizar atiende a una criatura a 0 PG. La lectura conservadora es que la dote debe enlazarse a la estabilización con Medicina, pero hace falta fijar exactamente qué resultado cambia. No debe borrar heridas, eliminar Malherido ni convertir una prueba de Naturaleza en Medicina. Medicina natural reemplaza Medicina solo en el tratamiento diario del botón «Curar» y en el tratamiento posterior al Descanso Largo en Santuario; expresamente no sustituye Medicina para estabilizar.
- **Costura de campaña.** Los vendajes curan 1d4 extra. «Vendajes» debe enlazarse al recurso/acción que los consume y al tipo de curación que hacen. No se añade 1d4 al tratamiento diario del botón «Curar» si ese procedimiento no recupera PG; tampoco se aplica a Primeros auxilios tácticos, Medicina natural o magia sin confirmar que sean vendajes. Si cura PG, la cantidad final debe pasar por el flujo normal de curación y respetar el tope de Malherido.
- **Coser la herida.** Una vez por Descanso Corto cierra una herida y quita Malherido o una Secuela temporal. Debe definirse activación, objetivo, requisito médico, alcance, si el usuario elige cuál de los dos estados retirar y si se exige un vendaje/kit. No elimina Herida No Tratada ni concede un día de tratamiento salvo que el texto lo diga. Retirar Malherido no debe rellenar PG por encima del valor actual ni ignorar las reglas de HNT.

### Rama Parto

- **Partera.** Percibe el nacimiento de un niño con Verbe a 1,5 km. Falta si conoce ubicación exacta, dirección, identidad o solo detecta el acontecimiento, y si requiere estar despierto. No revela automáticamente el linaje o nivel del recién nacido.
- **Primer aliento.** Las curaciones también dan PG temporales iguales al bono de competencia. Debe definirse qué curaciones de PG lo disparan y si se activa por objetivo/instancia. No debe duplicar el efecto al curar a varios objetivos ni dispararse por tratamiento de HNT, estabilización o una acción médica que no restaure PG. Los PG temporales respetan la regla de no acumulación.
- **Madre de muchos.** Puede despertar el Verbe de un recién nacido a decisión del DM. Es un permiso de historia; el texto no define ritual, coste, tiempo ni resultado, así que no se concede automáticamente una técnica o afinidad.

### Rama Costuras

- **Ojo de aguja.** Los ataques críticos hacen 1d6 extra. Es candidato directo a una automatización de daño crítico, después de confirmar que se aplica a todos los ataques del portador o solo a ataques con un punto débil visible, y que el dado adicional no se duplica por cada fuente de crítico. No modifica la probabilidad de crítico.
- **Descoser.** Una vez por Descanso Corto, un golpe deja Quebrado. Falta precisar si basta impactar o debe causar daño, si el objetivo puede salvar y si el golpe debe ser cuerpo a cuerpo. No se aplica a todos los ataques ni se inventa una CD.
- **Tejido del mundo.** Una vez por Descanso Largo abre un paso de 1,5 km. Faltan destino, tamaño, duración, número de viajeros, posibilidad de mantenerlo abierto y límites de barreras/planos. No se crea un portal hasta tener geometría y condiciones de viaje.

### Destino

- **La que cose a los dioses.** La sangre puede coser lo que se rompió y hay dioses rotos esperando una aguja. Es un hito narrativo; no devuelve automáticamente a un dios ni altera los destinos de personajes jugadores.

## Moneta · Legado del ojo de la balanza · 11/11 manuales

### Marca

- **Peso exacto.** Conoce el valor de cualquier cosa y si una moneda es falsa. Debe delimitarse qué significa «valor» (precio de mercado, valor material o valor para una persona), si conoce monedas extranjeras y si puede identificar falsificación mágica. No revela procedencia ni propiedades ocultas sin una regla expresa.

### Rama Balanza

- **Trato justo.** Sabe si un trato le perjudica. Falta definir si mide solo valor económico o también riesgos, obligaciones, mentiras y consecuencias futuras. No equivale a conocer todos los secretos de un contrato ni a detectar cualquier engaño.
- **Equilibrar.** Una vez por Descanso Corto, el daño recibido se reparte con quien lo causó, mitad para cada uno. Debe fijarse si el usuario elige tras recibir el daño, si se requiere ver/alcanzar al atacante, qué ocurre con varios causantes, qué tipo de daño se transfiere y si cada mitad se resuelve contra resistencias, inmunidades o vulnerabilidades por separado. También falta definir si el usuario sigue recibiendo la mitad antes de aplicar su defensa. No se transfiere el daño a un blanco imposible de dañar sin una regla expresa.
- **Juicio.** Una vez por Descanso Largo, quien rompe un trato con el portador queda Quebrado ante él hasta cumplirlo. Hay que establecer quién confirma el incumplimiento, qué cláusula fue rota, si la condición solo limita acciones contra el portador o aplica la condición Quebrado completa, cuándo empieza/termina y qué ocurre si cumplirlo es imposible. No se convierte en control indefinido por una discusión o un trato ambiguo.

### Rama Deuda

- **Cobrador.** El portador sabe quién le debe algo y dónde está. Falta precisar qué constituye una deuda reconocida, qué nivel de detalle da la localización, distancia máxima y si la información se actualiza mientras la persona se mueve. No revela deudas que el personaje desconoce.
- **Interés.** Cada favor hecho genera una ficha que puede gastarse para tener ventaja. Debe definirse qué favores cuentan, cuándo se concede la ficha, quién valida el favor, qué tiradas pueden recibir ventaja, si hay límite de fichas y si caducan. No crea fichas por cualquier interacción trivial ni permite ventaja retroactiva a una tirada ya resuelta.
- **Deuda de sangre.** Una criatura que le debe la vida no puede atacarlo. Falta definir cómo se adquiere/salda la deuda, si impide solo ataques directos o todo daño intencional, si protege aliados y durante cuánto tiempo. No equivale a control mental ni a impedir que la criatura se defienda ante una amenaza.

### Rama Comercio

- **Lengua del mercader.** Permite hablar cualquier idioma para comerciar. Debe aclararse si funciona solo en conversación comercial oral, si también permite entender, leer y escribir, y si dura mientras dure la negociación. No concede alfabetización, comprensión universal ni interpretación de símbolos fuera de un trato.
- **Precio.** Compra un 20 % más barato. Falta definir comercios/objetos a los que se aplica, si solo es precio de compra, si funciona con objetos únicos/servicios, y cómo se acumula con descuentos, regateo o reputación. No se genera dinero al vender ni se aplica un descuento al comercio de otros personajes.
- **La Balanza.** Permite intercambiar un recurso por otro de igual valor una vez al día; se citan Verbe por PG y oro por Trazos con permiso del DM. Faltan tasas y unidades exactas para cada pareja, dirección del intercambio, límites por recurso, si el cambio puede revertirse y qué significa «igual valor». El ejemplo de oro por Trazos conserva explícitamente el permiso del DM; no se inventa un tipo de cambio ni se crea un saldo negativo.

### Destino

- **El peso del mundo.** La sangre pesa las deudas entre dioses y alguien deberá pagar. Es dirección narrativa, no una penalización automática a criaturas que tengan deudas normales con el personaje.

## Resultado del bloque 04

- **44/44 beneficios revisados**: cada Marca, escalón y Destino tiene aclarada la frontera entre regla escrita, interpretación necesaria y hito narrativo.
- **44/44 permanecen manuales** en el runtime actual. No se encontró una automatización existente de estos cuatro árboles que deba corregirse.
- Candidato de automatización con mayor precisión: **Ojo de aguja** (+1d6 en críticos), una vez confirmado el alcance de los ataques afectados. **Corteza** (PG temporales 2 × nivel) también es directo en su cantidad, pero falta la activación/duración. Los descuentos de Verbe y los beneficios médicos necesitan probarse con sus recursos de verdad, no con una aproximación.
- Las facultades médicas deben conservar la separación entre estabilización, tratamiento HNT/Malherido/Secuelas y curación de PG. Naturaleza no sustituye Medicina en estabilización; una cura de PG no trata automáticamente heridas de campaña; retirar Malherido no elimina Herida No Tratada.
- Los Destinos continúan sujetos a adjudicación narrativa del DM.

Esta es una auditoría de catálogo/código, no una prueba visual real en una mesa de Foundry. Toda automatización futura debe incluir pruebas de regresión sobre el flujo médico de campaña y validación en Foundry antes de declararse terminada.
